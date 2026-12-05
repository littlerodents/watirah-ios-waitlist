const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_EVENTS = new Set(["page_view", "hero_price_cta", "pricing_annual_click", "discreet_toggle"]);
const ALLOWED_REGIONS = new Set(["us_eu", "gcc", "other"]);
const ALLOWED_MEDS = new Set(["mounjaro_zepbound", "ozempic_wegovy", "rybelsus_saxenda", "other"]);
const ALLOWED_WTPS = new Set(["pay_24_99", "prefer_lower", "free_only"]);

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length || a.length === 0) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function listAllPrefix(kv, prefix) {
  const keys = [];
  let cursor;
  do {
    const page = await kv.list({ prefix, cursor, limit: 1000 });
    keys.push(...page.keys);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return keys;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "GET" && path === "/health") {
      return jsonResponse({ status: "ok", service: "watirah-ios-waitlist" });
    }

    if (request.method === "POST" && path === "/api/event") {
      if (!env.WAITLIST_KV) return jsonResponse({ error: "KV storage not configured" }, 500);
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== "object") return jsonResponse({ error: "Invalid JSON body" }, 400);

      const eventType = String(body.event_type || "").trim();
      if (!ALLOWED_EVENTS.has(eventType)) return jsonResponse({ error: "Unsupported event_type" }, 422);

      const sessionId = String(body.session_id || "").trim().slice(0, 80) || crypto.randomUUID();
      const locale = body.locale === "ar" ? "ar" : "en";
      const source = String(body.source || "direct").trim().slice(0, 48) || "direct";
      const id = `evt:${Date.now()}:${crypto.randomUUID().slice(0, 8)}`;

      await env.WAITLIST_KV.put(
        id,
        JSON.stringify({
          event_type: eventType,
          session_id: sessionId,
          locale,
          source,
          created_at: new Date().toISOString(),
        }),
      );
      return jsonResponse({ ok: true, id }, 201);
    }

    if (request.method === "POST" && path === "/api/waitlist") {
      if (!env.WAITLIST_KV) return jsonResponse({ error: "KV storage not configured" }, 500);
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== "object") return jsonResponse({ error: "Invalid JSON body" }, 400);

      const email = String(body.email || "").trim().toLowerCase();
      if (!email || email.length > 160 || !EMAIL_RE.test(email)) {
        return jsonResponse({ error: "Please provide a valid email address." }, 422);
      }
      const region = ALLOWED_REGIONS.has(body.region) ? body.region : "us_eu";
      const medication = ALLOWED_MEDS.has(body.medication) ? body.medication : "mounjaro_zepbound";
      const wtp = ALLOWED_WTPS.has(body.wtp) ? body.wtp : "pay_24_99";
      const note = String(body.note || "").trim().slice(0, 300);
      const locale = body.locale === "ar" ? "ar" : "en";
      const source = String(body.source || "direct").trim().slice(0, 48) || "direct";
      const sessionId = String(body.session_id || "").trim().slice(0, 80) || crypto.randomUUID();

      const key = `waitlist:${email}`;
      const existing = await env.WAITLIST_KV.get(key, "json");
      const now = new Date().toISOString();

      await env.WAITLIST_KV.put(
        key,
        JSON.stringify({
          email,
          region,
          medication,
          wtp,
          note,
          locale,
          source,
          session_id: sessionId,
          created_at: existing?.created_at || now,
          updated_at: now,
        }),
      );

      return jsonResponse({ ok: true, created: !existing, updated: Boolean(existing) }, existing ? 200 : 201);
    }

    if (request.method === "GET" && path === "/api/stats") {
      const auth = request.headers.get("Authorization") || "";
      const provided = auth.startsWith("Bearer ") ? auth.slice(7).trim() : (url.searchParams.get("token") || "").trim();
      if (!timingSafeEqual(provided, env.ADMIN_TOKEN || "")) {
        return jsonResponse({ error: "Unauthorized" }, 401);
      }
      if (!env.WAITLIST_KV) return jsonResponse({ error: "KV storage not configured" }, 500);

      const [eventKeys, waitlistKeys] = await Promise.all([
        listAllPrefix(env.WAITLIST_KV, "evt:"),
        listAllPrefix(env.WAITLIST_KV, "waitlist:"),
      ]);

      const events = await Promise.all(eventKeys.map((k) => env.WAITLIST_KV.get(k.name, "json")));
      const signups = await Promise.all(waitlistKeys.map((k) => env.WAITLIST_KV.get(k.name, "json")));

      const sessions = new Set();
      const priceSessions = new Set();
      let priceClicks = 0;
      for (const ev of events) {
        if (!ev) continue;
        sessions.add(ev.session_id);
        if (ev.event_type === "hero_price_cta" || ev.event_type === "pricing_annual_click") {
          priceClicks += 1;
          priceSessions.add(ev.session_id);
        }
      }

      const byWtp = {};
      const byRegion = {};
      const byLocale = {};
      const bySource = {};
      const rows = [];
      for (const s of signups) {
        if (!s) continue;
        byWtp[s.wtp] = (byWtp[s.wtp] || 0) + 1;
        byRegion[s.region] = (byRegion[s.region] || 0) + 1;
        byLocale[s.locale] = (byLocale[s.locale] || 0) + 1;
        bySource[s.source] = (bySource[s.source] || 0) + 1;
        rows.push(s);
      }
      rows.sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));

      const clickRate = sessions.size > 0 ? Math.round((priceSessions.size / sessions.size) * 10000) / 100 : 0;
      return jsonResponse({
        sessions: sessions.size,
        price_intent_sessions: priceSessions.size,
        price_intent_clicks: priceClicks,
        price_click_rate_pct: clickRate,
        total_signups: rows.length,
        by_wtp: byWtp,
        by_region: byRegion,
        by_locale: byLocale,
        by_source: bySource,
        recent_signups: rows.slice(0, 50),
      });
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Not found", { status: 404 });
  },
};
