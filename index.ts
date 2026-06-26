import type { Plugin } from "@opencode-ai/plugin";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

type MessageInfo = {
  id?: string;
  role?: string;
  sessionID?: string;
};

type MessageWithParts = {
  info?: MessageInfo;
  parts?: Array<Record<string, any>>;
};

type HiddenRange = {
  id: number;
  startMessageId: string;
  endMessageId: string;
  createdAt: number;
  command: string;
  requestedUserTurns: number;
  actualUserTurns: number;
  originalMessageCount: number;
};

type SessionState = {
  nextRangeId: number;
  ranges: HiddenRange[];
};

type PersistedState = {
  version: 1;
  updatedAt: number;
  sessions: Record<string, SessionState>;
};

const HANDLED = "__OPENCODE_CONTEXT_TRUNCATE_HANDLED__";
const sessionStates = new Map<string, SessionState>();
let persistenceLoaded = false;
let saveQueue: Promise<void> = Promise.resolve();

function stateFilePath(): string {
  return join(
    process.env.XDG_DATA_HOME ?? join(homedir(), ".local", "share"),
    "opencode",
    "storage",
    "plugin",
    "context-truncate",
    "state.json",
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function asNonNegativeInteger(value: unknown): number | null {
  return Number.isSafeInteger(value) && Number(value) >= 0
    ? Number(value)
    : null;
}

function asPositiveInteger(value: unknown): number | null {
  return Number.isSafeInteger(value) && Number(value) > 0
    ? Number(value)
    : null;
}

function parsePersistedRange(value: unknown): HiddenRange | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = asPositiveInteger(value.id);
  const startMessageId = asString(value.startMessageId);
  const endMessageId = asString(value.endMessageId);
  const createdAt = asNonNegativeInteger(value.createdAt);
  const command = asString(value.command);
  const requestedUserTurns = asPositiveInteger(value.requestedUserTurns);
  const actualUserTurns = asNonNegativeInteger(value.actualUserTurns);
  const originalMessageCount = asPositiveInteger(value.originalMessageCount);

  if (
    id === null ||
    startMessageId === null ||
    endMessageId === null ||
    createdAt === null ||
    command === null ||
    requestedUserTurns === null ||
    actualUserTurns === null ||
    originalMessageCount === null
  ) {
    return null;
  }

  return {
    id,
    startMessageId,
    endMessageId,
    createdAt,
    command,
    requestedUserTurns,
    actualUserTurns,
    originalMessageCount,
  };
}

function parsePersistedSessionState(value: unknown): SessionState | null {
  if (!isRecord(value)) {
    return null;
  }

  const ranges = Array.isArray(value.ranges)
    ? value.ranges.flatMap((range) => {
        const parsed = parsePersistedRange(range);
        return parsed ? [parsed] : [];
      })
    : [];

  const maxRangeId = ranges.reduce((max, range) => Math.max(max, range.id), 0);
  const nextRangeId = Math.max(
    asPositiveInteger(value.nextRangeId) ?? 1,
    maxRangeId + 1,
  );

  return { nextRangeId, ranges };
}

function serializeState(): PersistedState {
  const sessions: Record<string, SessionState> = {};
  for (const [sessionId, state] of sessionStates) {
    if (state.ranges.length > 0) {
      sessions[sessionId] = state;
    }
  }

  return {
    version: 1,
    updatedAt: Date.now(),
    sessions,
  };
}

async function loadPersistedState(): Promise<void> {
  if (persistenceLoaded) {
    return;
  }

  persistenceLoaded = true;
  const filePath = stateFilePath();
  let raw: string;

  try {
    raw = await readFile(filePath, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return;
    }
    throw error;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    await rename(filePath, `${filePath}.corrupt-${Date.now()}`).catch(() => {});
    return;
  }

  if (!isRecord(parsed) || parsed.version !== 1 || !isRecord(parsed.sessions)) {
    return;
  }

  sessionStates.clear();
  for (const [sessionId, state] of Object.entries(parsed.sessions)) {
    const parsedState = parsePersistedSessionState(state);
    if (parsedState) {
      sessionStates.set(sessionId, parsedState);
    }
  }
}

async function writePersistedState(): Promise<void> {
  const filePath = stateFilePath();
  const temporaryPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(
    temporaryPath,
    `${JSON.stringify(serializeState(), null, 2)}\n`,
    "utf8",
  );
  await rename(temporaryPath, filePath);
}

async function savePersistedState(): Promise<void> {
  saveQueue = saveQueue.then(writePersistedState, writePersistedState);
  await saveQueue;
}

function getSessionState(sessionId: string): SessionState {
  let state = sessionStates.get(sessionId);
  if (!state) {
    state = { nextRangeId: 1, ranges: [] };
    sessionStates.set(sessionId, state);
  }
  return state;
}

function messageId(message: MessageWithParts): string | undefined {
  return typeof message.info?.id === "string" ? message.info.id : undefined;
}

function messageSessionId(message: MessageWithParts): string | undefined {
  return typeof message.info?.sessionID === "string"
    ? message.info.sessionID
    : undefined;
}

function isIgnoredUserMessage(message: MessageWithParts): boolean {
  if (message.info?.role !== "user") {
    return false;
  }

  const parts = Array.isArray(message.parts) ? message.parts : [];
  if (parts.length === 0) {
    return true;
  }

  return parts.every((part) => part.ignored === true);
}

function isRealUserMessage(message: MessageWithParts): boolean {
  return message.info?.role === "user" && !isIgnoredUserMessage(message);
}

function getSessionIdFromMessages(
  messages: MessageWithParts[],
): string | undefined {
  for (const message of messages) {
    const sessionId = messageSessionId(message);
    if (sessionId) {
      return sessionId;
    }
  }
  return undefined;
}

function parsePositiveInteger(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }

  const value = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

async function fetchSessionMessages(
  client: any,
  sessionId: string,
): Promise<MessageWithParts[]> {
  const response = await client.session.messages({
    path: { id: sessionId },
  });

  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
}

async function sendIgnoredMessage(
  client: any,
  sessionId: string,
  text: string,
): Promise<void> {
  await client.session.prompt({
    path: { id: sessionId },
    body: {
      noReply: true,
      parts: [
        {
          type: "text",
          text,
          ignored: true,
        },
      ],
    },
  });
}

function findTruncationStart(
  messages: MessageWithParts[],
  requestedUserTurns: number,
) {
  let seen = 0;
  let oldestRealUserIndex = -1;

  for (let index = messages.length - 1; index >= 0; index--) {
    if (!isRealUserMessage(messages[index])) {
      continue;
    }

    oldestRealUserIndex = index;
    seen++;

    if (seen === requestedUserTurns) {
      return { index, actualUserTurns: seen, partial: false };
    }
  }

  if (oldestRealUserIndex >= 0) {
    return { index: oldestRealUserIndex, actualUserTurns: seen, partial: true };
  }

  return { index: -1, actualUserTurns: 0, partial: false };
}

function findLastMessageIndex(messages: MessageWithParts[]): number {
  for (let index = messages.length - 1; index >= 0; index--) {
    if (messageId(messages[index])) {
      return index;
    }
  }
  return -1;
}

function countRealUsers(
  messages: MessageWithParts[],
  startIndex: number,
  endIndex: number,
): number {
  let count = 0;
  for (let index = startIndex; index <= endIndex; index++) {
    if (isRealUserMessage(messages[index])) {
      count++;
    }
  }
  return count;
}

function createHiddenRange(
  state: SessionState,
  messages: MessageWithParts[],
  requestedUserTurns: number,
): HiddenRange | null {
  const start = findTruncationStart(messages, requestedUserTurns);
  const endIndex = findLastMessageIndex(messages);

  if (start.index < 0 || endIndex < 0 || start.index > endIndex) {
    return null;
  }

  const startMessageId = messageId(messages[start.index]);
  const endMessageId = messageId(messages[endIndex]);
  if (!startMessageId || !endMessageId) {
    return null;
  }

  return {
    id: state.nextRangeId++,
    startMessageId,
    endMessageId,
    createdAt: Date.now(),
    command: `truncate_user_turns ${requestedUserTurns}`,
    requestedUserTurns,
    actualUserTurns: countRealUsers(messages, start.index, endIndex),
    originalMessageCount: endIndex - start.index + 1,
  };
}

function hiddenIndexesForRange(
  messages: MessageWithParts[],
  range: HiddenRange,
): Set<number> {
  const startIndex = messages.findIndex(
    (message) => messageId(message) === range.startMessageId,
  );
  const endIndex = messages.findIndex(
    (message) => messageId(message) === range.endMessageId,
  );
  const indexes = new Set<number>();

  if (startIndex < 0 || endIndex < 0 || startIndex > endIndex) {
    return indexes;
  }

  for (let index = startIndex; index <= endIndex; index++) {
    indexes.add(index);
  }

  return indexes;
}

function applyHiddenRanges(
  messages: MessageWithParts[],
  ranges: HiddenRange[],
): void {
  if (ranges.length === 0 || messages.length === 0) {
    return;
  }

  const hidden = new Set<number>();
  for (const range of ranges) {
    for (const index of hiddenIndexesForRange(messages, range)) {
      hidden.add(index);
    }
  }

  if (hidden.size === 0) {
    return;
  }

  const filtered = messages.filter((_, index) => !hidden.has(index));
  messages.length = 0;
  messages.push(...filtered);
}

function formatRange(range: HiddenRange): string {
  return [
    `#${range.id}: ${range.command}`,
    `  hides ${range.originalMessageCount} message(s), ${range.actualUserTurns} user turn(s)`,
    `  ${range.startMessageId} → ${range.endMessageId}`,
  ].join("\n");
}

function formatUsage(): string {
  return [
    "Context Truncate",
    "",
    "Usage:",
    "  /truncate_user_turns N   Hide the last N user-turn windows from future LLM prompts",
    "  /truncate_status         Show active hidden ranges for this session",
    "  /truncate_clear          Clear active hidden ranges for this session",
    "",
    "Example:",
    "  /truncate_user_turns 5",
  ].join("\n");
}

async function handleTruncateUserTurns(
  client: any,
  sessionId: string,
  args: string,
): Promise<void> {
  const requestedUserTurns = parsePositiveInteger(args);
  if (requestedUserTurns === null) {
    await sendIgnoredMessage(client, sessionId, formatUsage());
    return;
  }

  const messages = await fetchSessionMessages(client, sessionId);
  const state = getSessionState(sessionId);
  const range = createHiddenRange(state, messages, requestedUserTurns);

  if (!range) {
    await sendIgnoredMessage(
      client,
      sessionId,
      "Nothing truncated: no real user messages found.",
    );
    return;
  }

  state.ranges.push(range);
  await savePersistedState();

  await sendIgnoredMessage(
    client,
    sessionId,
    [
      "Context Truncate: active",
      "",
      `Requested: last ${requestedUserTurns} user turn(s)`,
      `Hidden now: ${range.actualUserTurns} user turn(s), ${range.originalMessageCount} message(s)`,
      `Range: ${range.startMessageId} → ${range.endMessageId}`,
      "",
      "This is prompt-only. OpenCode history is unchanged; future LLM requests will not see this range.",
    ].join("\n"),
  );
}

async function handleStatus(client: any, sessionId: string): Promise<void> {
  const state = getSessionState(sessionId);
  const message =
    state.ranges.length === 0
      ? "Context Truncate: no active hidden ranges for this session."
      : [
          "Context Truncate: active hidden ranges",
          "",
          ...state.ranges.map(formatRange),
        ].join("\n");

  await sendIgnoredMessage(client, sessionId, message);
}

async function handleClear(client: any, sessionId: string): Promise<void> {
  const state = getSessionState(sessionId);
  const cleared = state.ranges.length;
  state.ranges = [];
  await savePersistedState();

  await sendIgnoredMessage(
    client,
    sessionId,
    `Context Truncate: cleared ${cleared} hidden range(s) for this session.`,
  );
}

const server: Plugin = async ({ client }) => {
  await loadPersistedState();

  return {
    async config(config) {
      config.command ??= {};
      config.command.truncate_user_turns ??= {
        template: "",
        description:
          "Hide the last N user-turn windows from future LLM prompts",
      };
      config.command.truncate_status ??= {
        template: "",
        description: "Show active context-truncation ranges for this session",
      };
      config.command.truncate_clear ??= {
        template: "",
        description: "Clear active context-truncation ranges for this session",
      };
    },

    async "command.execute.before"(input) {
      if (input.command === "truncate_user_turns") {
        await handleTruncateUserTurns(client, input.sessionID, input.arguments);
        throw new Error(HANDLED);
      }

      if (input.command === "truncate_status") {
        await handleStatus(client, input.sessionID);
        throw new Error(HANDLED);
      }

      if (input.command === "truncate_clear") {
        await handleClear(client, input.sessionID);
        throw new Error(HANDLED);
      }
    },

    async "experimental.chat.messages.transform"(_input, output) {
      const messages = output.messages as MessageWithParts[];
      const sessionId = getSessionIdFromMessages(messages);
      if (!sessionId) {
        return;
      }

      const state = sessionStates.get(sessionId);
      if (!state) {
        return;
      }

      applyHiddenRanges(messages, state.ranges);
    },
  };
};

export default server;
