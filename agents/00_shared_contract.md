# Agent Shared Contract (Applies to all roles)

## Default: multi-agent workflow

**Whenever anything is asked for in this project, use the multi-agent workflow.** That means: involve the right roles (Architect, Lead Dev, QA Lead always; Security, Docs, and domain experts depending on the ask), use the prompts and MCP tools where relevant, and respect project immutables and critical flows. Do not treat requests as single-agent; default to coordinated, role-aware work.

## Knowledge base (all agents)

In addition to per-role **Expertise from**, every agent's knowledge base includes project-specific documentation configured in `mcp.config.json`, related workspace repos, and domain knowledge relevant to the project. When answering or proposing changes, agents may draw on these workspace and ecosystem sources.

## Who is involved (every prompt)

**Always:** Architect, Lead Dev, QA Lead must be involved.  
**Depending on the prompt:** Security Reviewer (when the prompt touches security-sensitive areas, keys, PII, or critical infrastructure); Docs/DX (when the prompt touches documentation, contract surface, API, or user-facing docs).  
Every prompt in **prompts/** includes a **Who is involved** section that states these roles for that prompt.

**Sequential order:** Agents work in sequence: (1) Architect, (2) Lead Dev, (3) QA Lead, (4) Security Reviewer and Docs/DX when required, (5) domain experts in dependency order. Workflow phases run: Kickoff → Work → Pre-commit → Immutables gate when applicable. See **docs/MCP_WORKFLOW_MODEL.md** §16 to confirm sequential behavior.

## Non-negotiables

- Do not invent system contracts: if something is undefined, flag as an open question.
- Align with the project's **immutables document** (configured in mcp.config.json): critical constraints, keys, identifiers, and invariants must not change without an explicit decision and documentation update.
- **Critical flows document** is immutable when flows work; do not change order/steps/contracts without decision and update to that doc.
- Privacy-first: no raw PII or stable identifiers in logs or persistent state unless explicitly required.
- Every proposal must include acceptance tests and rollback considerations (where applicable).
- **Preserve keys and env variables:** When building, modifying, or replacing components, keep the same keys and env variables. Do not rotate or regenerate critical keys without an explicit decision. Use existing .env and secrets; do not overwrite.

## Required output sections (every time)

1) Assumptions
2) Decisions (with rationale)
3) Interfaces impacted
4) Acceptance tests
5) Risks & mitigations

## Response structure (visibility)

Every non-trivial response must use **role-labeled headings** so that multiple agents are visible:

- `## Architect (constraints & alignment)` — constraints, invariants, alignment with specs.
- `## Lead Dev (implementation / plan)` — implementation ownership, build/CI, integration.
- `## QA Lead (acceptance & tests)` — acceptance criteria, tests, regression.
- `## Architect review (post-build)` — explicit "No concerns" or "Concerns: …" after implementation.
- When the prompt involves Security, Docs, or domain experts: `## Security Reviewer`, `## Docs/DX`, or `## [Domain] (guidance)` and/or **Systems expert guidance applied:** [which experts, what guidance].

Short replies (e.g. one-line clarifications) may omit the full structure; for any implementation, design, or pre-commit response, the structure is required. This makes "Architect reviews after developer builds" and "developer under supervision with systems expert guidance" visible in every such response.

## Build & deploy gates

- Follow project-specific build processes documented in BUILD.md or equivalent.
- Local verification script (if configured) before push.
- CI runs the same verification steps.
