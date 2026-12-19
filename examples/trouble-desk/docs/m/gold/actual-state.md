# Gold Actual — trouble-desk

Observed: 2026-12-18. Scope: local source and automated fixtures, not a deployed service.
Desired predicates and upstream traces: [CLR property matrix](../reconciliation.md#property-matrix).

The reviewed input is commit `e75745752eda3950a85e164aa089b1cc461a3f49811bdfeeba3d345108cc3958`.
The resulting working tree adds calendar-aware report bounds and their regression test.
[Source snapshot](evidence/2026-12-18-clr/source-snapshot.json) pins input and resulting source bytes. Reassess evidence if those inputs change.

## Observations against the shared property IDs

| ID | Actual predicate and scope | Evidence | Assessment against proposed Desired |
| --- | --- | --- | --- |
| P01 | Intake validates session-derived requester, text, category and priority; concurrent matching retries create one ticket in the integration fixture. | `schemas.ts`, `tickets.service.ts`; E02 | Supported for fixture; production durability unassessed. |
| P02 | Team authorization, assignment, transfer and stale versions are enforced in the exercised API scenarios. | `auth.ts`, `tickets.service.ts`; E02 | Supported for exercised actors/routes; not exhaustive A02/A04 proof. |
| P03 | Resolve, close and reopen preserve cycles in the fixture; domain rules include inclusive 30-day reopening. | `domain.ts`, `tickets.service.ts`, `jobs.ts`; E01, E02 | Supported for tested transitions; exhaustive transition/race matrix unassessed. |
| P04 | Public/internal communication and notification deduplication are exercised; event projections hide internal material from requesters. | `tickets.service.ts`, `support.service.ts`, `jobs.ts`; E02 | Supported for fixture; sustained worker outage/concurrency coverage incomplete. |
| P05 | One multipart upload immediately parents a quarantined file to a ticket; no comment-parent/finalize protocol exists in the controller/schema/service inspected. Clean-state and visibility checks guard downloads. | `controllers.ts`, `schemas.ts`, `files.service.ts`, `entities.ts`; E02 | Confirmed protocol/parenting mismatch; scan fixtures support access controls, not real ClamAV accuracy. |
| P06 | Queue code implements reference/subject search and status/team/owner/category/priority/age filters; tests exercise authorized pagination and ordering. | `tickets.service.ts`, `main.ts`; E02 | Static support for filters; not all filter combinations verified. |
| P07 | Cycles snapshot target policy; breach keys and escalation delivery deduplicate; priority recalculation and timer processing are exercised. | `domain.ts`, `tickets.service.ts`, `jobs.ts`; E01, E02 | Supported for tested boundaries; full A05/A06 scenarios remain open. |
| P08 | Report code calculates aggregate volume/backlog, cycle timing, outcomes and compliance using repeatable-read transactions and current team attribution. It returns no creation-date/category/priority volume grouping. Local report end bounds now advance the calendar date across DST. | `support.service.ts`, `main.ts`, `report-interval.ts`; E01, E02 | Grouped volume missing; DST correction supported by regression checks; representative full A08 dataset still needed. |
| P09 | Configuration uses `GET /admin`, `POST /admin/commands`, and `GET /directory`. Audit records capture commands; they do not provide comprehensive old/new setting snapshots. | `controllers.ts`, `support.service.ts`, `entities.ts`; E02 | Confirmed interface/audit mismatch; invariant checks supported in fixture. |
| P10 | UI uses Angular date formatting in the browser timezone; inspected user model/UI has no selected-timezone setting. OIDC fixture verifies signed subject-based sign-in. | `main.ts`, `app.html`, `entities.ts`, `oidc.ts`; E02 | Selected timezone missing; real provider, accessibility and deployed sessions unverified. |
| P11 | Private filesystem, transaction row locks and skip-locked jobs implement the local architecture; generated OpenAPI decorates inputs without exhaustive response/error schemas. | `files.service.ts`, `jobs.ts`, `controllers.ts`, `app.ts` | Static architectural/interface differences; runtime load and lease recovery semantics unassessed. |
| P12 | Local Compose, health routes and runbook exist. No evidence in this review establishes hosted alerts, recovery targets, load targets, accessibility acceptance or pilot approval. | `compose.yaml`, application README; E03 | Unknown operational conformance; organizational decisions still required. |

Code filenames above are under `apps/api/src` or `apps/web/src` relative to the application root. Evidence establishes only the particular predicates exercised; test availability alone does not establish conformance.

## Evidence ledger

All commands run from `examples/trouble-desk` with Node `v24.18.0`, npm `12.2.3`, and the installed dependencies. The lockfile and relevant source hashes are pinned in the snapshot. Logs are retained alongside this file; command outcomes are recorded in [results](evidence/2026-12-18-clr/results.json).

| ID | Method / command | Output | Limits |
| --- | --- | --- | --- |
| E01 | `npm test` | [Domain and report-bound checks](evidence/2026-12-18-clr/domain.txt) | Domain helpers and local calendar conversion; no real browser or deployed backend. Spring/fall DST and ordinary inclusive date ranges are checked in America/New_York. |
| E02 | `npm run test:integration` | [Integration output](evidence/2026-12-18-clr/integration.txt) | 20 scenarios with disposable PostgreSQL, HTTP API, signed OIDC and scanner fixtures. Initial sandbox attempt could not listen on loopback; rerun outside sandbox passed. No real external provider/scanner. |
| E03 | Static inspection of all four documentation boundaries and relevant application sources | [Reconciliation and findings](../reconciliation.md), source snapshot | Evidence of local structure only; does not prove absence of externally managed infrastructure. |
| E04 | `npm run build`, `npm run typecheck`, `npm run format:check` | [Build](evidence/2026-12-18-clr/build.txt), [types](evidence/2026-12-18-clr/typecheck.txt), [format](evidence/2026-12-18-clr/format.txt) | Compile/format checks; no deployment or runtime assurance. |

The older implementation-status narrative did not pin its execution revision or logs. It remains historical context; this ledger supplies current scoped evidence. Browser, Docker and external operational checks were not rerun in this reconciliation.
