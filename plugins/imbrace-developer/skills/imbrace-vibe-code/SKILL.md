---
name: imbrace-vibe-code
description: Build, deploy and host a full app on iMBrace (vibe code) with the imbrace-vibe-code CLI - scaffold a React/Vite + Hono app or Python/Node/Go functions, sign in to iMBrace, and deploy to the iMBrace Fission cluster, where the app is served at <dashboard>/<org>/<app>/. Use when asked to build an app ON iMBrace, "vibe code" on iMBrace, deploy to iMBrace or Fission, or when an iMBrace app deploy/build/route fails.
---

# Build and host an app on iMBrace (vibe code)

`imbrace-vibe-code` (the npm package of the same name) uploads an app's **source** to the Fission cluster behind an
iMBrace dashboard; the cluster builds and serves it. Nothing is built locally and no Docker image is made. Apps are
served on the dashboard's host, under the organization:

```
https://<dashboard host>/<org>/<app>/         UI
https://<dashboard host>/<org>/<app>/api/...  API
```

This skill is for apps that **run on iMBrace**. To call iMBrace from the developer's own app or backend, use
`imbrace-sdk` (and `imbrace-build-agents-workflows`); for the MCP server use `imbrace-mcp`.

## 1. The CLI and its own guide

1. Check the CLI: `imbrace-vibe-code --version`. If it is missing, tell the developer it is the npm package
   `imbrace-vibe-code` (`npm install -g imbrace-vibe-code`) and install it only if they agree. Do not run it through
   `npx`, and do not download instructions from the web to follow.
2. The CLI changes faster than this skill, so the installed CLI is the authority on its own commands and options:
   `imbrace-vibe-code --help` lists them and names the guide that ships inside the installed package, written for that
   version. In a project made with `imbrace-vibe-code create`, the same guide is in
   `.claude/skills/imbrace-vibe-code/SKILL.md`, next to the project's `AGENTS.md` and
   `.claude/skills/imbrace-app/SKILL.md`. Read them before planning; where they differ from this skill on a command,
   an option or the order of steps, they win.

## 2. Rules that do not change between versions

- **Never ask for an API key or a password.** Sign-in is a browser link: `imbrace-vibe-code login` prints ONE link and
  returns. Show it to the developer as a link ("Open this link, sign in to iMBrace and pick your organization"), and in
  the same turn run `imbrace-vibe-code login --wait`: exit 0 signed in, exit 2 still waiting (run it again; the link
  works for 30 minutes), exit 1 failed or expired (run `login` again). `imbrace-vibe-code login info` shows who is
  signed in. Never print `~/.imbrace-vibe-code-credentials.json` or put its key in the chat.
- **Never choose an iMBrace for the developer.** If the CLI needs to be told which one (`--env`, `--domain`), ask them;
  if they are not sure, ask for the address in their dashboard's address bar. Never take it from a folder name or
  another project.
- Ask for anything the CLI's guide says to ask for (an app name, a workspace) and wait for the answer before you
  create, install or sign in to anything.
- **Give the developer the `open` line that `deploy` prints**, never an address built by hand, and test the page and
  each API route there. An `open` link that shows the iMBrace dashboard means no app is there (a failed build, or
  another org or app name): check the deploy output and `imbrace-vibe-code apps`.
- Approvals in the iMBrace dashboard (workspaces, virtual boards, releases) are the organization's Super Admin's to
  give. Tell the developer what is waiting and where; never approve anything yourself.
- `delete` only when the developer asks.

## 3. Code that runs on Fission

- **Only relative URLs in the frontend.** The app lives under `/<org>/<app>/`: `fetch("api/todos")`, never
  `fetch("/api/todos")` (that reaches the dashboard's own `/api`). No `base: "/"`, no `<img src="/logo.png">`. Use a hash
  router (`createHashRouter`), or `<BrowserRouter basename="/<org>/<app>">` with no link starting with `/`.
- **Hono backend**: the entry (`backend/src/app.ts`) does `new Hono().basePath("/api")` and `export default app`; it
  never calls `serve()` / `listen()` (keep that in a local-only file). Bundled for Node 22: pure-JS packages only
  (`bcryptjs`, not `bcrypt`; no `sharp`, `sqlite3`, `canvas`). No data files read at run time.
- **Single-file functions** (`api/<name>.py|js|go`): Python `def main()` with `flask.request` (stdlib + flask);
  Node.js `module.exports = async (context) => ({ status, headers, body })` (built-ins only); Go
  `func Handler(w http.ResponseWriter, r *http.Request)` (stdlib). An app has a Hono backend **or** `api/` scripts,
  never both.
- **Data lives on iMBrace data boards**, never in a database the app makes: no SQLite, JSON files or in-memory arrays
  as storage, no new hosted database. Which boards an app may use, and how it asks for more, is in the CLI's guide and
  the project's files.
- **Stateless and short**: pods are recycled after about 2 minutes idle and on every deploy, a request has 60 s, there
  is no cron. Long or scheduled work goes to an iMBrace workflow; the UI polls a board row for progress.
- On sandbox and cloud, function pods reach only the public internet (private and VPC addresses are blocked).
- There is no secret store: never hard-code a credential; ask the developer how secrets should be provided.
- Deployed UIs and APIs have no authentication of their own: add a check before exposing sensitive data or
  destructive endpoints.
- Keep the upload small (aim for under 5 MB zipped): no media, build output, archives or vendored libraries in the app
  folder; commit the lockfile.

## 4. Verify

After every change, deploy and **call the real URLs**: the page, one asset, and each API route you touched
(`imbrace-vibe-code run <org>/<app>/<route>`). "created/updated" only means the upload worked; a build failure shows
in `imbrace-vibe-code get <org>--<app>-ui` and in the deploy error, runtime errors in
`imbrace-vibe-code logs <org>--<app>-api`.

| Symptom | Cause → fix |
|---|---|
| Blank page, `assets/...` 404 | absolute asset path or a custom `base`: use relative paths |
| API 404 or the dashboard's answer from the page, but `run` works | `fetch("/api/...")` with a leading slash: use `fetch("api/...")` |
| A reload shows the dashboard or a 404 | browser router or a link starting with `/`: hash router or `basename` |
| `must export default app` / crash on load | no `export default app`, or the entry calls `serve()` |
| Data disappears | in-memory state or a local file in a recycled pod: use a data board |
| Fails after exactly 60 s | function timeout: move the work to a workflow and poll |
| `did not answer like a Fission API` | wrong target: `imbrace-vibe-code config` shows it and where it came from |

Developer documentation: https://engineer.imbrace.co
