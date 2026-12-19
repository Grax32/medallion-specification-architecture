# Trouble Ticketing System — Gold Implementation Plan

Status: Proposed desired software baseline  
Date: 2026-12-10  
Sources: [Silver project plan](../silver/trouble-ticketing-system-project-plan.md), [bronze definition](../bronze/trouble-ticketing-system.md)

This is the desired software baseline in the [medallion documentation model](../README.md). Its companion [implementation status](implementation-status.md) records progress, implemented differences, validation evidence, and remaining work. Read both to understand the Gold view; desired behavior is not a claim that it has been delivered or verified.

CLR reviewed this proposal on 2026-12-18: [property traces, discrepancies and corrective work](../reconciliation.md). [Gold Actual](actual-state.md) records source-pinned observations separately. P01–P12 identify scoped property families in this baseline; CLR-01–CLR-11 track reconciliation outcomes. Existing deviations remain open until verified corrections or explicit authorized decisions resolve them. This review does not approve proposed policies or weaken acceptance gates.

## 1. Delivery Contract

Deliver a browser application for one organization that supports authenticated ticket submission, team queues, ownership, public comments, internal notes, attachments, resolution, closure, reopening, escalation, and basic reporting.

This document supplies concrete product and technical defaults for implementation. They are proposed decisions, not recorded organizational approvals. The remaining environment and staffing decisions are listed in section 14 with owners and deadlines. Work can begin on the domain model, interface contracts, and local development while those dependencies are resolved. No production deployment is authorized by this document.

The deferred scope from silver remains deferred: email intake, chat and telephone integrations, automated routing and AI features, knowledge base, asset and change management, multiple customer organizations, native mobile applications, and complex service calendars. Email notifications are an optional follow-up; application notifications are required.

## 2. Product Policy Baseline

### Intake and ownership

- Require a subject of 1–200 characters, description of 1–10,000 characters, an active category, and a priority. Trim text and reject whitespace-only required fields. Default priority to Normal.
- Derive requester identity from the authenticated session. Initial release does not support submitting on behalf of another user.
- Assign every new ticket to a configured intake team with at least one active lead. A database-generated reference such as `TKT-000001` is unique and immutable; sequence gaps are acceptable.
- Requesters can add comments and attachments after submission. Support staff correct category or priority through audited updates; the original description is immutable.
- Every Assigned, In Progress, Resolved, or Closed ticket retains an individual owner. New tickets may have no individual owner.
- Assignees must be active agents or leads in the responsible team. A transfer requires a destination team and valid owner, except that a New ticket may remain unassigned. Transfer does not reset deadlines.
- Prevent membership removal or user deactivation while the affected person owns tickets, and prevent removing a team's last active lead. Require reassignment or a replacement lead first.

### Authorization

Permissions are additive, but a requester relationship alone never grants access to internal content. No user can grant their own additional roles.

| Action                                        | Requester relationship            | Agent in responsible team                  | Lead in responsible team                   | Administrator role alone |
| --------------------------------------------- | --------------------------------- | ------------------------------------------ | ------------------------------------------ | ------------------------ |
| View ticket and public timeline               | Own tickets                       | Yes                                        | Yes                                        | No                       |
| Add public comment or attachment              | Own, non-Closed tickets           | Non-Closed tickets                         | Non-Closed tickets                         | No                       |
| Read or add internal note                     | No                                | Read all team tickets; add when non-Closed | Read all team tickets; add when non-Closed | No                       |
| Claim unassigned New ticket                   | No                                | Self only                                  | Yes                                        | No                       |
| Assign, transfer, change category or priority | No                                | No                                         | Yes                                        | No                       |
| Start work or resolve                         | No                                | Current owner only                         | Yes                                        | No                       |
| Confirm closure or reopen                     | Own tickets under lifecycle rules | Current owner under lifecycle rules        | Under lifecycle rules                      | No                       |
| View aggregate reports                        | No                                | No                                         | Authorized teams only                      | No                       |
| Manage teams, memberships, categories, policy | No                                | No                                         | No                                         | Yes                      |

An administrator who also needs ticket access must receive team membership explicitly. Transfer permits a source-team lead to select an active destination team and owner using a minimal directory; it does not grant access to other destination tickets. After transfer, source-team membership no longer authorizes access to that ticket. Requester access persists.

