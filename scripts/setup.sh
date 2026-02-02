#!/usr/bin/env bash
# Setup script for MCP multi-agent workflow
# Usage: ./scripts/setup.sh

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$ROOT"

echo "Setting up MCP multi-agent workflow..."

# Install dependencies
if command -v pnpm &> /dev/null; then
  echo "Installing dependencies with pnpm..."
  pnpm install
elif command -v npm &> /dev/null; then
  echo "Installing dependencies with npm..."
  npm install
else
  echo "Error: pnpm or npm required" >&2
  exit 1
fi

# Build TypeScript
echo "Building MCP server..."
if command -v pnpm &> /dev/null; then
  pnpm build
else
  npm run build
fi

# Create config if it doesn't exist
if [[ ! -f "$ROOT/mcp.config.json" ]]; then
  echo "Creating mcp.config.json from example..."
  cp "$ROOT/mcp.config.example.json" "$ROOT/mcp.config.json"
  echo "Edit mcp.config.json to configure for your project."
fi

echo ""
echo "Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Edit mcp.config.json for your project"
echo "  2. Create your docs (IMMUTABLES.md, FLOWS.md, etc.)"
echo "  3. Copy cursor-rules/multiagent-workflow.mdc to .cursor/rules/"
echo "  4. Run: pnpm dev (or ./scripts/run_mcp_server.sh)"
echo ""
