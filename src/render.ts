import type { SiteData } from "./types.js";

const fallbackIcon =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='18' fill='%23bfefff'/%3E%3Cpath d='M20 34c8-15 16-15 24 0' fill='none' stroke='%23ff7db8' stroke-width='6' stroke-linecap='round'/%3E%3Ccircle cx='24' cy='25' r='4' fill='%23466a86'/%3E%3Ccircle cx='40' cy='25' r='4' fill='%23466a86'/%3E%3C/svg%3E";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function safeJson(data: SiteData): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

export function renderIndex(data: SiteData): string {
  const title = escapeHtml(data.title || "导航页");
  const subtitle = escapeHtml(data.subtitle || "");

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <style>
    :root {
      color-scheme: light;
      --pink: #ff8fc7;
      --pink-soft: #ffe1f0;
      --blue: #82d8ff;
      --blue-soft: #dff5ff;
      --ink: #385066;
      --muted: #6f8798;
      --white: rgba(255, 255, 255, 0.88);
      --shadow: 0 18px 40px rgba(88, 123, 160, 0.18);
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      font-family: "Inter", "Microsoft YaHei", "PingFang SC", system-ui, sans-serif;
      color: var(--ink);
      background:
        radial-gradient(circle at 15% 20%, rgba(255, 173, 213, 0.55), transparent 26rem),
        radial-gradient(circle at 85% 12%, rgba(130, 216, 255, 0.58), transparent 24rem),
        linear-gradient(135deg, #fff7fb 0%, #e9f8ff 48%, #fff0f8 100%);
      overflow-x: hidden;
    }

    body::before {
      content: "";
      position: fixed;
      inset: 0;
      pointer-events: none;
      background-image:
        radial-gradient(circle, rgba(255, 143, 199, 0.28) 0 0.18rem, transparent 0.2rem),
        radial-gradient(circle, rgba(130, 216, 255, 0.34) 0 0.16rem, transparent 0.18rem);
      background-size: 4.5rem 4.5rem, 3.5rem 3.5rem;
      background-position: 0 0, 1.4rem 1.1rem;
      mask-image: linear-gradient(to bottom, black, transparent 78%);
    }

    .page {
      width: min(1120px, calc(100% - 32px));
      margin: 0 auto;
      padding: 54px 0 72px;
      position: relative;
    }

    .hero {
      min-height: 260px;
      display: grid;
      align-items: center;
      gap: 22px;
      position: relative;
    }

    .kicker {
      width: fit-content;
      padding: 8px 14px;
      border: 2px solid rgba(255, 143, 199, 0.42);
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.72);
      color: #dd5c9f;
      font-weight: 800;
      box-shadow: 0 8px 22px rgba(255, 143, 199, 0.16);
    }

    h1 {
      margin: 0;
      max-width: 860px;
      font-size: clamp(42px, 7vw, 88px);
      line-height: 0.95;
      letter-spacing: 0;
      color: #324d65;
      text-shadow: 0 6px 0 rgba(255, 255, 255, 0.75);
    }

    .subtitle {
      margin: 0;
      max-width: 680px;
      font-size: clamp(17px, 2.2vw, 24px);
      line-height: 1.65;
      color: var(--muted);
      font-weight: 650;
    }

    .flow {
      display: flex;
      align-items: center;
      gap: 12px;
      width: min(520px, 100%);
      margin-top: 8px;
    }

    .dot {
      width: 18px;
      height: 18px;
      flex: 0 0 18px;
      border-radius: 50%;
      background: var(--pink);
      box-shadow: 0 0 0 7px rgba(255, 143, 199, 0.18);
      animation: pulse 1.8s ease-in-out infinite;
    }

    .flow-line {
      position: relative;
      height: 10px;
      flex: 1;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.74);
      overflow: hidden;
      box-shadow: inset 0 0 0 2px rgba(130, 216, 255, 0.32);
    }

    .flow-line::after {
      content: "";
      position: absolute;
      inset: 0;
      width: 36%;
      border-radius: inherit;
      background: linear-gradient(90deg, var(--pink), var(--blue));
      animation: flow 2.4s ease-in-out infinite;
    }

    .groups {
      display: grid;
      gap: 24px;
      margin-top: 18px;
    }

    .group {
      position: relative;
      padding: 24px;
      border: 2px solid rgba(255, 255, 255, 0.84);
      border-radius: 28px;
      background: linear-gradient(145deg, rgba(255, 255, 255, 0.86), rgba(231, 247, 255, 0.82));
      box-shadow: var(--shadow);
      transform: translateY(18px);
      opacity: 0;
      animation: rise 0.65s ease forwards;
    }

    .group:nth-child(even) {
      background: linear-gradient(145deg, rgba(255, 247, 252, 0.9), rgba(226, 247, 255, 0.82));
    }

    .group-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 18px;
    }

    h2 {
      margin: 0;
      font-size: clamp(22px, 3vw, 34px);
      letter-spacing: 0;
    }

    .count {
      min-width: 46px;
      padding: 8px 12px;
      border-radius: 999px;
      background: var(--pink-soft);
      color: #d34f96;
      text-align: center;
      font-weight: 850;
    }

    .links {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(176px, 1fr));
      gap: 16px;
    }

    .link {
      min-height: 82px;
      display: flex;
      align-items: center;
      gap: 13px;
      padding: 16px;
      border: 2px solid rgba(255, 255, 255, 0.9);
      border-radius: 22px;
      background: var(--white);
      box-shadow: 0 12px 26px rgba(74, 115, 149, 0.13);
      color: var(--ink);
      text-decoration: none;
      font-weight: 850;
      transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
    }

    .link:hover,
    .link:focus-visible {
      transform: translateY(-5px) rotate(-1deg);
      border-color: rgba(255, 143, 199, 0.75);
      box-shadow: 0 18px 32px rgba(255, 143, 199, 0.18);
      outline: none;
    }

    .link img {
      width: 40px;
      height: 40px;
      border-radius: 14px;
      object-fit: cover;
      background: var(--blue-soft);
      box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.8);
    }

    .link span {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .empty {
      padding: 18px;
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.72);
      color: var(--muted);
      font-weight: 700;
    }

    @keyframes rise {
      to { transform: translateY(0); opacity: 1; }
    }

    @keyframes pulse {
      50% { transform: scale(0.76); box-shadow: 0 0 0 13px rgba(130, 216, 255, 0.18); }
    }

    @keyframes flow {
      0% { transform: translateX(-105%); }
      55%, 100% { transform: translateX(285%); }
    }

    @media (max-width: 640px) {
      .page { width: min(100% - 22px, 1120px); padding-top: 34px; }
      .hero { min-height: 230px; }
      .group { padding: 18px; border-radius: 24px; }
      .links { grid-template-columns: 1fr; }
      .link { min-height: 76px; }
    }
  </style>