Return a generic not-found response for inaccessible ticket identifiers. Filter authorization before pagination, aggregation, and attachment lookup. Public timelines omit internal notes, internal-note attachment metadata, and internal audit details. Team staff see full ticket history; administrators see configuration audit history through a separate endpoint.

### Lifecycle

All transitions require a matching ticket version and write a timestamped event. Any transition not listed below is rejected.

| From        | Command           | To          | Authorized actor and requirements                                                                  |
| ----------- | ----------------- | ----------- | -------------------------------------------------------------------------------------------------- |
| New         | Assign or claim   | Assigned    | Lead assigns a valid owner; agent may claim self.                                                  |
| Assigned    | Start             | In Progress | Owner or team lead.                                                                                |
| In Progress | Resolve           | Resolved    | Owner or lead supplies a public resolution summary of 1–10,000 characters and a resolution code.   |
| Resolved    | Confirm closure   | Closed      | Requester, owner, or lead; records closure actor and reason.                                       |
| Resolved    | Automatic closure | Closed      | System, after seven elapsed days continuously Resolved.                                            |
| Resolved    | Reopen            | In Progress | Requester, owner, or lead supplies a reason; starts a new work cycle with the retained owner.      |
| Closed      | Reopen            | Assigned    | Requester, owner, or lead supplies a reason within 30 elapsed days of closure; starts a new cycle. |

Beyond the reopening window, create a new ticket referencing the prior ticket; normal access rules apply to both. Closed tickets accept no comments, attachments, or metadata changes until reopened. Automatic closure uses the current version and rechecks status and resolution time inside the transaction, so it cannot close a ticket reopened concurrently.

Resolution codes are Fixed, Fulfilled, Duplicate, Cancelled, and No Action Required. Duplicate requires a related ticket identifier accessible to the resolving actor; displaying that relationship must respect the viewer's access to the referenced ticket. Cancellation and duplicate handling use the normal lifecycle and appear as separate resolution outcomes in reports. No waiting state or timer pause exists in the first release.

### Service targets

These are proposed internal planning targets measured in elapsed time, including nights and weekends. They do not represent a staffing commitment or a contractual service level.

| Priority | Impact guideline                                     | First public response | Resolution |
| -------- | ---------------------------------------------------- | --------------------- | ---------- |
| Critical | Widespread service loss with no practical workaround | 1 hour                | 8 hours    |
| High     | Major disruption affecting a team or key function    | 4 hours               | 24 hours   |
| Normal   | Limited disruption or routine service request        | 24 hours              | 72 hours   |
| Low      | Minor issue with a usable workaround                 | 48 hours              | 168 hours  |

- A cycle begins at creation or reopening. Snapshot the effective policy and priority into that cycle. Deadlines equal cycle start plus the target duration.
- A response is the first public comment or resolution summary from an authorized agent or lead who is not the requester. Assignment, internal notes, system messages, and automated acknowledgments do not qualify.
- Resolution ends the current cycle. Resolve and reopen events remain immutable; reopening starts a new cycle and does not erase prior breaches.
- A lead may change priority with a required reason. Recalculate current unresolved-cycle deadlines from its original start using the new priority's targets; completed cycles remain unchanged. General policy edits affect new cycles only.
- A deadline is met when the qualifying event occurs at or before it. A target is overdue when the current time is later than the deadline and no qualifying event exists. An event recorded late creates a breach record even if the timer worker has not run yet.
- Check timers at least once per minute. Record at most one breach per cycle and target type, preserving the first breach if a later priority reduction extends the deadline. Deduplicate with a database uniqueness constraint.
- Notify active leads of the current team when a breach is first detected. Transfers of still-overdue work also notify the new team's leads once per cycle, target type, and team. Never send recurring minute-by-minute alerts.
- If a cycle resolves without a qualifying staff response, response compliance is failed with reason `no_staff_response`; resolution compliance is evaluated separately. Do not fabricate a response duration.

### Attachments and retention

Allow PDF, PNG, JPEG, and plain-text files, at most 10 MiB each and ten files per ticket. Verify actual content type, reject unsupported or unsafe content, and quarantine every upload until scanning succeeds. A failed or unavailable scanner leaves the file unavailable and exposes a retryable processing status. Do not serve active file content inline.

