#!/usr/bin/env node
// Builds the release packages into dist/:
//   imbrace-claude-marketplace-v<version>.zip    the marketplace repo (Claude Code)
//   imbrace-openai-skills-only-v<version>.zip    skills-only plugin (OpenAI / Codex)
//   imbrace-openai-mcp-v<openai/mcp version>.zip MCP plugin for the OpenAI plugin directory (ChatGPT), no skills
//     (OPENAI_MCP_WITH_SKILL=1 adds the imbrace skill, in case the upload answers archive_plugin_files_missing)
//   imbrace-qoder-v<imbrace version>.zip         the imbrace plugin for the Qoder marketplace
// and checks the limits each target enforces. No dependencies: Node 20.15+.

import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, rmSync } from "node:fs";
import { join, relative, posix, sep } from "node:path";
import { deflateRawSync, crc32 } from "node:zlib";

const ROOT = join(import.meta.dirname, "..");
const PLUGIN = join(ROOT, "plugins", "imbrace-developer");
const IMBRACE = join(ROOT, "plugins", "imbrace");
const DIST = join(ROOT, "dist");

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const claudeManifest = readJson(join(PLUGIN, ".claude-plugin", "plugin.json"));
const codexManifest = readJson(join(ROOT, "openai", "codex-plugin.json"));
const marketplace = readJson(join(ROOT, ".claude-plugin", "marketplace.json"));
const openaiMcpManifest = readJson(join(ROOT, "openai", "mcp", "plugin.json"));
const openaiMcpConfig = readJson(join(ROOT, "openai", "mcp", "mcp.json"));
const version = claudeManifest.version;

// ---- checks -----------------------------------------------------------------
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

check(codexManifest.version === version, `openai/codex-plugin.json version ${codexManifest.version} != ${version}`);
check(marketplace.metadata?.version === version, `marketplace.json metadata.version != ${version}`);
check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(codexManifest.name) && codexManifest.name.length <= 64, "name: lowercase, single hyphens, <= 64");
check(codexManifest.description.length <= 4000, "description > 4000");
const ui = codexManifest.interface;
for (const [field, max] of [["displayName", 30], ["shortDescription", 30], ["longDescription", 4000], ["developerName", 80]]) {
  check(ui[field] && ui[field].length <= max, `interface.${field} missing or > ${max} chars`);
}
check((ui.defaultPrompt ?? []).length <= 3 && ui.defaultPrompt.every((p) => p.length <= 128), "defaultPrompt: max 3, each <= 128");
for (const url of ["websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL"]) {
  check(!ui[url] || ui[url].startsWith("https://"), `interface.${url} must be https`);
}

