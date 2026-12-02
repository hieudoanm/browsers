# 41. Servo Version Management

Pin Servo deliberately.

Record:

```text
Servo version
Rust MSRV
target platforms
known incompatibilities
```

When upgrading Servo:

1. update dependency
2. update lockfile
3. compile all targets
4. run unit tests
5. run headless tests
6. run rendering tests
7. run server tests
8. inspect performance
9. inspect binary size
10. update compatibility notes

Never upgrade Servo as an incidental part of an unrelated task.

---

# 42. Agent Development Workflow

Every AI agent MUST follow:

```text
READ
  ↓
UNDERSTAND
  ↓
INSPECT
  ↓
RESEARCH
  ↓
PLAN
  ↓
IMPLEMENT
  ↓
TEST
  ↓
REVIEW
  ↓
DOCUMENT
  ↓
VERIFY
```

## READ

Read:

- AGENTS.md
- relevant task file
- README
- architecture docs

## UNDERSTAND

Identify:

- current architecture
- existing APIs
- Servo integration point
- affected tests

## INSPECT

Search the repository before creating new code.

Never assume a feature does not already exist.

## RESEARCH

For Servo behavior:

1. inspect current Servo source/docs
2. inspect existing Servo examples
3. inspect current API
4. check relevant standards
5. inspect existing tests

Do not rely on stale memory of Servo APIs.

## PLAN

Before modifying multiple files, write a concise implementation plan.

## IMPLEMENT

Make the smallest coherent change.

## TEST

Run the smallest relevant tests first, then the broader suite.

## REVIEW

Ask:

- Did I duplicate Servo functionality?
- Did I create a second rendering path?
- Did I introduce a platform-specific assumption?
- Did I weaken security?
- Did I add a regression test?
- Did I unnecessarily increase dependencies?

## DOCUMENT

Update docs when architecture or behavior changes.

## VERIFY

Never claim a task is complete without actual verification.

---

# 43. AI Agent Rules

AI agents MUST:

1. Read AGENTS.md first.
2. Inspect the current code before changing it.
3. Search before creating abstractions.
4. Prefer Servo APIs over reimplementations.
5. Keep headed and headless paths on the same browser core.
6. Add tests for behavior changes.
7. Add regression tests for bugs.
8. Never silently remove failing tests.
9. Never weaken assertions just to pass CI.
10. Never add website-specific hacks.
11. Never add another browser engine.
12. Never expose host privileges to webpage JavaScript.
13. Never assume server input is trusted.
14. Run formatting.
15. Run clippy.
16. Run relevant tests.
17. Run rendering tests for rendering changes.
18. Run server tests for server changes.
19. Document blockers instead of pretending work is complete.
20. Keep commits focused.

---

# 44. Servo-Specific Agent Rules

Before writing code that interacts with Servo:

1. Inspect the exact Servo version in Cargo.lock.
2. Inspect current Servo API documentation.
3. Search Servo source for existing patterns.
4. Prefer the public embedding API.
5. Avoid depending on Servo internals unless unavoidable.
6. Isolate unavoidable internal dependencies.
7. Document any Servo-specific workaround.
8. Add a regression test.

Do not write code based on an old Servo API from memory.

---

# 45. Task System

Complex development should be broken into Markdown tasks.

```text
tasks/
├── 000-bootstrap.md
├── 001-servo-embedding.md
├── 002-headed-shell.md
├── 003-navigation.md
├── 004-input.md
├── 005-headless-context.md
├── 006-screenshot.md
├── 007-cli.md
├── 008-server.md
├── 009-server-isolation.md
├── 010-rendering-tests.md
├── 011-storage.md
├── 012-tabs.md
└── ...
```

Task states:

```text
pending
researching
planned
implementing
testing
reviewing
blocked
completed
```

Task template:

```markdown
# Task: <name>

## Status

pending

## Goal

Describe the outcome.

## Context

Why this task exists.

## Requirements

- ...

## Non-goals

- ...

## Servo APIs / References

- ...

## Implementation Plan

1. ...
2. ...
3. ...

## Tests

- ...

## Acceptance Criteria

- [ ] ...
- [ ] ...

## Risks

- ...

## Notes

...
```

---
