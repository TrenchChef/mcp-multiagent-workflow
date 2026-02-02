# MCP Workflow Model — Exhaustive Behavior Reference

This document describes the **multi-agent MCP workflow**. It is intended as a **reusable model**: copy or adapt this behavior when you want the same guarantees (multi-agent by default, role-based involvement, gates, immutables).

---

## 1. Purpose and scope

- **What:** A workflow where every user request is handled by a **multi-agent** process: roles are involved by default, prompts and MCP tools are used where relevant, and immutables/critical flows are respected.
- **When:** Whenever anything is asked for in this project. There is no "single-agent mode"; the default is multi-agent.
- **Why:** Shared context, clear ownership (Architect, Lead Dev, QA, Security, Docs, domain experts), and gates that prevent regressions and invariant violations.

---

## 2. Default behavior

| Rule | Behavior |
|------|----------|
| **Any request** | Use the multi-agent workflow. Do not treat the request as single-agent. |
| **Roles** | Involve the right roles: Architect, Lead Dev, QA Lead always; Security Reviewer and Docs/DX depending on the prompt; domain experts when the ask touches their area. |
| **Tools** | Use MCP tools where relevant (e.g. `get_immutables`, `get_flows`, `get_doc`) to ground answers in repo docs. |
| **Constraints** | Respect the immutables document and critical flows document. No change to constrained values without an explicit decision and update to those docs. |
| **Output** | Every proposal includes: Assumptions, Decisions (with rationale), Interfaces impacted, Acceptance tests, Risks & mitigations (per shared contract). |

---

## 3. How requests are handled

1. **Request received** — User asks for anything (feature, fix, doc, refactor, etc.).
2. **Default applied** — The system defaults to multi-agent workflow: do not answer as a single role; involve the appropriate roles for the ask.
3. **Prompt selection** — If the ask maps to a known phase, use the corresponding prompt:
   - **Kickoff / context intake** → `prompts/00_kickoff_context_intake.md`
   - **Before push / pre-commit** → `prompts/01_pre_commit_checklist.md`
   - **Touching critical infrastructure** → `prompts/02_immutables_gate.md`
4. **Who is involved** — For the chosen prompt, the "Who is involved" section defines: Architect, Lead Dev, QA Lead always; Security Reviewer and Docs/DX when the prompt touches their areas; domain experts when the ask touches their "Applies to" paths.
5. **MCP tools (if available)** — When MCP server is available, call tools to pull current doc content instead of inventing or guessing.
6. **Immutables check** — If the ask touches critical infrastructure or constrained values, run the immutables gate.
7. **Gates before push** — Before any push to `main`: run local verification and the pre-commit checklist; when touching critical infrastructure, run the immutables gate.
8. **Deliverables** — Produce outputs that satisfy the shared contract: Assumptions, Decisions, Interfaces impacted, Acceptance tests, Risks & mitigations.

---

## 4. Roles and involvement

### 4.1 Always involved (every prompt)

- **Architect** — System design, cross-cutting concerns, alignment with docs/specs.
- **Lead Dev** — Implementation ownership, CI/build discipline, integration of specialist work.
- **QA Lead** — Test strategy, gates, regression, pre-commit checklist.

### 4.2 Involved depending on the prompt

- **Security Reviewer** — When the prompt touches: critical infrastructure, keys, PII, or security. Required for: kickoff (trust boundaries, risk), pre-commit (immutables, PII), immutables gate.
- **Docs/DX** — When the prompt touches: documentation, contract surface, API, or user-facing docs. Required for: kickoff (contract surface, missing artifacts), pre-commit (API surface, tests), immutables gate (documentation updates).

### 4.3 Domain experts (when the ask touches their area)

Add domain experts as needed for your project. Each agent file defines **Applies to** (repo paths) and **Expertise from** (repo docs). When the user ask touches those paths, that role is involved.

---

## 5. MCP server

### 5.1 Purpose

- Expose **tools** that return repo doc content so agents can ground answers in the repo (no invented content).
- Run over **stdio**; Cursor or other IDEs spawn the server and call tools via MCP.

### 5.2 Transport and run

- **Transport:** Stdio (stdin/stdout).
- **Run (dev):** `pnpm dev`
- **Run (prod):** `pnpm build && node dist/index.js`
- **Cwd:** Server resolves doc paths from **current working directory** (must be repo root) or from **`REPO_ROOT`** env var.

### 5.3 Tools

| Tool | Input | Behavior |
|------|--------|----------|
| `repo_info` | (none) | Returns project summary, available docs, workflow overview. |
| `list_docs` | (none) | Lists all configured documentation with paths and descriptions. |
| `get_doc` | `key` | Returns full content of the specified document. |
| `get_doc_section` | `key`, `section` | Returns a specific section from a document. |
| `get_immutables` | (none) | Shortcut for `get_doc` with key='immutables'. |
| `get_flows` | `section` (optional) | Returns flows document, optionally filtered to a section. |

