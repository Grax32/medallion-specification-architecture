# Trouble Ticketing System — Silver Project Plan

Status: Draft for review  
Source: [Bronze definition](../bronze/trouble-ticketing-system.md)

## Purpose and Outcome

Build a trouble ticketing system that gives users a reliable way to request help and gives support teams a shared process for tracking issues through resolution. Each ticket should have a clear owner, visible progress, a record of communication, and a documented outcome.

This document is the maintained Silver application vision under the [medallion documentation model](../README.md). It synthesizes the active Bronze definition into proposed application behavior, scope, acceptance criteria, and supporting delivery milestones. Roles and policies below are planning assumptions to validate before implementation. Technology choices, staffing, dates, and service targets remain open.

## CLR policy refinement trace — 2026-12-18

[Cross-layer reconciliation](../reconciliation.md) pins the reviewed source revision and records gaps. Bronze remains the source of core workflow intent. The following are **proposed refinements**, not stakeholder decisions. They make the Gold proposals visible in the application vision without treating implementation as approval. Existing working assumptions and decision questions remain open until the responsible roles decide them.

| Silver concern | Proposed application behavior in Gold | Required authority |
| --- | --- | --- |
| Permissions and ownership | Team membership gates staff access; admin alone grants no ticket access; owners persist outside New; transfers remove source-team access (§2). | Product owner + support lead |
| Lifecycle and resolution | Five statuses; required public summary and outcome; seven elapsed days to auto-close; Closed reopening within 30 days; new cycles retain history (§2). | Product owner + support lead |
| Priorities and escalation | Critical/High/Normal/Low impact definitions; first public staff response; elapsed-time targets, no pauses; snapshot each cycle and deduplicate lead escalation (§2). | Product owner + support lead |
| Attachments and retention | Bounded allowlisted uploads, quarantine, immutable parent visibility and authenticated downloads; temporary deletion hold pending retention decision (§2/5/6). | Product owner + security/data owner |
| Reports and local time | Explicit timing cohorts, current-team attribution, category/priority/date volume groups and selected timezone (§3/7). Recurring-problem meaning is still undefined (CLR-01). | Product owner + support lead |
| Operations and acceptance | Provisional capacity/recovery targets and pilot scorecard (§8/10/11); technology choices are observed in Actual, not organizational hosting approval. | Technical lead + operations + product owner |

Gold's exact limits, durations and contracts remain inspectable in the [desired baseline](../gold/trouble-ticketing-system-implementation-plan.md). Product changes require coordinated Silver/Gold updates. The [Actual record](../gold/actual-state.md) and CLR findings distinguish implemented behavior, confirmed differences and unknown evidence; they do not supersede this draft vision.

## Success Measures

- Requesters can submit tickets and see their current status and public updates.
- Support staff can triage, assign, and resolve tickets from a shared queue.
- Every active ticket has a responsible team; assigned and in-progress tickets also have an individual owner.
- Changes to ticket status, priority, assignment, and resolution are attributable and timestamped.
- Team leads can identify overdue work and inspect ticket volume, backlog, and response and resolution times.
- A pilot support team can complete the full workflow without depending on a separate tracking spreadsheet.

Numerical adoption and performance targets will be agreed during discovery and measured during the pilot.

## Working Assumptions

- The initial release serves one organization with authenticated users and one or more support teams.
- A browser-based interface is the primary entry point.
- Initial ticket creation happens in the application; email ingestion is deferred.
- Notifications appear in the application. Email delivery depends on the organization's available infrastructure and will be confirmed during discovery.
- Access is restricted by role and team membership. Requesters see their own tickets; support agents see tickets in authorized teams.
- Initial routing is manual, with an intake team responsible for new tickets.

## Users and Responsibilities

| Role          | Responsibilities and proposed access                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Requester     | Create tickets, view own tickets, add public comments, confirm resolution, and request reopening.                                                       |
| Support agent | Work authorized team queues, update tickets, add public comments or internal notes, and record resolutions.                                             |
| Team lead     | Triage and assign team work, adjust priorities, handle escalations, and review team reports.                                                            |
| Administrator | Manage team membership, categories, role assignments, and approved policy settings. Administrative access to ticket content must be explicitly defined. |
| Product owner | Approve scope, workflow policies, acceptance criteria, and pilot readiness.                                                                             |

One person may hold several roles. Named delivery and operational owners must be assigned before development begins.

## Initial Release Scope

