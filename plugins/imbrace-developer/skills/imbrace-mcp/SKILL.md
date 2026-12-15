---
name: imbrace-mcp
description: Connect an AI agent or coding tool to the iMBrace hosted MCP server and use its tools safely. Use when asked to connect iMBrace over MCP, set up iMBrace tools in Claude Code, Codex, Cursor, Claude Desktop or another MCP client, sign in to iMBrace over OAuth, enable write or delete access, or when an iMBrace MCP tool call fails or is missing.
---

# iMBrace MCP server

The iMBrace gateway hosts a Model Context Protocol server at `<gateway>/mcp` (streamable HTTP). Nothing to install.
Every tool call is replayed through the normal API as the signed-in user, so organization scope, role permissions
and licences apply. Reference: https://engineer.imbrace.co/mcp/overview/

This skill covers the production server, `https://app-gatewayv2.imbrace.co/mcp`, the one the iMBrace plugin
declares. Each environment has its own accounts, organizations and API keys; if the developer works in another
environment (sandbox or an on-premise gateway), point them to the MCP overview above for its setup and do not add
servers for it yourself.

## How sign-in works

Two methods, one per connection:

- **OAuth 2.1**: production has it enabled.
- **API key** (`Authorization: Bearer api_...`): for CI and clients without OAuth.

With OAuth, a client that connects with only the URL gets a 401 that points it to the iMBrace sign-in. The developer signs in in the browser, then on the consent screen picks:

- **the organization** the connection works in (one per connection; sign in again to switch), and
- **the access**: `imbrace.read` (always), `imbrace.write` (create and update tools), `imbrace.delete` (delete
  tools, implies write). They can untick write and delete.

The client stores and refreshes the token itself. No key is copied anywhere.

## Connect

Ask which client they use, then give the steps. The developer runs the command or edits the file themselves.

- **Claude Code**: if the developer uses the iMBrace Claude Code plugin, the `imbrace` server is already added.
  Run `/mcp`, select `imbrace`, choose **Authenticate**, sign in and pick the organization and access. It always
  points to production.
  Without the plugin: `claude mcp add --transport http imbrace https://app-gatewayv2.imbrace.co/mcp`, then `/mcp` →
  Authenticate.
- **claude.ai, Claude Desktop and the mobile apps**: add a **custom connector** (OAuth only, since a custom
  connector cannot send an API key).
  1. Settings → Connectors → **Add custom connector** (Team / Enterprise: an Owner adds it in the organization's
     connector settings first, then members connect it).
  2. Name it `iMBrace`, paste `https://app-gatewayv2.imbrace.co/mcp`, and leave the advanced OAuth client ID and
     secret empty (the app registers itself).
  3. **Connect**, sign in, pick the organization and access on the consent screen.
  4. In a chat, turn the connector on from the tools menu.
  One connector per organization; reconnect to switch organization or access.
- **Codex CLI**, in `~/.codex/config.toml`:
  ```toml
  [mcp_servers.imbrace]
  url = "https://app-gatewayv2.imbrace.co/mcp"
  ```
  then `codex mcp login imbrace` on versions with MCP OAuth support.
- **Cursor**, in `.cursor/mcp.json` or `~/.cursor/mcp.json`:
  `{"mcpServers":{"imbrace":{"url":"https://app-gatewayv2.imbrace.co/mcp"}}}`; Cursor then offers to sign in
  to the server.

Then test with a read: "List my iMBrace boards" should call a tool such as `listBoards`.

### Fallback: API key

Use it for CI, headless machines, or a client without OAuth. Org key `api_...` from the iMBrace Portal:
**GovernCore → Generate External Token**. The developer puts it in an environment variable (`IMBRACE_API_KEY`)
themselves. Never ask for the key in the chat, never print it, and never write it into a file that gets committed.

- Claude Code: `claude mcp add --transport http imbrace https://app-gatewayv2.imbrace.co/mcp --header "Authorization: Bearer $IMBRACE_API_KEY"`
- Codex CLI: add `bearer_token_env_var = "IMBRACE_API_KEY"` under `[mcp_servers.imbrace]`.
- Cursor: `"headers": {"Authorization": "Bearer ${env:IMBRACE_API_KEY}"}` in the server entry.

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
`allowWrite` / `allowDestructive`. Recommend the narrowest access that does the job.

## Using the tools

- Before any create, update or delete, say exactly what will change and get the developer's confirmation.
  Prefer a test organization for experiments.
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
