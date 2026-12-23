# Changelog

## OpenAI MCP package 1.1.0

- The ChatGPT package connects to iMBrace Cloud at `https://cloud.imbrace.co/api/mcp`, carries the MCP server only (no skills), uses the
  new iMBrace icon and has its own version, apart from the developer plugin.
- Its description covers DocIQ, channels, CommsIQ, vibe-code apps, and creating workflows and AI agents.

## Qoder package (imbrace plugin 1.2.4)

- `scripts/package.mjs` also builds `dist/imbrace-qoder-v<version>.zip` for the Qoder marketplace: `.qoder-plugin/plugin.json`
  (from `qoder/plugin.json`, with a Chinese description) at the archive root, the `imbrace` MCP server (iMBrace Cloud,
  `url` only), a Qoder README, the icon and the skill. Checks: version equals `plugins/imbrace`, one Cloud server, no
  key, under 20 MB. Submission steps, listing text and the self-test report template: `docs/qoder-submission.md`.

## 1.0.6

- CodeBuddy Code: `.codebuddy-plugin/marketplace.json` lists the same two plugins as the Claude marketplace
  (`codebuddy plugin marketplace add imbrace-co/imbrace-agent-toolkit`, then `install imbrace@imbrace-developer-tools`).
  CodeBuddy reads each plugin's `.claude-plugin/plugin.json` and `.mcp.json` as they are.
- Kimi Code: `kimi.plugin.json` at the repository root installs the `imbrace` plugin (its skill from
  `plugins/imbrace/skills/` and the `imbrace` MCP server, iMBrace Cloud) with
  `/plugins install https://github.com/imbrace-co/imbrace-agent-toolkit`, then `/mcp-config login imbrace`. Kimi Code
  installs from a repository root only and does not read `.claude-plugin`.
- The `imbrace` plugin folder is unchanged (1.2.4, as in the Claude plugin directory).

## 1.0.5

