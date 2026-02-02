# MCP Multi-Agent Workflow

A generic, reusable framework for AI-assisted development using the Model Context Protocol (MCP). This framework enables multi-agent workflows where AI assistants (Cursor, Claude, etc.) work with defined roles, shared context, and verification gates.

## Features

- **Multi-agent by default** — Every request involves the right roles (Architect, Lead Dev, QA Lead, plus Security/Docs/domain experts as needed)
- **Configurable MCP tools** — Tools read from your project's documentation, keeping AI responses grounded in your actual specs
- **Role definitions** — Clear ownership and responsibilities for different aspects of development
- **Workflow prompts** — Structured prompts for common phases (kickoff, pre-commit, immutables gate)
- **Cursor IDE integration** — Rules that enforce the workflow in your IDE

## Quick Start

### 1. Clone or install

```bash
# Clone the repo
git clone https://github.com/TrenchChef/mcp-multiagent-workflow.git
cd mcp-multiagent-workflow

# Install dependencies
pnpm install

# Build
pnpm build
```

### 2. Configure for your project

Copy and edit the configuration:

```bash
cp mcp.config.example.json mcp.config.json
```

Edit `mcp.config.json`:

```json
{
  "projectName": "Your Project",
  "description": "Your project description",
  "docs": {
    "immutables": "docs/IMMUTABLES.md",
    "flows": "docs/FLOWS.md",
    "architecture": "docs/ARCHITECTURE.md"
  }
}
```

### 3. Create your documentation

Create the docs referenced in your config:

- `docs/IMMUTABLES.md` — Non-negotiable constraints
- `docs/FLOWS.md` — Critical workflows
- `docs/ARCHITECTURE.md` — System architecture

### 4. Set up Cursor rules

Copy the rule to your project's `.cursor/rules/` directory:

```bash
mkdir -p .cursor/rules
cp cursor-rules/multiagent-workflow.mdc .cursor/rules/
```

### 5. Run the MCP server

```bash
# Development
pnpm dev

# Production
pnpm start
```

## Project Structure

```
mcp-multiagent-workflow/
├── src/
│   └── index.ts              # MCP server with configurable tools
├── agents/
│   ├── 00_shared_contract.md # Shared contract for all roles
│   ├── 01_architect.md       # System Architect role
│   ├── 02_lead_dev.md        # Lead Developer role
│   ├── 03_qa_lead.md         # QA Lead role
│   ├── 04_security_reviewer.md
│   ├── 05_docs_dx.md
│   └── INDEX.md
├── prompts/
│   ├── 00_kickoff_context_intake.md
│   ├── 01_pre_commit_checklist.md
│   └── 02_immutables_gate.md
├── docs/
│   ├── MULTIAGENT_WORKFLOW.md
│   ├── MCP_WORKFLOW_MODEL.md
│   ├── CONFIGURATION.md
│   └── CUSTOMIZATION.md
├── cursor-rules/
│   └── multiagent-workflow.mdc
├── scripts/
│   ├── setup.sh
│   └── run_mcp_server.sh
├── mcp.config.example.json
├── package.json
└── tsconfig.json
```

## MCP Tools

The server exposes these tools for AI agents:

| Tool | Description |
|------|-------------|
| `repo_info` | Project summary and available documentation |
| `list_docs` | List all configured documents |
| `get_doc` | Read a document by key |
| `get_doc_section` | Read a specific section from a document |
| `get_immutables` | Shortcut for immutables document |
| `get_flows` | Shortcut for flows document |

## Workflow Roles

### Core Roles (always involved)

- **Architect** — System design, constraints, alignment with specs
- **Lead Dev** — Implementation ownership, CI/build coordination
- **QA Lead** — Test strategy, gates, regression

### Conditional Roles

- **Security Reviewer** — When touching security-sensitive areas
- **Docs/DX** — When touching documentation or APIs

### Domain Experts

Add custom domain experts for your project's needs. See [CUSTOMIZATION.md](docs/CUSTOMIZATION.md).

## Configuration

See [CONFIGURATION.md](docs/CONFIGURATION.md) for detailed configuration options.

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `REPO_ROOT` | `process.cwd()` | Repository root path |
| `MCP_CONFIG` | `mcp.config.json` | Config file path |

## Cursor IDE Setup

Add to your Cursor MCP settings:

```json
{
  "mcpServers": {
    "my-project": {
      "command": "node",
      "args": ["/path/to/mcp-multiagent-workflow/dist/index.js"],
      "cwd": "/path/to/your/project"
    }
  }
}
```

## Using in Another Project

There are two ways to use this framework with your existing project:

### Option A: Standalone Server (Recommended)

Keep the framework separate and point it at your project:

```bash
# Clone the framework once
git clone https://github.com/TrenchChef/mcp-multiagent-workflow.git ~/mcp-multiagent-workflow
cd ~/mcp-multiagent-workflow
pnpm install && pnpm build

# Create config in YOUR project
cd /path/to/your/project
cat > mcp.config.json << 'EOF'
{
  "projectName": "Your Project",
  "docs": {
    "immutables": "docs/IMMUTABLES.md",
    "flows": "docs/FLOWS.md"
  }
}
EOF

# Run the MCP server with your project as the root
REPO_ROOT=/path/to/your/project node ~/mcp-multiagent-workflow/dist/index.js
```

Configure Cursor to use it:

```json
{
  "mcpServers": {
    "my-project": {
      "command": "node",
      "args": ["/Users/you/mcp-multiagent-workflow/dist/index.js"],
      "cwd": "/path/to/your/project"
    }
  }
}
```

### Option B: Copy into Your Project

Copy the framework files into your project:

```bash
# From your project root
git clone https://github.com/TrenchChef/mcp-multiagent-workflow.git /tmp/mcp-framework

# Copy what you need
cp -r /tmp/mcp-framework/agents ./mcp-agents/agents
cp -r /tmp/mcp-framework/prompts ./mcp-agents/prompts
cp -r /tmp/mcp-framework/src ./mcp-agents/src
cp /tmp/mcp-framework/package.json ./mcp-agents/
cp /tmp/mcp-framework/tsconfig.json ./mcp-agents/
cp /tmp/mcp-framework/mcp.config.example.json ./mcp.config.json

# Copy Cursor rules
mkdir -p .cursor/rules
cp /tmp/mcp-framework/cursor-rules/multiagent-workflow.mdc .cursor/rules/

# Install and build
cd mcp-agents && pnpm install && pnpm build
```

### Required: Create Your Documentation

Whichever option you choose, create the docs referenced in your config:

```bash
mkdir -p docs

# Create your immutables doc
cat > docs/IMMUTABLES.md << 'EOF'
# Project Immutables

## 1. Critical Identifiers
- List your non-negotiable constraints here

## 2. Security Requirements  
- Authentication, encryption, etc.
EOF

# Create your flows doc
cat > docs/FLOWS.md << 'EOF'
# Critical Flows

## 1. User Authentication
1. Step one
2. Step two
EOF
```

## Customization

- **Adding agents** — Create new files in `agents/` following the template
- **Adding prompts** — Create new files in `prompts/`
- **Adding tools** — Modify `src/index.ts`

See [CUSTOMIZATION.md](docs/CUSTOMIZATION.md) for detailed instructions.

## License

MIT License - see [LICENSE](LICENSE)

## Contributing

Contributions welcome! Please read the workflow documentation before submitting PRs.