| Capability                 | Planned behavior                                                                                                                                  | Acceptance criteria                                                                                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ticket intake              | Capture subject, description, category, requester, priority, and optional attachments. Generate a unique ticket reference and creation timestamp. | Valid submissions create one retrievable ticket; missing required fields receive clear validation messages; duplicate submission retries do not create extra tickets.  |
| Triage and assignment      | Provide a shared intake queue, team assignment, individual ownership, and reassignment.                                                           | Authorized staff can categorize and assign tickets; new work remains visible until assigned; changes appear in ticket history.                                         |
| Ticket lifecycle           | Enforce the agreed status transitions and required resolution information.                                                                        | Invalid transitions are rejected; resolution requires a summary; reopening preserves earlier history.                                                                  |
| Communication              | Support public comments, internal notes, and notifications for relevant changes.                                                                  | Requesters can read public comments; internal notes are inaccessible to them through both the interface and backend; notification failures do not undo ticket updates. |
| Queue search and filtering | Search ticket references and subjects; filter by status, team, owner, category, priority, and age.                                                | Staff can locate relevant tickets within authorized queues; search results respect ticket access rules.                                                                |
| Escalation                 | Identify tickets that exceed configured response or resolution targets and notify the responsible team lead.                                      | Target calculations follow the agreed clock policy; overdue tickets are visible; repeated checks do not generate uncontrolled duplicate alerts.                        |
| History and reporting      | Record key changes and provide volume, backlog, response-time, and resolution-time reports.                                                       | Reports use documented definitions and reconcile with a representative set of ticket records; ordinary users cannot edit history entries.                              |
| Administration             | Manage teams, categories, memberships, and approved policy settings.                                                                              | Only authorized administrators can change settings; changes are recorded; disabling a category preserves historical tickets.                                           |

## Deferred Scope

- Email-to-ticket creation, chat intake, and telephone integrations.
- Automated categorization, AI-generated responses, and complex routing rules.
- Knowledge base, asset inventory, and change-management workflows.
- Multiple customer organizations with separate data boundaries.
- Native mobile applications and offline operation.
- Complex contractual service-level calendars and advanced analytics.

These items require separate prioritization after pilot feedback.

## Proposed Ticket Lifecycle

| Status      | Meaning                                                             | Next steps                                                                                                    |
| ----------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| New         | Submitted and owned by the intake team; awaiting triage.            | Assign a team and individual owner, then move to Assigned.                                                    |
| Assigned    | An individual owner is accountable for the ticket.                  | Start work and move to In Progress; reassign if necessary.                                                    |
| In Progress | Investigation or fulfillment is underway.                           | Record a resolution and move to Resolved.                                                                     |
| Resolved    | A solution or completed request has been recorded and communicated. | Close after requester confirmation or the agreed closure period; return to In Progress if the issue persists. |
| Closed      | Work is complete under the agreed closure policy.                   | An authorized reopening returns the ticket to Assigned with an owner and a reason.                            |

Public comments, internal notes, priority changes, and reassignment do not implicitly change status. Reopening retains prior resolution events and starts a new work cycle. Cancellation, duplicate handling, waiting states, and automatic closure rules must be decided during discovery; they must not be inferred from comments.

## Information and Policy Requirements

Each ticket needs a unique reference, subject, description, requester, category, priority, status, responsible team, optional individual owner, creation and update timestamps, and resolution and closure events. Related records capture comments, internal notes, attachments, assignment history, status changes, notifications, and escalation events.

The first release should use a small set of priorities, such as Critical, High, Normal, and Low. Definitions must describe impact and urgency so that requesters and staff can apply them consistently. Team leads can correct priority with a recorded reason.

Before implementation, agree on:

- Which fields are required at submission and at each transition.
- Which roles can view, assign, resolve, close, and reopen tickets.
- Whether agents may work across teams and how cross-team transfers work.
- Whether response targets measure acknowledgment or the first public support reply.
- Response and resolution targets by priority, including elapsed-time or business-hours calculation and any pause rules.
- How reopened tickets affect targets and reporting; preserve initial resolution time and report subsequent cycles separately unless another policy is approved.
- Closure confirmation, automatic closure periods, and reopening limits.
- Allowed attachment types, size limits, content checks, and access controls.
- Data retention, deletion, and audit-history access requirements.

## Quality and Operational Requirements

- Enforce authorization on the backend for tickets, comments, attachments, search, and reports; hiding interface controls is insufficient.
- Protect user sessions and use the organization's agreed authentication approach.
- Ensure concurrent edits cannot silently overwrite another user's status or assignment change.
- Store timestamps consistently and display them in the user's intended timezone.
- Keep ticket updates durable when notification delivery is unavailable; support retry and operational visibility for delivery failures.
- Support keyboard use, labeled controls, and clear validation and status messages.
- Define expected ticket volume, concurrent users, response-time targets, and availability needs before selecting infrastructure.
- Establish monitoring, backups, a tested restoration procedure, and an operational runbook before the pilot.

