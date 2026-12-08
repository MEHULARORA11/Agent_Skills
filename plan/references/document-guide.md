# Documentation design and quality guide

Start with the user's prompts, requested deliverables, and any applicable project conventions. The prompts can be the complete product brief: a pre-existing README or architecture document is not needed. Use one source of truth for each topic, linked from `docs/README.md` or an existing documentation index. For new projects, include `prd.md`, `architecture.md`, `decisions.md`, `research.md`, and `open-questions.md`; add focused documents only when a topic is substantial enough to benefit from separation. If an existing equivalent already exists, update it in place and link it instead of creating a competing copy.

## Required coverage

**PRD:** purpose/problem, target users, goals and measurable outcomes, assumptions, current state, scope and exclusions, prioritized functional requirements and journeys, acceptance criteria, non-functional requirements, UX and accessibility where relevant, dependencies, risks, rollout and validation. Requirements describe intended behavior and value; keep design choices in the architecture unless the user has mandated them.

**Architecture:** system context, components and ownership, interaction/data flows, interfaces/contracts, relevant data model and storage, deployment environments, security/privacy boundaries, failure modes, observability, scaling and recovery. A diagram is useful only if it clarifies interactions; state proposed vs implemented status. Include migration and compatibility considerations for existing products.

**Decisions:** material choices, alternatives, rationale, constraints, consequences, status and reversal triggers. Identify owner approvals or expert checks without converting routine choices into unnecessary permission requests.

**Research:** dated findings, directly supporting links, comparison of alternatives, evidence quality and gaps, volatile facts to recheck, and claims that remain hypotheses.

**Open questions:** decisions that truly need user or external input, impact, recommended default where appropriate, and when the answer is required. Do not block independent documentation on a nonessential unknown.

Additional documents can address data model, interfaces, domain-specific features, security, UX, operations, delivery roadmap, pricing, or testing. Use one or many PRDs depending on audience, size and change boundaries; a feature PRD must link to the overarching product requirements and should not copy competing requirements.

## Quality checks

- Trace every major user-specified feature and constraint to a requirement or a clearly identified open question; preserve existing IDs and existing user edits.
- Ensure each material requirement has a priority, unambiguous behavior and verifiable outcome; include meaningful negative/error cases where relevant. Avoid false precision when evidence is missing.
- Check that phase labels, pricing, state transitions, names, permissions, data handling, and guarantees agree across documents. Describe reconciliation explicitly when a source conflicts with a recommended decision.
- Check local links and headings, renderable diagrams/fences, and that the index points to the canonical files. Ensure each document has a purpose and no placeholders masquerade as finished work.
- Report what was verified, remaining gaps, and actual tests. Do not present mocked examples, generated code, source claims, or aspirational SLOs as validated production results.
