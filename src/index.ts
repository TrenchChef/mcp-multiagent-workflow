#!/usr/bin/env node
/**
 * Multi-Agent MCP Workflow Server
 *
 * A configurable MCP server that exposes tools for AI agents working with any repository.
 * Tools read from project documentation configured in mcp.config.json.
 *
 * Run with cwd = repo root (or set REPO_ROOT). Use: pnpm dev (stdio) or add to Cursor/Claude MCP config.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import path from "node:path";
import fs from "node:fs/promises";

// Configuration schema
interface McpConfig {
  projectName: string;
  description?: string;
  docs: {
    immutables?: string;
    flows?: string;
    architecture?: string;
    [key: string]: string | undefined;
  };
  customDocs?: Record<string, { path: string; description: string }>;
  tools?: {
    enabled?: string[];
  };
  agents?: {
    core?: string[];
    conditional?: string[];
    domain?: string[];
  };
}

const REPO_ROOT = process.env.REPO_ROOT || process.cwd();
const CONFIG_FILE = process.env.MCP_CONFIG || "mcp.config.json";

let config: McpConfig | null = null;

function repoPath(relative: string): string {
  return path.join(REPO_ROOT, relative);
}

async function loadConfig(): Promise<McpConfig> {
  if (config) return config;

  const configPath = repoPath(CONFIG_FILE);
  try {
    const content = await fs.readFile(configPath, "utf-8");
    config = JSON.parse(content) as McpConfig;
    return config;
  } catch (err) {
    // Return default config if file doesn't exist
    config = {
      projectName: path.basename(REPO_ROOT),
      description: "Project using MCP multi-agent workflow",
      docs: {},
      customDocs: {},
    };
    return config;
  }
}

async function readDoc(relativePath: string): Promise<string> {
  const full = repoPath(relativePath);
  try {
    return await fs.readFile(full, "utf-8");
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to read ${relativePath}: ${msg}`);
  }
}

async function fileExists(relativePath: string): Promise<boolean> {
  try {
    await fs.access(repoPath(relativePath));
    return true;
  } catch {
    return false;
  }
}

// Build a map of all available docs from config
async function getAvailableDocs(): Promise<
  Map<string, { path: string; description: string }>
> {
  const cfg = await loadConfig();
  const docs = new Map<string, { path: string; description: string }>();

  // Add standard docs
  const standardDocs: Record<string, string> = {
    immutables: "Non-negotiable project constraints and invariants",
    flows: "Critical workflow and transaction flows",
    architecture: "System architecture documentation",
  };

  for (const [key, desc] of Object.entries(standardDocs)) {
    const docPath = cfg.docs[key];
    if (docPath && (await fileExists(docPath))) {
      docs.set(key, { path: docPath, description: desc });
    }
  }

  // Add any other docs from the docs config
  for (const [key, docPath] of Object.entries(cfg.docs)) {
    if (docPath && !docs.has(key) && (await fileExists(docPath))) {
      docs.set(key, { path: docPath, description: `Documentation: ${key}` });
    }
  }

  // Add custom docs
  if (cfg.customDocs) {
    for (const [key, value] of Object.entries(cfg.customDocs)) {
      if (await fileExists(value.path)) {
        docs.set(key, value);
      }
    }
  }

  return docs;
}

const mcp = new McpServer({
  name: "mcp-multiagent-workflow",
  version: "1.0.0",
});

// Tool: repo_info
mcp.registerTool(
  "repo_info",
  {
    description:
      "Returns a summary of the project: name, description, available documentation, and workflow setup. Use when the agent needs to familiarize with the project.",
    inputSchema: z.object({}),
  },
  async () => {
    const cfg = await loadConfig();
    const docs = await getAvailableDocs();

    const docList = Array.from(docs.entries())
      .map(([key, value]) => `  - ${key}: ${value.path} (${value.description})`)
      .join("\n");

    const text = [
      `Project: ${cfg.projectName}`,
      cfg.description ? `Description: ${cfg.description}` : "",
      "",
      "Available documentation:",
      docList || "  (none configured)",
      "",
      "Workflow: Multi-agent MCP workflow with role-based involvement.",
      "Core roles: Architect, Lead Dev, QA Lead (always involved).",
      "Conditional: Security Reviewer, Docs/DX (when touching relevant areas).",
      "",
      "Use get_doc or get_doc_section to read specific documentation.",
      "Use list_docs to see all available documents.",
    ]
      .filter(Boolean)
      .join("\n");

    return { content: [{ type: "text" as const, text }] };
  }
);

// Tool: list_docs
mcp.registerTool(
  "list_docs",
  {
    description:
      "Lists all available documentation configured for this project. Returns document keys, paths, and descriptions.",
    inputSchema: z.object({}),
  },
  async () => {
    const docs = await getAvailableDocs();

    if (docs.size === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: "No documentation configured. Add docs to mcp.config.json.",
          },
        ],
      };
    }

    const lines = ["Available documentation:", ""];
    for (const [key, value] of docs.entries()) {
      lines.push(`**${key}**`);
      lines.push(`  Path: ${value.path}`);
      lines.push(`  Description: ${value.description}`);
      lines.push("");
    }

    return { content: [{ type: "text" as const, text: lines.join("\n") }] };
  }
);

// Tool: get_doc
mcp.registerTool(
  "get_doc",
  {
    description:
      "Returns the full content of a configured document. Use the document key (e.g., 'immutables', 'flows', 'architecture') or any custom doc key.",
    inputSchema: z.object({
      key: z
        .string()
        .describe(
          "Document key from config (e.g., 'immutables', 'flows', 'architecture', or custom doc key)"
        ),
    }),
  },
  async ({ key }) => {
    const docs = await getAvailableDocs();
    const doc = docs.get(key);

    if (!doc) {
      const available = Array.from(docs.keys()).join(", ");
      return {
        content: [
          {
            type: "text" as const,
            text: `Document '${key}' not found. Available: ${available || "(none)"}`,
          },
        ],
        isError: true,
      };
    }

    try {
      const text = await readDoc(doc.path);
      return { content: [{ type: "text" as const, text }] };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return {
        content: [{ type: "text" as const, text: `Error: ${msg}` }],
        isError: true,
      };
    }
  }
);

// Tool: get_doc_section
mcp.registerTool(
  "get_doc_section",
  {
    description:
      "Returns a specific section from a document. Sections are identified by markdown headings (## Section Name). Useful for large documents where you only need part of the content.",
    inputSchema: z.object({
      key: z.string().describe("Document key from config"),
      section: z
        .string()
        .describe(
          "Section heading to extract (without the ## prefix). Can be a number like '1' or '2' for numbered sections, or the full heading text."
        ),
    }),
  },
  async ({ key, section }) => {
    const docs = await getAvailableDocs();
    const doc = docs.get(key);

    if (!doc) {
      const available = Array.from(docs.keys()).join(", ");
      return {
        content: [
          {
            type: "text" as const,
            text: `Document '${key}' not found. Available: ${available || "(none)"}`,
          },
        ],
        isError: true,
      };
    }

    try {
      const full = await readDoc(doc.path);

      // Try numbered section first (e.g., "## 1." or "## 2.")
      const sectionTrimmed = section.trim();
      let marker = `## ${sectionTrimmed}`;
      if (/^\d+$/.test(sectionTrimmed)) {
        marker = `## ${sectionTrimmed}.`;
      }

      const start = full.indexOf(marker);
      if (start === -1) {
        // Try case-insensitive search
        const lowerFull = full.toLowerCase();
        const lowerMarker = marker.toLowerCase();
        const lowerStart = lowerFull.indexOf(lowerMarker);

        if (lowerStart === -1) {
          return {
            content: [
              {
                type: "text" as const,
                text: `Section '${section}' not found in ${key}. Returning full document.`,
              },
              { type: "text" as const, text: full },
            ],
          };
        }

        const nextHeading = full.indexOf("\n## ", lowerStart + 1);
        const slice =
          nextHeading === -1
            ? full.slice(lowerStart)
            : full.slice(lowerStart, nextHeading);
        return { content: [{ type: "text" as const, text: slice.trim() }] };
      }

      const nextHeading = full.indexOf("\n## ", start + 1);
      const slice =
        nextHeading === -1 ? full.slice(start) : full.slice(start, nextHeading);
      return { content: [{ type: "text" as const, text: slice.trim() }] };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return {
        content: [{ type: "text" as const, text: `Error: ${msg}` }],
        isError: true,
      };
    }
  }
);

// Tool: get_immutables (convenience alias)
mcp.registerTool(
  "get_immutables",
  {
    description:
      "Returns the project's immutables/constraints document. Shortcut for get_doc with key='immutables'. Use when the agent needs non-negotiable constraints.",
    inputSchema: z.object({}),
  },
  async () => {
    const docs = await getAvailableDocs();
    const doc = docs.get("immutables");

    if (!doc) {
      return {
        content: [
          {
            type: "text" as const,
            text: "No immutables document configured. Add 'immutables' to docs in mcp.config.json.",
          },
        ],
        isError: true,
      };
    }

    try {
      const text = await readDoc(doc.path);
      return { content: [{ type: "text" as const, text }] };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return {
        content: [{ type: "text" as const, text: `Error: ${msg}` }],
        isError: true,
      };
    }
  }
);

// Tool: get_flows (convenience alias)
mcp.registerTool(
  "get_flows",
  {
    description:
      "Returns the project's critical flows document. Shortcut for get_doc with key='flows'. Use when the agent needs to understand transaction or workflow flows.",
    inputSchema: z.object({
      section: z
        .string()
        .optional()
        .describe("Optional section number or name to extract"),
    }),
  },
  async ({ section }) => {
    const docs = await getAvailableDocs();
    const doc = docs.get("flows");

    if (!doc) {
      return {
        content: [
          {
            type: "text" as const,
            text: "No flows document configured. Add 'flows' to docs in mcp.config.json.",
          },
        ],
        isError: true,
      };
    }

    try {
      const full = await readDoc(doc.path);

      if (!section || section === "") {
        return { content: [{ type: "text" as const, text: full }] };
      }

      // Extract section
      const sectionTrimmed = section.trim();
      let marker = `## ${sectionTrimmed}`;
      if (/^\d+$/.test(sectionTrimmed)) {
        marker = `## ${sectionTrimmed}.`;
      }

      const start = full.indexOf(marker);
      if (start === -1) {
        return { content: [{ type: "text" as const, text: full }] };
      }

      const nextHeading = full.indexOf("\n## ", start + 1);
      const slice =
        nextHeading === -1 ? full.slice(start) : full.slice(start, nextHeading);
      return { content: [{ type: "text" as const, text: slice.trim() }] };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return {
        content: [{ type: "text" as const, text: `Error: ${msg}` }],
        isError: true,
      };
    }
  }
);

async function main() {
  // Pre-load config to validate
  await loadConfig();

  const transport = new StdioServerTransport();
  await mcp.connect(transport);
}

main().catch((err) => {
  console.error("MCP server error:", err);
  process.exit(1);
});