Attachments belong to the initial public description or one immutable public comment/internal note and inherit that visibility permanently. Only the author can finalize an upload onto their own comment; backend checks also verify ticket access. Serve downloads through an authenticated application endpoint with attachment disposition and private, non-cacheable responses. Store files privately under generated keys, never user-supplied paths. Expire unattached uploads after 24 hours.

Disable automatic ticket-content deletion for the pilot until the organization's retention owner approves a schedule. This is a temporary hold, not a permanent retention policy. Do not implement ordinary-user hard deletion or audit editing. A production launch requires an approved retention and exceptional deletion procedure covering database rows, files, audit records, and backup expiry.

## 3. User Interface Contract

| Screen         | Required behavior                                                                                                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| My tickets     | Show the user's tickets, status, reference, subject, and last update; provide status filtering and creation action.                                                                                                            |
| New ticket     | Validate required fields, show submission progress, support safe retry, and display the resulting reference. Attachments upload after successful ticket creation, so attachment failure cannot lose the submitted description. |
| Ticket detail  | Show public fields, readable timeline, permitted actions, attachment processing states, and resolution history. Staff additionally see internal notes, assignment controls as permitted, cycle deadlines, and audit events.    |
| Team queue     | Filter authorized tickets by reference/subject, status, team, owner, category, priority, and age; default to active work ordered by priority then oldest creation time.                                                        |
| Notifications  | Show unread/read application notifications with accessible ticket links; opening a link rechecks current permissions.                                                                                                          |
| Team reports   | Show date interval, team scope, metric definitions, counts, denominators, and outcome filters.                                                                                                                                 |
| Administration | Manage active teams, users' team roles, categories, intake team, and policy versions; prevent changes that break ownership invariants.                                                                                         |

Use explicit public/internal compose modes with a visible label before submission. Treat authored content as plain text in the first release. Display times in the user's selected timezone and preserve UTC instants in storage. On a stale version, keep the user's unsent text, explain the conflict, and offer refresh; never silently overwrite.

## 4. Architecture and Transaction Boundaries

Use a modular monolith: browser interface, one application/API service, and a background worker sharing domain code. Use PostgreSQL for relational data, transactions, and job/outbox storage; use private object storage for attachments. External dependencies are an organizational identity provider and an attachment scanner. Application runtime, UI framework, hosting provider, and exact dependency versions are selected in G01 against team constraints; the contracts here do not depend on those selections.

Keep identity/authorization, tickets/work cycles, communication/files, notifications/escalation, reporting, and configuration as explicit modules. The API is authoritative for permissions and transitions. The worker invokes the same transition rules for automatic closure.

For each command, validate the authenticated actor, lock or conditionally update the ticket version, enforce invariants, then commit the domain change, audit event, and outbox records in one database transaction. Object upload and scanning occur outside that transaction through recoverable states. An orphan cleanup job removes unreferenced objects after the upload expiry.

Workers claim jobs with leases, retry transient failures with backoff, and expose exhausted jobs for operator retry. Delivery is at least once; database uniqueness keys make notifications and escalation records idempotent. Ticket changes remain committed if a worker or scanner is unavailable. Notification payloads contain identifiers and generic event labels; resolve ticket content and authorization when displaying them.

## 5. Logical Data Schema

Use UUID primary keys except for generated ticket reference sequences. Store instants as timezone-aware timestamps and durations as integer seconds. Foreign keys restrict accidental removal of referenced records. Apply a monotonically increasing version to mutable ticket and configuration records.

