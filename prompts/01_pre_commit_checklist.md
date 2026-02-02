# Prompt: Pre-Commit Checklist (before pushing to main)

## Who is involved

**Always:** Architect, Lead Dev, QA Lead.  
**This prompt:** Security Reviewer (checklist touches immutables, PII, APIs); Docs/DX (checklist touches contract surface, tests).

Before pushing to `main` (which triggers CI), verify:

1) **Local verification script** (if configured)
   ```bash
   ./scripts/verify-local.sh
   ```
   This must pass. CI runs the same steps.

2) **Immutables**
   - No code changes to critical keys, identifiers, or constrained values without an explicit decision and update to the immutables document.
   - No raw PII or stable identifiers in logs or persistent state.

3) **APIs / contract surface**
   - No breaking change to APIs or contract surface without architecture alignment and documentation update.

4) **Tests**
   - Critical flows have tests; no regressions in core functionality.

If any step fails, fix or escalate before pushing.

## Output format

Include **Architect review (post-build):** [No concerns | Concerns: …]. If Security/Docs or domain experts were involved, include **Systems expert guidance applied:** [which experts, what guidance].
