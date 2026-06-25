# Feature Specification: [FEATURE NAME]

**Feature Branch**: `[###-feature-name]`

**Created**: [DATE]

**Status**: Draft

**Input**: User description: "$ARGUMENTS"

## User Scenarios & Testing _(mandatory)_

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.

  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - [Brief Title] (Priority: P1)

[Describe this user journey in plain language]

**Why this priority**: [Explain the value and why it has this priority level]

**Independent Test**: [Describe how this can be tested independently - e.g., "Can be fully tested by [specific action] and delivers [specific value]"]

**Acceptance Scenarios**:

1. **Given** [initial state], **When** [action], **Then** [expected outcome]
2. **Given** [initial state], **When** [action], **Then** [expected outcome]

---

### User Story 2 - [Brief Title] (Priority: P2)

[Describe this user journey in plain language]

**Why this priority**: [Explain the value and why it has this priority level]

**Independent Test**: [Describe how this can be tested independently]

**Acceptance Scenarios**:

1. **Given** [initial state], **When** [action], **Then** [expected outcome]

---

### User Story 3 - [Brief Title] (Priority: P3)

[Describe this user journey in plain language]

**Why this priority**: [Explain the value and why it has this priority level]

**Independent Test**: [Describe how this can be tested independently]

**Acceptance Scenarios**:

1. **Given** [initial state], **When** [action], **Then** [expected outcome]

---

[Add more user stories as needed, each with an assigned priority]

### Edge Cases

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right edge cases.
-->

- What happens when `N` exceeds the number of real user messages?
- How are ignored no-reply notification messages excluded from real user counts?
- What happens when stored range boundaries are absent from a future transform payload?
- What survives an OpenCode restart under the current storage decision?

## Requirements _(mandatory)_

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: System MUST [specific prompt-only capability, e.g., "hide a fixed historical range from future model prompts"]
- **FR-002**: System MUST [specific command behavior, e.g., "count real user messages while excluding ignored notifications"]
- **FR-003**: Users MUST be able to [key inspection or undo interaction, e.g., "view and clear active hidden ranges"]
- **FR-004**: System MUST [state requirement, e.g., "scope hidden ranges to the current OpenCode session"]
- **FR-005**: System MUST [cost/safety behavior, e.g., "complete the command without invoking an LLM"]

_Example of marking unclear requirements:_

- **FR-006**: System MUST authenticate users via [NEEDS CLARIFICATION: auth method not specified - email/password, SSO, OAuth?]
- **FR-007**: System MUST retain user data for [NEEDS CLARIFICATION: retention period not specified]

### Key Entities _(include if feature involves data)_

- **[Entity 1]**: [What it represents, key attributes without implementation]
- **[Entity 2]**: [What it represents, relationships to other entities]

### Constitution Alignment _(mandatory)_

- **Prompt-Only Impact**: [Explain how the feature avoids deleting, rewriting, summarizing, or compacting OpenCode history]
- **User Control and Undo**: [Explain the explicit command, status, and clear behavior]
- **Cost Behavior**: [State whether any LLM, summarizer, token-accounting service, or DCP dependency is used]
- **OpenCode Compatibility**: [Name the plugin hooks/APIs involved and any version assumptions]
- **Verification Evidence**: [List automated tests or disposable OpenCode session checks required]

## Success Criteria _(mandatory)_

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: [Measurable prompt result, e.g., "A future model request excludes the selected hidden range while preserving later messages"]
- **SC-002**: [Cost metric, e.g., "Executing the command emits no model request"]
- **SC-003**: [Reliability metric, e.g., "Status and clear commands report accurate range counts in a disposable OpenCode session"]
- **SC-004**: [Compatibility metric, e.g., "The plugin loads without user-facing sentinel errors on the supported OpenCode version"]

## Assumptions

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right assumptions based on reasonable defaults
  chosen when the feature description did not specify certain details.
-->

- [Assumption about target users, e.g., "Users have stable internet connectivity"]
- [Assumption about scope boundaries, e.g., "Mobile support is out of scope for v1"]
- [Assumption about data/environment, e.g., "Existing authentication system will be reused"]
- [Dependency on existing system/service, e.g., "Requires access to the existing user profile API"]
