# iMBrace Developer plugin

Teaches your coding agent how to build on [iMBrace](https://engineer.imbrace.co), the customer-engagement platform
for CRM data boards, conversations, AI agents, workflows and knowledge hubs. Optionally connects the iMBrace hosted
MCP server so the agent can read (and, if you allow it, change) your iMBrace data.

## Install (Claude Code)

```bash
claude plugin marketplace add imbrace-co/imbrace-agent-toolkit
claude plugin install imbrace-developer@imbrace-developer-tools
```

Inside a session: `/plugin marketplace add imbrace-co/imbrace-agent-toolkit`, then
`/plugin install imbrace-developer@imbrace-developer-tools`.

## Skills

| Skill | Use it for |
|---|---|
| `imbrace-get-started` | First use: pick an environment, get an API key safely, make one verified call |
| `imbrace-sdk` | TypeScript `@imbrace/sdk` and Python `imbrace`: client setup, namespaces, errors |
| `imbrace-mcp` | Connect the hosted MCP server in any client; OAuth sign-in, API key fallback |
| `imbrace-cli` | Sign in and script the `imbrace` CLI |
| `imbrace-build-agents-workflows` | AI agent + streaming chat, workflows, knowledge hubs, CRM boards end to end |
| `imbrace-vibe-code` | Build an app that runs on iMBrace with the `imbrace-vibe-code` CLI: sign in, try it, send it for approval |

Skills load on their own when your request matches, for example *"Help me get started with iMBrace"*.

## MCP server (Claude Code)

The plugin adds the hosted iMBrace MCP server as `imbrace`, with no credential stored in the plugin.

It connects to production, `https://app-gatewayv2.imbrace.co/mcp`. For sandbox or an on-premise gateway, see the
[MCP overview](https://engineer.imbrace.co/mcp/overview/).
`?services=` and `?tags=` on the URL narrow the tools that are listed and can be called. Access control is
separate: OAuth scopes (below), or `allowWrite` / `allowDestructive` with an API key.

### OAuth sign-in

1. Run `/mcp`, select `imbrace` and choose **Authenticate**.
2. Sign in to iMBrace in the browser. On the consent screen pick the **organization** and the **access** to grant:
   read (`imbrace.read`, always), create/update (`imbrace.write`), delete (`imbrace.delete`).
3. Back in Claude Code the tools appear. To switch organization or access, use `/mcp` → `imbrace`
   → clear authentication, then Authenticate again. Write and delete come from these scopes, not from the URL.

### API key (CI, clients without OAuth)

Add the server yourself with an org key (`api_...`, from the iMBrace Portal, **GovernCore → Generate External
Token**) read from an environment variable, and disable the plugin's `imbrace` server or the plugin if you do not
want two entries:

```bash
claude mcp add --transport http imbrace https://app-gatewayv2.imbrace.co/mcp \
  --header "Authorization: Bearer $IMBRACE_API_KEY"
```

API-key connections are read-only unless the URL has `?allowWrite=1` (or `?allowDestructive=1` for deletes);
`?services=` and `?tags=` narrow the available tools on top of that.
Never paste the key into the chat or commit it.

## Claude (web, desktop and mobile): custom connector

Without Claude Code, connect iMBrace to Claude as a **custom connector** (OAuth; custom connectors cannot send an
API key).

1. In Claude, open **Settings → Connectors** and choose **Add custom connector**. On a Team or Enterprise plan an
   Owner adds it first under the organization's connector settings; members then connect it from their own
   settings.
2. Name it `iMBrace` and paste `https://app-gatewayv2.imbrace.co/mcp`. Leave the advanced OAuth client ID and secret empty: Claude registers itself with iMBrace.
3. Choose **Connect**, sign in to iMBrace, and on the consent screen pick the organization and the access (read,
   write, delete).
4. In a chat, turn the connector on from the tools menu, then ask, for example, *"List my iMBrace boards"*.

Notes:

- One connector per organization. To switch organization or access, disconnect the connector and
  connect it again.
- A connector added on claude.ai is also available in Claude Desktop and the mobile apps.

## Network and data

The plugin's MCP server is `https://app-gatewayv2.imbrace.co/mcp`. Beyond it, the skills tell your agent to call
only these services, and only when you (or your agent, with your approval) run the commands or code they suggest:

| Service | Used for |
|---|---|
| iMBrace API gateway: `https://app-gatewayv2.imbrace.co` (production), `https://app-gateway.sandbox.imbrace.co` (sandbox), or your on-premise gateway | SDK and CLI calls |
| iMBrace sign-in: `https://auth.imbrace.co` (or your environment's) | Browser sign-in for the MCP server (OAuth) |
| `https://engineer.imbrace.co` | Documentation links for you to read; the skills do not fetch it |
| npm (`registry.npmjs.org`) and PyPI (`pypi.org`) | Only if you install `@imbrace/sdk`, `@imbrace/cli` or the Python `imbrace` package yourself, or agree that your agent installs the `imbrace-vibe-code` CLI |

**Credentials.** The plugin stores no credential. Sign-in uses OAuth. If you choose an API key instead, you set
`IMBRACE_API_KEY` yourself, and the skills send it only to the iMBrace gateway you chose.

**Data.** Tool calls read, and with the access you grant change, records in the iMBrace organization you signed in
to (for example boards, contacts and conversations, which can include personal data). iMBrace keeps them in your
account. Everything runs as your iMBrace user, under the
[iMBrace privacy policy](https://www.imbrace.co/privacy-policy/) and
[terms](https://www.imbrace.co/terms-and-conditions/). iMBrace Inc operates the MCP server and the services
above, except npm and PyPI.

## Support

Issues: https://github.com/imbrace-co/imbrace-agent-toolkit/issues · Docs: https://engineer.imbrace.co
