import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { renderIndex } from "./render.js";
import type { SiteData } from "./types.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dataPath = resolve(root, "data/navigation.json");
const indexPath = resolve(root, "index.html");
const publicPath = resolve(root, "public");
const publicIndexPath = resolve(publicPath, "index.html");
const port = Number(process.env.PORT || 3300);

function send(res: ServerResponse, status: number, body: string, contentType = "text/plain; charset=utf-8") {
  res.writeHead(status, {
    "content-type": contentType,
    "cache-control": "no-store"
  });
  res.end(body);
}

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

function assertSiteData(value: unknown): asserts value is SiteData {
  if (!value || typeof value !== "object") throw new Error("数据必须是对象");
  const data = value as SiteData;
  if (typeof data.title !== "string") throw new Error("大标题必须是文本");
  if (typeof data.subtitle !== "string") throw new Error("小标题必须是文本");
  if (!Array.isArray(data.groups)) throw new Error("分组必须是数组");

  for (const group of data.groups) {
    if (!group || typeof group !== "object") throw new Error("分组格式错误");
    if (typeof group.id !== "string" || typeof group.name !== "string") throw new Error("分组缺少 id 或名称");
    if (!Array.isArray(group.links)) throw new Error("按钮必须是数组");
    for (const link of group.links) {
      if (!link || typeof link !== "object") throw new Error("按钮格式错误");
      if (
        typeof link.id !== "string" ||
        typeof link.name !== "string" ||
        typeof link.url !== "string" ||
        typeof link.iconUrl !== "string"
      ) {
        throw new Error("按钮缺少 id、名称、链接或图标 URL");
      }
    }
  }
}

