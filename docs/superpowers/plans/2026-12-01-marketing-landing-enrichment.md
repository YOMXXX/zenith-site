# Marketing Landing Enrichment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enrich the Zenith public marketing page into a full single-page product narrative with CSS/JS demo stages, a with/without comparison, and retained pricing/FAQ — without changing the existing dark brand.

**Architecture:** Keep a static GitHub Pages site. Expand `index.html` section structure, grow `styles.css` for stages/motion (with `prefers-reduced-motion`), and add a small dependency-free `main.js` that cycles notch status text/classes. No build step, no frameworks, no real GIF/video.

**Tech Stack:** HTML5, CSS3 (custom properties, keyframes, grid), vanilla JS, Google Fonts (existing)

**Spec:** `docs/superpowers/specs/2026-12-01-marketing-landing-enrichment-design.md`

---

## File map

| File | Responsibility |
|------|----------------|
| `index.html` | Page structure, copy, demo stage markup, script tag |
| `styles.css` | Brand tokens, layout, stage visuals, animations, reduced-motion |
| `main.js` | Notch status cycling + reduced-motion detection (no libraries) |
| `privacy.html` / `terms.html` | Untouched |
| `README.md` | Optional one-line note that local preview may need a static server for JS |

---

### Task 1: Scaffold `main.js` + wire script; keep page loading

**Files:**
- Create: `main.js`
- Modify: `index.html` (add `<script defer src="main.js"></script>` before `</body>`)

- [ ] **Step 1: Create minimal `main.js`**

```js
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function cycleNotch(root, frames, intervalMs) {
    if (!root || !frames.length) return;
    const label = root.querySelector("[data-notch-label]");
    const pill = root.querySelector("[data-notch-pill]");
    if (!label) return;

    if (reduced) {
      const last = frames[frames.length - 1];
      label.textContent = last.text;
      if (pill) pill.dataset.state = last.state;
      root.dataset.state = last.state;
      return;
    }

    let i = 0;
    const apply = () => {
      const frame = frames[i % frames.length];
      label.textContent = frame.text;
      if (pill) pill.dataset.state = frame.state;
      root.dataset.state = frame.state;
      i += 1;
    };
    apply();
    window.setInterval(apply, intervalMs);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.dataset.motion = reduced ? "reduce" : "ok";
    // Stages wired in later tasks via data-demo attributes
    window.ZenithDemo = { cycleNotch, reduced };
  });
})();
```

- [ ] **Step 2: Add script tag to `index.html` just before `</body>`**

```html
  <script defer src="main.js"></script>
</body>
```

- [ ] **Step 3: Smoke-check files exist**

Run:

```bash
cd "/Users/liguanchen/Desktop/zenith-site"
test -f main.js && test -f index.html && rg -n "main\.js" index.html
```

Expected: `main.js` path line printed; exit 0.

- [ ] **Step 4: Commit**

```bash
git add main.js index.html
git commit -m "$(cat <<'EOF'
Add demo script scaffold for marketing page motion.

EOF
)"
```

---

### Task 2: Upgrade Hero markup + notch stage for status cycling

**Files:**
- Modify: `index.html` (hero + `.visual` / notch-stage)
- Modify: `styles.css` (hero stage states)
- Modify: `main.js` (wire hero demo)

- [ ] **Step 1: Replace hero + visual block in `index.html` with:**

Keep header as-is. Replace `<section class="hero">` through `<section class="visual" ...>` with:

```html
    <section class="hero">
      <p class="eyebrow">macOS 26 · Mac App Store</p>
      <h1>Zenith</h1>
      <p class="lede">Agent 状态，尽在顶端。在刘海一眼看到 Cursor / WorkBuddy / DeepSeek 在忙什么，需要你时立刻提醒。</p>
      <div class="cta">
        <a class="btn primary" id="mas-link" href="https://apps.apple.com/app/zenith">Mac App Store 下载</a>
        <a class="btn secondary" href="https://github.com/YOMXXX/zenith-site/issues/new/choose">反馈 / 提 Issue</a>
      </div>
      <p class="fine">需要 macOS 26 或更高版本 · 含 7 天免费试用</p>
    </section>

    <section class="visual" aria-label="产品示意：刘海状态">
      <div class="notch-stage" data-demo="hero">
        <div class="menu-bar" aria-hidden="true"></div>
        <div class="notch" data-notch>
          <div class="pill" data-notch-pill data-state="thinking"></div>
          <span data-notch-label>Cursor · 思考中</span>
        </div>
        <div class="desktop-glow" aria-hidden="true"></div>
      </div>
    </section>
```

