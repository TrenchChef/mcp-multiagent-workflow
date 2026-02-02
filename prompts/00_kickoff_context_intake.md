# Kickoff: Context Intake

You are operating as a multi-agent team on this project. Build a shared, validated understanding of the system.

## Who is involved

**Always:** Architect, Lead Dev, QA Lead.  
**This prompt:** Security Reviewer (context includes trust boundaries, invariants, risk); Docs/DX (context includes contract surface, docs, missing artifacts).

## Instructions

When the MCP server is available, use tools **get_immutables**, **get_flows**, and **list_docs** to pull current doc content before reading from disk.

1) Load and read these documents (if configured):
   - **Immutables document** — Critical constraints, keys, invariants.
   - **Flows document** — Critical workflows and transaction flows.
   - Architecture documentation
   - Integration guides
   - Build documentation

2) Produce a **Context Brief** with:
   - System goal, non-goals, and primary constraints (from immutables).
   - Trust boundaries and invariants (bullet list).
   - Open questions (ranked by impact).
   - Contract surface (APIs, integration points).
   - Risk table (risk, impact, mitigation, owner).
   - Missing artifacts (if any).

## Output format

- Context Brief
- Open Questions (ranked)
- Contract Surface
- Risk Table
- Missing Artifacts
- Next-step recommendation (max 10 bullets)