- Qwen Code: the marketplace entries of `imbrace` and `imbrace-developer` declare the hosted MCP server
  (`mcpServers`, the same server as each plugin's `.mcp.json`). Qwen Code reads servers from the marketplace entry or
  `plugin.json` only, so before this an install brought the skills without the MCP server. Install with
  `qwen extensions install https://github.com/imbrace-co/imbrace-agent-toolkit:imbrace`, then `/mcp auth imbrace`.
- The `imbrace` plugin folder is unchanged (1.2.4, as in the Claude plugin directory).

## imbrace plugin 1.2.4

- The plugin README names no web address the live version lacks (the directory refuses an update that adds one).

## imbrace plugin 1.2.3

- The `imbrace` skill names no web address (the directory holds an update of a live plugin whose text adds one): iMBrace Cloud and the apps on it are named in words; the app address comes from the tool's answer.

## imbrace plugin 1.2.2

- New iMBrace icon (orange ι and blue square on white, no frame), redrawn from the 2026-11-10 logo as a 512×512 SVG.

## imbrace plugin 1.2.1

- One way in: iMBrace Cloud. The plugin declares one MCP server, `imbrace` (cloud, as in 1.0.1), and the skill no
  longer chooses between environments; vibe code goes through iMBrace Cloud, which tries each app in its sandbox by
  itself.

## imbrace plugin 1.2.0

- iMBrace Cloud (`imbrace-prod`, cloud.imbrace.co) is the default environment; iMBrace Sandbox works the same way at
  sandbox.imbrace.co.
- The `imbrace` skill covers vibe code through the hosted MCP tools of iMBrace Cloud only — no CLI, no separate
  sign-in, no sandbox step for the person (iMBrace tries the app in its sandbox and sends it to Cloud once the Super
  Admin approves): `listVibeWorkspaces` / `getVibeWorkspace` (a workspace's app; while Cloud has no workspaces the app
  is built on its own), `listVibeApps` / `getVibeApp`, `getVibeAppLogs`, and `deleteVibeApp` only when asked.

## imbrace plugin 1.1.2

- The `imbrace` skill no longer asks for an environment at the start: it uses the environment the person names in the
  chat, or the only one connected, and asks before a change when more than one is connected and none was named.

## 1.0.4

- New skill `imbrace-vibe-code` in `imbrace-developer`: build an app that runs on iMBrace with the
  `imbrace-vibe-code` CLI. It hands commands and steps to the installed CLI and the guide inside its package, and
  keeps the fixed rules: no API key or password in the chat, never pick an iMBrace for the developer, send for
  approval only when asked, never approve anything in the dashboard.
- `imbrace-get-started` no longer lists the iMBrace development environment; another iMBrace (on-premise or
  internal) is reached by its address.

## imbrace plugin 1.1.1

- The Claude plugin directory refuses servers on development or staging hosts, so the `imbrace` plugin declares
  two MCP servers: `imbrace-sandbox` and `imbrace-prod`.

## imbrace plugin 1.1.0

- The `imbrace` plugin declares three MCP servers, one per iMBrace environment: `imbrace-sandbox` (sandbox, the
  suggested start), `imbrace-dev` (development) and `imbrace-prod` (production, the server 1.0.x connected to as
  `imbrace`). People connect the environment they work with.
- The `imbrace` skill asks which environment a session works with, recommends disconnecting the environments not in
  use, names the environment in answers and before every change, and never switches environment on its own.

## imbrace plugin 1.0.1

- The `imbrace` plugin's icon is the iMBrace app icon (the one the iMBrace web app uses), as an SVG.

## imbrace plugin 1.0.0

- New plugin `imbrace` (`plugins/imbrace`) for the Claude plugin directory: the hosted MCP server (production) and
  one skill, `imbrace`, with the rules for using its tools (sign-in, confirmation before changes, AI agent approvals,
  errors). Its text has no install steps or shell commands, which the directory refuses from organizations that are
  not Verified. `imbrace-developer` stays the full developer plugin, installed from this marketplace.

## 1.0.3

- The Claude plugin directory refused 1.0.2 because plugin text added MCP servers the plugin does not declare.
  `imbrace-mcp` and the plugin README now cover only the production server the plugin declares
  (`https://app-gatewayv2.imbrace.co/mcp`); sandbox and on-premise MCP setup is left to the MCP overview on
  engineer.imbrace.co. `imbrace-cli` no longer describes running `imbrace mcp` as a local MCP server.
- No change to the MCP server or its tools.

## 1.0.2

- Removed the `imbrace-vibe-code` skill. It pointed the agent at the CLI's own guide inside the npm package as the
  authority on commands, which the Claude plugin directory treats as instructions from outside the plugin. The
  `imbrace-vibe-code` CLI ships its own guide, and https://engineer.imbrace.co documents it for people.
- Skills no longer install or update packages: `imbrace-get-started`, `imbrace-sdk` and `imbrace-cli` name the package
  and leave installing it to the developer. `imbrace-mcp` no longer suggests the `mcp-remote` bridge; stdio-only
  clients use the CLI's `imbrace mcp`.
- No change to the MCP server or its tools.

## 1.0.1

- The Claude Code plugin and its marketplace name iMBrace Inc as author and owner, the same publisher as the OpenAI
  plugin and Codex packages. The plugin README says iMBrace Inc operates the MCP server.
- No change to the skills or the MCP tools.

## 1.0.0

- First stable release. The Claude Code plugin, the OpenAI plugin (ChatGPT) package, the Codex skills package and the
  official MCP Registry entry (`server.json`) all carry version 1.0.0. All of them point at the production hosted MCP
  server (`https://app-gatewayv2.imbrace.co/mcp`) and its OAuth authorization server (`https://auth.imbrace.co`).
- Includes the 0.3.9 change below. No change to the skills or the MCP tools since 0.3.8.

## 0.3.9

- OpenAI plugin (ChatGPT) package: `mcp.json` asks for `imbrace.read`, `imbrace.write` and `imbrace.delete`
  (`baseScopes` and `defaultScopes`). Since the package names its OAuth endpoints, ChatGPT sends only the scopes the package lists;
  with none, the authorization server granted read only and the consent screen offered nothing else. The person
  still unticks create/change and delete there. `scripts/package.mjs` checks it.
- No change to the Claude Code plugin or its skills.

## 0.3.8

- OpenAI plugin (ChatGPT) package: `mcp.json` names the production authorization, token and registration endpoints
  (`auth.imbrace.co`) next to the dynamic client registration mode. The OpenAI upload check now requires them in
  the package even though the server publishes them in its OAuth metadata; `scripts/package.mjs` checks them.
- No change to the Claude Code plugin or its skills.

## 0.3.7

- OpenAI plugin (ChatGPT) package: the listing, capabilities and release notes say ChatGPT lists and reads workflows
  and their runs; it no longer claims to trigger them (the hosted MCP server no longer offers tools that run or edit a
  workflow, or that take or return a channel or connection secret). Developer name is iMBrace Inc, the business
  verified on the OpenAI platform; the Codex skills package names it too.
- `server.json` and a GitHub Actions workflow publish the hosted MCP server to the official MCP Registry as
  `io.github.imbrace-co/imbrace` (tag `mcp-registry-v<version>`, GitHub OIDC, no secrets).
- No change to the Claude Code plugin or its skills.

## 0.3.6

- `imbrace-get-started` and `imbrace-sdk` skills: iMBrace Cloud is `env: "cloud"` in the SDK (the default since
  TypeScript 1.10.0 / Python 1.7.0); `stable` and `prodv2` are named as older aliases, and the CLI's `stable` is
  mapped to it. The environment table lists each dashboard host. `imbrace-get-started` names both browser sign-in
  paths (MCP OAuth and `imbrace-vibe-code login`), in line with engineer.imbrace.co, its llms.txt and /skill.md.
- Plugin README (Network and data): the sandbox dashboard is `sandbox.imbrace.co` (`webapp.sandbox.imbrace.co`
  redirects there); the browser sign-in is used by the MCP server and `imbrace-vibe-code login`, not the `imbrace` CLI.

## 0.3.5

- `imbrace-vibe-code` skill: no longer tells the agent to download https://engineer.imbrace.co/skill.md and follow
  it, or to run the CLI through `npx ...@latest`. It keeps the rules that hold for every CLI version (browser
  sign-in, never choosing an iMBrace or approving for the developer, relative URLs, Hono and function contracts, data
  on boards, runtime limits, verify and troubleshooting) and leaves commands and steps to the installed CLI: its
  `--help`, the guide inside the package and the project files `create` writes. The agent asks before installing
  `imbrace-vibe-code`. Apps are described at their current address, `<dashboard>/<org>/<app>/`. The Claude plugin
  directory does not accept plugins that follow instructions fetched at run time.
- `imbrace-mcp` skill: stdio clients are pointed to a bridge such as `mcp-remote` that the developer installs, instead
  of an `npx -y` command. `imbrace-cli` skill: `imbrace update` only when the developer asks.
- Plugin README (Network and data): engineer.imbrace.co is documentation only; vibe-code apps are served on the
  dashboard host.

## 0.3.4

- New package for the OpenAI plugin directory (ChatGPT): `dist/imbrace-openai-mcp-v<version>.zip`, built from
  `openai/mcp/` in the portable Agent Plugins layout (`plugin.json`, `mcp.json`, `skills/`, `assets/`). It connects
  ChatGPT to the production iMBrace MCP server with OAuth (dynamic client registration, no client credentials in
  the package) and carries the listing, the five positive and three negative review test cases and the release
  notes. `scripts/package.mjs` checks the limits the final submission enforces (30-character name and subtitle,
  category, 5 + 3 test cases, HTTPS links, no server headers, no reviewer credentials in the ZIP).
- No change to the Claude Code plugin or its skills.

## 0.3.3

- `imbrace-build-agents-workflows` and `imbrace-sdk` skills: create AI agents with `client.agent.createUseCase`,
  which also makes the agent's card on the dashboard's AgentIQ page. `chatAi.createAiAgent` makes the agent without
  a card, so agents a coding tool created that way worked over the API but could not be found in the dashboard.
  The skill also says where to find the agent (Actions → AgentIQ) and how to replace one that has no card.

## 0.3.2

- Plugin README: a **Network and data** section listing every service the plugin and its skills call (iMBrace
  gateway and sign-in, engineer.imbrace.co, vibe-code app hosts, npm and PyPI), how credentials are handled, and
  what data tool calls read and change. Replaces the Privacy section.

## 0.3.1

- The plugin's MCP server now has a fixed URL, production `https://app-gatewayv2.imbrace.co/mcp`, and the
  **iMBrace MCP URL** setting is removed: the Claude plugin directory accepts only MCP servers with a fixed public
  URL. For sandbox or an on-premise gateway, add your own server under another name
  (`claude mcp add --transport http imbrace-sandbox <url>`), as described in the plugin README.

## 0.3.0

- The **iMBrace MCP URL** setting now defaults to production (`https://app-gatewayv2.imbrace.co/mcp`), which has
  OAuth sign-in. If you never changed the setting, this update moves you from the dev gateway to production: run
  `/mcp` → `imbrace` → Authenticate again.
- Plugin README and `imbrace-mcp` skill: other environments (sandbox, on-premise), how to check whether a gateway
  has OAuth, and how to connect several environments side by side in Claude Code (one named server per
  environment, each signed in separately).
- Plugin README and `imbrace-mcp` skill: connect Claude on the web, desktop and mobile with a **custom connector**
  (OAuth gateways only; one connector per environment and organization; the gateway must be reachable from the
  internet).
- `imbrace-mcp` skill: how to use the AI agent tools (`listAgents`, `askAgent`) and the approval step
  (`input-required` → ask the developer → `respondToAgentApproval`); `aiAgent` added to the `services` filter.
- `imbrace-mcp` skill: long answers — `listFlows` / `listPieces` are summaries, and an answer cut to fit carries
  `_truncated: {returned, total}`; narrow with filters or paging instead of repeating the call.

## 0.2.0

- New `imbrace-vibe-code` skill: points the agent to https://engineer.imbrace.co/skill.md (kept current with the
  `imbrace-vibe-code-v2` CLI) for building and hosting apps on iMBrace.
