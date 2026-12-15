# iMBrace for Claude

Work with your iMBrace organization from Claude: CRM data boards and records, contacts, conversations, workflows
(FlowOps), AI agents, teams and users, and the apps it has built on iMBrace (vibe code).

The plugin connects Claude to iMBrace Cloud (cloud.imbrace.co) through its hosted MCP server, `imbrace`, and adds
one skill, `imbrace`, with the rules for using its tools safely. Sign-in happens in the browser; nothing is stored in
the plugin.

Vibe code (the apps your organization builds on iMBrace) goes through iMBrace Cloud too: iMBrace tries each app in its
sandbox by itself before it reaches Cloud.

## Sign in

1. In Claude Code, open the MCP server list, select `imbrace` and choose Authenticate. In the Claude apps, connect
   the iMBrace connector.
2. Sign in to iMBrace in the browser. On the consent screen pick the organization and the access to grant: read
   (always), create and update, and delete.
3. Back in Claude the iMBrace tools appear. To switch organization or access, clear the authentication of the server
   and sign in again.

Your organization's plan must include MCP access; an iMBrace admin enables it.

## What you can ask

- "List my iMBrace boards and how many items each has."
- "Show the latest conversations in my inbox."
- "Which AI agents are set up in my organization?"
- "Which apps has my organization built on iMBrace, and why does the booking app fail?" (vibe-code apps and their logs)
- "Create a test item in the Leads board named Claude review." (needs create and update access)

Claude asks before it creates, changes or deletes anything. When an iMBrace AI agent wants to change data, it pauses
and Claude shows you the actions to approve or reject.

## Data and privacy

Tool calls read, and with the access you grant change, records in the iMBrace organization you signed in to (for
example boards, contacts and conversations, which can include personal data). iMBrace keeps them in your account.
Everything runs as your iMBrace user, under the [iMBrace privacy policy](https://www.imbrace.co/privacy-policy/)
and [terms](https://www.imbrace.co/terms-and-conditions/). iMBrace Inc operates the MCP servers.

## More

- Documentation: [MCP overview](https://engineer.imbrace.co/mcp/overview/)
- Support: [GitHub issues](https://github.com/imbrace-co/imbrace-agent-toolkit/issues)
- Building with the iMBrace SDK or CLI: the `imbrace-developer` plugin in the same repository.

## License

MIT
