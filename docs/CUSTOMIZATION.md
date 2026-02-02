# Customization Guide

This guide explains how to customize the multi-agent workflow for your project's specific needs.

## Adding Domain Expert Agents

When your project needs specialized domain knowledge, create new agent files in `agents/`.

### Agent File Template

Create `agents/06_your_domain.md`:

```markdown
# Agent Shared Contract (Applies to all roles)
See **00_shared_contract.md**.

# Role: [Your Domain Expert Name]

**Applies to:** [List of file paths/patterns this role owns]
**Expertise from:** [List of documentation this role draws from]
**Knowledge base:** As per 00_shared_contract (project docs, related workspace repos).

## Primary responsibilities

- [Responsibility 1]
- [Responsibility 2]
- [Responsibility 3]

## When involved

[Domain Expert] is involved when the prompt touches:
- [Trigger 1]
- [Trigger 2]

## Stop conditions (must escalate to Architect)

- [Condition that requires escalation]

## Preferred deliverables

- [Deliverable type 1]
- [Deliverable type 2]
```

### Example Domain Experts

**Frontend Expert (`06_frontend.md`):**
```markdown
# Role: Frontend Expert

**Applies to:** src/components/, src/pages/, src/styles/, public/
**Expertise from:** UI design docs, accessibility guidelines, component library docs

## Primary responsibilities
- Own component architecture and design patterns
- Ensure accessibility compliance
- Maintain UI consistency
```

**Backend Expert (`07_backend.md`):**
```markdown
# Role: Backend Expert

**Applies to:** src/api/, src/services/, src/db/
**Expertise from:** API specs, database schemas, service documentation

## Primary responsibilities
- Own API design and implementation
- Maintain database schemas
- Ensure service reliability
```

### Updating the Index

After adding an agent, update `agents/INDEX.md`:

```markdown
| `06_frontend.md` | Frontend architecture, components, accessibility. |
| `07_backend.md` | API design, database, services. |
```

## Adding Custom Prompts

Create new prompts in `prompts/` for your workflow phases.

### Prompt File Template

```markdown
# Prompt: [Name]

## Who is involved

**Always:** Architect, Lead Dev, QA Lead.  
**This prompt:** [Additional roles for this prompt]

## When to use

[Describe when this prompt should be invoked]

## Instructions

[Step-by-step instructions for the prompt]

## Output format

[Expected output structure]
```

### Example: Code Review Prompt

Create `prompts/03_code_review.md`:

```markdown
# Prompt: Code Review

## Who is involved

**Always:** Architect, Lead Dev, QA Lead.  
**This prompt:** Security Reviewer (if touching auth, keys, or PII).

## When to use

Before merging any PR to main.

## Instructions

1. Review code changes for:
   - Correctness and logic errors
   - Performance implications
   - Security considerations
   - Test coverage

2. Check alignment with:
   - Architecture patterns
   - Coding standards
   - Documentation requirements

## Output format

- **Summary:** Brief description of changes
- **Concerns:** List of issues found (or "None")
- **Suggestions:** Improvements (optional)
- **Verdict:** Approve / Request Changes / Needs Discussion
```

## Extending MCP Tools

To add custom tools, modify `src/index.ts`.

### Adding a New Tool

```typescript
mcp.registerTool(
  "your_tool_name",
  {
    description: "What this tool does and when to use it",
    inputSchema: z.object({
      param1: z.string().describe("Description of param1"),
      param2: z.number().optional().describe("Optional param2"),
    }),
  },
  async ({ param1, param2 }) => {
    // Tool implementation
    const result = await yourFunction(param1, param2);
    return { content: [{ type: "text" as const, text: result }] };
  }
);
```

### Tool Design Guidelines

1. **Single responsibility** — Each tool should do one thing well
2. **Clear descriptions** — Help agents understand when to use the tool
3. **Error handling** — Return clear error messages, don't crash
4. **Grounded in docs** — Tools should read from repo docs, not invent content

## Customizing Cursor Rules

Edit `cursor-rules/multiagent-workflow.mdc` for your project:

1. Update file path references to match your project structure
2. Add project-specific constraints
3. Include domain-specific guidance

### Example Customization

```markdown
# Multi-agent workflow (default)

Whenever anything is asked for in this project, use the multi-agent workflow...

# Project-specific rules

- **Before changing payment logic:** Read `docs/PAYMENT_FLOWS.md`
- **Before modifying API endpoints:** Check `docs/API_SPEC.md`
- **Database migrations:** Require DBA review (add `07_dba.md` agent)
```

## Best Practices

### Keep Agents Focused
- Each agent should have clear, non-overlapping responsibilities
- Use the "Applies to" field to define ownership boundaries
- Domain experts complement core roles, not replace them

### Maintain Sequential Order
- Core roles (Architect → Lead Dev → QA) always run first
- Conditional roles (Security, Docs) run when triggered
- Domain experts run after, in dependency order

### Document Changes
- Update INDEX.md when adding/removing agents
- Update MULTIAGENT_WORKFLOW.md for workflow changes
- Keep prompts and agents in sync

### Test Your Customizations
- Verify MCP tools work with your docs
- Test prompts produce expected outputs
- Confirm Cursor rules apply correctly