- Claude Code MCP is now OAuth-first: `.mcp.json` declares the hosted server by URL only. This removes the
  `Authorization` header that was sent with an empty key when no API key was set. Where the gateway has OAuth
  enabled, Claude Code runs the sign-in (`/mcp` → `imbrace` → Authenticate) and the organization and access
  (`imbrace.read` / `imbrace.write` / `imbrace.delete`) are chosen on the consent screen. The server only connects
  once OAuth is live on that gateway; until then (and on on-premise gateways without it) use the API-key method.
- Removed the `api_key` plugin setting. API keys still work through a manual
  `claude mcp add --transport http imbrace <url> --header "Authorization: Bearer $IMBRACE_API_KEY"` (documented
  in the plugin README and the `imbrace-mcp` skill).
- `imbrace-mcp`: connect steps for Claude Code, Claude Desktop, Codex, Cursor and `mcp-remote`; OAuth only where
  the gateway has it enabled (with a discovery check), API key otherwise; scopes vs `?allowWrite` /
  `?allowDestructive`; `?services` / `?tags` narrow the tools that can be listed and called, they are not access
  control. Client-neutral wording for the plugin case.
- `imbrace-sdk`, `imbrace-build-agents-workflows`, `imbrace-get-started`: checked against the SDK source. Retired
  `aiAgent` embedding methods replaced by `client.ai`; accurate error and retry rules; OTP sign-in methods;
  `createAiAgent` default provider, partial `updateAiAgent`, `createFolder` fields; Python signatures that differ.
