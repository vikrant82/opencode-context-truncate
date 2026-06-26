# Context Truncate Plugin Spec

## Goal

Provide a very cheap mechanism to remove recent conversation windows from future OpenCode model prompts without invoking an LLM summarizer.

The plugin is for cases where the user wants to abandon recent context entirely, as if the session ended before a selected user message, while preserving the visible OpenCode history.

## Non-goals

- No summarization.
- No token estimation/accounting in v0.
- No physical deletion from OpenCode's session database.
- No DCP dependency.
- No automatic moving window that keeps changing after new messages.

## User-facing command semantics

### `/truncate_user_turns N`

`N` means **real user messages**, counted backward from the current session history at command time.

Real user message definition:

- `message.info.role === "user"`
- not an ignored notification message
- ignored notification message = user message where every part has `ignored: true`, or no parts

Algorithm:

1. Fetch current session messages through OpenCode client API.
2. Count real user messages from newest to oldest.
3. Select the Nth most recent real user message as `startMessageId`.
4. Select the current last message with an ID as `endMessageId`.
5. Store fixed hidden range `[startMessageId, endMessageId]` for this session.
6. Send an ignored `noReply: true` notification.
7. Abort normal command execution so no model call happens.

If fewer than N real user messages exist, v0 truncates from the oldest real user message and reports the actual count.

### `/truncate_status`

Shows the active hidden ranges for the current session.

### `/truncate_clear`

Removes all active hidden ranges for the current session.

## Prompt transform behavior

On each `experimental.chat.messages.transform` call:

1. Determine the session ID from `output.messages[*].info.sessionID`.
2. Load active ranges for that session.
3. For each range, find current indexes for `startMessageId` and `endMessageId`.
4. If both boundaries are present and ordered, remove every message in that inclusive index range from `output.messages`.
5. Leave new messages after `endMessageId` visible.

This means truncation is stateful and prompt-only:

- state stores hidden ranges;
- every future send re-applies those ranges;
- OpenCode UI/history remains intact.

## Why fixed ranges, not dynamic ranges

A dynamic “always hide the last N user turns” window would keep moving and could hide newly sent user messages. Fixed ranges are safer:

- the command hides only the historical block selected at command time;
- future messages remain visible;
- additional truncation requires another explicit command.

## LLM/cost behavior

The command itself should not send the conversation to the model.

It uses:

- `command.execute.before` to intercept the slash command;
- `client.session.messages(...)` to inspect local session history;
- `client.session.prompt({ noReply: true, parts: [{ ignored: true }] })` for status notification;
- `experimental.chat.messages.transform` to filter future prompts.

Only subsequent normal user prompts call the LLM, with the hidden range removed.

## Storage decision

The plugin keeps live state in memory and persists active ranges to JSON:

```ts
Map<sessionId, { ranges: HiddenRange[] }>;
```

State file:

```text
$XDG_DATA_HOME/opencode/storage/plugin/context-truncate/state.json
```

Fallback when `XDG_DATA_HOME` is unset:

```text
~/.local/share/opencode/storage/plugin/context-truncate/state.json
```

Properties:

- schema versioned JSON;
- loaded once when plugin initializes;
- command mutations write atomically with temp-file + rename;
- only sessions with active ranges are persisted.

Potential v1 cleanup:

- prune stale sessions opportunistically;
- expose all-session cleanup if OpenCode APIs provide safe session existence checks.

## Key implementation risk

DCP currently handles plugin-side commands by sending an ignored notification and throwing a sentinel error from `command.execute.before`. This project copies that pattern initially. We need to verify whether OpenCode surfaces the sentinel as an error in current builds; if it does, the plugin may require an OpenCode core hook improvement for “handled command/noReply”.
