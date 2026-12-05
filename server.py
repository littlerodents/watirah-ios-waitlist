#!/usr/bin/env python3
"""Local SQLite + static file server for Watirah iOS Waitlist smoke test."""
from __future__ import annotations

import argparse
import hmac
import json
import mimetypes
import os
import re
import sqlite3
import threading
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlparse

ROOT_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = ROOT_DIR / "public"
DEFAULT_DB_PATH = ROOT_DIR / "data" / "waitlist.sqlite3"

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
ALLOWED_EVENTS = {"page_view", "hero_price_cta", "pricing_annual_click", "discreet_toggle"}
ALLOWED_REGIONS = {"us_eu", "gcc", "other"}
ALLOWED_MEDS = {"mounjaro_zepbound", "ozempic_wegovy", "rybelsus_saxenda", "other"}
ALLOWED_WTPS = {"pay_24_99", "prefer_lower", "free_only"}
ALLOWED_LOCALES = {"en", "ar"}
MAX_BODY_BYTES = 32 * 1024


def utc_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


class ValidationError(Exception):
    def __init__(self, message: str, status: int = 422) -> None:
        super().__init__(message)
        self.message = message
        self.status = status


class WaitlistStore:
    def __init__(self, db_path: Path = DEFAULT_DB_PATH) -> None:
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._init_db()

    @contextmanager
    def _connect(self):
        conn = sqlite3.connect(self.db_path, timeout=15.0)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode=WAL;")
        conn.execute("PRAGMA foreign_keys=ON;")
        try:
            with conn:
                yield conn
        finally:
            conn.close()

    def _init_db(self) -> None:
        with self._lock, self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS events (
                    id TEXT PRIMARY KEY,
                    event_type TEXT NOT NULL,
                    session_id TEXT NOT NULL,
                    locale TEXT NOT NULL,
                    source TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_events_type ON events(event_type);
                CREATE INDEX IF NOT EXISTS idx_events_session ON events(session_id);

                CREATE TABLE IF NOT EXISTS signups (
                    id TEXT PRIMARY KEY,
                    email TEXT NOT NULL UNIQUE,
                    region TEXT NOT NULL,
                    medication TEXT NOT NULL,
                    wtp TEXT NOT NULL,
                    note TEXT NOT NULL,
                    locale TEXT NOT NULL,
                    source TEXT NOT NULL,
                    session_id TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_signups_wtp ON signups(wtp);
                """
            )

    def record_event(self, payload: dict[str, Any]) -> dict[str, Any]:
        if not isinstance(payload, dict):
            raise ValidationError("Request body must be a JSON object.")
        event_type = str(payload.get("event_type") or "").strip()
        if event_type not in ALLOWED_EVENTS:
            raise ValidationError("Unsupported event_type.")
        session_id = str(payload.get("session_id") or "").strip()[:80]
        if not session_id:
            session_id = f"anon-{uuid.uuid4().hex[:10]}"
        locale = str(payload.get("locale") or "en").strip().lower()
        if locale not in ALLOWED_LOCALES:
            locale = "en"
        source = str(payload.get("source") or "direct").strip()[:48] or "direct"
        row_id = f"evt-{uuid.uuid4().hex[:12]}"
        now_s = utc_iso()

        with self._lock, self._connect() as conn:
            conn.execute(
                """
                INSERT INTO events (id, event_type, session_id, locale, source, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (row_id, event_type, session_id, locale, source, now_s),
            )
        return {"ok": True, "id": row_id}

    def upsert_signup(self, payload: dict[str, Any]) -> tuple[int, dict[str, Any]]:
        if not isinstance(payload, dict):
            raise ValidationError("Request body must be a JSON object.")
        email = str(payload.get("email") or "").strip().lower()
        if not email or len(email) > 160 or not EMAIL_RE.match(email):
            raise ValidationError("Please provide a valid email address.")
        region = str(payload.get("region") or "us_eu").strip()
        if region not in ALLOWED_REGIONS:
            raise ValidationError("Invalid region option.")
        medication = str(payload.get("medication") or "mounjaro_zepbound").strip()
        if medication not in ALLOWED_MEDS:
            raise ValidationError("Invalid medication option.")
        wtp = str(payload.get("wtp") or "pay_24_99").strip()
        if wtp not in ALLOWED_WTPS:
            raise ValidationError("Invalid pricing willingness option.")
        note = str(payload.get("note") or "").strip()[:300]
        locale = str(payload.get("locale") or "en").strip().lower()
        if locale not in ALLOWED_LOCALES:
            locale = "en"
        source = str(payload.get("source") or "direct").strip()[:48] or "direct"
        session_id = str(payload.get("session_id") or "").strip()[:80] or f"wl-{uuid.uuid4().hex[:10]}"
        now_s = utc_iso()

        with self._lock, self._connect() as conn:
            existing = conn.execute("SELECT id, created_at FROM signups WHERE email = ?", (email,)).fetchone()
            if existing:
                conn.execute(
                    """
                    UPDATE signups
                    SET region = ?, medication = ?, wtp = ?, note = ?, locale = ?, source = ?, session_id = ?, updated_at = ?
                    WHERE email = ?
                    """,
                    (region, medication, wtp, note, locale, source, session_id, now_s, email),
                )
                return 200, {"ok": True, "created": False, "updated": True}

            row_id = f"wl-{uuid.uuid4().hex[:12]}"
            conn.execute(
                """
                INSERT INTO signups (id, email, region, medication, wtp, note, locale, source, session_id, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (row_id, email, region, medication, wtp, note, locale, source, session_id, now_s, now_s),
            )
        return 201, {"ok": True, "created": True, "updated": False}

    def get_stats(self) -> dict[str, Any]:
        with self._lock, self._connect() as conn:
            sessions = conn.execute(
                "SELECT COUNT(DISTINCT session_id) FROM events"
            ).fetchone()[0]
            price_sessions = conn.execute(
                "SELECT COUNT(DISTINCT session_id) FROM events WHERE event_type IN ('hero_price_cta', 'pricing_annual_click')"
            ).fetchone()[0]
            price_clicks = conn.execute(
                "SELECT COUNT(*) FROM events WHERE event_type IN ('hero_price_cta', 'pricing_annual_click')"
            ).fetchone()[0]
            total_signups = conn.execute("SELECT COUNT(*) FROM signups").fetchone()[0]

            wtp_rows = conn.execute(
                "SELECT wtp, COUNT(*) AS cnt FROM signups GROUP BY wtp"
            ).fetchall()
            region_rows = conn.execute(
                "SELECT region, COUNT(*) AS cnt FROM signups GROUP BY region"
            ).fetchall()
            locale_rows = conn.execute(
                "SELECT locale, COUNT(*) AS cnt FROM signups GROUP BY locale"
            ).fetchall()
            source_rows = conn.execute(
                "SELECT source, COUNT(*) AS cnt FROM signups GROUP BY source ORDER BY cnt DESC"
            ).fetchall()
            recent_rows = conn.execute(
                "SELECT id, email, region, medication, wtp, note, locale, source, created_at, updated_at FROM signups ORDER BY updated_at DESC LIMIT 50"
            ).fetchall()

        click_rate = round((price_sessions / sessions) * 100.0, 2) if sessions > 0 else 0.0
        return {
            "sessions": sessions,
            "price_intent_sessions": price_sessions,
            "price_intent_clicks": price_clicks,
            "price_click_rate_pct": click_rate,
            "total_signups": total_signups,
            "by_wtp": {r["wtp"]: r["cnt"] for r in wtp_rows},
            "by_region": {r["region"]: r["cnt"] for r in region_rows},
            "by_locale": {r["locale"]: r["cnt"] for r in locale_rows},
            "by_source": {r["source"]: r["cnt"] for r in source_rows},
            "recent_signups": [dict(r) for r in recent_rows],
        }


def make_handler(store: WaitlistStore, public_dir: Path = PUBLIC_DIR, admin_token: str | None = None):
    expected_token = admin_token if admin_token is not None else (os.environ.get("WATIRAH_ADMIN_TOKEN") or "").strip()

    class WaitlistHandler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, format: str, *args: Any) -> None:
            return

        def _send_json(self, status: int, data: Any) -> None:
            raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(raw)

        def _read_json_body(self) -> dict[str, Any]:
            length_str = self.headers.get("Content-Length", "0")
            try:
                length = int(length_str)
            except ValueError as exc:
                raise ValidationError("Invalid Content-Length header.", 400) from exc
            if length <= 0 or length > MAX_BODY_BYTES:
                raise ValidationError("Payload empty or exceeds 32 KB limit.", 413 if length > MAX_BODY_BYTES else 400)
            raw = self.rfile.read(length)
            try:
                parsed = json.loads(raw.decode("utf-8"))
            except (UnicodeDecodeError, json.JSONDecodeError) as exc:
                raise ValidationError("Malformed JSON body.", 400) from exc
            if not isinstance(parsed, dict):
                raise ValidationError("JSON body must be an object.")
            return parsed

        def _check_admin_auth(self, query: dict[str, list[str]]) -> bool:
            if not expected_token:
                return False
            auth_header = self.headers.get("Authorization", "")
            provided = ""
            if auth_header.startswith("Bearer "):
                provided = auth_header[7:].strip()
            elif "token" in query and query["token"]:
                provided = query["token"][0].strip()
            return bool(provided) and hmac.compare_digest(provided, expected_token)

        def do_GET(self) -> None:
            parsed = urlparse(self.path)
            path = parsed.path
            query = parse_qs(parsed.query)

            if path == "/health":
                self._send_json(200, {"status": "ok", "service": "watirah-ios-waitlist"})
                return

            if path == "/api/stats":
                if not self._check_admin_auth(query):
                    self._send_json(401, {"error": "Unauthorized"})
                    return
                self._send_json(200, store.get_stats())
                return

            rel = "index.html" if path in ("", "/") else path.lstrip("/")
            base = public_dir.resolve()
            target = (base / rel).resolve()
            if not str(target).startswith(str(base)) or not target.is_file():
                self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})
                return

            mime, _ = mimetypes.guess_type(str(target))
            ctype = mime or "application/octet-stream"
            if ctype.startswith("text/") or ctype in ("application/javascript", "application/json", "image/svg+xml"):
                ctype = f"{ctype}; charset=utf-8"

            data = target.read_bytes()
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)

        def do_POST(self) -> None:
            path = urlparse(self.path).path
            try:
                body = self._read_json_body()
                if path == "/api/event":
                    res = store.record_event(body)
                    self._send_json(201, res)
                    return
                if path == "/api/waitlist":
                    code, res = store.upsert_signup(body)
                    self._send_json(code, res)
                    return
                self._send_json(404, {"error": "Unknown API route"})
            except ValidationError as exc:
                self._send_json(exc.status, {"error": exc.message})

    return WaitlistHandler


def main() -> None:
    parser = argparse.ArgumentParser(description="Watirah iOS waitlist server")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8798)
    parser.add_argument("--db-path", default=str(DEFAULT_DB_PATH))
    parser.add_argument("--stats", action="store_true", help="Print aggregate waitlist stats and exit")
    args = parser.parse_args()

    store = WaitlistStore(Path(args.db_path))
    if args.stats:
        print(json.dumps(store.get_stats(), ensure_ascii=False, indent=2))
        return

    httpd = ThreadingHTTPServer((args.host, args.port), make_handler(store))
    print(f"Watirah waitlist running at http://{args.host}:{args.port} (db: {store.db_path})", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
