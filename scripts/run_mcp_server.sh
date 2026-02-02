#!/usr/bin/env bash
# Run the MCP server (TypeScript, stdio).
# Usage: ./scripts/run_mcp_server.sh
# Or set REPO_ROOT and run from anywhere.

set -euo pipefail

# Determine the script's directory and repo root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="${REPO_ROOT:-$(cd "$SCRIPT_DIR/.." && pwd)}"

cd "$ROOT"

# Check if this is the framework repo or a project using it
if [[ -f "src/index.ts" ]]; then
  # Running from within the framework repo
  MCP_DIR="$ROOT"
elif [[ -f "node_modules/mcp-multiagent-workflow/dist/index.js" ]]; then
  # Framework installed as dependency
  MCP_DIR="$ROOT/node_modules/mcp-multiagent-workflow"
else
  echo "MCP server not found. Install mcp-multiagent-workflow or run from framework directory." >&2
  exit 1
fi

# Prefer built binary; fallback to tsx dev
if [[ -f "$MCP_DIR/dist/index.js" ]]; then
  exec node "$MCP_DIR/dist/index.js"
fi

# Dev mode (requires tsx)
if command -v tsx &> /dev/null; then
  exec tsx "$MCP_DIR/src/index.ts"
fi

# Try with pnpm
if [[ -f "$MCP_DIR/package.json" ]]; then
  exec pnpm --dir "$MCP_DIR" dev
fi

echo "Could not start MCP server. Build with 'pnpm build' first." >&2
exit 1
