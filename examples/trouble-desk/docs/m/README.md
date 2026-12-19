# Medallion documentation model

Drop a feature description into Bronze, refine it through Silver and Gold, then implement it. The layers turn rough intent into application behavior, concrete software changes, and verified delivery. They remain maintained views of the same project; refining a feature does not automatically obsolete its source.

| View   | Purpose                            | Contents                                                                                                                                                                                                                    |
| ------ | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bronze | Valid but unsharpened project view | A cache of relevant specifications, documentation, research, and rough requirements. Sources can overlap or leave questions unresolved; their relevance and uncertainty should be clear.                                    |
| Silver | Fairly detailed application vision | A coherent description of users, capabilities, workflows, permissions, application behavior, and constraints, synthesized from active Bronze material. Mark assumptions and unresolved product decisions explicitly.        |
| Gold   | View of the software               | Concrete behavior, architecture, data and interface contracts, operational requirements, and implementation evidence. Distinguish desired behavior from implemented behavior and show progress toward the desired software. |

## Feature delivery workflow

1. **Capture in Bronze.** Add the rough feature description and any relevant supporting specifications or documentation. Capture the problem, desired outcome, and known constraints without requiring a polished specification.
2. **Refine in Silver.** Integrate the feature into the application vision: who uses it, how it behaves, how it affects existing workflows, and what observable outcomes satisfy the request. Resolve ambiguities that affect behavior and make remaining questions explicit. Link back to the Bronze source.
3. **Specify in Gold.** Translate that behavior into concrete software changes, affected components, data and interface contracts, dependencies, implementation work, and verification criteria. Link back to Silver and record the feature's current implementation progress alongside its desired state.
4. **Implement and verify.** Make the software changes against Gold, verify the intended behavior, and update progress with evidence, remaining gaps, and any implementation differences. Feed product changes back into Silver and technical decisions into Gold so the views stay aligned.

Apply this path to individual features as the application evolves; it does not require rewriting the entire project's documentation for each change. Preserve traceability from the Bronze request through Silver behavior and Gold work to the resulting software and evidence. A feature is delivered when the intended behavior is implemented and its verification criteria are met, rather than when its documents have been written.

## Regular reconciliation and remediation

The medallion process includes recurring comparison and remediation between adjacent layers, not just initial refinement. Run these reviews as features enter or change, during implementation, and at regular project checkpoints. Agree on the checkpoint cadence for the project; this guide does not prescribe a calendar schedule.

| Boundary | Comparison | Corrective output |
| --- | --- | --- |
| Interpretive | Bronze ↔ Silver: preserve source meaning, coverage and uncertainty in both directions. | Clarify intent, correct interpretation, expose unsupported assumptions. |
| Specification | Silver ↔ Gold Desired: specify application behavior with traceable, checkable predicates. | Correct proposals, record unresolved decisions and authorized policy changes. |
| Conformance | Gold Desired ↔ Gold Actual: compare desired predicates with scoped observations. | Record supported matches, confirmed mismatches and unknowns; derive corrective work. |
| Observational | Gold Actual ↔ application: verify the evidence still describes the inspected source/environment. | Refresh observations and revision pins; distinguish static inferences from executed checks. |

For each review, report the differences and their impact, record the remediation and its status against the affected feature or requirement, perform the work, and compare again to verify closure. Documentation gaps require documentation changes; implementation gaps require software changes and verification. Carry unresolved items in Gold progress when they affect delivery rather than treating the comparison report itself as completion.

## Bronze relevance and archive

Keep applicable source documents in `bronze/`. Refining a source into Silver does not make that source obsolete.

Move documents that no longer apply to `bronze/archive/`. Record why each document was archived, when, and its replacement if there is one. Update active links when moving a document. Archived material preserves context but does not define the current project unless explicitly reactivated.

No currently identified Bronze document has been judged inapplicable; the existing rough ticketing definition remains an active source.

## Silver application vision

Silver explains what the application should do in enough detail to review its behavior as a whole. Delivery phases may accompany that vision, but do not replace it. Keep the vision current as product decisions change, and link it to relevant Bronze sources and Gold details.

The current [Silver project plan](silver/trouble-ticketing-system-project-plan.md) contains the initial application vision alongside delivery planning. Its assumptions and open policies remain visible until resolved.

## Gold desired software and progress

Gold includes both the desired software and progress toward it. A desired specification alone is incomplete: readers must be able to distinguish what exists, what differs, what remains to implement, and what has not been verified.

The current files divide those responsibilities:

- [Desired software baseline](gold/trouble-ticketing-system-implementation-plan.md): concrete intended behavior, technical contracts, acceptance checks, and delivery items.
- [Gold Actual](gold/actual-state.md): observed properties, source pins, current check outputs, and evidence limits; kept separate from Desired.
- [Cross-layer reconciliation](reconciliation.md): property traces, all four boundary assessments, stable findings, corrective work, and closure criteria.
- [Implementation status and progress](gold/implementation-status.md): implemented capabilities, validation evidence and its limits, differences from the desired baseline, remaining work, and readiness gates.

Read and maintain these together. Progress belongs to the Gold desired view even when tracked in a companion file. Link status to the affected requirements or work items; a documented deviation does not by itself change the desired behavior or establish acceptance.

When software changes, update the relevant Gold behavior and progress evidence. When the intended application changes, update Silver and the Gold desired baseline together. Reassess Bronze relevance when source information changes; archive only sources that no longer apply. Keep uncertainty, implementation completion, verification, and organizational approval distinct.
