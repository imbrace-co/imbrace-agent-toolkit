---
name: imbrace-mcp
description: Connect an AI agent or coding tool to the iMBrace hosted MCP server and use its tools safely. Use when asked to connect iMBrace over MCP, set up iMBrace tools in Claude Code, Codex, Cursor, Claude Desktop or another MCP client, sign in to iMBrace over OAuth, enable write or delete access, or when an iMBrace MCP tool call fails or is missing.
---

# iMBrace MCP server

The iMBrace gateway hosts a Model Context Protocol server at `<gateway>/mcp` (streamable HTTP). Nothing to install.
Every tool call is replayed through the normal API as the signed-in user, so organization scope, role permissions
and licences apply. Reference: https://engineer.imbrace.co/mcp/overview/

| Environment | MCP URL |
|---|---|
| stable (production) | `https://app-gatewayv2.imbrace.co/mcp` |
| sandbox | `https://app-gateway.sandbox.imbrace.co/mcp` |
| on-premise | `https://<their gateway>/mcp` |

Each environment has its own accounts, organizations and API keys. Ask which environment the developer means
before giving a URL; the plugin's server always connects to production.

## How sign-in works

Two methods, one per connection:

- **OAuth 2.1**, where the gateway has it enabled. It is rolling out environment by environment and on-premise
  gateways may not have it. Check before recommending it: `GET <gateway>/.well-known/oauth-protected-resource/mcp`
  returns JSON when OAuth is on, and 404 when it is off. If it is off, use the API key method.
- **API key** (`Authorization: Bearer api_...`): works on every gateway; also for CI and clients without OAuth.

With OAuth, a client that connects with only the URL gets a 401 that points it to the iMBrace sign-in. The developer signs in in the browser, then on the consent screen picks:

- **the organization** the connection works in (one per connection; sign in again to switch), and
- **the access**: `imbrace.read` (always), `imbrace.write` (create and update tools), `imbrace.delete` (delete
  tools, implies write). They can untick write and delete.

The client stores and refreshes the token itself. No key is copied anywhere.

## Connect

Ask which environment and client they use, then give the steps. The developer runs the command or edits the file
themselves. The OAuth steps below apply only where the gateway has OAuth enabled; otherwise go straight to the
API key fallback.

