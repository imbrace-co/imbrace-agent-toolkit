---
name: imbrace-vibe-code
description: Build, deploy and host a full app on iMBrace (vibe code) with the imbrace-vibe-code CLI - scaffold a React/Vite + Hono app or Python/Node/Go functions, sign in to iMBrace, and deploy to the iMBrace Fission cluster, where the app is served at <dashboard>/<org>/<app>/. Use when asked to build an app ON iMBrace, "vibe code" on iMBrace, deploy to iMBrace or Fission, or when an iMBrace app deploy/build/route fails.
---

# Build and host an app on iMBrace (vibe code)

Everything this skill needs is in this file. Do not download other instructions to follow, and do not install or
update a CLI without the developer's go-ahead.

`imbrace-vibe-code` (npm package of the same name) uploads an app's **source** to the Fission cluster behind an
iMBrace dashboard; the cluster builds and serves it. Nothing is built locally and no Docker image is made.

Every app is served on the host of the iMBrace dashboard, under its organization:

```
https://<dashboard host>/<org>/<app>/         UI
https://<dashboard host>/<org>/<app>/api/...  API
```

e.g. `https://webapp.sandbox.imbrace.co/acme/my-app/`. There are no per-app domains. **Give the developer the `open`
line that `deploy` prints**, never an address built by hand, and test the page and the API there.

This skill is for apps that **run on iMBrace**. To call iMBrace from the developer's own app or backend, use
`imbrace-sdk` (and `imbrace-build-agents-workflows`); for the MCP server use `imbrace-mcp`.

## 0. Before anything else

**Ask the developer two things in one message, and wait for the answers** before you create, install or sign in to
anything:

- a short app name (`a-z 0-9` and single `-`);
- which iMBrace they use: **iMBrace Cloud** (`cloud.imbrace.co`), **iMBrace Sandbox** (`webapp.sandbox.imbrace.co`,
  for trying things out), or **another address** (the dashboard they use, e.g. their company's own). If they are not
  sure, ask them to open their iMBrace dashboard and tell you the address in the address bar.

There is no default environment: never pick one yourself, and never take it from a folder name or another project.
**Never ask for an API key or a password**: the sign-in is a browser link.

Check the CLI: `imbrace-vibe-code --version`. If it is missing, tell the developer it is the npm package
`imbrace-vibe-code` and that they can install it with `npm install -g imbrace-vibe-code`; install it only if they
agree; do not run it through `npx`.

## 1. Create, sign in, set up, deploy

1. **Create the project**: `imbrace-vibe-code create <app> --template imbrace-app`, then `cd <app>`.
2. **Sign in** to the iMBrace they chose. First `imbrace-vibe-code login info`: if it shows a valid sign-in
   (status OK) to that iMBrace and organization, go to step 3. Otherwise run `imbrace-vibe-code login --env cloud`,
   `login --env sandbox` or `login --domain <the address they gave>`. It prints ONE link and returns at once. Show
   the developer the link and tell them: "Open this link, sign in to iMBrace and pick your organization. I'll carry
   on once you're signed in." They sign in on the iMBrace page, never in the chat.
   In the same turn, run `imbrace-vibe-code login --wait`. It returns when the browser is done:
   - exit 0: signed in; it prints the email and organization. Tell the developer.
   - exit 2: still waiting (each run waits about 2 minutes). Run `login --wait` again; the link works for 30 minutes.
   - exit 1: failed or expired. Run `login` again for a new link.

   The CLI keeps an org API key, acting as that person, in `~/.imbrace-vibe-code-credentials.json`. Never print that
   file or put the key in the chat. With no browser on this machine (a cloud agent), or an iMBrace without SSO:
   `npm run login -- --env <env> --manual`, where the developer pastes a key into the terminal themselves.
3. **Set the project up**: `npm run setup`, then `npm run login --` with the same `--env cloud`, `--env sandbox` or
   `--domain <address>` as step 2. It copies the key into `.env` and writes the environment and organization into
   `backend/src/imbrace.manifest.json`.
4. **Build.** Ask what the business needs. The project's own `.claude/skills/imbrace-app/SKILL.md` (part of the
   template you just created) describes its boards, functions and agents. Then `npm run provision`. Test locally with
   `npm run dev:api` and `npm run dev:ui`.
5. **Deploy**: `npm run deploy -- --name <app> --yes`. Its first line names the target (`Fission API: https://<host>/
   fission-ui/api (...)`); if that is not the developer's iMBrace, stop and fix it (`--your-server <dashboard host>`).
   Give the developer the `open` link it prints.

