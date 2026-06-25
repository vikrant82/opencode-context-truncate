---
description: "Task list template for feature implementation"
---

# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Include tests when requested by the feature specification. Tests or documented disposable OpenCode validation are REQUIRED for changes to message classification, range selection, prompt filtering, command interception, persistence, or user-visible command output.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions
- Include constitution-driven verification tasks for prompt-only behavior, no-LLM command execution, OpenCode compatibility, and undo/status behavior

## Path Conventions

- **Plugin source**: `index.ts` at repository root unless plan.md introduces modules
- **Tests**: `tests/unit/` and `tests/integration/` when automated tests are added
- **Docs**: `README.md`, `docs/SPEC.md`, and feature docs under `specs/`
- **Generated output**: `dist/` is build output and not source of truth

<!--
  ============================================================================
  IMPORTANT: The tasks below are SAMPLE TASKS for illustration purposes only.

  The /speckit.tasks command MUST replace these with actual tasks based on:
  - User stories from spec.md (with their priorities P1, P2, P3...)
  - Feature requirements from plan.md
  - Entities from data-model.md
  - Endpoints from contracts/

  Tasks MUST be organized by user story so each story can be:
  - Implemented independently
  - Tested independently
  - Delivered as an MVP increment

  DO NOT keep these sample tasks in the generated tasks.md file.
  ============================================================================
-->

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Confirm TypeScript plugin project structure per implementation plan
- [ ] T002 Install or update npm dependencies, including `@opencode-ai/plugin` compatibility
- [ ] T003 [P] Configure or verify TypeScript, build, linting, and formatting tools

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

Examples of foundational tasks (adjust based on your project):

- [ ] T004 Define message fixtures covering real users, ignored notifications, assistant messages, and tool/noise messages
- [ ] T005 [P] Verify `@opencode-ai/plugin` hook signatures used by the feature
- [ ] T006 [P] Define no-LLM/no-DCP validation method for plugin commands
- [ ] T007 Create or update shared message/range helpers in `index.ts` or planned source modules
- [ ] T008 Configure predictable error/status handling for command interception
- [ ] T009 Update docs for any new command, state, or setup behavior

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - [Title] (Priority: P1) 🎯 MVP

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 1 (OPTIONAL - only if tests requested) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T010 [P] [US1] Unit test for range/message behavior in `tests/unit/[name].test.ts`
- [ ] T011 [P] [US1] Integration or disposable OpenCode validation for [user journey] in `tests/integration/[name].test.ts` or `docs/[name]-validation.md`

### Implementation for User Story 1

- [ ] T012 [P] [US1] Implement or update [helper/module] in `index.ts`
- [ ] T013 [P] [US1] Implement or update [state/type] in `index.ts`
- [ ] T014 [US1] Implement [command/transform behavior] in `index.ts` (depends on T012, T013)
- [ ] T015 [US1] Add validation for boundary, session, and argument edge cases
- [ ] T016 [US1] Add predictable status/error messaging
- [ ] T017 [US1] Update README or docs for user story 1 behavior

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - [Title] (Priority: P2)

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 2 (OPTIONAL - only if tests requested) ⚠️

- [ ] T018 [P] [US2] Unit test for [behavior] in `tests/unit/[name].test.ts`
- [ ] T019 [P] [US2] Integration or disposable OpenCode validation for [user journey] in `tests/integration/[name].test.ts` or `docs/[name]-validation.md`

### Implementation for User Story 2

- [ ] T020 [P] [US2] Implement or update [helper/module] in `index.ts`
- [ ] T021 [US2] Implement [service/command/transform behavior] in `index.ts`
- [ ] T022 [US2] Implement [feature] in `index.ts` or planned source module
- [ ] T023 [US2] Integrate with User Story 1 components (if needed)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - [Title] (Priority: P3)

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 3 (OPTIONAL - only if tests requested) ⚠️

- [ ] T024 [P] [US3] Unit test for [behavior] in `tests/unit/[name].test.ts`
- [ ] T025 [P] [US3] Integration or disposable OpenCode validation for [user journey] in `tests/integration/[name].test.ts` or `docs/[name]-validation.md`

### Implementation for User Story 3

- [ ] T026 [P] [US3] Implement or update [helper/module] in `index.ts`
- [ ] T027 [US3] Implement [service/command/transform behavior] in `index.ts`
- [ ] T028 [US3] Implement [feature] in `index.ts` or planned source module

**Checkpoint**: All user stories should now be independently functional

---

[Add more user story phases as needed, following the same pattern]

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] TXXX [P] Documentation updates in docs/
- [ ] TXXX Code cleanup and refactoring
- [ ] TXXX Verify prompt transform remains linear in message count
- [ ] TXXX [P] Additional unit tests or documented disposable OpenCode validations in tests/ or docs/
- [ ] TXXX Verify no LLM, summarizer, token-accounting, DCP, or physical deletion behavior was introduced
- [ ] TXXX Run `npm run typecheck`, `npm run build`, and `npm run format:check`
- [ ] TXXX Run README or quickstart validation in a disposable OpenCode session when command behavior changes

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - May integrate with US1 but should be independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but should be independently testable

### Within Each User Story

- Tests or documented disposable OpenCode validation MUST be planned before implementation when required by the constitution
- Tests (if included) MUST be written and FAIL before implementation
- Message/range helpers before command and transform integration
- State schema decisions before persistence or cleanup behavior
- Core implementation before disposable OpenCode validation
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests or validation docs for a user story marked [P] can run in parallel
- Independent helper or fixture tasks within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together (if tests requested):
Task: "Unit test for [range/message behavior] in tests/unit/[name].test.ts"
Task: "Integration or disposable OpenCode validation for [user journey]"

# Launch independent helper work for User Story 1 together:
Task: "Update message fixtures in tests/unit/[fixtures].ts"
Task: "Update README command examples in README.md"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