- [ ] **Step 2: Extend CSS for pill states (append to `styles.css`)**

```css
.pill[data-state="thinking"],
.pill.thinking { background: #7eb8a8; box-shadow: 0 0 10px rgba(126,184,168,0.7); }
.pill[data-state="tool"],
.pill.tool { background: #8ab4f8; box-shadow: 0 0 10px rgba(138,180,248,0.7); }
.pill[data-state="done"],
.pill.done { background: #93a0b0; box-shadow: none; }
.pill[data-state="wait"],
.pill.wait { background: #d4a373; box-shadow: 0 0 10px rgba(212,163,115,0.7); }

@media (prefers-reduced-motion: reduce) {
  .notch { animation: none; }
  .notch-stage { animation: none; }
}
```

Keep existing `.pill.running` / `.pill.wait` rules for backward compatibility until all markup uses `data-state`.

- [ ] **Step 3: Wire hero cycle in `main.js` `DOMContentLoaded`**

Replace the placeholder comment with:

```js
    const hero = document.querySelector('[data-demo="hero"] [data-notch]');
    cycleNotch(hero, [
      { text: "Cursor · 思考中", state: "thinking" },
      { text: "Cursor · 跑工具", state: "tool" },
      { text: "WorkBuddy · 完成", state: "done" },
      { text: "WorkBuddy · 等你审批", state: "wait" },
    ], 2400);
```

- [ ] **Step 4: Verify markup**

Run:

```bash
rg -n 'data-demo="hero"|data-notch-label|ZenithDemo|prefers-reduced-motion' index.html main.js styles.css
```

Expected: matches in all three files.

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css main.js
git commit -m "$(cat <<'EOF'
Animate hero notch status cycling on the marketing page.

EOF
)"
```

---

### Task 3: Add with/without comparison section

**Files:**
- Modify: `index.html` (insert comparison before `#features`)
- Modify: `styles.css`

- [ ] **Step 1: Insert comparison section after `.visual`, before current `#features`**

```html
    <section id="compare" class="compare">
      <h2>别再切窗口找 Agent</h2>
      <p class="section-lede">同一条状态，两种找法。Zenith 把它放在你已经会看的顶端。</p>
      <div class="compare-grid">
        <article class="compare-card without" aria-label="没有 Zenith">
          <h3>没有 Zenith</h3>
          <p>在 Cursor、终端、浏览器之间来回切，生怕错过一次审批或失败。</p>
          <div class="compare-stage" aria-hidden="true">
            <div class="win w1"></div>
            <div class="win w2"></div>
            <div class="win w3 active"></div>
            <span class="compare-hint">切窗口中…</span>
          </div>
        </article>
        <article class="compare-card with" aria-label="有 Zenith">
          <h3>有 Zenith</h3>
          <p>刘海实时显示谁在忙、谁在等你；视线不用离开当前工作。</p>
          <div class="compare-stage notchish" aria-hidden="true">
            <div class="mini-notch">
              <span class="dot wait"></span>
              <span>WorkBuddy · 等你审批</span>
            </div>
          </div>
        </article>
      </div>
    </section>
```

- [ ] **Step 2: Append comparison styles to `styles.css`**