**Organization.** The org in the address is the iMBrace organization the project is signed in to, lower-case with
`-` ("Na test" -> `na-test`); the CLI knows the exceptions. Never ask the developer for it. Other folders need
`--org <org>` (or `imbrace-vibe-code config set-org <org>`). Org and app use `a-z 0-9` and single `-`; the org is at most
24 characters, `<org>--<app>` at most 40, and some org names are reserved (`api`, `crm`, `fission`, `login`, ...).

**Target.** First match wins, and every command prints it: `--your-server <ip | domain>` > env
`IMBRACE_VIBE_API_URL` > the gateway that `npm run login` wrote into the manifest (Cloud -> `cloud.imbrace.co`,
Sandbox -> `webapp.sandbox.imbrace.co`, another iMBrace -> its own dashboard host) > `config set-server`.
`imbrace-vibe-code config` shows the target, the org and the app address. `--env` only chooses where `login` signs in.

An `open` link that shows the iMBrace dashboard means **no app is there** (a failed build, or another org or app name):
check the deploy output and `imbrace-vibe-code apps`.

**A project made with `imbrace-vibe-code-v2`** (its `scripts/vibe-cli.mjs` names `imbrace-vibe-code-v2`): that CLI is
replaced by `imbrace-vibe-code`. Tell the developer the project must be moved to the new CLI first, and point them to
the migration section of the vibe-code guide on https://engineer.imbrace.co; do not deploy it with v2.

## 2. Pick a layout: the folder shape decides everything

| Folder content | Detected as | The cluster |
|---|---|---|
| `package.json` with `scripts.build` + `index.html` | **frontend** | `npm ci` → `npm run build -- --base=./` → serves `dist/` (or `build/`, `out/`) |
| `package.json` with dependency `hono` | **backend** (owns all of `/api/*`) | `npm ci` → esbuild bundles the entry |
| `ui/` (or `public/`, `static/`, `web/`) without package.json, or a root `index.html` | pre-built static UI | nothing |
| `api/*.py`, `api/*.js`, `api/*.go` | one function per file at `/api/<file>` | Go is compiled |

- Prefer the fullstack layout (`create <app>`, or the `imbrace-app` template) for anything with npm dependencies;
  `--template scripts` for a few stdlib-only endpoints.
- An app has a Hono backend **or** `api/` scripts, never both (rejected with a 400). Past 3–4 endpoints sharing
  logic, use a Hono backend.
- `node_modules/`, `dist/`, `.git/` and dotfiles are skipped. Never add `vibe_build.sh`, `vibe_static.js` or
  `vibe_hono_adapter.mjs` (reserved names).

### Where the data lives: never create a database

- Records go on **iMBrace data boards**: the `imbrace-app` manifest declares them and `npm run provision` creates them.
  People and companies the business deals with go into the organization's own **CRM** boards (Contacts, Companies,
  Opportunities, Tasks), never a new board.
- A question asked of several boards is a **virtual board** (a saved SELECT), not a loop in JavaScript: an app reads
  100 rows at a time and does not filter on the platform. `npm run login` and `npm run doctor` say
  `Virtual boards: YES` or `NO` for that iMBrace; follow the project's imbrace-app skill for each case. With YES, the
  organization's super admin approves each virtual board once in DataIQ, and `deploy` refuses the app until then.
- No SQLite, JSON files, in-memory arrays as storage, or new hosted database: pods have no lasting disk and there is
  no secret store. Use another store only when the developer names an existing, internet-reachable one.
- Uploaded files go through the platform's upload (`"uploads": true`), not into the app folder or a board.

### Split the app by how often each part runs

- Every visit: the app shell and main screens, in the one frontend and one backend. Keep both small.
- Now and then (reports, exports, admin): a lazy-loaded screen; heavy libraries in an iMBrace function, not the backend.
- When data changes: a board automation + a function. On a schedule or long work (near 60 s): an iMBrace workflow
  or a function that writes progress to a board row the UI polls. There is no cron in a vibe function.
- One app = one business purpose. Every active function is a pod (about 40 run at once per environment).

## 3. Frontend rules