- `imbrace-build-agents-workflows`: board, field and item ids read as `_id` or `id` (the `Board` type has only
  `id`); TypeScript workflow uses `workflows.buildFlow`, Python fills `propertySettings` per input key; knowledge-hub
  upload uses the folder's `organization_id`; client setup passes `organizationId`. All TypeScript snippets
  type-check against the SDK source with `tsc --strict`.
- `imbrace-sdk`: `organizationId` is recommended and required for chat-ai, AI agent chat and document AI, also with
  an API key; `streamChatText` errors corrected (non-OK response → `AuthError` / `ApiError`).
- `imbrace-get-started`: client setup passes the organization id.
- `imbrace-cli`: interactive `imbrace login` preferred, process-list caveat for `--api-key`, `--json` exceptions.
- Packaging: the marketplace zip is built from an allowlist of top-level paths and skips hidden files such as
  `.env`; zip entries carry a valid fixed date (1980-01-01).
- Plugin README: in-session install is `/plugin marketplace add` then `/plugin install imbrace-developer@imbrace-developer-tools`.
- Package script: the `api_` key scan also covers the READMEs, `plugin.json`, `codex-plugin.json` and `.mcp.json`.
- CI: Claude Code pinned for validation (2.1.311); read-only by default; the release job runs only on `v*` tags,
  checks the tag against `plugin.json`, uses only that version's CHANGELOG section as release notes, and warns
  when the production gateway does not serve the MCP OAuth metadata yet.
- `imbrace-mcp`: explains 402 `plan_feature_unavailable` (the organization's plan does not include MCP access) and
  how to resolve it.
- MCP OAuth rolls out environment by environment. Until a gateway has it, the plugin's `imbrace` server shows as
  failed there and the API-key method in the plugin README is the way to connect; the skills work either way.
- The **iMBrace MCP URL** setting now defaults to the dev gateway (`https://app-gateway.dev.imbrace.co/mcp`), the
  first environment with OAuth. Production becomes the default again in a later release, once it has OAuth.

## 0.1.1

- First public release of the `imbrace-developer` plugin and the `imbrace-developer-tools` marketplace.
- Skills: `imbrace-get-started`, `imbrace-sdk`, `imbrace-mcp`, `imbrace-cli`, `imbrace-build-agents-workflows`.
- Claude Code: hosted iMBrace MCP server, configured with an optional API key (secure storage) and MCP URL.
- OpenAI: skills-only package for the plugin directory.
