# iMBrace Agent Toolkit

Official iMBrace plugins for AI coding agents. Install once, and your agent knows how to build on
[iMBrace](https://engineer.imbrace.co): the TypeScript/Python SDK, the hosted MCP server, the CLI, AI agents,
workflows, knowledge hubs and CRM boards.

## Plugins

| Plugin | For |
|---|---|
| `imbrace` | Work with your iMBrace organization from Claude: the hosted MCP server plus one skill with the rules for its tools. The plugin listed in the Claude plugin directory. |
| `imbrace-developer` | Build on iMBrace: the hosted MCP server plus skills for the SDK, the CLI, AI agents, workflows, knowledge hubs and CRM boards. |

Both connect to the same hosted MCP server; install one of them.

## Claude Code

Requires Claude Code 2.1.275 or later.

```bash
claude plugin marketplace add imbrace-co/imbrace-agent-toolkit
claude plugin install imbrace-developer@imbrace-developer-tools
```

Or inside a session: `/plugin marketplace add imbrace-co/imbrace-agent-toolkit`, then
`/plugin install imbrace-developer@imbrace-developer-tools`.

The plugin adds the hosted iMBrace MCP server (production by default), with no API key stored in the plugin. Run
`/mcp`, select `imbrace`, choose **Authenticate**, sign in and pick the organization and access. On a gateway
without OAuth (on-premise gateways may not have it), and for CI, connect with an API key as described in
[the plugin README](plugins/imbrace-developer/README.md). The skills work either way.

Sandbox, on-premise or several environments at once: see the
[MCP overview](https://engineer.imbrace.co/mcp/overview/). Using Claude on the web, desktop or
mobile instead of Claude Code: add iMBrace as a
[custom connector](plugins/imbrace-developer/README.md#claude-web-desktop-and-mobile-custom-connector).

**First use:** start a new session and ask *"Help me get started with iMBrace"*.

Update: `claude plugin marketplace update imbrace-developer-tools`. Remove: `claude plugin uninstall imbrace-developer`.

## Qwen Code

Qwen Code installs the plugins from this marketplace directly:

```bash
qwen extensions install https://github.com/imbrace-co/imbrace-agent-toolkit:imbrace
```

(`:imbrace-developer` for the developer plugin.) Then, inside a session, run `/mcp auth imbrace`, sign in in the
browser and pick the organization and access; `/mcp` shows the server connected with its tools. Update:
`qwen extensions update imbrace`. Remove: `qwen extensions uninstall imbrace`.

## CodeBuddy Code

CodeBuddy Code reads this marketplace from `.codebuddy-plugin/marketplace.json`:

```bash
codebuddy plugin marketplace add imbrace-co/imbrace-agent-toolkit
codebuddy plugin install imbrace@imbrace-developer-tools
```

Or inside a session: `/plugin marketplace add imbrace-co/imbrace-agent-toolkit`, then
`/plugin install imbrace@imbrace-developer-tools` and `/reload-plugins`. The plugin brings the `imbrace` MCP server
(iMBrace Cloud) and its skill; sign in to the server from `/mcp` when CodeBuddy asks.

## Kimi Code

Kimi Code installs the `imbrace` plugin from `kimi.plugin.json` at the root of this repository (the latest release):

```
/plugins install https://github.com/imbrace-co/imbrace-agent-toolkit
/reload
/mcp-config login imbrace
```

The last command opens the iMBrace sign-in in the browser; pick the organization and access.

## ChatGPT and Codex

The same skills are packaged for the OpenAI plugin directory as **iMBrace Developer** (listing coming later; the
link will be added here).

## What's inside

```
.claude-plugin/marketplace.json      marketplace "imbrace-developer-tools" (Claude Code, Qwen Code)
.codebuddy-plugin/marketplace.json   the same marketplace for CodeBuddy Code
kimi.plugin.json                     the imbrace plugin for Kimi Code
plugins/imbrace/                     plugin for the Claude plugin directory: MCP server + one skill
plugins/imbrace-developer/
  .claude-plugin/plugin.json         plugin manifest (version, listing fields)
  .mcp.json                          hosted iMBrace MCP server (OAuth)
  skills/<name>/SKILL.md             five skills
openai/codex-plugin.json             OpenAI / Codex listing manifest
scripts/package.mjs                  builds dist/*.zip and checks limits
docs/                                release and submission checklists
```

## Develop

```bash
claude plugin validate .                          # marketplace
claude plugin validate ./plugins/imbrace-developer --strict --profile directory
claude plugin validate ./plugins/imbrace --strict --profile directory
claude --plugin-dir ./plugins/imbrace-developer   # try local changes
node scripts/package.mjs                          # build both release zips into dist/
```

Bump `version` in `plugins/imbrace-developer/.claude-plugin/plugin.json`, `openai/codex-plugin.json` and
`.claude-plugin/marketplace.json` together; the package script refuses mismatches. Write skill text without
naming a specific model vendor (say "the agent"), so the same skills ship to every platform.

## License

MIT © iMBrace Limited
