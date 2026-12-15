---
name: imbrace
description: Use the iMBrace tools safely. Use when the user asks about their iMBrace organization (data boards and records, contacts, conversations, workflows, AI agents, teams and users), when an iMBrace tool needs sign-in, or when an iMBrace tool call fails or a tool is missing.
---

# Working with iMBrace

The iMBrace tools act inside one iMBrace organization, as the person who signed in. Every call goes through the
normal iMBrace permissions: the organization, the person's role and the organization's plan all apply.

## Sign-in and access

- The person signs in to iMBrace in the browser the first time a tool is used (in Claude Code: the MCP server list,
  the `imbrace` server, Authenticate). They never paste anything into the chat.
- On the consent screen they pick the organization and the access: read always, create and update (write), and
  delete. They can leave write and delete off.
- One sign-in works in one organization. To work in another organization or change the access, they sign in again.

## Rules

- Read first. Before any create, update or delete, say exactly what will change (which records, which fields, how
  many) and wait for the person to confirm. Prefer a test organization for experiments.
- Delete only what the person named, after they confirmed that exact deletion.
- Show real results from the tools. Do not invent ids, names or counts.

## AI agents

- `listAgents` (paged, search by name) gives an agent's id. `askAgent` sends that agent one message; each call is
  a new conversation and can take a few minutes.
- The agent reads at once, but anything that would change data waits for the person: the answer is
  `input-required` with an `approval_id` per action, and none of it is done yet. Show the actions to the person,
  and only after they answer call `respondToAgentApproval` with each `approval_id` and their decision. Never approve
  on their behalf. A request expires after 15 minutes; ask again if it does.

## Long answers

`listFlows` and `listPieces` return a short summary of each item; `getFlow` and `getPiece` have the full
definition. An answer too long for one reply comes back as the first items with `_truncated` (returned and total):
say that the list is partial, then narrow it with the tool's filters or paging, or fetch one item by id.

## When a call fails

- A missing create, update or delete tool, or a "tool not enabled" error: the sign-in did not grant write or
  delete. Explain it; the person can sign in again and grant it. Do not work around it.
- 401: not signed in or the sign-in expired. Ask the person to sign in again.
- 403: the person's role in that organization lacks the permission. An organization admin can change the role.
- 402 "MCP access is not included in your plan": the organization's plan does not include MCP access. An iMBrace
  admin enables it, or the person signs in again and picks an organization whose plan includes it.
