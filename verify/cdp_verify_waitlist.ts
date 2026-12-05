import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT_DIR = "/Users/evander/Labs/watirah-ios-waitlist";
const VERIFY_DIR = path.join(ROOT_DIR, "verify");
const BASE = "http://127.0.0.1:8798";
const CDP_PORT = 9234;
const CHROME_BIN = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PROFILE_DIR = `/tmp/watirah-waitlist-chrome-${process.pid}`;

class CdpClient {
  private ws: WebSocket;
  private nextId = 1;
  private pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();
  private listeners: Array<(method: string, params: Record<string, unknown>) => void> = [];

  private constructor(ws: WebSocket) {
    this.ws = ws;
    ws.addEventListener("message", (event) => {
      const msg = JSON.parse(String(event.data));
      if (typeof msg.id === "number") {
        const entry = this.pending.get(msg.id);
        if (!entry) return;
        this.pending.delete(msg.id);
        if (msg.error) {
          entry.reject(new Error(`CDP ${msg.error.code}: ${msg.error.message}`));
        } else {
          entry.resolve(msg.result);
        }
      } else if (msg.method) {
        for (const listener of this.listeners) {
          listener(msg.method, msg.params || {});
        }
      }
    });
  }

  static async connect(wsUrl: string): Promise<CdpClient> {
    const ws = new WebSocket(wsUrl);
    await new Promise<void>((resolve, reject) => {
      ws.addEventListener("open", () => resolve(), { once: true });
      ws.addEventListener("error", () => reject(new Error("WebSocket failed")), { once: true });
    });
    return new CdpClient(ws);
  }

  onEvent(fn: (method: string, params: Record<string, unknown>) => void): void {
    this.listeners.push(fn);
  }

  async send<T = Record<string, unknown>>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    const id = this.nextId++;
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, { resolve: (v) => resolve(v as T), reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evalExpr<T = unknown>(expression: string): Promise<T> {
    const res = await this.send<{
      result?: { value?: T };
      exceptionDetails?: { text?: string; exception?: { description?: string } };
    }>("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      const msg = res.exceptionDetails.exception?.description || res.exceptionDetails.text || "JS exception";
      throw new Error(`Runtime.evaluate failed: ${msg}`);
    }
    return res.result?.value as T;
  }

  async close(): Promise<void> {
    this.ws.close();
  }
}

async function sleep(ms: number): Promise<void> {
  await new Promise((r) => setTimeout(r, ms));
}

async function waitFor<T>(fn: () => Promise<T | null | undefined | false>, desc: string, timeoutMs = 10000): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const val = await fn();
    if (val) return val;
    await sleep(100);
  }
  throw new Error(`Timed out waiting for: ${desc}`);
}

