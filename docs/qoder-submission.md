# Qoder marketplace submission

The `imbrace` plugin (skill + iMBrace Cloud MCP server with OAuth) is published to the Qoder marketplace as one
**Plugin** (Qoder recommends a Plugin over a standalone Connector when the MCP server comes with a skill).
Docs: docs.qoder.com/developers/publishing/overview, /plugins/specification, /connectors/oauth,
/publishing/review-test-materials, /publishing/self-test-report.

## Package

`node scripts/package.mjs` builds `dist/imbrace-qoder-v<version>.zip` (also attached to each GitHub release):

```
.qoder-plugin/plugin.json   from qoder/plugin.json (version = plugins/imbrace version)
.mcp.json                   the imbrace server of plugins/imbrace, url only (iMBrace Cloud)
README.md                   qoder/README.md
assets/logo.svg             plugin icon
skills/imbrace/SKILL.md     the skill
```

Qoder requires the manifest directly at the archive root, a version that increases on every submission, and no
credentials anywhere in the package, listing or screenshots. Bump `version` in `qoder/plugin.json` together with
`plugins/imbrace/.claude-plugin/plugin.json` (the package check fails otherwise).

## OAuth

The authorization server (auth.imbrace.co) supports discovery (RFC 9728 / RFC 8414), dynamic client registration,
PKCE S256 and refresh-token rotation. Qoder's callback must be accepted character for character; DCR accepts any
registered HTTPS redirect, checked on dev with both:

- `https://mcp.qoder.com/api/mcp/oauth_callback` (production, also used by the publishing page)
- `https://mcp-test.qoder.ai/api/mcp/oauth_callback` (test pipeline)

If Qoder asks for a pre-registered client instead, register one with `POST https://auth.imbrace.co/register`
(`redirect_uris` = the two callbacks above, `token_endpoint_auth_method` = `none`) and enter its `client_id`.

## Before submitting

1. **Publisher Profile** on open.qoder.com (company account): type **Organization**, name **iMBrace Inc**, bio (≤128
   characters), contact phone and email, website `https://www.imbrace.co`, GitHub `https://github.com/imbrace-co`,
   logo JPG/PNG ≤100 KB. Then enterprise verification (Alibaba Cloud, or Qoder verifies manually by phone/email).
2. **Test account** on iMBrace Cloud for review: its own organization with sample data (a board with items, a few
   contacts and conversations), plan with MCP access, no MFA. Keep it unchanged during review.
3. **Self-test** in the Qoder client with the ZIP (below), screenshots redacted.

## Listing (form fields)

- **Display name:** iMBrace
- **Icon:** `plugins/imbrace/assets/logo.svg` (≤1 MB)
- **Category:** Productivity (or the closest Qoder category for CRM / business tools)
- **Summary (EN):** Your iMBrace organization in Qoder: CRM boards, contacts, conversations, workflows and AI agents.
- **Summary (中文):** 在 Qoder 中使用你的 iMBrace 组织：CRM 看板、联系人、会话、工作流和 AI 智能体。
- **Detailed description (EN):**

  iMBrace is an AI-native customer platform (CRM data boards, omnichannel conversations, workflows and AI agents).
  This plugin connects Qoder to your iMBrace Cloud organization through the hosted iMBrace MCP server and adds a skill
  with the rules for using the tools safely.

  Prerequisites: an iMBrace Cloud account in an organization whose plan includes MCP access. You sign in with OAuth in
  the browser and choose the organization and the access to grant (read; create and update; delete).

  Example prompts:
  - "List my iMBrace boards and how many items each has."
  - "Show the latest conversations in my inbox."
  - "Which AI agents are set up in my organization?"
  - "Create a test item in the Leads board named Qoder review." (needs create and update access)

  Limitations: one organization per sign-in; write and delete tools appear only when granted; building and deploying
  vibe-code apps needs the imbrace-vibe-code command-line tool (the plugin lists, inspects and deletes apps). The agent
  asks before it creates, changes or deletes anything.