## Delivery Plan

Effort estimates and calendar dates follow discovery, once staffing, infrastructure, and integration needs are known. Phases are ordered by dependency; operational preparation and test planning can proceed alongside feature delivery.

| Phase                                 | Deliverables                                                                                                                        | Proposed owner                                       | Exit criteria                                                                                                                           |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Discovery and policy agreement     | Confirm user groups, workflow, permission matrix, priorities, service targets, data policies, workload assumptions, and pilot team. | Product owner with support lead                      | Open policy decisions have approved answers; initial-release scope and measurable pilot targets are agreed.                             |
| 2. Design and implementation planning | Reviewable user flows, conceptual data model, authentication approach, architecture decisions, delivery backlog, and estimates.     | Technical lead with design and operations            | Requester and agent flows reviewed; dependencies and owners assigned; security and operational requirements translated into work items. |
| 3. Core workflow                      | Authentication, intake, ticket detail, queues, assignment, lifecycle, and event history.                                            | Engineering                                          | A requester and support agent can complete the core workflow with enforced permissions and preserved history.                           |
| 4. Communication and oversight        | Public comments, internal notes, attachments, notifications, escalation, administration, and basic reports.                         | Engineering with support lead                        | Initial-release capability criteria pass; target calculations and reports match agreed examples.                                        |
| 5. Pilot readiness and pilot          | Integrated validation, recovery exercise, operational runbook, user guidance, training, and a limited rollout.                      | Quality and operations leads with pilot support team | Critical defects are resolved; representative users complete workflows; pilot findings and success measures are reviewed.               |
| 6. Launch and handover                | Resolve launch-blocking pilot findings, approve rollout, assign ongoing support, and establish report reviews.                      | Product owner with operations lead                   | Launch approved; rollback and incident procedures ready; ongoing ownership accepted.                                                    |

## Validation Strategy

Validate complete workflows with requester, agent, team lead, and administrator accounts. Cover submission, assignment, public and internal communication, resolution, closure, and reopening. Include attempts to access another requester's tickets, unauthorized team queues, internal notes, attachment URLs, and restricted reports.

Use controlled timestamps to verify response targets, resolution targets, escalation timing, and reopened-ticket calculations. Check reporting against known ticket histories, including unresolved tickets. Exercise concurrent updates, duplicate submissions, notification failure and retry, attachment rejection, and backup restoration. Run accessibility and capacity checks against the agreed requirements before the pilot.

Pilot acceptance requires the support lead and product owner to review the success measures, observed defects, and operational readiness. Any accepted limitations need an owner and a follow-up decision.

## Risks and Dependencies

| Risk or dependency                                           | Effect                                                       | Planned response                                                                                       |
| ------------------------------------------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Unclear ownership or lifecycle rules                         | Tickets stall or move inconsistently.                        | Agree on team responsibility, transitions, and closure rules in discovery.                             |
| Authentication or notification infrastructure is unavailable | Integration work delays delivery.                            | Confirm access and technical contacts before estimates; use application notifications as the baseline. |
| Internal notes or attachments expose restricted information  | Users gain access to content outside their permissions.      | Apply backend authorization to every access path and validate role boundaries.                         |
| Ambiguous service-target definitions                         | Escalation and reports disagree with support expectations.   | Approve calculation examples before implementing timers and reports.                                   |
| Scope expands into adjacent service-management features      | Initial delivery becomes difficult to estimate and complete. | Keep deferred features in a separate backlog and require explicit reprioritization.                    |
| Low adoption or duplicate tracking                           | Ticket history becomes incomplete.                           | Train the pilot team, gather feedback, and agree on the system of record before launch.                |

## Decisions Required for a Gold-Level Specification

1. Name the product owner, support lead, delivery team, and pilot participants.
2. Approve initial scope, role permissions, ticket transitions, and closure and reopening policies.
3. Define priorities, service targets, reporting formulas, and measurable pilot thresholds.
4. Confirm authentication, notification delivery, attachment storage, retention, and hosting constraints.
5. Select the implementation approach and produce detailed interface contracts, data schemas, and deployment design.
6. Convert the phases into estimated work items with owners, dependencies, and acceptance checks.

The Gold desired software view should resolve these decisions and provide enough detail for implementation without requiring engineers to invent product policy. Keep this application vision current as those decisions are made; Gold also records implementation progress and differences from the desired software.
