# opencode-context-truncate

Lightweight OpenCode plugin for **prompt-only hard truncation** of recent user-turn windows.

This is intentionally separate from DCP. DCP summarizes/prunes with richer accounting; this plugin only hides selected historical messages from future LLM prompts without asking the LLM to summarize them.

## Commands

```text
/truncate_user_turns 5
/truncate_status
/truncate_clear
```

### `/truncate_user_turns N`

Finds the Nth most recent real user message in the current session and stores a fixed hidden range from that message through the current last message.

Future LLM requests are filtered so the model does not see that stored range.

Important details:

- `N` counts real user messages, not assistant steps and not tool calls.
- The hidden range is fixed at command time.
- Future messages after the command remain visible.
- OpenCode history/UI is not deleted.
- The command does not call the LLM; it only uses OpenCode's local session API and an ignored no-reply notification.

### `/truncate_status`

Shows active hidden ranges for the current session.

### `/truncate_clear`

Clears active hidden ranges for the current session.

## Installation during development

Add the local plugin to an OpenCode config:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": ["/Users/chauv/vibe-tools/opencode-context-truncate"],
}
```

Then restart OpenCode. OpenCode loads plugin config at startup.

## Current implementation status

This initial bootstrap is in-memory only. Hidden ranges survive during the current OpenCode process, but are lost after restart.

Planned follow-up options:

- Persist per-session hidden ranges to disk.
- Add project/session-aware cleanup.
- Add tests around range selection and message filtering.
- Decide whether command names should stay top-level or move behind a single `/truncate` command.