// OpenAI MCP plugin (portable Agent Plugins format): limits the final submission enforces
// (developers.openai.com/plugins/deploy/submission and /submission-errors).
const OPENAI_CATEGORIES = ["Productivity", "Creativity", "Developer Tools", "Business & Operations", "Data & Analytics",
  "Communication", "Education & Research", "Security", "Finance", "Healthcare", "Travel", "Entertainment", "Other"];
{
  const m = openaiMcpManifest;
  const oa = m.extensions?.["com.openai"] ?? {};
  const mi = oa.interface ?? {};
  // Its own version: this listing is released apart from the developer plugin, and every upload must change it.
  check(/^\d+\.\d+\.\d+$/.test(m.version ?? ""), `openai/mcp/plugin.json version ${m.version} is not x.y.z`);
  check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(m.name) && m.name.length <= 64, "openai/mcp: name lowercase, single hyphens, <= 64");
  check(m.description && m.description.length <= 1024, "openai/mcp: description missing or > 1024");
  for (const [field, max] of [["displayName", 30], ["shortDescription", 30], ["longDescription", 4000], ["developerName", 80]]) {
    check(mi[field] && mi[field].length <= max, `openai/mcp: interface.${field} missing or > ${max} chars`);
  }
  check(!/\b(MCP|Plugin)\b/i.test(mi.displayName ?? ""), "openai/mcp: displayName must not contain MCP or Plugin");
  check(OPENAI_CATEGORIES.includes(mi.category), `openai/mcp: category "${mi.category}" is not an OpenAI category`);
  check((mi.capabilities ?? []).length <= 20 && mi.capabilities.every((c) => c.length <= 120), "openai/mcp: capabilities max 20, each <= 120");
  const prompts = mi.defaultPrompt ?? [];
  check(prompts.length <= 3 && prompts.every((p) => p.length <= 128 && !p.includes("@")) && new Set(prompts).size === prompts.length,
    "openai/mcp: defaultPrompt max 3, unique, each <= 128, no @mention");
  for (const url of ["websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL"]) {
    check(mi[url]?.startsWith("https://"), `openai/mcp: interface.${url} required and https`);
  }
  check(/^#[0-9A-Fa-f]{6}$/.test(mi.brandColor ?? ""), "openai/mcp: brandColor #RRGGBB");
  check(existsRel(IMBRACE, mi.logo) && existsRel(IMBRACE, mi.composerIcon), "openai/mcp: logo / composerIcon file missing");
  const tc = oa.review?.test_cases ?? {};
  check((tc.positive ?? []).length === 5 && tc.positive.every((c) => c.description && c.prompt && c.tools_triggered && c.expected_behavior),
    "openai/mcp: exactly 5 positive test cases with description, prompt, tools_triggered, expected_behavior");
  check((tc.negative ?? []).length === 3 && tc.negative.every((c) => c.description && c.prompt), "openai/mcp: exactly 3 negative test cases");
  check(!("test_credentials" in (oa.review ?? {})) && !("reviewer_instructions" in (oa.review ?? {})),
    "openai/mcp: reviewer credentials go in the dashboard, not the ZIP");
  check(oa.publication?.release_notes, "openai/mcp: publication.release_notes required");
  const servers = Object.values(openaiMcpConfig.mcpServers ?? {});
  check(servers.length === 1, "openai/mcp: exactly one MCP server");
  for (const s of servers) {
    check(s.type === "streamable-http" && s.url === "https://cloud.imbrace.co/api/mcp", "openai/mcp: production streamable-http URL");
    check(!s.headers || Object.keys(s.headers).length === 0, "openai/mcp: no server headers (public submission rejects them)");
    const auth = s.extensions?.["com.openai"]?.auth ?? {};
    const client = auth.client ?? {};
    check(client.mode === "dcr" && !client.clientId && !client.clientSecret, "openai/mcp: OAuth DCR with no client credentials");
    // The upload check (mcp_auth_incomplete) wants the endpoints in the ZIP even though the server publishes them.
    for (const [field, url] of [["authorizationUrl", "https://auth.imbrace.co/authorize"],
      ["tokenUrl", "https://auth.imbrace.co/token"], ["registrationUrl", "https://auth.imbrace.co/register"]]) {
      check(auth[field] === url, `openai/mcp: auth.${field} must be ${url} (production authorization server)`);
    }
    // Without a requested scope the authorization server grants imbrace.read only and the consent screen offers
    // nothing else; asking for all three lets the person untick write and delete there.
    for (const field of ["baseScopes", "defaultScopes"]) {
      check(JSON.stringify(auth[field]) === JSON.stringify(["imbrace.read", "imbrace.write", "imbrace.delete"]),
        `openai/mcp: auth.${field} must ask for imbrace.read, imbrace.write and imbrace.delete`);
    }
  }
}

const skillsDir = join(PLUGIN, "skills");
const skills = readdirSync(skillsDir).filter((d) => statSync(join(skillsDir, d)).isDirectory());
for (const s of skills) {
  const text = readFileSync(join(skillsDir, s, "SKILL.md"), "utf8");
  const fm = /^---\n([\s\S]*?)\n---/.exec(text.replace(/\r\n/g, "\n"))?.[1] ?? "";
  const name = /^name:\s*(.+)$/m.exec(fm)?.[1]?.trim();
  const desc = /^description:\s*(.+)$/m.exec(fm)?.[1]?.trim();
  check(name === s, `skills/${s}: frontmatter name "${name}" must match the folder`);
  check(desc && desc.length <= 1024, `skills/${s}: description missing or > 1024 chars`);
  // OpenAI asks for provider-neutral skill text.
  check(!/\bClaude\b(?! (Code|Desktop))/.test(text.replace(/^---[\s\S]*?---/, "")), `skills/${s}: refers to "Claude" as the model; use neutral wording`);
  check(!/api_[A-Za-z0-9]{16,}/.test(text), `skills/${s}: looks like a real API key`);
}
check(skills.length > 0, "no skills");
// No real key in any shipped text file other than the skills (checked above).
for (const f of [
  join(ROOT, "README.md"), join(PLUGIN, "README.md"), join(ROOT, "openai", "README.md"),
  join(PLUGIN, ".claude-plugin", "plugin.json"), join(ROOT, "openai", "codex-plugin.json"), join(PLUGIN, ".mcp.json"),
  join(ROOT, "openai", "mcp", "plugin.json"), join(ROOT, "openai", "mcp", "mcp.json"),
]) {
  check(!/api_[A-Za-z0-9]{16,}/.test(readFileSync(f, "utf8")), `${relative(ROOT, f).split(sep).join(posix.sep)}: looks like a real API key`);
}
check(existsRel(PLUGIN, ui.logo) && existsRel(PLUGIN, ui.composerIcon), "logo / composerIcon file missing");

