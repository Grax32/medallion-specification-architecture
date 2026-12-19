# Implementation Status

Desired baseline: [Gold implementation plan](trouble-ticketing-system-implementation-plan.md)

This document supplies the progress component of the [Gold desired software view](../README.md). Maintain it with the desired baseline so readers can distinguish intended behavior, implemented behavior, differences, unverified claims, and remaining work.

This repository now contains a runnable application baseline. It has not completed the gold plan's production launch gates. The selected stack is Node 24, Angular 21, NestJS 11, npm workspaces, PostgreSQL 18, and MikroORM 6.6. Docker Compose describes the development deployment. PostgreSQL also supplies transactional jobs; Redis is not required.

## Current CLR assessment — 2026-12-18

[Gold Actual](actual-state.md) separates observed properties and evidence from the proposed desired baseline. [Reconciliation](../reconciliation.md) compares all four boundaries, gives P01–P12 source traces, and records CLR-01–CLR-11 with responsible roles and closure criteria.

Fresh local checks and their exact results are in the [evidence ledger](actual-state.md#evidence-ledger). The review corrected browser-local report date bounds across daylight saving changes (CLR-08). It also found missing grouped-volume reporting (CLR-06), missing selected-timezone support (CLR-07), and unassessed job-lease equivalence (CLR-10), in addition to previously documented differences. G03–G08 describe a functional baseline, not complete delivery of every proposed contract.

The validation narrative below predates this reconciliation and had no pinned execution record. Read it as historical implementation context; current supported claims are limited to the Actual ledger. Docker/browser/external operational evidence was not refreshed here. Remaining pilot and launch gates still apply.

## Implemented baseline (partial against Desired)

- Requester and team queues with authorized filters, priority ordering, and cursor pagination.
- Ticket submission, unique references, ownership, team transfer, lifecycle rules, resolution outcomes, closure, and reopening with separate work cycles.
- Public comments and internal notes with backend visibility enforcement and immutable event history.
- Version preconditions and transaction-scoped retry-key handling, including concurrent requests.
- Lead-only priority/category changes with reasons, deadline recalculation, and historical cycle preservation.
- Private ticket attachments, content-type checks, size/count limits, quarantine, ClamAV protocol integration, and authenticated downloads after clean scans.
- Application notifications, target breaches, team escalation, automatic closure, and database-backed worker retry/deduplication.
- Team-scoped reports with documented cohorts, compliance denominators, resolution outcomes, and nearest-rank timing percentiles.
- Audited administration of users, roles, teams, memberships, categories, intake routing, and versioned service policies.
- Development account seeding, secure server-side session primitives, CSRF/origin checks, OpenID Connect authentication, and subject-based organizational account provisioning.
- MikroORM migrations, database constraints, Docker build/Compose definitions, CI workflow, and startup/operations documentation.

## Validation Evidence

The local checks use PostgreSQL 18 binaries and real NestJS HTTP requests rather than a mock database. Twenty integration scenarios cover migrations and repeatable seeding, sessions and CSRF, concurrent retries, stale writes, access boundaries, internal notes, lifecycle and reopening, transfers, escalation deduplication, report fixtures, configuration safeguards, scanner failure/recovery, authorized file download, pagination, and target recalculation.

The OIDC scenario uses a local signed test provider and verifies PKCE, state and nonce checks, signature verification, one-time flow consumption, and denial of unprovisioned subjects. Scanner protocol tests cover unavailable, clean, and rejected responses using a local protocol fixture; they do not establish the accuracy of real virus signatures.

Domain checks cover inclusive deadline boundaries, reopening limits, version requirements, percentile behavior, and content-type rejection. The browser suite exercises requester submission/comment/closure, lead claim/start/internal-note/resolve/report flows, administrator category creation, browser exceptions, and mobile queue layout.

Build, type, formatting, and dependency checks are available as root npm scripts. Browser screenshots are local artifacts in `.data/screenshots`. The README describes how to reproduce the checks.

## Differences from the Gold Design

| Area               | Implementation                                                                       | Follow-up                                                                                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| File storage       | Private shared filesystem volume                                                     | Add an object-storage adapter when the deployment environment requires it.                                                                                                    |
| Upload protocol    | One bounded multipart upload; public/internal ticket-level attachment areas          | Draft upload finalization and per-comment attachment parenting remain unimplemented.                                                                                          |
| Administration API | Audited command endpoint plus configuration state endpoint                           | Separate resource endpoints can be added if external clients need them.                                                                                                       |
| Directory API      | One authorized directory response                                                    | Split into individual lookup endpoints if directory size requires it.                                                                                                         |
| Event history      | Public comments and internal audit events share a table and use separate projections | No ordinary-user editing or deletion endpoints exist. Configuration audit records capture commands; comprehensive before/after configuration snapshots remain follow-up work. |
| Monitoring         | Process/database health routes, logs, inspectable retry state                        | External alert delivery, worker heartbeat/lag dashboards, and monitoring service deployment remain operational work.                                                          |
| Capacity           | Correctness checks on representative small datasets                                  | The 100,000-ticket workload and latency targets have not been measured.                                                                                                       |

## Gold Delivery Gates

| Work items | State                                                                                                                                                                                                                                           |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G01        | Technology choices implemented; named organizational owners and environment approval remain open.                                                                                                                                               |
| G02        | Data model, migrations, UI flows, shared types, and generated API reference implemented; the API reference is not an exhaustive response/error schema contract.                                                                                 |
| G03–G08    | Functional application baseline implemented, with the differences above and open CLR-05/06/07/09/10; not all acceptance predicates are delivered.                                                                                                                                                                        |
| G09        | Automated local checks implemented. Container startup, a real identity-provider deployment, real ClamAV service integration, workload targets, full accessibility review, backup restoration, and release rollback exercises remain unverified. |
| G10        | User pilot, training, scorecard review, and launch approval have not taken place.                                                                                                                                                               |

Docker was unavailable in the implementation environment, so container build/startup was not exercised locally. The CI workflow includes Docker builds and Compose validation for a runner with Docker available; that workflow has not been run here.

## Before a Pilot or Production Rollout

1. Run the full Compose stack on a Docker-enabled machine and verify scanner startup and clean/rejected uploads with the real service.
2. Configure the organization's identity provider and provision named accounts, teams, and leads; verify sign-in and role removal in that environment.
3. Assign support and operations owners, accept realistic service targets, and approve retention and exceptional deletion procedures.
4. Configure encrypted database/file backups and external monitoring; prove restoration and compatible application rollback.
5. Measure the gold workload targets, complete accessibility review, and resolve pilot-blocking findings.
6. Conduct the pilot and record the gold plan's support, product, and operational acceptance decisions.
