---
name: imbrace-vibe-code
description: Build, try and release an app that runs on iMBrace (vibe code) with the imbrace-vibe-code CLI. Use when asked to build an app ON iMBrace, "vibe code" on iMBrace, build the app of an iMBrace workspace (pasted workspace instructions), deploy or release an app to iMBrace, sign in to iMBrace for an app, or when an iMBrace app build, deploy or route fails.
---

# Build an app on iMBrace (vibe code)

The `imbrace-vibe-code` CLI (the npm package of the same name) builds an app on iMBrace: it scaffolds the project,
signs in to the organization's iMBrace, uploads the source (the cluster builds it; nothing is built locally) and
serves the app under the organization, at `<dashboard>/<org>/<app>/`.

This skill is for apps that **run on iMBrace**. To call iMBrace from the developer's own app or backend, use
`imbrace-sdk` (and `imbrace-build-agents-workflows`); to give an AI agent the iMBrace tools, use `imbrace-mcp`.

## 1. The CLI and its own guide

1. Check the CLI: `imbrace-vibe-code --version`. If it is missing, tell the developer it is the npm package
   `imbrace-vibe-code` and install it only if they agree.
2. The CLI changes faster than this skill, so **the installed CLI is the authority** on its commands, its options and
   the order of the steps: `imbrace-vibe-code --help` lists them and names the guide that ships inside the installed
   package, written for that version. In a project made with `imbrace-vibe-code create`, the same guide is in
   `.claude/skills/imbrace-vibe-code/SKILL.md`, next to the project's `AGENTS.md` and
   `.claude/skills/imbrace-app/SKILL.md`. Read them before planning and follow them; where they differ from this
   skill, they win.

## 2. How an app goes live

The developer does not pick a sandbox or a production environment. An app is built and tried in the sandbox of the
organization's own iMBrace on its own, and goes to production only when the developer asks to send it for approval
and the organization's Super Admin approves it in the iMBrace dashboard. Talk to the developer in those words:
"sign in", "try the app", "send it for approval". The CLI's guide has the details (workspaces, virtual boards,
release).

## 3. Rules that do not change between versions

- **Never ask for an API key or a password.** Sign-in is a link the CLI prints: show it to the developer as a link
  ("open this link, sign in to iMBrace and pick your organization") and wait for the sign-in as the guide says.
  Never print the CLI's credentials file or put a key in the chat.
- **Never choose an iMBrace for the developer.** By default the CLI signs in to the organization's iMBrace. Pass
  another one (`--domain` with the address of its dashboard) only when the developer names it, for example an
  iMBrace their company runs itself; if they are not sure, ask for the address in their dashboard's address bar.
  Never take it from a folder name or another project.
- Ask for anything the guide says to ask for (a workspace, an app name) and wait for the answer before you create,
  install or sign in to anything.
- **Give the developer the address the CLI prints** after a deploy, never one built by hand, and check the page and
  each API route you touched there.
- Send an app for approval only when the developer asks. Approvals in the iMBrace dashboard (workspaces, virtual
  boards, releases) are the Super Admin's to give: tell the developer what waits and where; never approve anything
  yourself.
- Delete an app only when the developer asks.

Developer documentation: https://engineer.imbrace.co
