# Example Configuration

This directory contains example documentation and configuration to demonstrate the MCP multi-agent workflow.

## Files

- `mcp.config.json` — Example configuration file
- `docs/IMMUTABLES.md` — Example immutables document
- `docs/FLOWS.md` — Example critical flows document

## Testing the Example

From the repository root:

```bash
# Build the server
pnpm build

# Run with example config
MCP_CONFIG=examples/mcp.config.json node dist/index.js
```

## Using as a Template

1. Copy these files to your project
2. Modify for your project's needs
3. Update paths in `mcp.config.json`
