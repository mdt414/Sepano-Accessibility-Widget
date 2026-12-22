// Pre-audit of the widget on the demo pages. Usage: npm ci && npm run audit  (needs Google Chrome)
// Tests demo/widget (v3.1.1). For another build: node run-checks.mjs baseline-3.1.0/sepano-accessibility.umd.js 3.1.0
// Results go to results-<label>.json. Automated and scripted checks only: they do not replace people using assistive technology.
import { chromium } from "playwright-core";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const [, , widgetArg, label = "3.1.1"] = process.argv;
const root = new URL("./demo/", import.meta.url).pathname;
const widgetFile = widgetArg || join(root, "widget/sepano-accessibility.umd.js");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const server = createServer((q, s) => {
    const p = normalize(new URL(q.url, "http://x").pathname);
    try { const b = p.endsWith("umd.js") ? readFileSync(widgetFile) : readFileSync(join(root, p)); s.writeHead(200, { "content-type": types[extname(p)] || "text/plain" }); s.end(b); }
    catch { s.writeHead(404); s.end(); }
}).listen(0, "127.0.0.1");
await new Promise(r => server.on("listening", r));
const base = `http://127.0.0.1:${server.address().port}/`;
const axe = readFileSync(new URL("./node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
const out = [];
const add = (page, criterion, check, pass, detail = "") => { out.push({ page, criterion, check, pass, detail }); console.log(pass ? "PASS" : "FAIL", page, criterion, check, detail); };
const TAGS = ["wcag2a", "wcag2aa", "wcag2aaa", "wcag21a", "wcag21aa", "wcag22aa", "wcag21aaa", "wcag22aaa"];

const browser = await chromium.launch({ channel: "chrome" });
const BTN = ".asw-menu-btn", MENU = "#asw-menu";
async function open(lang, viewport = { width: 1280, height: 800 }, extra = {}) {
    const ctx = await browser.newContext({ viewport, ...extra });
    const page = await ctx.newPage();
    page.foreign = [];
    page.on("request", r => { if (!r.url().startsWith(base) && !r.url().startsWith("data:")) page.foreign.push(r.url()); });
    await page.goto(base + lang + ".html");
    await page.waitForSelector(BTN);
    return page;
}
async function runAxe(page, lang, state) {
    await page.waitForTimeout(350); // transitions
    await page.evaluate(axe);
    const r = await page.evaluate(tags => window.axe.run(document, { runOnly: tags, rules: { "color-contrast-enhanced": { enabled: true }, "target-size": { enabled: true } } }), TAGS);
    const v = r.violations.map(x => `${x.id}: ${x.nodes.map(n => n.target).join(" ")}`);
    add(lang, "axe", state, !v.length, v.join(" | ") || (r.incomplete.length ? "needs review: " + r.incomplete.map(x => `${x.id}(${x.nodes.length})`).join(", ") : ""));
}
// axe skips many Persian strings in its contrast rules, so contrast is measured here for every visible text.
async function contrast(page, lang, state) {
    const low = await page.evaluate(() => {
        const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const rgba = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
        const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3]));
        const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
        const bg = e => { const l = []; for (; e; e = e.parentElement) l.push(rgba(getComputedStyle(e).backgroundColor)); return l.reverse().reduce((b, a) => over(a, b), [255, 255, 255]); };
        const bad = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) {
            const e = w.currentNode.parentElement, t = w.currentNode.textContent.trim();
            if (!t || /^(SCRIPT|STYLE)$/.test(e.tagName) || !e.getClientRects().length) continue;
            const s = getComputedStyle(e), b = bg(e), f = over(rgba(s.color), b), [x, y] = [lum(f), lum(b)].sort((p, q) => q - p), r = (x + .05) / (y + .05);
            const px = parseFloat(s.fontSize), large = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
            if (r < (large ? 4.5 : 7)) bad.push(`${t.slice(0, 30)} ${r.toFixed(2)}:1`);
        }
        return bad;
    });
    add(lang, "1.4.3 / 1.4.6", `text contrast, ${state}`, !low.length, low.join(" ; "));
}
const active = p => p.evaluate(() => { const e = document.activeElement; return e.dataset?.key || e.dataset?.color || e.id || e.className; });

