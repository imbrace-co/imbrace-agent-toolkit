# iMBrace for Qoder

Work with your iMBrace organization from Qoder: CRM data boards and records, contacts, conversations, workflows
(FlowOps), AI agents, teams and users, and the apps it has built on iMBrace (vibe code).

The plugin connects Qoder to iMBrace Cloud through its hosted MCP server, `imbrace`, and adds one skill, `imbrace`,
with the rules for using its tools safely. Sign-in happens in the browser with OAuth 2.0; no key or password is stored
in the plugin.

## Prerequisites

- An iMBrace Cloud account in an organization whose plan includes MCP access (an iMBrace admin enables it).
- Your role in that organization decides what the tools can read and change.

## Sign in

1. After installing the plugin, connect the `imbrace` MCP server when Qoder asks for authorization.
2. Sign in to iMBrace in the browser. On the consent screen pick the organization and the access to grant: read
   (always), create and update, and delete.
3. Back in Qoder the iMBrace tools appear. To switch organization or access, disconnect the server and sign in again.

## What you can ask

- "List my iMBrace boards and how many items each has."
- "Show the latest conversations in my inbox."
- "Which AI agents are set up in my organization?"
- "Which apps has my organization built on iMBrace, and why does the booking app fail?"
- "Create a test item in the Leads board named Qoder review." (needs create and update access)

The skill makes the agent ask before it creates, changes or deletes anything. When an iMBrace AI agent wants to change
data, it pauses and the agent shows you the actions to approve or reject.

## Limitations

- Write and delete tools appear only when you grant create/update or delete on the consent screen.
- One organization per sign-in; sign in again to switch.
- Building and deploying vibe-code apps needs the `imbrace-vibe-code` command-line tool; the plugin lists, inspects
  and deletes apps.

## Data and privacy

Tool calls read, and with the access you grant change, records in the iMBrace organization you signed in to (for
example boards, contacts and conversations, which can include personal data). Everything runs as your iMBrace user,
under the iMBrace privacy policy and terms (www.imbrace.co). iMBrace Inc operates the MCP server.

## More

- Documentation: engineer.imbrace.co → MCP
- Support: GitHub issues of imbrace-co/imbrace-agent-toolkit

## License

MIT