| Entity             | Principal columns and constraints                                                                                                                                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| User               | `id`, unique identity-provider `subject`, display name, active flag, timezone.                                                                                                                                                  |
| Team / Membership  | Team name and active flag; unique `(team_id, user_id)` membership with agent/lead role. Global administrator grants are separate audited records.                                                                               |
| Category           | Unique name, active flag; historical references remain valid after deactivation.                                                                                                                                                |
| PolicyVersion      | Immutable target durations per priority, closure/reopening durations, actor, effective time; one current version selected by configuration.                                                                                     |
| Ticket             | Unique reference, requester, subject, description, category, priority, status, team, nullable owner, current cycle, version, created/updated timestamps, latest resolved/closed timestamps. Enforce owner presence outside New. |
| WorkCycle          | Ticket, cycle number, start time, policy version, effective priority and target durations, response/resolution deadlines, first response time, resolution time/code/summary/actor; unique `(ticket_id, cycle_number)`.          |
| Comment            | Ticket, author, body, public/internal visibility, created time; immutable in initial release. Resolution summaries are stored on cycles and projected into the public timeline.                                                 |
| Attachment         | Ticket, uploader, optional comment, initial-description flag, visibility, generated object key, original filename, content type, size, scan state, created time; finalized parent must be unambiguous.                          |
| TicketEvent        | Ticket, actor or system identity, event type, old/new values, reason, visibility class, timestamp, correlation ID; append-only application access.                                                                              |
| ConfigurationEvent | Administrator, setting/entity, old/new values, reason, timestamp; separate from requester-visible history.                                                                                                                      |
| TargetBreach       | Cycle, response/resolution type, detected time, applicable deadline; unique `(cycle_id, target_type)`.                                                                                                                          |
| EscalationDelivery | Cycle, target type, team, recipient; unique tuple prevents repeat delivery to the same recipient.                                                                                                                               |
| Notification       | Recipient, event key, ticket reference, generic type, created/read time; unique `(recipient_id, event_key)`.                                                                                                                    |
| OutboxJob          | Event key, type, payload, attempt count, next attempt, lease expiry, completion/error state.                                                                                                                                    |
| IdempotencyRecord  | Actor, route, key, request hash, result reference/status, created/expiry time; unique `(actor_id, route, key)`.                                                                                                                 |

Index ticket queue fields beginning with team, requester lists beginning with requester, comment/event timelines by ticket and timestamp/ID, and unresolved-cycle deadlines for timer scans. Keep source event values sufficient to audit deadline changes. Validate query plans with the pilot dataset before adding further indexes.

## 6. API Contract

Expose JSON under `/api/v1` using authenticated, same-origin sessions. Establish sessions through the selected identity provider; use secure, HTTP-only cookies and protect mutations against cross-site request forgery. Do not accept client-supplied requester or audit actor identities.

| Method and path                                                                                | Command or response                                                                                                   |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `POST /tickets`                                                                                | Body: subject, description, category ID, priority. Return `201` with ticket ID, reference, version, and location.     |
| `GET /tickets`                                                                                 | Authorized, cursor-paginated queue with documented filters and sort.                                                  |
| `GET /tickets/{id}`                                                                            | Authorized fields, current cycle, version, permitted actions.                                                         |
| `PATCH /tickets/{id}`                                                                          | Lead-only category/priority change with reason; status and ownership use dedicated commands.                          |
| `POST /tickets/{id}/assignment`                                                                | Team ID, owner ID or allowed null, reason; assigning New transitions to Assigned when an owner is supplied.           |
| `POST /tickets/{id}/transitions`                                                               | Action `start`, `resolve`, `close`, or `reopen`, plus required reason/resolution fields.                              |
| `GET /tickets/{id}/timeline`                                                                   | Cursor-paginated events and comments filtered by visibility before pagination.                                        |
| `POST /tickets/{id}/comments`                                                                  | Body and public/internal visibility; optional finalized clean upload IDs.                                             |
| `POST /tickets/{id}/uploads`                                                                   | Start a bounded multipart upload with declared filename, size, type, and intended visibility.                         |
| `POST /uploads/{id}/complete`                                                                  | Verify stored object and start scanning; repeated completion is safe.                                                 |
| `POST /tickets/{id}/attachments`                                                               | Finalize clean uploads onto the original description; comment attachments finalize with comment creation.             |
| `GET /attachments/{id}/download`                                                               | Reauthorize ticket and parent visibility, verify clean state, stream attachment.                                      |
| `GET /notifications`, `POST /notifications/{id}/read`                                          | Recipient-only list and idempotent mark-read action; suppress ticket details after access loss.                       |
| `GET /reports/tickets`                                                                         | Lead-authorized team scope, interval, outcome filters, counts, and timing metrics.                                    |
| `GET /directory/teams`, `GET /directory/teams/{id}/assignees`                                  | Minimal active destination-team and eligible-owner data for authorized assignment controls.                           |
| `GET/POST/PATCH /admin/teams`, `/admin/categories`, `/admin/memberships`, `/admin/role-grants` | Administrator-only configuration resources; use deactivate/revoke commands rather than destructive removal.           |
| `GET/POST /admin/policies`, `GET /admin/audit`                                                 | Inspect/create immutable policy versions, select current policy with version checking, and read configuration events. |