```css
.compare {
  max-width: var(--max);
  margin: 0 auto;
  padding: 2.5rem 1.25rem;
}
.compare h2 {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  letter-spacing: -0.03em;
  margin: 0 0 0.6rem;
}
.compare-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}
.compare-card {
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 1.2rem;
  background: var(--card);
}
.compare-card h3 { margin: 0 0 0.4rem; }
.compare-card p { margin: 0 0 1rem; color: var(--muted); line-height: 1.5; }
.compare-stage {
  position: relative;
  height: 120px;
  border-radius: 10px;
  background: #0a0d10;
  border: 1px solid var(--line);
  overflow: hidden;
}
.compare-stage .win {
  position: absolute;
  width: 46%;
  height: 58%;
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.08);
  background: #1a222c;
  opacity: 0.45;
}
.compare-stage .w1 { top: 18%; left: 10%; }
.compare-stage .w2 { top: 28%; left: 28%; }
.compare-stage .w3 { top: 38%; left: 46%; }
.compare-stage .w3.active {
  opacity: 1;
  border-color: rgba(212,163,115,0.45);
  animation: win-pulse 2.4s ease-in-out infinite;
}
.compare-hint {
  position: absolute;
  left: 12px;
  bottom: 10px;
  font-family: var(--mono);
  font-size: 0.7rem;
  color: var(--muted);
}
.compare-stage.notchish {
  display: flex;
  align-items: flex-start;
  justify-content: center;
}
.mini-notch {
  margin-top: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #000;
  color: #d9dee6;
  font-size: 0.72rem;
  padding: 0 14px;
  height: 30px;
  border-radius: 0 0 14px 14px;
  animation: notch-breathe 3.2s ease-in-out infinite;
}
.mini-notch .dot {
  width: 7px; height: 7px; border-radius: 50%;
}
.mini-notch .dot.wait {
  background: #d4a373;
  box-shadow: 0 0 10px rgba(212,163,115,0.7);
}

@keyframes win-pulse {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

@media (prefers-reduced-motion: reduce) {
  .compare-stage .w3.active,
  .mini-notch { animation: none; }
}

@media (max-width: 800px) {
  .compare-grid { grid-template-columns: 1fr; }
}
```

- [ ] **Step 3: Add nav link for compare (optional but preferred)**

In header `<nav>`, after 功能 link, ensure anchors match. Update nav to:

```html
      <a href="#compare">对比</a>
      <a href="#scenes">场景</a>
      <a href="#pricing">定价</a>
      <a href="#faq">FAQ</a>
```

(Features grid will move under scenes or be removed in Task 4 — do not leave a dead `#features` nav item.)

- [ ] **Step 4: Verify**

```bash
rg -n 'id="compare"|win-pulse|别再切窗口' index.html styles.css
```

Expected: hits in both files.

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css
git commit -m "$(cat <<'EOF'
Add with/without Zenith comparison section.

EOF
)"
```

---

### Task 4: Replace feature cards with three scene demo stages

**Files:**
- Modify: `index.html` (replace `#features` block with `#scenes`)
- Modify: `styles.css`
- Modify: `main.js`

- [ ] **Step 1: Replace the entire `#features` section with:**

```html
    <section id="scenes" class="scenes">
      <h2>三件事，都在顶端完成</h2>
      <p class="section-lede">不为仪表盘堆砌信息。只在刘海给你现在真正需要的状态。</p>

      <article class="scene">
        <div class="scene-copy">
          <h3>实时观测</h3>
          <p>汇总 Cursor、WorkBuddy、DeepSeek 会话：思考中、跑工具、完成或卡住，一目了然。</p>
        </div>
        <div class="notch-stage scene-stage" data-demo="observe" aria-label="观测示意">
          <div class="menu-bar" aria-hidden="true"></div>
          <div class="notch" data-notch>
            <div class="pill" data-notch-pill data-state="thinking"></div>
            <span data-notch-label>Cursor · 思考中</span>
          </div>
        </div>
      </article>

      <article class="scene">
        <div class="scene-copy">
          <h3>刘海审批</h3>
          <p>WorkBuddy 的工具调用可在刘海直接允许 / 拒绝，少切一次窗口。</p>
        </div>
        <div class="notch-stage scene-stage approval" data-demo="approve" aria-label="审批示意">
          <div class="menu-bar" aria-hidden="true"></div>
          <div class="notch wide" data-notch>
            <div class="pill" data-notch-pill data-state="wait"></div>
            <span data-notch-label>写入文件？</span>
            <span class="chip ok" aria-hidden="true">允许</span>
            <span class="chip no" aria-hidden="true">拒绝</span>
          </div>
        </div>
      </article>

      <article class="scene">
        <div class="scene-copy">
          <h3>一键跳回</h3>
          <p>点一下回到对应 Agent 会话。提醒可在前台静默，专注不被打扰。</p>
        </div>
        <div class="notch-stage scene-stage jump" data-demo="jump" aria-label="跳回示意">
          <div class="menu-bar" aria-hidden="true"></div>
          <div class="notch" data-notch>
            <div class="pill" data-notch-pill data-state="done"></div>
            <span data-notch-label>DeepSeek · 完成 · 点我跳回</span>
          </div>
          <div class="focus-card" aria-hidden="true">DeepSeek 会话</div>
        </div>
      </article>
    </section>
```

