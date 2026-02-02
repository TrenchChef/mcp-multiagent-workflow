# Multi-Agent Workflow

**Default:** Whenever anything is asked for in this project, use the multi-agent workflow. Involve the right roles, use prompts and MCP tools where relevant, and respect project immutables and critical flows.

This framework uses **MCP (Model Context Protocol)** so AI agents (Cursor, Claude, etc.) can work with shared context, roles, and gates.

## Layout

| Path | Purpose |
|------|--------|
| **src/** | MCP server (TypeScript) |
| **agents/** | Role definitions (shared contract, Architect, Lead Dev, QA, Security, Docs/DX). Each has Applies to, Expertise from, and Knowledge base. |
| **prompts/** | Kickoff context intake, pre-commit checklist, immutables gate |
| **docs/** | Workflow documentation |
| **cursor-rules/** | IDE rule templates |

## Sequential behavior

**Agents work sequentially:** Architect → Lead Dev → QA Lead (always, in that order); then Security and Docs/DX when the prompt requires; then domain experts in dependency order. **Workflow phases** run in order: Kickoff → Work → Pre-commit → Immutables gate (when touching critical infrastructure). See [MCP_WORKFLOW_MODEL.md](MCP_WORKFLOW_MODEL.md) for the full sequence.

## Flow

1. **Kickoff** — Run **prompts/00_kickoff_context_intake.md**. Load immutables, key docs, produce Context Brief.

2. **Before every push to main**
   - Run local verification script (if configured).
   - Use **prompts/01_pre_commit_checklist.md**.
   - When touching critical infrastructure, run **prompts/02_immutables_gate.md**.

## MCP server

- **Run:** `pnpm dev` or `node dist/index.js` after `pnpm build`.
- **Cursor:** Configure MCP server in Cursor settings. Build once so `dist/index.js` exists.
- **Config:** Create `mcp.config.json` from `mcp.config.example.json`.

## Immutables

All agents and prompts must respect the project's immutables document. Use **prompts/02_immutables_gate.md** when changing critical infrastructure. **Cursor rules** under `cursor-rules/` enforce immutables and key preservation.

## See also

- [MCP_WORKFLOW_MODEL.md](MCP_WORKFLOW_MODEL.md) — Exhaustive behavior reference
- [CONFIGURATION.md](CONFIGURATION.md) — How to configure for your project
- [CUSTOMIZATION.md](CUSTOMIZATION.md) — How to add agents/tools/prompts