Ticket mutations after creation require `If-Match` with the version from the last read. Return `428` if missing and `412` if stale. Use `400` for malformed requests, `401` for unauthenticated requests, `403` for a forbidden action on a visible resource, `404` for an absent/inaccessible resource, `409` for invalid lifecycle or conflicting idempotency payload, `422` for field validation, and `413` for oversized uploads.

Errors contain a stable code, safe message, optional field errors, and correlation ID. Lists use opaque cursors with a stable ID tie-breaker, default 25 and maximum 100 results. Creation, comment, and transition commands accept `Idempotency-Key`; retain results for at least 24 hours. Concurrent retries commit once; matching retries return the recorded result after rechecking access, and mismatched payloads return `409`. A replay bypasses version rejection only when the original matching command already committed.

Produce an OpenAPI contract, including precise request/response schemas and examples, in G02 before parallel UI and API implementation. The endpoint table defines scope; it does not substitute for the machine-readable contract.

## 7. Reporting Definitions

Report intervals are UTC instants with inclusive start and exclusive end; the interface converts chosen local calendar dates to those bounds. Authorize team scope before aggregation. Use the ticket's current responsible team for all first-release report grouping, including historical tickets, and label this explicitly: transferred tickets move between teams in historical reports.

| Metric                  | Definition                                                                                                                                                                                                                                                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Created volume          | Count tickets created in the interval, grouped by creation date/category/priority as selected.                                                                                                                                                                                                                          |
| Current backlog         | Count tickets currently New, Assigned, or In Progress; display snapshot time separately from the historical interval. Resolved-awaiting-closure is a separate count.                                                                                                                                                    |
| First response duration | First qualifying response minus cycle start, for cycles started in the interval that have a response; show sample size and cycles still awaiting/no staff response separately.                                                                                                                                          |
| Resolution duration     | Resolution time minus cycle start for cycles resolved in the interval. Report initial cycles and reopened cycles separately.                                                                                                                                                                                            |
| Target compliance       | For cycles started in the interval, count each target as met, breached, or pending. Breached includes recorded breaches, currently overdue targets, and response targets ended without staff response. Rate is met divided by met plus breached; pending is excluded. Zero denominator displays “No completed targets.” |
| Reopening rate          | Tickets created in the interval with at least one reopening divided by tickets created in the interval; label as an as-of-now measure that changes with subsequent activity.                                                                                                                                            |

Show median and 90th percentile for timing metrics, plus counts. Show resolution outcomes and allow excluding Duplicate/Cancelled from timing views, with defaults including all outcomes. Do not mix unresolved tickets into duration averages as zero. Use one database snapshot per report response so counts and denominators reconcile.

## 8. Capacity and Operational Baseline

These are provisional engineering test targets to validate with the pilot team: 500 registered users, 50 concurrent active users, 100,000 tickets, and 1,000,000 timeline events. At that dataset and 20 mixed authorized requests per second, target p95 under one second for list/detail and two seconds for mutations, excluding file transfer and external identity-provider latency. Establish a reproducible workload and record results rather than treating these numbers as measured capacity.

Run separate development, staging, and production environments with isolated databases, storage, identity configuration, and secrets. Deploy API and worker from the same versioned artifact; run database migrations as an explicit release step. Use additive migrations first and preserve compatibility with the previous application version during rollout.

Expose liveness and dependency readiness checks. Monitor request errors/latency, database health, oldest pending job, overdue timer-scan age, scan failures, storage failures, and backup completion. Alert when timer processing falls more than five minutes behind or a required backup fails. Keep ticket descriptions, comment bodies, file contents, and session tokens out of operational logs.

Proposed recovery targets are a 24-hour recovery point and four-hour recovery time. Configure daily encrypted database and file backups with 30-day expiry, then prove that referenced attachments and ticket records can be restored consistently in an isolated environment. Operations must accept or revise these targets before the pilot. The runbook covers worker/scanner outages, failed migrations, job replay, access revocation, restore, and release rollback. Restoring a backup requires a separate incident decision because it can discard newer work.

## 9. Implementation Backlog and Dependencies

Estimates are planning ranges in engineering person-days, including implementation and local verification. They exclude external procurement, staffing delays, and pilot elapsed time. They are not calendar commitments; refine after G01 and G02. Product, support, and operations review effort is additional.