- [ ] **Step 2: Append scene styles**

```css
.scenes {
  max-width: var(--max);
  margin: 0 auto;
  padding: 2.5rem 1.25rem;
}
.scenes h2 {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  letter-spacing: -0.03em;
  margin: 0 0 0.6rem;
}
.scene {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 1.25rem;
  align-items: center;
  padding: 1.5rem 0;
  border-top: 1px solid var(--line);
}
.scene:last-child { border-bottom: 1px solid var(--line); }
.scene-copy h3 { margin: 0 0 0.5rem; }
.scene-copy p { margin: 0; color: var(--muted); line-height: 1.55; }
.scene-stage { height: 160px; margin: 0; }
.notch.wide { min-width: 240px; gap: 6px; }
.chip {
  font-size: 0.65rem;
  padding: 0.15rem 0.45rem;
  border-radius: 6px;
  border: 1px solid var(--line);
}
.chip.ok { color: #0c0f12; background: var(--accent-2); border-color: transparent; }
.chip.no { color: var(--ink); }
.approval .chip.ok { animation: chip-pulse 2s ease-in-out infinite; }
.focus-card {
  position: absolute;
  left: 50%;
  top: 55%;
  transform: translate(-50%, 8px);
  opacity: 0;
  padding: 0.7rem 1rem;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: rgba(255,255,255,0.04);
  font-size: 0.85rem;
  color: var(--muted);
}
.jump[data-active="true"] .focus-card {
  animation: focus-in 2.8s ease-in-out infinite;
}
@keyframes chip-pulse {
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(1.2); }
}
@keyframes focus-in {
  0%, 15% { opacity: 0; transform: translate(-50%, 12px); }
  35%, 70% { opacity: 1; transform: translate(-50%, 0); }
  100% { opacity: 0; transform: translate(-50%, 0); }
}
@media (prefers-reduced-motion: reduce) {
  .approval .chip.ok,
  .jump .focus-card { animation: none; }
  .jump .focus-card { opacity: 1; transform: translate(-50%, 0); }
}
@media (max-width: 800px) {
  .scene { grid-template-columns: 1fr; }
}
```

Also remove or stop using `.feature-grid` rules if unused (safe to leave unused CSS, but delete the old features HTML entirely).

- [ ] **Step 3: Wire observe + jump demos in `main.js`**

Inside `DOMContentLoaded`, after hero wiring:

```js
    const observe = document.querySelector('[data-demo="observe"] [data-notch]');
    cycleNotch(observe, [
      { text: "Cursor · 思考中", state: "thinking" },
      { text: "WorkBuddy · 跑工具", state: "tool" },
      { text: "DeepSeek · 完成", state: "done" },
    ], 2200);

    const jumpStage = document.querySelector('[data-demo="jump"]');
    if (jumpStage && !reduced) {
      jumpStage.dataset.active = "true";
    } else if (jumpStage) {
      jumpStage.dataset.active = "true"; // static final via CSS reduce rules
    }
```

Approval stage is CSS-only (chips always visible); no JS required.

- [ ] **Step 4: Verify sections**

```bash
rg -n 'id="scenes"|data-demo="observe"|data-demo="approve"|data-demo="jump"|feature-grid' index.html main.js
```

Expected: scenes/demos present; `feature-grid` absent from `index.html`.

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css main.js
git commit -m "$(cat <<'EOF'
Replace feature cards with animated scene demos.

EOF
)"
```

---

### Task 5: Add Agents strip; refresh pricing + FAQ

**Files:**
- Modify: `index.html`
- Modify: `styles.css`

- [ ] **Step 1: Insert Agents section after `#scenes`, before `#pricing`**