await Promise.all(["fa", "en"].map(async lang => {
    let p = await open(lang);
    await runAxe(p, lang, "menu closed");

    // Keyboard: reach the button, open, walk, trap, close
    let n = 0; while (n++ < 40 && !(await active(p)).includes("asw-menu-btn")) await p.keyboard.press("Tab");
    add(lang, "2.1.1", "widget button reached with Tab", n < 40);
    await p.keyboard.press("Enter");
    add(lang, "2.4.3", "focus moves into the dialog", (await active(p)) === "asw-menu");
    await runAxe(p, lang, "menu open"); await contrast(p, lang, "menu open");
    const total = await p.evaluate(m => [...document.querySelectorAll(m + " button," + m + " select")].filter(e => e.getClientRects().length).length, MENU);
    const seen = [], bad = [];
    for (let i = 0; i < total; i++) {
        await p.keyboard.press("Tab");
        const f = await p.evaluate(m => {
            const e = document.activeElement, r = e.getBoundingClientRect(), c = getComputedStyle(e), o = parseFloat(c.outlineOffset) + parseFloat(c.outlineWidth);
            const box = document.querySelector(m + " .asw-menu-content"), b = e.closest(".asw-menu-content") ? box.getBoundingClientRect() : document.querySelector(m).getBoundingClientRect();
            return { k: e.dataset.key || e.dataset.color || e.className, w: r.width, h: r.height, ring: c.outlineStyle !== "none" && parseFloat(c.outlineWidth) >= 2,
                clip: r.left - o < b.left - .5 || r.right + o > b.right + .5 || r.top - o < b.top - .5 || r.bottom + o > b.bottom + .5,
                hidden: r.top < b.top - .5 || r.bottom > b.bottom + .5, inside: !!e.closest(m), name: e.getAttribute("aria-label") || e.textContent.trim() };
        }, MENU);
        seen.push(f.k); if (!f.ring || !f.inside || f.hidden || !f.name) bad.push(f); if (f.clip) bad.push({ ringClipped: f.k });
    }
    add(lang, "2.1.3", `all ${total} controls reached with Tab`, seen.length === total && new Set(seen).size >= total - 2);
    add(lang, "2.4.7 / 2.4.12 / 2.4.13", "each focused control is fully visible with an unclipped 2px+ ring", !bad.length, JSON.stringify(bad));
    await p.keyboard.press("Tab");
    add(lang, "2.4.3", "Tab wraps inside the dialog", await p.evaluate(m => !!document.activeElement.closest(m), MENU));
    const small = await p.evaluate(m => [...document.querySelectorAll(m + " button,.asw-menu-btn")].map(e => [e.dataset.key || e.className, e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.width < 43.99 || r.height < 43.99)).map(([k, r]) => `${k} ${r.width}x${r.height}`), MENU);
    add(lang, "2.5.5", "targets at least 44 by 44 px", !small.length, small.join(", "));

    // Font size is announced; toggles expose state
    await p.click(MENU + " .asw-plus");
    add(lang, "4.1.3", "font size change is in a live region", await p.evaluate(m => { const a = document.querySelector(m + " .asw-amount"); return a.getAttribute("aria-live") === "polite" && a.textContent.includes("110"); }, MENU));
    await p.keyboard.press("Escape");
    add(lang, "2.1.2", "Escape closes and returns focus to the button", (await active(p)).includes("asw-menu-btn") && !(await p.isVisible(MENU)));
    add(lang, "privacy", "no requests to other servers", !p.foreign.length, p.foreign.join());
    await p.context().close();

    // Each option on the page: operated by keyboard, exposes its state, page stays without axe violations
    p = await open(lang); await p.focus(BTN); await p.keyboard.press("Enter");
    const keys = await p.evaluate(m => [...document.querySelectorAll(m + " .asw-btn," + m + " .asw-swatch")].filter(e => !e.hidden).map(e => e.dataset.key ? `[data-key="${e.dataset.key}"]` : `[data-color="${e.dataset.color}"]`), MENU);
    for (const k of keys) {
        const s = `${MENU} ${k}`;
        await p.focus(s); await p.keyboard.press("Space");
        if (await p.getAttribute(s, "aria-pressed") !== "true") add(lang, "4.1.2", `${k} exposes pressed state`, false);
        await p.keyboard.press("Escape"); await runAxe(p, lang, `option on: ${k}`); await contrast(p, lang, `option on: ${k}`);
        if (k.includes("readable-guide")) {
            // The clear strip must show without a pointer and reach the first and last text with arrow keys only.
            const strip = () => p.evaluate(() => { const [t, b] = [".asw-rg-top", ".asw-rg-bottom"].map(q => document.querySelector(q).getBoundingClientRect().height);
                const mid = q => { const r = document.querySelector(q).getBoundingClientRect(); return (r.top + r.bottom) / 2; };
                const inside = y => y >= t && y <= innerHeight - b; return { shown: t + b > 0, first: inside(mid("h1")), last: inside(mid("footer p")) }; });
            await p.evaluate(() => document.activeElement.blur());
            const a = await strip(); let first = false, last = false;
            for (let i = 0; i < 60 && !first; i++) { await p.keyboard.press("ArrowUp"); await p.waitForTimeout(40); first = (await strip()).first; }
            for (let i = 0; i < 90 && !last; i++) { await p.keyboard.press("ArrowDown"); await p.waitForTimeout(40); last = (await strip()).last; }
            const tap = await p.evaluate(() => { document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientY: 200, pointerType: "touch" }));
                return document.querySelector(".asw-rg-top").getBoundingClientRect().height; });
            add(lang, "2.5.7", "reading guide moves with a tap, without dragging", tap > 150 && tap < 200, `top band ${tap}px`);
            add(lang, "2.1.1 / 2.1.3", "reading guide can be used from the keyboard", a.shown && first && last, JSON.stringify({ shown: a.shown, first, last }));
        }
        await p.evaluate(() => document.querySelector(".asw-menu-btn").focus()); await p.keyboard.press("Enter");
        await p.focus(s); await p.keyboard.press("Space");
    }
    await p.context().close();

    // Reflow: 320px (= 1280px at 400%), and a short landscape window
    for (const [w, h] of [[320, 640], [320, 256], [640, 400]]) {
        p = await open(lang, { width: w, height: h }); await p.click(BTN); await p.waitForTimeout(350);
        const r = await p.evaluate(m => { const d = document.documentElement, c = document.querySelector(m + " .asw-menu-content"), q = document.querySelector(m);
            return { page: d.scrollWidth - d.clientWidth, menu: c.scrollWidth - c.clientWidth, over: q.getBoundingClientRect().right - innerWidth, room: c.clientHeight }; }, MENU);
        add(lang, "1.4.10", `no horizontal scrolling at ${w}x${h}`, r.page <= 0 && r.menu <= 0 && r.over <= .5 && r.room > 60, JSON.stringify(r));
        if (h === 640) await runAxe(p, lang, "menu open at 320px");
        await p.context().close();
    }
    // Text spacing (1.4.12) and 200% text only (1.4.4), applied over the widget's own !important rules
    for (const [crit, css] of [["1.4.12", ".asw-container .asw-menu.asw-menu *{line-height:1.5 !important;letter-spacing:.12em !important;word-spacing:.16em !important}"],
        ["1.4.4", ".asw-container .asw-menu.asw-menu .asw-menu-title{font-size:36px !important}.asw-container .asw-menu.asw-menu .asw-card-title,.asw-container .asw-menu.asw-menu .asw-btn .asw-translate{font-size:28px !important}.asw-container .asw-menu.asw-menu .asw-label div{font-size:30px !important}.asw-container .asw-menu.asw-menu .asw-amount{font-size:36px !important}.asw-container .asw-menu.asw-menu .asw-menu-reset-footer-btn{font-size:32px !important}"]]) {
        p = await open(lang); await p.click(BTN); await p.addStyleTag({ content: css }); await p.waitForTimeout(350);
        const cut = await p.evaluate(m => { const bad = [], M = document.querySelector(m).getBoundingClientRect();
            for (const e of document.querySelectorAll(`${m} .asw-btn .asw-translate`)) {
                if (!e.getClientRects().length) continue; const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect();
                const b = (e.closest("button") || e.closest(".asw-menu-header") || e.closest(".asw-adjust-font") || e.closest(".asw-card")).getBoundingClientRect();
                if (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1 || r.right > M.right + 1 || r.left < M.left - 1) bad.push(e.textContent.trim());
            } return bad; }, MENU);
        add(lang, crit, crit === "1.4.12" ? "no tile text cut off with WCAG text spacing" : "advisory: no tile text cut off with text-only 200% (browser zoom is covered by the reflow checks)", !cut.length, cut.join(" ; "));
        await p.screenshot({ path: new URL(`./shots/${label}-${lang}-${crit}.png`, import.meta.url).pathname });
        await p.context().close();
    }
    // Forced colours (Windows high contrast): can the selected state still be seen?
    p = await open(lang, undefined, { forcedColors: "active" }); await p.click(BTN); await p.click(MENU + ' [data-key="highlight-title"]'); await p.waitForTimeout(350);
    await p.screenshot({ path: new URL(`./shots/${label}-${lang}-forced-colors.png`, import.meta.url).pathname }); await p.context().close();
    p = await open(lang, undefined, { forcedColors: "active", colorScheme: "dark" }); await p.click(BTN); await p.waitForTimeout(350);
    const dim = await p.evaluate(m => [...document.querySelectorAll(m + " .asw-btn svg," + m + " .asw-label svg")].filter(e => { const f = getComputedStyle(e).fill.match(/\d+/g).map(Number); return f[0] + f[1] + f[2] < 380; }).length, MENU);
    add(lang, "high contrast", "icons stay visible on a black high-contrast theme", !dim, dim ? `${dim} dark icons` : "");
    await p.screenshot({ path: new URL(`./shots/${label}-${lang}-forced-dark.png`, import.meta.url).pathname }); await p.context().close();
    p = await open(lang); await p.click(BTN); await p.waitForTimeout(350); await p.screenshot({ path: new URL(`./shots/${label}-${lang}-menu.png`, import.meta.url).pathname }); await p.context().close();
}));
// Language of parts: English page, Persian menu
{ const p = await open("en"); await p.evaluate(() => 0); await p.route("**/en.html", async r => { const b = readFileSync(join(root, "en.html"), "utf8").replace('data-asw-lang="en"', 'data-asw-lang="fa"'); await r.fulfill({ body: b, contentType: "text/html" }); });
  await p.reload(); await p.waitForSelector(BTN);
  add("en page, fa menu", "3.1.2", "widget button says which language its name is in", await p.evaluate(b => document.querySelector(b).closest("[lang]").lang === "fa", BTN));
  await p.context().close(); }
const sha = createHash("sha256").update(readFileSync(widgetFile)).digest("hex");
writeFileSync(new URL(`./results-${label}.json`, import.meta.url), JSON.stringify({ widgetSha256: sha, chrome: browser.version(), axe: "4.14.1", results: out }, null, 1));
console.log(`\n${out.filter(x => x.pass).length} passed, ${out.filter(x => !x.pass).length} failed; Chrome ${browser.version()}`);
await browser.close(); server.close();