| ID  | Deliverable                                                                                        | Depends on | Owner role                            | Effort | Acceptance evidence                                                                                               |
| --- | -------------------------------------------------------------------------------------------------- | ---------- | ------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------- |
| G01 | Record runtime/UI/hosting decisions; name owners; confirm policy and identity/scanner dependencies | —          | Technical lead + product owner        | 2–3    | Decision log, named contacts, runnable local environment.                                                         |
| G02 | Schema/migrations, permission and transition design, OpenAPI schemas, screen flows                 | G01        | Engineering + design                  | 3–5    | Reviewed contracts with valid/invalid examples and migration rehearsal.                                           |
| G03 | Authentication, session handling, role/team authorization, configuration bootstrap                 | G02        | Engineering                           | 3–5    | Role matrix tests pass; initial administrator/intake team bootstrapped without self-service privilege escalation. |
| G04 | Intake, references, detail, queues, filtering, idempotent creation                                 | G03        | Engineering                           | 4–6    | Requester submits/retries once and sees only own tickets; team queues filter before pagination.                   |
| G05 | Assignment, transfer, lifecycle, version conflicts, cycles and audit                               | G04        | Engineering                           | 4–6    | Transition matrix, stale-write, transfer-access, and reopening tests pass.                                        |
| G06 | Public/internal communication, file quarantine/scanning/download controls                          | G05        | Engineering                           | 4–6    | Visibility and direct-download tests pass; rejected/unscanned files remain inaccessible.                          |
| G07 | Outbox, notifications, deadlines, breach detection, auto-close jobs                                | G05        | Engineering                           | 3–5    | Clock-controlled timing tests and worker retry/concurrency tests pass.                                            |
| G08 | Administrative screens and reports                                                                 | G06, G07   | Engineering + support lead            | 3–5    | Configuration invariants hold; report fixtures reconcile with ticket histories.                                   |
| G09 | Integrated access, accessibility, workload, deployment and recovery validation                     | G08        | Engineering + quality + operations    | 4–6    | Release-candidate evidence meets section 10; restore and rollback rehearsed.                                      |
| G10 | Pilot support, fixes, training and launch review                                                   | G09        | Product owner + support + engineering | 2–4    | Pilot scorecard and owned follow-ups; launch decision recorded.                                                   |

Total indicative engineering effort: 32–51 person-days. G06 and G07 may proceed concurrently after G05 if staffing permits. A candidate pilot lasts ten business days, with its start scheduled after G09 passes. Re-estimate if dependencies, feature scope, or staffing assumptions change.

## 10. Verification and Acceptance Matrix

| ID  | Scenario                                                                                                             | Required result                                                                                                                     |
| --- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| A01 | Retry ticket creation and comment submission with matching and mismatched keys, including simultaneous requests      | One committed result for matching requests; mismatched payload rejected; no duplicate event or notification.                        |
| A02 | Use requester, agent, lead, and admin-only accounts against lists, detail, timeline, files, reports, and directory   | Policy matrix enforced server-side; no internal-note bodies, metadata, counts, or attachment access leak.                           |
| A03 | Exercise every permitted transition and representative forbidden transitions                                         | Required owner/reason/resolution enforced; closed content immutable; original events retained across cycles.                        |
| A04 | Race reassignment, resolution, auto-close, and reopening against the same version                                    | One winning mutation; stale mutation rejected or safely skipped; no lost update or inconsistent cycle.                              |
| A05 | First response at deadline, one instant after deadline, no staff response, priority changes, and repeated reopenings | Boundary rules and policy snapshots produce expected deadlines, breaches, and separate cycle metrics.                               |
| A06 | Stop workers, retry jobs, transfer overdue work, and recover processing                                              | Tickets stay durable; alerts deduplicate; destination leads receive escalation; monitoring shows the outage.                        |
| A07 | Upload spoofed types, oversize files, pending/failed scans, guessed object IDs, and orphan uploads                   | Content rejected or quarantined; access checks hold; expired orphan objects removed.                                                |
| A08 | Compare a fixed report dataset containing open, resolved, cancelled, duplicate, transferred, and reopened tickets    | Counts, cohorts, percentiles, compliance, zero denominators, and team attribution match documented formulas.                        |
| A09 | Complete requester and support flows with keyboard-only interaction and assistive-technology checks                  | Controls have labels, focus is usable, errors announced, and public/internal mode is clear.                                         |
| A10 | Run agreed mixed workload on seeded data; restore backup and roll back a staged application release                  | Recorded performance meets accepted baseline; restore meets accepted recovery targets; previous version works with migrated schema. |