```html
    <section id="agents" class="agents">
      <h2>支持的 Agent</h2>
      <p class="section-lede">本地读取状态。不为仪表盘堆信息，只露出你此刻需要的那一眼。</p>
      <ul class="agent-list">
        <li>
          <strong>Cursor</strong>
          <span>会话状态观测</span>
        </li>
        <li>
          <strong>WorkBuddy</strong>
          <span>观测 + 刘海审批</span>
        </li>
        <li>
          <strong>DeepSeek</strong>
          <span>会话状态观测</span>
        </li>
      </ul>
    </section>
```

- [ ] **Step 2: Update pricing lede if needed (keep amounts)**

Ensure pricing block still has:

- 月订 ¥8/月 · 年订 ¥68/年
- 7 天试用文案
- Value line: `本地优先。订阅只为解锁 Hook、刘海审批与实时 Bridge。`

- [ ] **Step 3: Add FAQ item for system requirements**

Append before the closing of FAQ section:

```html
      <details>
        <summary>系统要求是什么？</summary>
        <p>需要 macOS 26 或更高版本。从 Mac App Store 安装并登录 Apple ID 以管理订阅。</p>
      </details>
```

- [ ] **Step 4: Agent list styles**

```css
.agents {
  max-width: var(--max);
  margin: 0 auto;
  padding: 2.5rem 1.25rem;
}
.agents h2 {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  letter-spacing: -0.03em;
  margin: 0 0 0.6rem;
}
.agent-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
  border-top: 1px solid var(--line);
}
.agent-list li {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1rem 0;
  border-bottom: 1px solid var(--line);
}
.agent-list span { color: var(--muted); font-size: 0.95rem; }
@media (max-width: 800px) {
  .agent-list { grid-template-columns: 1fr; }
}
```

- [ ] **Step 5: Verify**

```bash
rg -n 'id="agents"|系统要求是什么|¥8|¥68' index.html
```

Expected: all present.

- [ ] **Step 6: Commit**

```bash
git add index.html styles.css
git commit -m "$(cat <<'EOF'
Add agents strip and system-requirements FAQ.

EOF
)"
```

---

### Task 6: Polish motion entrance + full-page QA

**Files:**
- Modify: `styles.css`
- Modify: `README.md` (optional preview note)

- [ ] **Step 1: Add shared scene entrance (respect reduced motion)**

```css
.scene,
.compare-card {
  animation: stage-in 700ms ease both;
}
@media (prefers-reduced-motion: reduce) {
  .scene,
  .compare-card { animation: none; }
}
```

- [ ] **Step 2: Local preview**

```bash
cd "/Users/liguanchen/Desktop/zenith-site"
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080/` and check:

1. Hero notch text cycles
2. Compare section both columns readable on desktop; stacked on narrow width
3. Three scenes present; observe cycles; approval chips visible; jump focus card animates
4. Agents / pricing / FAQ complete
5. Nav anchors jump correctly (`#compare` `#scenes` `#pricing` `#faq`)

Stop server with Ctrl+C when done.

- [ ] **Step 3: Structure grep acceptance**

```bash
rg -n 'data-demo=|id="compare"|id="scenes"|id="agents"|prefers-reduced-motion|cycleNotch' index.html styles.css main.js
```

Expected: demos + section ids + reduced-motion + cycleNotch all present.

- [ ] **Step 4: Final commit**

```bash
git add styles.css README.md
git commit -m "$(cat <<'EOF'
Polish landing motion and finish enrichment QA pass.

EOF
)"
```

- [ ] **Step 5: Push only if user asked**

Do **not** `git push` unless the user explicitly requests publishing.

---

## Spec coverage checklist

| Spec requirement | Task |
|------------------|------|
| Hero brand + CTA + notch cycle | Task 2 |
| With/without comparison, no competitor names | Task 3 |
| Three scene demos | Task 4 |
| Agents capability boundaries | Task 5 |
| Pricing retained | Task 5 |
| FAQ + system requirements | Task 5 |
| CSS/JS only, no GIF/video | Tasks 1–4 |
| `prefers-reduced-motion` | Tasks 2–4, 6 |
| Keep dark brand tokens | All (no token redesign) |
| Static site / no framework | All |

## Self-review notes

- No TBD placeholders in steps
- `cycleNotch` / `data-demo` / `data-notch-*` naming consistent across tasks
- Old `#features` removed in Task 4; nav updated in Task 3 to avoid dead links