async function main(): Promise<void> {
  await waitFor(async () => {
    try {
      const r = await fetch(`${BASE}/health`);
      return r.ok;
    } catch {
      return false;
    }
  }, "local server /health on 8798");

  const unauthResp = await fetch(`${BASE}/api/stats`);
  if (unauthResp.status !== 401) {
    throw new Error(`Expected 401 on unauthenticated /api/stats, got ${unauthResp.status}`);
  }
  console.log("PASS /api/stats unauthenticated fails closed with 401");

  let chromeProc: ReturnType<typeof spawn> | null = null;
  let cdp: CdpClient | null = null;

  try {
    fs.mkdirSync(PROFILE_DIR, { recursive: true });
    chromeProc = spawn(
      CHROME_BIN,
      [
        `--remote-debugging-port=${CDP_PORT}`,
        `--user-data-dir=${PROFILE_DIR}`,
        "--headless=new",
        "--disable-gpu",
        "--no-first-run",
        "--no-default-browser-check",
        "--window-size=1280,900",
        "about:blank",
      ],
      { stdio: ["ignore", "pipe", "pipe"] },
    );

    const target = await waitFor(async () => {
      try {
        const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
        if (!res.ok) return null;
        const list = (await res.json()) as Array<{ type: string; webSocketDebuggerUrl?: string }>;
        return list.find((t) => t.type === "page" && t.webSocketDebuggerUrl) || null;
      } catch {
        return null;
      }
    }, "Chrome CDP target");

    cdp = await CdpClient.connect(target.webSocketDebuggerUrl!);
    const errors: string[] = [];

    cdp.onEvent((method, params) => {
      if (method === "Runtime.exceptionThrown") {
        const d = params.exceptionDetails as { text?: string; exception?: { description?: string } } | undefined;
        errors.push(`RuntimeException: ${d?.exception?.description || d?.text || "unknown"}`);
      } else if (method === "Runtime.consoleAPICalled" && params.type === "error") {
        errors.push(`ConsoleError: ${JSON.stringify(params.args || [])}`);
      } else if (method === "Network.responseReceived") {
        const r = params.response as { status?: number; url?: string } | undefined;
        if (r && typeof r.status === "number" && r.status >= 400 && r.url?.startsWith(BASE)) {
          errors.push(`HTTP ${r.status} on ${r.url}`);
        }
      }
    });

    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Network.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

    await cdp.send("Page.navigate", { url: `${BASE}/?src=cdpcheck` });
    await waitFor(
      () => cdp!.evalExpr<boolean>(`Boolean(document.querySelector('img.stage-bg')?.complete && document.querySelector('img.stage-bg')?.naturalWidth > 0)`),
      "hero backdrop image loaded",
    );
    await sleep(300);

    // Audit typography, nav single-line, and zero <13px above fold
    const desktopAudit = await cdp.evalExpr<{
      scrollWidth: number;
      innerWidth: number;
      headerHeight: number;
      minAboveFoldPx: number;
      belowFoldSizes: string[];
      navWrapped: boolean;
    }>(`(() => {
      const topBar = document.getElementById("top-bar");
      const navLinks = Array.from(document.querySelectorAll(".top-nav a"));
      const tops = navLinks.map((el) => Math.round(el.getBoundingClientRect().top));
      const navWrapped = tops.length > 1 && new Set(tops).size > 1;

      const heroEls = Array.from(document.querySelectorAll("#top-bar *, #hero *"));
      let minAboveFoldPx = 999;
      for (const el of heroEls) {
        if (el.closest("svg")) continue;
        const txt = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join("");
        if (!txt) continue;
        const fsPx = parseFloat(getComputedStyle(el).fontSize);
        if (fsPx > 0 && fsPx < minAboveFoldPx) minAboveFoldPx = fsPx;
      }

      const belowEls = Array.from(document.querySelectorAll("#features *, #pricing *, #waitlist *, footer *"));
      const belowSizes = new Set();
      for (const el of belowEls) {
        if (el.closest("svg") || el.hidden) continue;
        const txt = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join("");
        if (!txt) continue;
        belowSizes.add(getComputedStyle(el).fontSize);
      }

      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        headerHeight: topBar.getBoundingClientRect().height,
        minAboveFoldPx,
        belowFoldSizes: Array.from(belowSizes),
        navWrapped,
      };
    })()`);

    if (desktopAudit.scrollWidth > desktopAudit.innerWidth) {
      throw new Error(`Desktop overflow: ${desktopAudit.scrollWidth} > ${desktopAudit.innerWidth}`);
    }
    if (desktopAudit.navWrapped || desktopAudit.headerHeight > 90) {
      throw new Error(`Desktop header not compact single line: height=${desktopAudit.headerHeight}, navWrapped=${desktopAudit.navWrapped}`);
    }
    if (desktopAudit.minAboveFoldPx < 13) {
      throw new Error(`Above-the-fold text < 13px detected: ${desktopAudit.minAboveFoldPx}px`);
    }
    if (desktopAudit.belowFoldSizes.length > 3) {
      throw new Error(`More than 3 body font sizes below hero: ${JSON.stringify(desktopAudit.belowFoldSizes)}`);
    }
    console.log(`PASS desktop typography & layout audit: minAboveFold=${desktopAudit.minAboveFoldPx}px, belowFoldSizes=${JSON.stringify(desktopAudit.belowFoldSizes)}, header=${Math.round(desktopAudit.headerHeight)}px`);

    const shotHero = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(VERIFY_DIR, "desktop-hero-1280.png"), Buffer.from(shotHero.data, "base64"));

    // Scroll to below-the-fold pricing & waitlist sections + verify header separation
    await cdp.evalExpr(`window.scrollTo({ top: document.getElementById("pricing").offsetTop + 120, behavior: "instant" })`);
    await waitFor(
      () => cdp!.evalExpr<boolean>(`document.getElementById("top-bar")?.classList.contains("is-scrolled")`),
      "sticky top-bar is-scrolled separation",
    );
    await sleep(200);
    const shotBelow = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(VERIFY_DIR, "desktop-below-1280.png"), Buffer.from(shotBelow.data, "base64"));

    // Test interactive Discreet Mode + Medication switcher
    await cdp.evalExpr(`window.scrollTo({ top: 0, behavior: "instant" })`);
    await cdp.evalExpr(`document.getElementById("discreet-on").click()`);
    const discreetCheck = await cdp.evalExpr<{ med: string; weight: string }>(`({
      med: document.getElementById("lock-med-line").textContent,
      weight: document.getElementById("lock-weight-line").textContent,
    })`);
    if (discreetCheck.med !== "Weekly routine" || discreetCheck.weight !== "Masked") {
      throw new Error(`Discreet Mode preview failed: ${JSON.stringify(discreetCheck)}`);
    }
    await cdp.evalExpr(`document.getElementById("discreet-off").click()`);
    await cdp.evalExpr(`document.getElementById("med-ozempic").click()`);
    const ozText = await cdp.evalExpr<string>(`document.getElementById("lock-med-line").textContent`);
    if (ozText !== "Ozempic 1 mg") throw new Error(`Med toggle failed: ${ozText}`);
    await cdp.evalExpr(`document.getElementById("med-mounjaro").click()`);
    console.log("PASS interactive Discreet Mode & Medication preview controls");

    // Click #pricing-cta -> submits pricing_annual_click event + selects pay_24_99 -> submit waitlist form
    await cdp.evalExpr(`document.getElementById("pricing-cta").click()`);
    await waitFor(
      () => cdp!.evalExpr<boolean>(`Boolean(document.querySelector('input[name="wtp"][value="pay_24_99"]')?.checked)`),
      "pricing CTA pre-selects pay_24_99",
    );
    await cdp.evalExpr(`(() => {
      document.getElementById("wl-email").value = "smoke-tester@example.com";
      document.getElementById("wl-region").value = "gcc";
      document.getElementById("wl-med").value = "mounjaro_zepbound";
      document.getElementById("wl-note").value = "Need Lock Screen widgets";
      document.getElementById("wl-submit").click();
    })()`);
    await waitFor(
      () => cdp!.evalExpr<boolean>(`!document.getElementById("wl-status").hidden && !document.getElementById("wl-status").classList.contains("is-error")`),
      "waitlist form success status",
    );
    console.log("PASS pricing CTA intent tracking + waitlist signup form submission");

    // Verify stats CLI captured event & signup cleanly
    const statsProc = spawnSync("python3", [path.join(ROOT_DIR, "server.py"), "--stats"], { encoding: "utf-8" });
    if (statsProc.status !== 0) throw new Error(`server.py --stats failed: ${statsProc.stderr}`);
    const statsJson = JSON.parse(statsProc.stdout) as {
      price_intent_clicks: number;
      total_signups: number;
      recent_signups: Array<{ email: string }>;
    };
    if (statsJson.price_intent_clicks < 1 || !statsJson.recent_signups.some((r) => r.email === "smoke-tester@example.com")) {
      throw new Error(`Stats verification mismatch: ${statsProc.stdout}`);
    }
    console.log(`PASS SQLite stats verification (clicks=${statsJson.price_intent_clicks}, signups=${statsJson.total_signups})`);

    // Mobile EN (390x844)
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await cdp.evalExpr(`window.scrollTo({ top: 0, behavior: "instant" })`);
    await sleep(250);
    const mobEn = await cdp.evalExpr<{ sw: number; iw: number; dir: string }>(`({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
      dir: document.documentElement.dir
    })`);
    if (mobEn.sw > mobEn.iw || mobEn.dir !== "ltr") {
      throw new Error(`Mobile EN layout check failed: ${JSON.stringify(mobEn)}`);
    }
    const shotMobEn = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(VERIFY_DIR, "mobile-en-390.png"), Buffer.from(shotMobEn.data, "base64"));

    // Mobile AR RTL (?lang=ar)
    await cdp.send("Page.navigate", { url: `${BASE}/?lang=ar&src=cdpcheck` });
    await waitFor(() => cdp!.evalExpr<boolean>(`document.documentElement.dir === "rtl"`), "Arabic RTL page load");
    await sleep(250);
    const mobAr = await cdp.evalExpr<{ sw: number; iw: number; dir: string; ls: string }>(`({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
      dir: document.documentElement.dir,
      ls: getComputedStyle(document.body).letterSpacing
    })`);
    if (mobAr.sw > mobAr.iw || mobAr.dir !== "rtl" || (mobAr.ls !== "normal" && mobAr.ls !== "0px")) {
      throw new Error(`Mobile AR layout check failed: ${JSON.stringify(mobAr)}`);
    }
    const shotMobAr = await cdp.send<{ data: string }>("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(VERIFY_DIR, "mobile-ar-390.png"), Buffer.from(shotMobAr.data, "base64"));

    if (errors.length > 0) {
      throw new Error(`Browser console/HTTP errors:\n${errors.join("\n")}`);
    }
    console.log("ALL WAITLIST CDP CHECKS & SCREENSHOTS PASSED (0 console/HTTP errors)");
  } finally {
    if (cdp) await cdp.close().catch(() => {});
    if (chromeProc) chromeProc.kill("SIGTERM");
    fs.rmSync(PROFILE_DIR, { recursive: true, force: true });
    // Remove only the synthetic cdpcheck test rows so local dashboard starts clean for Evander
    spawnSync("python3", [
      "-c",
      `import sqlite3; c=sqlite3.connect('${path.join(ROOT_DIR, "data", "waitlist.sqlite3")}'); c.execute("DELETE FROM events WHERE source='cdpcheck'"); c.execute("DELETE FROM signups WHERE email='smoke-tester@example.com'"); c.commit(); c.close()`,
    ]);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
