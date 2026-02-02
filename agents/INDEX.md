# Agent Index (one-line role per file)

| File | Role |
|------|------|
| `00_shared_contract.md` | Shared contract: immutables, key/env preservation, no placeholders. |
| `01_architect.md` | System design, cross-cutting concerns, docs/specs alignment. |
| `02_lead_dev.md` | Implementation ownership, CI/build coordination. |
| `03_qa_lead.md` | Test strategy, gates, regression, pre-commit checklist. |
| `04_security_reviewer.md` | Security review, threat model, key handling. |
| `05_docs_dx.md` | Developer experience, documentation, READMEs, .env. |

## Adding Domain Experts

When your project needs specialized domain knowledge, add new agent files following this pattern:

| Range | Role Type | Examples |
|-------|-----------|----------|
| **00** | Shared contract | All roles |
| **01–03** | Core roles | Architect, Lead Dev, QA Lead |
| **04–05** | Conditional roles | Security Reviewer, Docs/DX |
| **06+** | Domain experts | Add as needed for your project |

### Example domain experts you might add:

- `06_frontend.md` — UI/UX, component architecture, accessibility
- `07_backend.md` — API design, database, services
- `08_infrastructure.md` — DevOps, deployment, monitoring
- `09_data.md` — Data modeling, migrations, analytics

See `docs/CUSTOMIZATION.md` for detailed instructions on adding agents.