- **Claude Code**: if the developer uses the iMBrace Claude Code plugin, the `imbrace` server is already added.
  Run `/mcp`, select `imbrace`, choose **Authenticate**, sign in and pick the organization and access. It always
  points to production. If `/mcp` shows the server as failed (client registration
  404), OAuth is not enabled on that gateway: disable the plugin's server and add one with an API key (below).
  Without the plugin (OAuth gateways): `claude mcp add --transport http imbrace https://app-gatewayv2.imbrace.co/mcp`,
  then `/mcp` → Authenticate.
  Another environment: add it under its own name (the plugin's server stays on production)
  (`claude mcp add --transport http imbrace-sandbox https://app-gateway.sandbox.imbrace.co/mcp`), then
  `/mcp` → that server → Authenticate. Each server signs in separately; its tools are named
  `mcp__imbrace-sandbox__...`, so call the one for the environment the developer asked about.
- **claude.ai, Claude Desktop and the mobile apps**: add a **custom connector**. OAuth gateways only, since a custom
  connector cannot send an API key.
  1. Settings → Connectors → **Add custom connector** (Team / Enterprise: an Owner adds it in the organization's
     connector settings first, then members connect it).
  2. Name it per environment (`iMBrace`, `iMBrace (sandbox)`), paste the MCP URL, and leave the advanced OAuth
     client ID and secret empty (the app registers itself).
  3. **Connect**, sign in, pick the organization and access on the consent screen.
  4. In a chat, turn the connector on from the tools menu.
  One connector per environment and organization; reconnect to switch organization or access. These apps connect
  from Anthropic's cloud, so the gateway must be reachable from the internet: an on-premise gateway behind a VPN
  needs Claude Code or another local client instead.
- **Codex CLI**, in `~/.codex/config.toml`:
  ```toml
  [mcp_servers.imbrace]
  url = "https://app-gatewayv2.imbrace.co/mcp"
  ```
  then `codex mcp login imbrace` on versions with MCP OAuth support.
- **Cursor**, in `.cursor/mcp.json` or `~/.cursor/mcp.json`:
  `{"mcpServers":{"imbrace":{"url":"https://app-gatewayv2.imbrace.co/mcp"}}}`; Cursor then offers to sign in
  to the server.
- **Clients with stdio only**: they need a stdio-to-HTTP bridge, such as the `mcp-remote` npm package, pointed at
  `https://app-gatewayv2.imbrace.co/mcp`; it opens the browser sign-in. Installing a bridge is the developer's
  choice: suggest it, do not install it yourself.
- **No URL at all**: the CLI runs a local stdio server from a saved profile: `imbrace mcp` (see `imbrace-cli`).

Then test with a read: "List my iMBrace boards" should call a tool such as `listBoards`.

### Fallback: API key

Use it where the gateway has no OAuth yet, for CI, headless machines, or a client without OAuth. Org key `api_...` from the iMBrace Portal:
**GovernCore → Generate External Token**. The developer puts it in an environment variable (`IMBRACE_API_KEY`)
themselves. Never ask for the key in the chat, never print it, and never write it into a file that gets committed.

- Claude Code: `claude mcp add --transport http imbrace https://app-gatewayv2.imbrace.co/mcp --header "Authorization: Bearer $IMBRACE_API_KEY"`
- Codex CLI: add `bearer_token_env_var = "IMBRACE_API_KEY"` under `[mcp_servers.imbrace]`.
- Cursor: `"headers": {"Authorization": "Bearer ${env:IMBRACE_API_KEY}"}` in the server entry.
- stdio bridge: pass the same `Authorization: Bearer $IMBRACE_API_KEY` header in the bridge's own header option.

A static `Authorization` header turns off the client's OAuth flow, and an empty key is rejected with 401, so
use one method per connection.

## Access

With **OAuth**, write and delete access come from the scopes granted on the consent screen. To change them, clear
the client's authentication for the server and sign in again.

With an **API key**, the connection is read-only unless the URL says otherwise:

| Parameter | Effect |
|---|---|
| `?allowWrite=1` | also create and update (API key only) |
| `?allowDestructive=1` | also delete, implies write (API key only) |
| `?services=dataBoard,workflow` | only tools of these services (`dataBoard`, `channel`, `platform`, `marketplace`, `workflow`, `aiAgent`) |
| `?tags=boards,records` | only tools with these topics |

`services` and `tags` narrow the available tools for either sign-in method: other tools are neither listed nor
callable. They are a filter, not access control; access comes from the OAuth scopes or, with an API key, from
`allowWrite` / `allowDestructive`. Recommend the narrowest access that does the
job, and sandbox before production.

## Using the tools

- Before any create, update or delete, say exactly what will change and get the developer's confirmation.
  Prefer sandbox for experiments.
- **AI agents**: `listAgents` (paged, `search` by name) gives an agent's id; `askAgent` runs it on one message
  (each call is a new conversation, and can take a few minutes). The agent reads at once, but an action that changes
  data waits for the person: the answer is `input-required` with an `approval_id` per action and nothing of it done.
  Show the actions to the developer, and only after they answer call `respondToAgentApproval` with each
  `approval_id` and `approved` true or false — never approve on their behalf. The run then continues; the answer's
  `results` say how each action ended. A request expires after 15 minutes (ask again). Both tools need write access.
- **Long answers**: `listFlows` and `listPieces` return a short summary of each item (`getFlow` / `getPiece` have the
  full definition). An answer too long for one reply comes back as the first items of its list with
  `_truncated: {returned, total}` — say that the list is partial, then narrow it with the tool's filters or paging
  (`search`, `limit`, `skip`, `cursor`) or fetch one item by id instead of repeating the same call.
- A "tool not enabled" error or a missing write/delete tool means the grant lacks `imbrace.write` /
  `imbrace.delete` (OAuth), the URL lacks `allowWrite` / `allowDestructive` (API key), or the `services` / `tags`
  filter on the URL excludes it. Explain what is needed; do not work around it.
- 401: not signed in, the sign-in expired, or the key is wrong, expired or from another environment. 403: the
  user's role in that organization lacks permission. 402 `plan_feature_unavailable` ("MCP access is not included
  in your plan"): the organization's plan does not include MCP access. An iMBrace admin enables it per plan; with
  OAuth, the developer can also sign in again and pick another organization whose plan includes it.
- Clients that read OpenAPI tool specs instead of MCP can use `GET <gateway>/agent-tools/openapi.json` with an
  API key header and the same filters.
