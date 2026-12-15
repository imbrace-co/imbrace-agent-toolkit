---
name: imbrace
description: Use the iMBrace tools safely. Use when the user asks about their iMBrace organization (data boards and records, contacts, conversations, workflows, AI agents, teams and users, vibe-code apps and workspaces), when an iMBrace tool needs sign-in, or when an iMBrace tool call fails or a tool is missing.
---

# Working with iMBrace

The iMBrace tools act inside one iMBrace environment and one organization, as the person who signed in. Every call goes through the
normal iMBrace permissions: the organization, the person's role and the organization's plan all apply.

## Environments

The plugin offers two iMBrace environments, each its own MCP server with its own accounts and data:

- `imbrace-prod`: iMBrace Cloud (cloud.imbrace.co), the live iMBrace with real customer data. The default.
- `imbrace-sandbox`: iMBrace Sandbox (sandbox.imbrace.co), for trying iMBrace and testing. It works exactly like
  iMBrace Cloud; only the address and the data differ.

Rules for environments:

- Do not ask for an environment up front. Use the one the person names in the chat ("in sandbox…", "in
  production…"). When they name none, use the environment that is connected if only one is, else iMBrace Cloud.
- When iMBrace Cloud was chosen by default and both are connected, say so in the answer, and before any change
  confirm it is iMBrace Cloud the person means.
- If more than one environment is connected, the same tools appear once per environment. Recommend that the person
  disconnects the environments they are not working with, so no call goes to the wrong one.
- Use only the tools of the chosen environment. Name the environment in every answer that shows data and in every
  confirmation before a change ("in production: delete 2 items from Leads"). Be extra careful in production.
- Never move to another environment on your own. If the person asks for another one, confirm the switch first; if
  that environment is not connected, ask them to connect it.
- Ids, organizations and accounts do not carry over between environments.

## Sign-in and access

- The person signs in to iMBrace in the browser the first time a tool of an environment is used (in Claude Code:
  the MCP server list, the server of that environment, Authenticate). Each environment has its own sign-in and its
  own account. They never paste anything into the chat.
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

## Vibe code (apps on iMBrace)

Vibe code goes through iMBrace Cloud only: use the `imbrace-prod` tools, whichever environment the rest of the chat
uses. An app built on iMBrace is served under the organization, at `https://cloud.imbrace.co/<org>/<app>/`. iMBrace
itself tries each app in its sandbox and sends it to iMBrace Cloud once the organization's Super Admin approves it:
the person never deploys to the sandbox, and never connects `imbrace-sandbox` for vibe code. If they ask about vibe
code while only `imbrace-sandbox` is connected, tell them it runs on iMBrace Cloud and ask them to connect it.

The tools act as the person who signed in and see only that organization's apps:

- `listVibeWorkspaces` first. When it lists workspaces, an app is built for one of them: ask which one, and
  `getVibeWorkspace` gives its app key, virtual boards and the requests waiting for approval. When
  `workspaces_supported` is false, iMBrace Cloud has no workspaces yet and an app is built and deployed on its own.
- `listVibeApps` and `getVibeApp`: the deployed apps, the address each is served at, their API functions and build
  status. Give the person the `url` the tool returns, never an address built by hand.
- `getVibeAppLogs`: why a page or an API route fails. A function that has no running pod starts on its first
  request: when the logs are empty, ask the person to open the app once, then read them again.
- `deleteVibeApp` only when the person asked to delete that app, after they confirmed its name.
- These tools do not build or deploy an app. Building one needs a coding agent with the iMBrace developer tools
  (the `imbrace-developer` plugin); say so instead of improvising the steps. Approvals (workspaces, virtual boards,
  releases) belong to the Super Admin in the iMBrace dashboard: say what waits and where, never approve anything
  yourself.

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
