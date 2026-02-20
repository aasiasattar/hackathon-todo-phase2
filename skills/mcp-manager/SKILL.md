---
name: mcp-manager
description: |
  Intelligent MCP (Model Context Protocol) server manager for hackathon projects.
  This skill should be used when: (1) Setting up MCP servers for a project,
  (2) Connecting to specific framework documentation, (3) Creating agent.json
  configurations, (4) Auto-connecting MCPs based on active skill/task,
  (5) Managing MCP registry, (6) Troubleshooting MCP connections. Triggers on:
  "setup mcps", "connect mcp", "mcp config", "agent.json", "documentation server",
  or when working with Next.js, React, Tailwind, TypeScript, Better Auth, FastAPI,
  SQLModel, or Neon DB and needing live docs access.
---

# MCP Manager

Manages MCP server connections for the hackathon tech stack.

## Before Implementation

Gather context before configuring MCPs:

| Source | Gather |
|--------|--------|
| **Project** | Existing `agent.json`, `package.json` (tech stack), project structure |
| **Conversation** | User's specific MCP requirements, target skill/agent |
| **Skill References** | MCP registry for configurations, mappings for auto-detection |

## Clarifications

### Required (if not inferrable from context)
- Which MCPs do you need? (if auto-detection doesn't match your needs)
- Target directory for `agent.json`? (default: project root)

### Optional
- Use a preset? (`fullstack`, `frontend-only`, `backend-only`, `minimal`)
- Override auto-detected MCPs?

Note: Auto-detection from skill name handles most cases. Only ask if ambiguous.

## Inputs / Outputs

| Input | Output |
|-------|--------|
| Skill name (e.g., `frontend-dev`) | `agent.json` with auto-detected MCPs |
| Explicit MCP list | `agent.json` with specified MCPs |
| `--preset <name>` | `agent.json` with preset MCP set |
| MCP name + `--info` | Connection config snippet |
| `--test` flag | Connectivity verification results |

## Supported MCPs

| MCP Name | Package | Purpose |
|----------|---------|---------|
| `nextjs` | `@anthropic/mcp-docs-server` | Next.js App Router docs |
| `react` | `@anthropic/mcp-docs-server` | React 19 docs |
| `tailwind` | `@anthropic/mcp-docs-server` | Tailwind CSS v4 docs |
| `typescript` | `@anthropic/mcp-docs-server` | TypeScript 5.x docs |
| `better-auth` | `@anthropic/mcp-docs-server` | Better Auth docs |
| `fastapi` | `@anthropic/mcp-docs-server` | FastAPI docs |
| `sqlmodel` | `@anthropic/mcp-docs-server` | SQLModel docs |
| `neon` | `@anthropic/mcp-docs-server` | Neon Postgres docs |

## Quick Commands

```bash
# Setup all MCPs
./scripts/setup-all-mcps.sh

# Connect specific MCP
./scripts/connect-mcp.sh <mcp-name>

# Create agent.json for a skill (auto-detects MCPs from name)
./scripts/create-agent-config.sh <skill-name> [mcp1,mcp2,...]

# Use a preset
./scripts/create-agent-config.sh <skill-name> --preset fullstack
```

## Auto-Connection Logic

| Skill Pattern | Auto-Connect MCPs |
|--------------|-------------------|
| `*frontend*`, `*ui*`, `*component*` | nextjs, react, tailwind, typescript |
| `*backend*`, `*api*` | fastapi, sqlmodel, neon |
| `*auth*`, `*login*` | better-auth, nextjs |
| `*database*`, `*db*`, `*model*` | sqlmodel, neon |
| `*style*`, `*css*`, `*theme*` | tailwind |
| `*fullstack*`, `*implement*` | ALL |

## Must Avoid

- **Don't connect all MCPs when only subset needed** - wastes resources, slows startup
- **Don't hardcode URLs** - always use registry; URLs may change
- **Don't skip Node.js version check** - MCP requires Node.js 18+
- **Don't duplicate MCP configs** - use registry as single source of truth
- **Don't ignore connectivity errors** - verify with `--test` before committing config

## Registry Reference

See [references/mcp-registry.json](references/mcp-registry.json) for full MCP configurations.

See [references/skill-mcp-mappings.json](references/skill-mcp-mappings.json) for skill-to-MCP mappings.

## Creating agent.json

The `agent.json` file configures which MCPs an agent uses:

```json
{
  "name": "agent-name",
  "mcpServers": {
    "mcp-name": {
      "command": "npx",
      "args": ["-y", "@anthropic/mcp-docs-server", "--url", "https://docs.example.com"]
    }
  }
}
```

Use `scripts/create-agent-config.sh` to generate automatically.

## Workflows

### Initial Project Setup
1. Run `./scripts/setup-all-mcps.sh` to verify prerequisites
2. Run `./scripts/create-agent-config.sh <project-name>` to generate config
3. Copy generated `agent.json` to project root

### Adding MCP to Existing Project
1. Check registry: `./scripts/connect-mcp.sh <mcp-name> --info`
2. Add to project's `agent.json` or regenerate with script

### Troubleshooting
- Verify Node.js 18+: `node --version`
- Test MCP manually: `npx -y @anthropic/mcp-docs-server --help`
- Test connectivity: `./scripts/connect-mcp.sh <mcp-name> --test`
- Check network access to documentation URLs
