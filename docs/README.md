# Browserverless — Product Specification

Product strategy · Functional requirements · Architecture · Delivery roadmap

> The normative implementation set is [`00`–`12`](#normative-documents).
> Detailed engineering notes live in the flat documents listed under
> [Reference documents](#reference-documents) — where they disagree with the
> numbered documents on implementation detail, the numbered documents govern.

## Normative documents

| #   | Document                                                 | Governs                                                |
| --- | -------------------------------------------------------- | ------------------------------------------------------ |
| 00  | [`00-overview.md`](00-overview.md)                       | Product vision and scope                               |
| 01  | [`01-requirements.md`](01-requirements.md)               | Functional/non-functional requirements                 |
| 02  | [`02-features.md`](02-features.md)                       | User-visible behaviour                                 |
| 03  | [`03-user-stories.md`](03-user-stories.md)               | User goals and acceptance scenarios                    |
| 04  | [`04-architecture.md`](04-architecture.md)               | Crate boundaries, Servo integration, modes             |
| 05  | [`05-data-model.md`](05-data-model.md)                   | Browser/Context/Page model, rendering targets          |
| 06  | [`06-api-specification.md`](06-api-specification.md)     | CLI, headless server HTTP API, screenshot contract     |
| 07  | [`07-ui-ux-design.md`](07-ui-ux-design.md)               | Shell chrome, minimal GUI requirements                 |
| 08  | [`08-tech-stack.md`](08-tech-stack.md)                   | Allowed technologies and dependency policy             |
| 09  | [`09-testing-strategy.md`](09-testing-strategy.md)       | Test layers, golden rendering tests, acceptance        |
| 10  | [`10-implementation-plan.md`](10-implementation-plan.md) | Phased delivery plan                                   |
| 11  | [`11-deployment.md`](11-deployment.md)                   | CI, releases, distribution                             |
| 12  | [`12-operations.md`](12-operations.md)                   | Operations: monitoring, security, rollback             |

## Reference documents

| Document                                  | Contents                                            |
| ----------------------------------------- | --------------------------------------------------- |
| [`vision.md`](vision.md)                  | Long-term product vision                            |
| [`product.md`](product.md)                | MVP scope, modes, non-goals                         |
| [`features.md`](features.md)              | Feature catalogue                                   |
| [`technology.md`](technology.md)          | Tech policy: required/preferred/forbidden           |
| [`platform.md`](platform.md)              | Platform abstraction                                |
| [`modes.md`](modes.md)                    | Headed/headless/server execution modes              |
| [`development.md`](development.md)        | Development workflow                                |
| [`agent-workflow.md`](agent-workflow.md)  | AI-agent working rules                              |
| [`testing.md`](testing.md)                | Test strategy detail                                |
| [`phases.md`](phases.md)                  | Implementation phases                               |
| [`architecture.md`](architecture.md)      | Engineering architecture notes                      |
| [`operations.md`](operations.md)          | Operations runbook                                  |

## 1. Product vision

A lightweight browser application powered by **Servo** — one Rust codebase,
one browser engine, two execution modes: **headed** (`mybrowser <url>`) and
**headless** (`mybrowser --headless` / `mybrowser-server`). Servo-only by
policy: no Chromium/CEF/CEF/Gecko/WebKit embedding.

## 2. Target users

| Persona              | Primary need                              | Desired outcome                     |
| -------------------- | ----------------------------------------- | ----------------------------------- |
| Developer/agent user | Render web pages programmatically         | Headless screenshots/HTML over HTTP |
| End user             | A lightweight daily browser               | Headed shell with tabs eventually   |

## 3. Scope and priorities

- **P0** — Headed mode, headless render/screenshot, HTTP server mode.
- **P1** — Tabs, profiles, downloads, extensions (far future, post-MVP).

## 4–14. See the normative documents above.
