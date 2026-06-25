<!--
Sync Impact Report
Version change: unratified template → 1.0.0
Modified principles:
- Placeholder Principle 1 → I. Prompt-Only, Non-Destructive Truncation
- Placeholder Principle 2 → II. Explicit Fixed-Range User Control
- Placeholder Principle 3 → III. Zero-LLM, DCP-Independent Operations
- Placeholder Principle 4 → IV. OpenCode Compatibility and Predictable Failure
- Placeholder Principle 5 → V. Verifiable Minimal State
Added sections:
- Technical Constraints
- Development Workflow and Quality Gates
Removed sections:
- Placeholder section 2
- Placeholder section 3
Templates requiring updates:
- ✅ .specify/templates/plan-template.md
- ✅ .specify/templates/spec-template.md
- ✅ .specify/templates/tasks-template.md
- ✅ .specify/templates/commands/*.md (not present; no action required)
- ✅ README.md and docs/ (reviewed; already aligned)
Follow-up TODOs: None
-->

# OpenCode Context Truncate Constitution

## Core Principles

### I. Prompt-Only, Non-Destructive Truncation

The plugin MUST hide selected historical messages only from future model prompts.
It MUST NOT delete, rewrite, compact, summarize, or mutate OpenCode's visible
session history or session database. Prompt transforms MUST leave every message
outside active hidden ranges unchanged. Rationale: the visible OpenCode history
is the user's audit trail and recovery path, while this project provides only a
prompt-shaping layer.

### II. Explicit Fixed-Range User Control

Every truncation MUST be initiated by an explicit user command. The
`/truncate_user_turns N` command MUST count real user messages backward at
command time, excluding ignored notification messages, then store immutable
start and end message identifiers for the selected historical range. It MUST NOT
create a moving window that can hide future user messages. `/truncate_status`
and `/truncate_clear` MUST remain available whenever truncation state exists so
users can inspect and undo prompt hiding.

### III. Zero-LLM, DCP-Independent Operations

Truncation, status, and clear commands MUST complete without sending the
conversation to an LLM, summarizer, or token-accounting service. The plugin MUST
NOT depend on DCP. It MAY use OpenCode local client/session APIs and ignored
`noReply` notifications to inspect history and communicate status. Rationale:
the product value is a cheap hard-hide mechanism for context the user wants to
abandon entirely.

### IV. OpenCode Compatibility and Predictable Failure

All behavior MUST be implemented against supported `@opencode-ai/plugin` hooks
or documented as an OpenCode core API gap before release. If a session ID,
message ID, or stored range boundary cannot be found, the plugin MUST NOT guess;
it MUST leave prompt data structurally valid and report actionable status when
the user asks. Command interception MUST be verified in current OpenCode builds,
and sentinel errors MUST NOT leak as confusing user-facing failures.

### V. Verifiable Minimal State

State MUST be scoped by OpenCode session and limited to data required to reapply
hidden ranges: range ID, boundary message IDs, creation metadata, command text,
requested user-turn count, actual user-turn count, and original message count.
Version 0 MAY keep this state in memory only. Any persistence feature MUST add a
versioned schema, cleanup behavior for stale sessions, and migration notes. Core
logic for message classification, range selection, range application, status,
and clear behavior MUST be covered by automated tests or a documented manual
verification plan until a test harness exists.

## Technical Constraints

- The implementation MUST remain a TypeScript ESM OpenCode plugin exported from
  `index.ts` and built to `dist/` for consumption by OpenCode.
- The plugin MUST declare compatibility with `@opencode-ai/plugin` through peer
  dependency metadata and verify hook signatures against the installed version
  before relying on new API behavior.
- The project MUST keep DCP, LLM summarization, token estimation, and physical
  session deletion out of scope unless this constitution and the feature spec are
  amended first.
- User-facing command names and semantics are compatibility contracts. Renaming
  commands, changing how `N` is counted, or changing restart persistence behavior
  requires a spec update, README update, and migration note.
- Generated artifacts such as `dist/` MUST NOT be treated as source of truth;
  source, docs, specs, and tests define behavior.

## Development Workflow and Quality Gates

- Work MUST start from `docs/SPEC.md` or a feature spec that records user-facing
  command behavior, non-goals, edge cases, and verification evidence.
- Every implementation plan MUST include a Constitution Check covering
  prompt-only behavior, fixed-range semantics, no-LLM/no-DCP operation, OpenCode
  compatibility, minimal state, and validation commands.
- Code changes MUST pass `npm run typecheck`, `npm run build`, and
  `npm run format:check` when dependencies are available. If dependencies are
  unavailable, the blocker and deferred verification MUST be recorded in the
  handoff or final report.
- Changes to message classification, range selection, prompt filtering, command
  interception, persistence, or user-visible command output MUST include tests or
  a documented disposable OpenCode session validation that proves the behavior.
- README and docs MUST be updated in the same change when user-facing commands,
  non-goals, storage behavior, or OpenCode setup steps change.

## Governance

This constitution supersedes conflicting project practice, docs, templates, and
implementation shortcuts. Amendments MUST include a rationale, a semantic
version bump, a Sync Impact Report, and updates to affected templates or runtime
docs in the same change. Compatibility-impacting amendments MUST also document
the migration path for command names, stored state, or OpenCode setup.

Versioning follows semantic versioning for governance changes:

- MAJOR for removing principles, redefining command guarantees, or permitting
  previously forbidden destructive or LLM-backed behavior.
- MINOR for adding principles, sections, mandatory quality gates, or materially
  expanding existing guidance.
- PATCH for clarifications, wording fixes, and non-semantic refinements.

Compliance MUST be reviewed during Speckit planning, code review, and release
readiness. A plan or change that violates a principle MUST either be redesigned
or include an approved constitution amendment before implementation proceeds.
Known OpenCode API gaps MUST be tracked in docs or handoff notes until resolved.

**Version**: 1.0.0 | **Ratified**: 2026-06-25 | **Last Amended**: 2026-06-25
