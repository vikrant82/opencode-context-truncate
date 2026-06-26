# Handoff: opencode-context-truncate bootstrap

Project path: `/Users/chauv/vibe-tools/opencode-context-truncate`

OpenCode source reference: `/Users/chauv/vibe-tools/opencode`

DCP reference project: `/Users/chauv/vibe-tools/opencode-dynamic-context-pruning`

## User intent

The user wants a very lightweight OpenCode mechanism, separate from DCP, to hard-hide recent conversation windows from future LLM prompts without paying for a DCP `compress` LLM pass.

Desired behavior: “as if last message before that user message is the last message,” but prompt-only rather than physically deleting OpenCode history.

## Agreed semantics

- Command: `/truncate_user_turns N`
- `N` counts real user messages/user-turn windows, not tool calls, assistant messages, or DCP `step-start` turns.
- At command time, find the Nth most recent real user message and store a fixed range through the current last message.
- Future prompt transforms remove that fixed inclusive range every time.
- Future messages after the command remain visible.
- No LLM call for the command itself.
- Add `/truncate_status` and `/truncate_clear` for visibility/undo.

## Bootstrap created

- `package.json`, `tsconfig.json`, `tsup.config.ts`, `.gitignore`
- `index.ts` with persisted hidden-range plugin implementation
- `README.md`
- `docs/SPEC.md`
- `docs/HANDOFF.md`

## Next recommended steps

1. Run `npm install` in the project.
2. Run `npm run typecheck` and `npm run build`.
3. Fix any type/API mismatches against installed `@opencode-ai/plugin`.
4. Add local plugin to OpenCode config and restart OpenCode:

   ```jsonc
   {
     "plugin": ["/Users/chauv/vibe-tools/opencode-context-truncate"],
   }
   ```

5. Test in a disposable OpenCode session:
   - send several user/assistant turns;
   - run `/truncate_user_turns 2`;
   - run `/truncate_status`;
   - send a new question and verify older selected range is absent from model prompt/log context;
   - run `/truncate_clear` and verify context returns.

## Known risk to verify

The implementation copies DCP's “send ignored notification then throw sentinel from `command.execute.before`” pattern to stop normal command execution. Confirm current OpenCode does not show an ugly error for the sentinel. If it does, consider an OpenCode core change to allow plugin commands to mark themselves handled without throwing.