// Qoder marketplace (docs.qoder.com/developers/plugins/specification, /publishing/overview): the `imbrace` plugin
// with a Qoder manifest and README; the MCP server is the one the Claude plugin declares, written with `url` only.
const QODER = join(ROOT, "qoder");
const qoderManifest = readJson(join(QODER, "plugin.json"));
const imbraceManifest = readJson(join(IMBRACE, ".claude-plugin", "plugin.json"));
const imbraceMcp = readJson(join(IMBRACE, ".mcp.json"));
const qoderMcp = {
  mcpServers: Object.fromEntries(Object.entries(imbraceMcp.mcpServers).map(([name, s]) => [name, { url: s.url }])),
};
{
  const m = qoderManifest;
  check(m.name === imbraceManifest.name && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(m.name), "qoder: name must be kebab-case and equal the imbrace plugin name");
  check(m.version === imbraceManifest.version, `qoder/plugin.json version ${m.version} != plugins/imbrace ${imbraceManifest.version}`);
  check(m.description && m.descriptionZh, "qoder: description and descriptionZh required");
  check(m.displayName && m.displayName.length <= 160, "qoder: displayName missing or > 160");
  check(!("mcpServers" in m), "qoder: the MCP server comes from .mcp.json, not the manifest");
  const servers = Object.values(qoderMcp.mcpServers);
  check(servers.length === 1 && servers[0].url === "https://app-gatewayv2.imbrace.co/mcp", "qoder: one MCP server, iMBrace Cloud");
  for (const f of [join(QODER, "plugin.json"), join(QODER, "README.md")]) {
    check(!/api_[A-Za-z0-9]{16,}/.test(readFileSync(f, "utf8")), `${relative(ROOT, f).split(sep).join(posix.sep)}: looks like a real API key`);
  }
}

if (errors.length) {
  console.error("Package checks failed:\n  - " + errors.join("\n  - "));
  process.exit(1);
}

// ---- zip writer (store + deflate, no deps) -----------------------------------
// Fixed timestamp so builds are reproducible: time 00:00, date 1980-01-01 (DOS date 0x0021).
const DOS_DATE = 0x0021;

function zip(entries) {
  const files = [], central = [];
  let offset = 0;
  for (const { path, data } of entries) {
    const name = Buffer.from(path, "utf8");
    const raw = Buffer.isBuffer(data) ? data : Buffer.from(data);
    const comp = deflateRawSync(raw);
    const crc = crc32(raw);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8); local.writeUInt16LE(0, 10); local.writeUInt16LE(DOS_DATE, 12); local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(name.length, 26); local.writeUInt16LE(0, 28);
    files.push(local, name, comp);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(0x031e, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8);
    c.writeUInt16LE(8, 10); c.writeUInt16LE(0, 12); c.writeUInt16LE(DOS_DATE, 14); c.writeUInt32LE(crc, 16);
    c.writeUInt32LE(comp.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(name.length, 28);
    c.writeUInt32LE((0o100644 << 16) >>> 0, 38); c.writeUInt32LE(offset, 42);
    central.push(c, name);
    offset += 30 + name.length + comp.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...files, cd, end]);
}

function walk(dir, skip = () => false) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const rel = relative(ROOT, full).split(sep).join(posix.sep);
    if (skip(rel, name)) continue;
    if (statSync(full).isDirectory()) out.push(...walk(full, skip));
    else out.push(full);
  }
  return out.sort();
}

function existsRel(base, p) {
  try { return !!p && statSync(join(base, p)).isFile(); } catch { return false; }
}

const toPosix = (p) => p.split(sep).join(posix.sep);

// ---- build -------------------------------------------------------------------
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

// Never ship local or hidden files (.env, .DS_Store, .claude-flow/, editor state, ...). Dot-paths that are part
// of the published layout are listed here explicitly.
const ALLOWED_DOTFILES = new Set([".claude-plugin", ".mcp.json", ".github", ".gitignore"]);
const skipLocal = (rel, name) =>
  (name.startsWith(".") && !ALLOWED_DOTFILES.has(name)) || ["node_modules", "dist"].includes(name);