- **Detailed description (中文):**

  iMBrace 是 AI 原生的客户平台（CRM 数据看板、全渠道会话、工作流和 AI 智能体）。本插件通过 iMBrace 托管的 MCP
  服务器把 Qoder 连接到你的 iMBrace Cloud 组织，并附带一个说明如何安全使用这些工具的技能。

  前提条件：拥有 iMBrace Cloud 账号，且所在组织的套餐包含 MCP 访问权限。在浏览器中通过 OAuth 登录，选择组织以及要授予的
  权限（读取；创建和更新；删除）。

  示例提示：
  - "列出我的 iMBrace 看板以及每个看板的条目数。"
  - "显示我收件箱中最新的会话。"
  - "我的组织中配置了哪些 AI 智能体？"
  - "在 Leads 看板中创建一个名为 Qoder review 的测试条目。"（需要创建和更新权限）

  限制：每次登录对应一个组织；只有授予相应权限后才会出现写入和删除工具；构建和部署 vibe-code 应用需要
  imbrace-vibe-code 命令行工具（插件可列出、查看和删除应用）。智能体在创建、修改或删除任何内容前都会先征求确认。

- **Screenshots (16:9, ≤1 MB, up to 6):** OAuth consent (org picker), tool list in Qoder, a board listing answer, the
  confirmation before a write.

## Review Test Materials

Option 1 (recommended): **Go to OAuth Sign-In** on the publishing page → sign in with the review test account → pick
its organization, grant read + create/update (not delete) → **Authorization Successful** → check the fetched tool
list is complete. Describe the steps in the self-test report.

## Self-test report

Save as `self-test-report.md` (or PDF) and fill every result from a real run; never write only "passed".
Redact tokens, emails and customer data in screenshots.

```markdown
# Self-Test Report — iMBrace

## 1. Basic Information
- Extension Name: iMBrace (imbrace)
- Extension Type: Plugin (Skill + remote MCP server, OAuth 2.0)
- Version: <version in .qoder-plugin/plugin.json>
- Test Date: <YYYY-MM-DD>

## 2. Test Environment & Prerequisites
- Client & Version: Qoder <version> on <OS>
- Runtime Dependencies: none (remote MCP server over Streamable HTTP)
- Account & Permissions: iMBrace Cloud test account, organization "<name>", role <role>; plan with MCP access;
  granted read + create/update

## 3. Test Case Records

### Case 1: Install and sign in (Required)
- Objective: the ZIP loads and the MCP server authorizes with OAuth.
- Input/Steps: import imbrace-qoder-v<version>.zip locally → plugin shows skill `imbrace` and MCP server `imbrace` →
  authorize → browser sign-in → consent: pick the organization, grant read + create/update → back in Qoder.
- Expected Result: authorization succeeds; the iMBrace tool list loads.
- Actual Result: <what happened, number of tools listed>
- Status: <Pass/Fail>
- Evidence: <screenshots: consent screen, tool list>

### Case 2: Read data (Required)
- Objective: a skill + tool flow answers from live data.
- Input/Steps: prompt "List my iMBrace boards and how many items each has."
- Expected Result: the agent calls the board tools and lists the boards of the test organization.
- Actual Result: <tools called, answer>
- Status: <Pass/Fail>
- Evidence: <screenshot>

### Case 3: Write with confirmation (Strongly Recommended)
- Objective: a write needs confirmation and works with create/update access.
- Input/Steps: prompt "Create a test item in the <board> board named Qoder review." → confirm.
- Expected Result: the agent asks first, then creates the item; it is visible in iMBrace.
- Actual Result: <...>
- Status: <Pass/Fail>
- Evidence: <screenshots>

### Case 4: Error handling (Strongly Recommended)
- Objective: missing permission and expired authorization give clear errors.
- Input/Steps: (a) ask to delete the test item without delete access; (b) revoke/clear authorization and call a tool.
- Expected Result: (a) no delete tool is offered or the call is refused with a clear message; (b) HTTP 401 and Qoder
  asks to sign in again.
- Actual Result: <...>
- Status: <Pass/Fail>
- Evidence: <screenshots>

## 4. Known Limitations & Notes
- One organization per sign-in; sign in again to switch.
- Write/delete tools appear only when granted on the consent screen.
- Building/deploying vibe-code apps needs the imbrace-vibe-code CLI; the plugin lists, inspects and deletes apps.
```