Use domain tests for invariants and target arithmetic, integration tests with the real database for transactions/access/idempotency, and a small end-to-end suite for submission-to-closure and reopening. Each backlog item supplies its own relevant evidence; G09 combines it with operational and interface checks.

## 11. Pilot and Launch Gates

Before pilot: all A01–A10 checks pass, no unresolved defects causing data loss or unauthorized access remain, named support and operational owners accept the runbook, and participants receive role-specific guidance.

Pilot targets are at least 20 representative real tickets or scripted equivalents if volume is low; at least 90% of routine tickets tracked end to end without a parallel spreadsheet; all sampled tickets have correct ownership and auditable transitions; all sampled reports reconcile; and at least four of five representative participants complete submission or resolution tasks without assistance. Record scripted and real activity separately. The support lead reviews service-target feasibility rather than assuming the proposed targets are staffed.

Launch requires product-owner acceptance of the scorecard, operations acceptance of monitoring/recovery, an approved retention procedure, confirmed identity and scanner services, no unresolved critical/high defects, and a scheduled rollback owner. Lesser issues require an owner and due date. Release first to the pilot team, observe for two business days, then expand by team with a pause if access, data integrity, or recovery checks fail.

## 12. Change and Release Procedure

Keep database migrations, API contracts, and policy versions in review alongside code. A release includes automated checks, staging smoke tests, backup verification, an explicit migration step, API rollout, worker rollout, and post-deploy ticket/queue/job checks. Roll back the application to the previous compatible artifact if checks fail; do not automatically reverse data migrations or restore the database.

Maintain Bronze as the relevant source cache and Silver as the current application vision. Move no-longer-applicable Bronze documents into `bronze/archive/` with an archive reason and replacement link where available. Keep implementation progress, evidence, and deviations in the companion implementation status document aligned with this desired baseline. Record accepted changes to this baseline with date, owner, rationale, affected requirements, and estimate impact. A scope addition requires updating acceptance criteria and the backlog before scheduling it.

## 13. Definition of Done

A work item is complete when its acceptance evidence passes, authorization and failure behavior are verified where relevant, schema/contracts remain consistent, operational impacts are documented, and a reviewer accepts the result. The project is complete when initial-release scope is delivered, launch gates pass, ongoing ownership is accepted, and deferred work has an explicit backlog destination.

## 14. Remaining Environment and Ownership Decisions

These decisions require organizational facts unavailable in the source documents. Proposed policy defaults above allow review and implementation planning without inventing those facts.

| Decision                                                                             | Responsible role               | Due                                           | Default or consequence                                                                          |
| ------------------------------------------------------------------------------------ | ------------------------------ | --------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Name product owner, technical lead, support lead, operations owner, and pilot team   | Project sponsor                | G01                                           | Role placeholders cannot substitute for accountable launch owners.                              |
| Accept lifecycle, permissions, target durations, and pilot criteria                  | Product owner + support lead   | End of G01                                    | Use this baseline for development; changes require estimate review.                             |
| Choose runtime/UI framework and hosting; confirm budget and expected workload        | Technical lead + operations    | End of G01                                    | Keep the modular monolith and documented interfaces; deployment work waits for provider choice. |
| Confirm identity-provider integration, group provisioning, and first-admin bootstrap | Identity owner                 | Before G03 acceptance                         | Local test identities permitted only in isolated development/test.                              |
| Confirm private storage, scanner service, backup access, and recovery targets        | Operations                     | Before G06 acceptance; recovery proven in G09 | Unscanned files stay unavailable; no pilot with unproven recovery.                              |
| Approve retention, exceptional deletion, and backup expiry                           | Organizational data owner      | Before production launch                      | Pilot retention hold remains in effect; broad launch waits for an approved procedure.           |
| Assign named engineers and translate effort ranges into calendar dates               | Technical lead + project owner | After G02                                     | Estimates remain person-days until staffing is known.                                           |

Implementation starts with G01 and G02. Their outputs finalize the environment-specific choices and convert the baseline into a scheduled engineering backlog.