// 1. Claude Code marketplace: the repo as it will be published, from an explicit allowlist of top-level paths.
const REPO_PATHS = [".claude-plugin", "plugins", "openai", "scripts", "docs", ".github", "README.md", "LICENSE", "CHANGELOG.md", ".gitignore"];
const repoFiles = [];
for (const p of REPO_PATHS) {
  const full = join(ROOT, p);
  if (statSync(full).isDirectory()) repoFiles.push(...walk(full, skipLocal)); // throws if a listed path is missing
  else repoFiles.push(full);
}
const claudeEntries = repoFiles.sort().map((f) => ({
  path: "imbrace-agent-toolkit/" + toPosix(relative(ROOT, f)),
  data: readFileSync(f),
}));
const claudeZip = join(DIST, `imbrace-claude-marketplace-v${version}.zip`);
writeFileSync(claudeZip, zip(claudeEntries));

// 2. OpenAI skills-only: Codex manifest + skills + assets + README. No MCP config, no userConfig.
const top = "imbrace-developer/";
const openaiEntries = [
  { path: top + ".codex-plugin/plugin.json", data: JSON.stringify(codexManifest, null, 2) + "\n" },
  { path: top + "README.md", data: readFileSync(join(ROOT, "openai", "README.md")) },
  ...walk(PLUGIN, (rel, name) => skipLocal(rel, name) || [".claude-plugin", ".mcp.json", "README.md"].includes(name))
    .map((f) => ({ path: top + toPosix(relative(PLUGIN, f)), data: readFileSync(f) })),
];
const openaiZip = join(DIST, `imbrace-openai-skills-only-v${version}.zip`);
writeFileSync(openaiZip, zip(openaiEntries));

// 3. OpenAI MCP plugin: portable layout at the archive root (plugin.json, mcp.json, assets/), the MCP server only.
// Forward-slash paths only; nothing beside the plugin root.
const withSkill = process.env.OPENAI_MCP_WITH_SKILL === "1";
const openaiMcpEntries = [
  { path: "plugin.json", data: JSON.stringify(openaiMcpManifest, null, 2) + "\n" },
  { path: "mcp.json", data: JSON.stringify(openaiMcpConfig, null, 2) + "\n" },
  ...["assets", ...(withSkill ? ["skills"] : [])].flatMap((dir) => walk(join(IMBRACE, dir), skipLocal))
    .map((f) => ({ path: toPosix(relative(IMBRACE, f)), data: readFileSync(f) })),
];
const openaiMcpZip = join(DIST, `imbrace-openai-mcp-v${openaiMcpManifest.version}${withSkill ? "-with-skill" : ""}.zip`);
writeFileSync(openaiMcpZip, zip(openaiMcpEntries));

// 4. Qoder plugin: `.qoder-plugin/plugin.json` directly at the archive root (no wrapper folder), `.mcp.json`, the
// skill, the icon and the Qoder README. No `.claude-plugin`, so Qoder reads one manifest only. Limit 20 MB.
const qoderEntries = [
  { path: ".qoder-plugin/plugin.json", data: JSON.stringify(qoderManifest, null, 2) + "\n" },
  { path: ".mcp.json", data: JSON.stringify(qoderMcp, null, 2) + "\n" },
  { path: "README.md", data: readFileSync(join(QODER, "README.md")) },
  ...walk(IMBRACE, (rel, name) => skipLocal(rel, name) || [".claude-plugin", ".mcp.json", "README.md"].includes(name))
    .map((f) => ({ path: toPosix(relative(IMBRACE, f)), data: readFileSync(f) })),
];
const qoderZip = join(DIST, `imbrace-qoder-v${qoderManifest.version}.zip`);
const qoderBytes = zip(qoderEntries);
if (qoderBytes.length > 20 * 1024 * 1024) {
  console.error(`Package checks failed:\n  - qoder: ZIP is ${qoderBytes.length} bytes, over 20 MB`);
  process.exit(1);
}
if (!qoderEntries.some((e) => /^skills\/[^/]+\/SKILL\.md$/.test(e.path))) {
  console.error("Package checks failed:\n  - qoder: no skills/<name>/SKILL.md in the ZIP");
  process.exit(1);
}
writeFileSync(qoderZip, qoderBytes);

for (const [file, entries] of [[claudeZip, claudeEntries], [openaiZip, openaiEntries], [openaiMcpZip, openaiMcpEntries], [qoderZip, qoderEntries]]) {
  console.log(`${relative(ROOT, file)}  (${entries.length} files)`);
  for (const e of entries) console.log("   " + e.path);
}
console.log(`\nChecks passed: ${skills.length} skills, version ${version}.`);
