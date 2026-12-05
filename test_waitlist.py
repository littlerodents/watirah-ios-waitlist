"""Unit tests for Watirah iOS waitlist backend API."""
from __future__ import annotations

import json
import secrets
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path

from server import WaitlistStore, make_handler


class WaitlistBackendTests(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.db_path = Path(self.tmp.name) / "waitlist.sqlite3"
        self.store = WaitlistStore(self.db_path)
        self.admin_token = secrets.token_hex(16)
        handler = make_handler(self.store, admin_token=self.admin_token)
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.port = self.httpd.server_address[1]
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self) -> None:
        self.httpd.shutdown()
        self.httpd.server_close()
        self.tmp.cleanup()

    def call(
        self,
        method: str,
        path: str,
        body: dict | list | None = None,
        headers: dict[str, str] | None = None,
    ) -> tuple[int, dict]:
        req_headers = dict(headers or {})
        raw = None
        if body is not None:
            raw = json.dumps(body).encode("utf-8")
            req_headers["Content-Type"] = "application/json"
        req = urllib.request.Request(
            f"http://127.0.0.1:{self.port}{path}",
            data=raw,
            method=method,
            headers=req_headers,
        )
        try:
            with urllib.request.urlopen(req) as resp:
                return resp.status, json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            return exc.code, json.loads(exc.read().decode("utf-8"))

    def test_health_and_static_index(self) -> None:
        st, body = self.call("GET", "/health")
        self.assertEqual(st, 200)
        self.assertEqual(body["status"], "ok")

        with urllib.request.urlopen(f"http://127.0.0.1:{self.port}/") as resp:
            html = resp.read().decode("utf-8")
        self.assertIn("Watirah", html)
        self.assertIn("Lock Screen", html)

    def test_events_waitlist_upsert_and_stats_auth(self) -> None:
        # Unauthenticated /api/stats must fail closed with 401
        st_unauth, _ = self.call("GET", "/api/stats")
        self.assertEqual(st_unauth, 401)
        st_bad_tok, _ = self.call("GET", "/api/stats", headers={"Authorization": "Bearer wrong"})
        self.assertEqual(st_bad_tok, 401)

        # Record 2 sessions, 1 clicks pricing CTA
        st_e1, _ = self.call("POST", "/api/event", {"event_type": "page_view", "session_id": "s1", "locale": "en", "source": "rdubai"})
        st_e2, _ = self.call("POST", "/api/event", {"event_type": "pricing_annual_click", "session_id": "s1", "locale": "en", "source": "rdubai"})
        st_e3, _ = self.call("POST", "/api/event", {"event_type": "page_view", "session_id": "s2", "locale": "ar", "source": "gccar"})
        self.assertEqual((st_e1, st_e2, st_e3), (201, 201, 201))

        # Invalid event rejected
        st_bad_evt, _ = self.call("POST", "/api/event", {"event_type": "hack"})
        self.assertEqual(st_bad_evt, 422)

        # Invalid email rejected
        st_bad_email, _ = self.call("POST", "/api/waitlist", {"email": "not-an-email", "wtp": "pay_24_99"})
        self.assertEqual(st_bad_email, 422)

        # Create waitlist entry + duplicate email updates instead of 500
        st_w1, r_w1 = self.call(
            "POST",
            "/api/waitlist",
            {
                "email": "Alice@Example.com",
                "region": "us_eu",
                "medication": "mounjaro_zepbound",
                "wtp": "prefer_lower",
                "note": "Need widgets",
                "locale": "en",
                "source": "rzepbound",
                "session_id": "s1",
            },
        )
        self.assertEqual(st_w1, 201)
        self.assertTrue(r_w1["created"])
        self.assertFalse(r_w1["updated"])

        st_w2, r_w2 = self.call(
            "POST",
            "/api/waitlist",
            {
                "email": "alice@example.com",
                "region": "gcc",
                "medication": "ozempic_wegovy",
                "wtp": "pay_24_99",
                "note": "Lock Screen widget helps a lot",
                "locale": "ar",
                "source": "rdubai",
                "session_id": "s1",
            },
        )
        self.assertEqual(st_w2, 200)
        self.assertFalse(r_w2["created"])
        self.assertTrue(r_w2["updated"])

        st_ok, stats = self.call("GET", "/api/stats", headers={"Authorization": f"Bearer {self.admin_token}"})
        self.assertEqual(st_ok, 200)
        self.assertEqual(stats["sessions"], 2)
        self.assertEqual(stats["price_intent_sessions"], 1)
        self.assertEqual(stats["price_click_rate_pct"], 50.0)
        self.assertEqual(stats["total_signups"], 1)
        self.assertEqual(stats["by_wtp"]["pay_24_99"], 1)
        self.assertEqual(stats["recent_signups"][0]["region"], "gcc")


if __name__ == "__main__":
    unittest.main()
