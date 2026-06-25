# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]

**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

[Extract from feature spec: primary requirement + technical approach from research]

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript targeting ES2022 with ESM output, or NEEDS CLARIFICATION if this changes

**Primary Dependencies**: `@opencode-ai/plugin`, TypeScript, tsup, or NEEDS CLARIFICATION for new dependencies

**Storage**: In-memory per-session `Map` for v0 unless the feature explicitly adds versioned persistence

**Testing**: TypeScript typecheck/build plus unit or integration tests for range and transform behavior

**Target Platform**: OpenCode plugin runtime on supported Node.js/OpenCode versions

**Project Type**: OpenCode plugin package

**Performance Goals**: No LLM call for plugin commands; prompt transform remains linear in message count

**Constraints**: Prompt-only, non-destructive, DCP-independent, no summarization, no physical session deletion

**Scale/Scope**: Single OpenCode session plugin behavior unless feature spec expands scope

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

- [ ] Prompt-only and non-destructive: feature does not delete, rewrite, summarize, or compact OpenCode history.
- [ ] Explicit fixed-range control: user-facing behavior preserves `/truncate_user_turns N`, `/truncate_status`, and `/truncate_clear` semantics or documents an approved amendment.
- [ ] Zero-LLM and DCP-independent command path: plugin commands do not invoke an LLM, summarizer, token-accounting service, or DCP dependency.
- [ ] OpenCode compatibility: plan names the `@opencode-ai/plugin` hooks/APIs used and how current-version behavior will be verified.
- [ ] Minimal session-scoped state: new state is limited to data required for hidden ranges, or persistence includes schema version, cleanup, and migration notes.
- [ ] Verification plan: includes `npm run typecheck`, `npm run build`, `npm run format:check`, and tests or disposable OpenCode validation for prompt filtering and command interception.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
index.ts                  # OpenCode plugin source
README.md                 # user-facing setup and commands
docs/
├── SPEC.md               # current behavior and non-goals
└── HANDOFF.md            # bootstrap status and manual validation notes
tests/                    # add when introducing automated tests
├── unit/
└── integration/
dist/                     # generated build output, not source of truth
```

**Structure Decision**: [Document the selected structure and reference the real
directories captured above]

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation                  | Why Needed         | Simpler Alternative Rejected Because |
| -------------------------- | ------------------ | ------------------------------------ |
| [e.g., 4th project]        | [current need]     | [why 3 projects insufficient]        |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient]  |