function adminHtml(): string {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>导航页管理</title>
  <style>
    :root {
      --bg: #f7fafc;
      --panel: #ffffff;
      --ink: #1f3447;
      --muted: #697b8b;
      --line: #dce7ef;
      --primary: #3686ff;
      --danger: #e55370;
      --shadow: 0 18px 42px rgba(26, 54, 82, 0.10);
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      font-family: "Inter", "Microsoft YaHei", "PingFang SC", system-ui, sans-serif;
      color: var(--ink);
      background: linear-gradient(135deg, #f7fbff, #f8f7ff);
    }

    header {
      position: sticky;
      top: 0;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 18px max(24px, calc((100vw - 1120px) / 2));
      border-bottom: 1px solid var(--line);
      background: rgba(255, 255, 255, 0.86);
      backdrop-filter: blur(14px);
    }

    h1, h2, h3 { margin: 0; letter-spacing: 0; }
    h1 { font-size: 22px; }
    h2 { font-size: 18px; }
    h3 { font-size: 16px; }

    main {
      width: min(1120px, calc(100% - 32px));
      margin: 0 auto;
      padding: 26px 0 60px;
      display: grid;
      gap: 18px;
    }

    .panel {
      padding: 22px;
      border: 1px solid var(--line);
      border-radius: 18px;
      background: var(--panel);
      box-shadow: var(--shadow);
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    label {
      display: grid;
      gap: 7px;
      color: var(--muted);
      font-size: 13px;
      font-weight: 700;
    }

    input {
      width: 100%;
      min-height: 42px;
      padding: 10px 12px;
      border: 1px solid var(--line);
      border-radius: 12px;
      color: var(--ink);
      font: inherit;
      outline: none;
      background: #fbfdff;
    }

    input:focus {
      border-color: rgba(54, 134, 255, 0.65);
      box-shadow: 0 0 0 4px rgba(54, 134, 255, 0.12);
    }

    button {
      min-height: 40px;
      padding: 9px 14px;
      border: 0;
      border-radius: 12px;
      color: white;
      background: var(--primary);
      font: inherit;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 10px 22px rgba(54, 134, 255, 0.18);
    }

    button.secondary {
      color: var(--ink);
      background: #eaf2f8;
      box-shadow: none;
    }

    button.danger {
      background: var(--danger);
      box-shadow: 0 10px 22px rgba(229, 83, 112, 0.16);
    }

    .toolbar,
    .row-head,
    .actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    .groups {
      display: grid;
      gap: 16px;
    }

    .group {
      display: grid;
      gap: 14px;
      padding: 16px;
      border: 1px solid var(--line);
      border-radius: 16px;
      background: #fbfdff;
    }

    .links {
      display: grid;
      gap: 12px;
    }

    .link {
      display: grid;
      grid-template-columns: 1fr 1.2fr 1.2fr auto;
      gap: 10px;
      align-items: end;
      padding: 12px;
      border: 1px solid var(--line);
      border-radius: 14px;
      background: white;
    }

    .status {
      min-height: 22px;
      color: var(--muted);
      font-weight: 700;
    }

    @media (max-width: 820px) {
      header { align-items: flex-start; }
      .grid, .link { grid-template-columns: 1fr; }
      .link { align-items: stretch; }
      button { width: 100%; }
    }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>导航页管理</h1>
      <div class="status" id="status">读取中</div>
    </div>
    <div class="actions">
      <button class="secondary" id="addGroup">新增分组</button>
      <button id="save">保存并生成首页</button>
    </div>
  </header>

  <main>
    <section class="panel">
      <div class="grid">
        <label>大标题 <input id="title" autocomplete="off"></label>
        <label>小标题 <input id="subtitle" autocomplete="off"></label>
      </div>
    </section>
    <section class="panel">
      <div class="toolbar">
        <h2>一级分组与跳转按钮</h2>
      </div>
      <div class="groups" id="groups"></div>
    </section>
  </main>

  <script>
    const state = { data: null };
    const groupsEl = document.querySelector("#groups");
    const statusEl = document.querySelector("#status");

    const uid = (prefix) => prefix + "-" + Math.random().toString(36).slice(2, 9);
    const setStatus = (text) => { statusEl.textContent = text; };

    function render() {
      document.querySelector("#title").value = state.data.title;
      document.querySelector("#subtitle").value = state.data.subtitle;
      groupsEl.innerHTML = state.data.groups.map((group, groupIndex) => \`
        <div class="group" data-group-index="\${groupIndex}">
          <div class="row-head">
            <h3>分组 \${groupIndex + 1}</h3>
            <div class="actions">
              <button class="secondary" data-action="add-link">新增按钮</button>
              <button class="danger" data-action="delete-group">删除分组</button>
            </div>
          </div>
          <label>分组名称 <input data-field="group-name" value="\${escapeAttr(group.name)}"></label>
          <div class="links">
            \${group.links.map((link, linkIndex) => \`
              <div class="link" data-link-index="\${linkIndex}">
                <label>按钮名称 <input data-field="link-name" value="\${escapeAttr(link.name)}"></label>
                <label>跳转 URL <input data-field="link-url" value="\${escapeAttr(link.url)}"></label>
                <label>图标 URL <input data-field="link-icon" value="\${escapeAttr(link.iconUrl)}"></label>
                <button class="danger" data-action="delete-link">删除</button>
              </div>
            \`).join("")}
          </div>
        </div>
      \`).join("");
    }

    function escapeAttr(value) {
      return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
    }

    function collect() {
      state.data.title = document.querySelector("#title").value.trim() || "导航页";
      state.data.subtitle = document.querySelector("#subtitle").value.trim();
      document.querySelectorAll(".group").forEach((groupEl) => {
        const group = state.data.groups[Number(groupEl.dataset.groupIndex)];
        group.name = groupEl.querySelector('[data-field="group-name"]').value.trim() || "未命名分组";
        group.links = Array.from(groupEl.querySelectorAll(".link")).map((linkEl) => ({
          id: state.data.groups[Number(groupEl.dataset.groupIndex)].links[Number(linkEl.dataset.linkIndex)]?.id || uid("link"),
          name: linkEl.querySelector('[data-field="link-name"]').value.trim() || "未命名按钮",
          url: linkEl.querySelector('[data-field="link-url"]').value.trim() || "#",
          iconUrl: linkEl.querySelector('[data-field="link-icon"]').value.trim()
        }));
      });
    }

    groupsEl.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      collect();

      const groupEl = button.closest(".group");
      const groupIndex = Number(groupEl.dataset.groupIndex);
      const action = button.dataset.action;

      if (action === "add-link") {
        state.data.groups[groupIndex].links.push({ id: uid("link"), name: "新按钮", url: "https://example.com", iconUrl: "" });
      }

      if (action === "delete-link") {
        const linkIndex = Number(button.closest(".link").dataset.linkIndex);
        state.data.groups[groupIndex].links.splice(linkIndex, 1);
      }

      if (action === "delete-group") {
        state.data.groups.splice(groupIndex, 1);
      }

      render();
      setStatus("有未保存修改");
    });

    document.querySelector("#addGroup").addEventListener("click", () => {
      collect();
      state.data.groups.push({ id: uid("group"), name: "新分组", links: [] });
      render();
      setStatus("有未保存修改");
    });

    document.querySelector("#save").addEventListener("click", async () => {
      collect();
      setStatus("保存中");
      const response = await fetch("/settings/api/site", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(state.data)
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus(result.error || "保存失败");
        return;
      }
      setStatus("已保存，并重新生成 index.html");
    });

    fetch("/settings/api/site")
      .then((response) => response.json())
      .then((data) => {
        state.data = data;
        render();
        setStatus("已加载");
      })
      .catch(() => setStatus("读取失败"));
  </script>
</body>
</html>`;
}

async function getSiteData(): Promise<SiteData> {
  return JSON.parse(await readFile(dataPath, "utf8")) as SiteData;
}

async function getFrontHtml(): Promise<string> {
  try {
    return await readFile(indexPath, "utf8");
  } catch {
    return renderIndex(await getSiteData());
  }
}

async function saveSiteData(data: SiteData) {
  const html = renderIndex(data);

  await mkdir(publicPath, { recursive: true });
  await writeFile(dataPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await writeFile(indexPath, html, "utf8");
  await writeFile(publicIndexPath, html, "utf8");
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

    if (req.method === "GET" && url.pathname === "/") {
      send(res, 200, await getFrontHtml(), "text/html; charset=utf-8");
      return;
    }

    if (req.method === "GET" && url.pathname === "/settings") {
      send(res, 200, adminHtml(), "text/html; charset=utf-8");
      return;
    }

    if (req.method === "GET" && url.pathname === "/settings/api/site") {
      send(res, 200, JSON.stringify(await getSiteData()), "application/json; charset=utf-8");
      return;
    }

    if (req.method === "POST" && url.pathname === "/settings/api/site") {
      const body = await readBody(req);
      const data = JSON.parse(body) as unknown;
      assertSiteData(data);
      await saveSiteData(data);
      send(res, 200, JSON.stringify({ ok: true }), "application/json; charset=utf-8");
      return;
    }

    send(res, 404, "Not found");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    send(res, 400, JSON.stringify({ error: message }), "application/json; charset=utf-8");
  }
});

server.listen(port, () => {
  console.log(`Navigation site: http://localhost:${port}`);
  console.log(`Navigation settings: http://localhost:${port}/settings`);
});