</head>
<body>
  <main class="page">
    <section class="hero" aria-labelledby="site-title">
      <div>
        <div class="kicker"> 开发中 </div>
        <h1 id="site-title">${title}</h1>
      </div>
      <p class="subtitle">${subtitle}</p>
      <div class="flow" aria-hidden="true">
        <span class="dot"></span>
        <span class="flow-line"></span>
        <span class="dot"></span>
      </div>
    </section>
    <section class="groups" id="groups"></section>
  </main>
  <script>
    const siteData = ${safeJson(data)};
    const fallbackIcon = "${fallbackIcon}";
    const groupsEl = document.querySelector("#groups");

    function escapeAttr(value) {
      return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    }

    function iconSrc(value) {
      const src = String(value || "").trim();
      return src || fallbackIcon;
    }

    groupsEl.innerHTML = siteData.groups.map((group, index) => {
      const links = group.links.length
        ? group.links.map((link) => \`
          <a class="link" href="\${escapeAttr(link.url)}" target="_blank" rel="noopener noreferrer">
            <img src="\${escapeAttr(iconSrc(link.iconUrl))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null; this.src=fallbackIcon">
            <span>\${escapeAttr(link.name)}</span>
          </a>
        \`).join("")
        : '<div class="empty">这个分组还没有入口</div>';

      return \`
        <article class="group" style="animation-delay: \${index * 90}ms">
          <div class="group-head">
            <h2>\${escapeAttr(group.name)}</h2>
            <span class="count">\${group.links.length}</span>
          </div>
          <div class="links">\${links}</div>
        </article>
      \`;
    }).join("");
  </script>
</body>
</html>
`;
}