- **Only relative URLs.** The app lives under `/<org>/<app>/`: `fetch("api/todos")`, never `fetch("/api/todos")`
  (that reaches the dashboard's own `/api`). No `base: "/"`, no `<img src="/logo.png">`: import assets or use `./`.
- Router: `createHashRouter` / `HashRouter` (the template's), or `<BrowserRouter basename="/<org>/<app>">` with no link
  starting with `/`.
- `npm run build` must pass from a clean `npm ci`; commit `package-lock.json`. Lazy-load screens not used on every visit.
- Local dev: proxy `/api` to the backend in `vite.config.js` (`server.proxy: { "/api": "http://localhost:8787" }`).

## 4. Backend rules (Hono)

```ts
// backend/src/app.ts  (entry search order: src/app.ts, src/app.js, src/index.ts, src/index.js, app.ts, index.ts, server.ts)
import { Hono } from "hono";
const app = new Hono().basePath("/api");
app.get("/todos", (c) => c.json([]));
export default app;               // required: the platform calls app.fetch()
```

- Never call `serve()` / `listen()` in the entry file (keep that in a local-only `src/index.ts`).
- Bundled for `node22`: pure-JS packages only (`bcryptjs`, not `bcrypt`; no `sharp`, `sqlite3`, `canvas`).
- No `__dirname`-relative data files: only the bundle is deployed. Return JSON errors with status codes.
- UI and API are same-origin: no CORS needed.

## 5. Single-file functions (`api/<name>.ext`)

| Language | Contract | Libraries |
|---|---|---|
| Python | `def main():` reads `flask.request`, returns a dict, str or `(body, status)` | stdlib + `flask` only; never name a module `server.py` |
| Node.js 22 | `module.exports = async (context) => ({ status, headers, body })`; `context.request` is an Express request | built-ins only |
| Go 1.23 | `package main` + `func Handler(w http.ResponseWriter, r *http.Request)` | stdlib |

`api/users.py` receives `/api/users` and `/api/users/42` with the prefix stripped. File names: `a-z 0-9 -`.

## 6. Runtime facts

| Limit | Value |
|---|---|
| Upload per package, zipped | 100 MB (aim for under 5 MB; `GET <server>/fission-ui/api/config` gives the live limit) |
| Request duration | 60 s |
| Functions running at once | ~40 per environment, up to 512 MiB each |
| Idle before a pod is recycled | ~120 s (in-memory state is lost) |
| Cold start | 0.2–0.6 s; ~4 s when the warm pool is empty |

- **Stateless**: keep state in data boards and send the record id with each request; memory is only a cache.
- No work after the response, no long polling; streaming and WebSockets are untested.
- Network: pods reach the internet. On sandbox and cloud every private address is blocked (VPC databases, `10.x`,
  `172.16–31.x`, `192.168.x`, cloud metadata), so a service must be internet-reachable or reached through an iMBrace API.
- **No secret store**: never hard-code credentials; ask the developer how secrets should be provided.
- UI, API and `/fission-ui/` have **no authentication**: add your own check before exposing sensitive data or
  destructive endpoints.
- Keep the upload small: media over ~1 MB goes to storage loaded by URL; declare dependencies, never vendor them; keep
  `build/`, `out/`, `coverage/`, archives and local databases out of the app folder (they ARE uploaded).

## 7. Deploy and verify

```bash
imbrace-vibe-code config                     # target, where it came from, org, "status: OK"
imbrace-vibe-code deploy . --yes             # prints "open <server>/<org>/<app>/": the address to give and test
imbrace-vibe-code apps                       # org/app with its URLs
imbrace-vibe-code run <org>/<app>/todos      # GET <server>/<org>/<app>/api/todos  (-d '{"title":"x"}' to POST)
imbrace-vibe-code logs <org>--<app>-api      # runtime logs (functions: <org>--<app>-ui, -api, -api-<file>)
imbrace-vibe-code get <org>--<app>-ui        # build status + build log
imbrace-vibe-code delete <org>/<app> --yes   # only when the developer asks
```

After every change, deploy and **call the real URLs**: the page, one asset, and each API route you touched. "created/
updated" only means the upload worked; a build failure shows in `get <fn>` and the deploy error.

## 8. Troubleshooting

| Symptom | Cause → fix |
|---|---|
| Blank page, `assets/...` 404 | absolute asset path or a custom `base`: use relative paths |
| API 404 or the dashboard's answer from the page, but `run` works | `fetch("/api/...")` with a leading slash: use `fetch("api/...")` |
| A reload shows the dashboard or a 404 | browser router or a link starting with `/`: hash router or `basename` |
| `... say which org` | not an imbrace-app project or not signed in: `npm run login`, or `--org <org>` |
| `<org>/<app> belongs to another organization` | same org name elsewhere has that app: `--org <another name>` |
| `could not tell this project's organization` | the project's key is for another organization: `npm run login` again |
| `no route GET /api/x` | route missing or not under `basePath("/api")` |
| `must export default app` / crash on load | no `export default app`, or the entry calls `serve()` |
| `build of <app>-ui failed` | reproduce with `npm ci && npm run build` locally; check the lockfile |
| HTTP 413 `... the limit is ... KB` | upload too big: move media out, delete build and test leftovers |
| Data disappears | in-memory state or a local file in a recycled pod: use a data board |
| Fails after exactly 60 s | function timeout: move the work to a workflow and poll |
| `did not answer like a Fission API` | wrong target: `imbrace-vibe-code config` |
| `not running on a terminal - re-run with --yes` | non-interactive shell: add `--yes` |

Developer documentation: https://engineer.imbrace.co
