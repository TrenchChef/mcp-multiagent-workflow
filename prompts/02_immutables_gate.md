# Prompt: Immutables Gate

## Who is involved

**Always:** Architect, Lead Dev, QA Lead.  
**This prompt:** Security Reviewer (touching critical infrastructure, keys); Docs/DX (updating immutables doc, decision records).

## When to use

Run this prompt when proposing changes to:
- Critical infrastructure or core systems
- Keys, identifiers, or constrained values
- Fee structures or business logic constraints
- Any value documented as immutable

## Instructions

When MCP server is available, use **get_immutables** to pull current immutables content.

1) Confirm the immutables document is the source of truth.
2) Check each immutable constraint against the proposed change.
3) If the change touches any immutable:
   - Document the rationale clearly
   - Get Architect approval / create decision record
   - Update the immutables document if the invariant is intentionally changing

## Output format

One paragraph:
- **"No IMMUTABLES impact"** — if no immutable constraints are affected, OR
- **"IMMUTABLES impact: [list affected items]; Decision: [link or summary of rationale]."**

Include **Architect review (post-build):** [No concerns | Concerns: …].