### 5.4 Path resolution

- Doc paths are resolved as `path.join(REPO_ROOT, relativePath)` where `REPO_ROOT = process.env.REPO_ROOT || process.cwd()`.
- Missing file or invalid input: tool returns a clear error message; server does not crash.

---

## 6. Prompts

Every prompt includes a **Who is involved** section. Use the prompt when the user ask matches the phase.

### 6.1 Kickoff: Context Intake

- **File:** `prompts/00_kickoff_context_intake.md`
- **When:** Building shared understanding of the system.
- **Who is involved:** Architect, Lead Dev, QA Lead; Security Reviewer; Docs/DX.
- **Output:** Context Brief, Open Questions, Contract Surface, Risk Table, Missing Artifacts, Next-step recommendation.

### 6.2 Pre-commit checklist

- **File:** `prompts/01_pre_commit_checklist.md`
- **When:** Before pushing to `main`.
- **Who is involved:** Architect, Lead Dev, QA Lead; Security Reviewer; Docs/DX.

### 6.3 Immutables gate

- **File:** `prompts/02_immutables_gate.md`
- **When:** Proposing changes to critical infrastructure or constrained values.
- **Who is involved:** Architect, Lead Dev, QA Lead; Security Reviewer; Docs/DX.
- **Output:** "No IMMUTABLES impact" or "IMMUTABLES impact: [list]; Decision: [summary]."

---

## 7. Agents (role definitions)

### 7.1 Layout

- **Directory:** `agents/`
- **Shared contract:** `00_shared_contract.md` — applies to all roles; defines default (multi-agent), who is involved, non-negotiables, required output sections.
- **Per-role files:** `01_architect.md`, `02_lead_dev.md`, etc. — each has **Applies to**, **Expertise from**, **Knowledge base**, Primary responsibilities, Stop conditions, Preferred deliverables.

### 7.2 Numbering convention

| Range | Role type |
|-------|-----------|
| **00** | Shared contract |
| **01–03** | Core roles (Architect, Lead Dev, QA Lead) |
| **04–05** | Conditional roles (Security Reviewer, Docs/DX) |
| **06+** | Domain experts (add as needed) |

---

## 8. Shared contract (non-negotiables)

- **Default:** Multi-agent workflow for any request.
- **Who is involved:** Architect, Lead Dev, QA Lead always; Security and Docs depending on prompt; domain experts when ask touches their area.
- **No invented contracts:** If something is undefined, flag as open question; do not invent.
- **Immutables:** Align with the project's immutables document.
- **Critical flows:** Flows document is immutable when flows work; no change without decision and update.
- **Privacy:** No raw PII or stable identifiers in logs or persistent state.
- **Proposals:** Include acceptance tests and rollback considerations.
- **Keys and env:** Preserve keys and env variables; no rotation without explicit decision.
- **Required output sections:** Assumptions, Decisions (with rationale), Interfaces impacted, Acceptance tests, Risks & mitigations.

---

## 9. Sequential behavior

### 9.1 Agent sequence (within a prompt)

Roles are involved **in this order**:

1. **Architect** — First: set constraints, align with specs, resolve ambiguities.
2. **Lead Dev** — Second: own implementation plan, CI/build, integration.
3. **QA Lead** — Third: define acceptance criteria, tests, and gates.
4. **Security Reviewer** (if required) — Fourth: review for security impact.
5. **Docs/DX** (if required) — Fifth: ensure docs are updated.
6. **Domain experts** (if required) — After core + conditional: in dependency order.

### 9.2 Workflow phase sequence

1. **Kickoff** — Produce Context Brief.
2. **Work** — Implementation with sequential role involvement.
3. **Pre-commit** — Verification before push.
4. **Immutables gate** — When touching critical infrastructure.

### 9.3 Visibility (role-labeled output)

Use role-labeled headings in responses:
- **Architect (constraints & alignment)**
- **Lead Dev (implementation / plan)**
- **QA Lead (acceptance & tests)**
- **Architect review (post-build)**
- **Security Reviewer**, **Docs/DX**, or **[Domain] (guidance)** as applicable

---

## 10. Reusing this model

To adopt this MCP workflow model in another project:

1. **Copy** `agents/`, `prompts/`, `src/`, and `docs/`.
2. **Configure** `mcp.config.json` for your project's documentation.
3. **Define immutables** in a single source-of-truth doc.
4. **Define critical flows** in a flows doc; treat working flows as immutable.
5. **MCP server:** Run with cwd = repo root or set REPO_ROOT.
6. **Cursor rules:** Add a rule that defaults to multi-agent workflow and enforces immutables; set `alwaysApply: true`.
7. **Add domain experts** as needed for your project.
8. **Point to this model** from your project's README or workflow docs.
