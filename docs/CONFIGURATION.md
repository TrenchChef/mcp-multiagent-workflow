# Configuration Guide

This guide explains how to configure the MCP multi-agent workflow for your project.

## Quick Start

1. Copy `mcp.config.example.json` to `mcp.config.json` in your project root
2. Edit the configuration to match your project
3. Create the documentation files referenced in your config
4. Run the MCP server

## Configuration File

The MCP server reads configuration from `mcp.config.json` in the repository root.

### Basic Structure

```json
{
  "projectName": "My Project",
  "description": "A brief description of your project",
  "docs": {
    "immutables": "docs/IMMUTABLES.md",
    "flows": "docs/FLOWS.md",
    "architecture": "docs/ARCHITECTURE.md"
  },
  "customDocs": {
    "decisions": {
      "path": "docs/DECISIONS.md",
      "description": "Decision log and rationale"
    }
  }
}
```

### Configuration Options

#### `projectName` (required)
The name of your project. Used in `repo_info` tool output.

#### `description` (optional)
A brief description of your project.

#### `docs` (required)
Standard documentation paths. These are special-cased by the MCP tools:

| Key | Purpose | Tool shortcut |
|-----|---------|---------------|
| `immutables` | Non-negotiable constraints | `get_immutables` |
| `flows` | Critical workflow flows | `get_flows` |
| `architecture` | System architecture | via `get_doc` |

#### `customDocs` (optional)
Additional documentation not covered by the standard keys:

```json
{
  "customDocs": {
    "key_name": {
      "path": "path/to/doc.md",
      "description": "What this document contains"
    }
  }
}
```

All custom docs are accessible via `get_doc` and `get_doc_section` tools.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `REPO_ROOT` | `process.cwd()` | Repository root path |
| `MCP_CONFIG` | `mcp.config.json` | Config file path (relative to REPO_ROOT) |

## Creating Your Documentation

### Immutables Document

Create a document that lists your project's non-negotiable constraints:

```markdown
# Project Immutables

## 1. Critical Identifiers
- API keys and their purposes
- Database connection identifiers
- Service account names

## 2. Business Logic Constraints
- Pricing rules that cannot change
- Validation requirements
- Rate limits

## 3. Security Requirements
- Authentication requirements
- Data retention policies
- Encryption standards
```

### Flows Document

Document your critical workflows:

```markdown
# Critical Flows

## 1. User Authentication
1. User submits credentials
2. System validates against auth service
3. Session token issued
4. Token stored in secure cookie

## 2. Payment Processing
1. User initiates payment
2. Payment validated
3. Transaction submitted
4. Confirmation returned
```

## Running the MCP Server

### Development

```bash
pnpm dev
```

### Production

```bash
pnpm build
node dist/index.js
```

### With Cursor IDE

Add to your Cursor MCP configuration:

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

## Validating Configuration

The MCP server validates configuration on startup. If `mcp.config.json` is missing, it creates a default configuration based on the repository name.

Use the `repo_info` tool to verify your configuration:

```
Tool: repo_info
Input: {}
```

This returns your project name, description, and list of configured documentation.
