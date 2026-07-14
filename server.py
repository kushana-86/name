# -*- coding: utf-8 -*-
import json
import mimetypes
import sqlite3
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import parse_qs, urlparse


ROOT = Path(__file__).resolve().parent
WEB_ROOT = ROOT / "web"
DB_PATH = ROOT / "data" / "naming.sqlite"


class NamingHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            return self.send_json({"ok": DB_PATH.exists(), "database": str(DB_PATH)})
        if parsed.path == "/api/surnames":
            return self.handle_surnames()
        if parsed.path == "/api/candidates":
            return self.handle_candidates(parse_qs(parsed.query))
        if parsed.path == "/api/recommendations":
            return self.handle_candidates(parse_qs(parsed.query), default_limit=240)
        return super().do_GET()

    def connect(self):
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        return conn

    def send_json(self, data, status=200):
        payload = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def handle_surnames(self):
        with self.connect() as conn:
            rows = conn.execute(
                "SELECT id, surname, place, char_count, type, source FROM surnames ORDER BY rowid"
            ).fetchall()
        return self.send_json({
            "source": "sqlite",
            "count": len(rows),
            "items": [dict(row) for row in rows],
        })

    def handle_candidates(self, query, default_limit=8500):
        limit = min(int(query.get("limit", [default_limit])[0]), 8500)
        offset = max(int(query.get("offset", [0])[0]), 0)
        gender = query.get("gender", ["neutral"])[0]
        scheme = query.get("scheme", ["all"])[0]

        clauses = ["support_only = 0"]
        params = []
        if gender in {"male", "female"}:
            clauses.append("(gender_fit = ? OR gender_fit = 'neutral')")
            params.append(gender)

        tag_filters = {
            "literary": ["文学", "意境", "清雅", "山水", "景物", "浪漫"],
            "classic": ["典籍", "唐诗", "词", "修身"],
            "virtue": ["修身", "德行", "志向", "建安"],
            "nature": ["自然", "山水", "景物"],
            "soft": ["清雅", "婉约", "清婉"],
            "wuxing": ["自然", "德行", "风物"],
        }
        tags = tag_filters.get(scheme, [])
        if tags:
            clauses.append("(" + " OR ".join(["tags_json LIKE ?"] * len(tags)) + ")")
            params.extend([f"%{tag}%" for tag in tags])

        sql = f"""
            SELECT name, gender_fit, source, title, author, line, tags_json,
                   base_score, careful, support_only
            FROM name_candidates
            WHERE {" AND ".join(clauses)}
            ORDER BY base_score DESC, id ASC
            LIMIT ? OFFSET ?
        """
        params.extend([limit, offset])

        with self.connect() as conn:
            rows = conn.execute(sql, params).fetchall()

        items = []
        for row in rows:
            items.append({
                "name": row["name"],
                "genderFit": row["gender_fit"],
                "source": row["source"],
                "title": row["title"],
                "author": row["author"],
                "line": row["line"],
                "tags": json.loads(row["tags_json"]),
                "baseScore": row["base_score"],
                "careful": bool(row["careful"]),
                "supportOnly": bool(row["support_only"]),
            })

        return self.send_json({
            "source": "sqlite",
            "count": len(items),
            "items": items,
        })


def main():
    mimetypes.add_type("application/javascript; charset=utf-8", ".js")
    mimetypes.add_type("text/css; charset=utf-8", ".css")
    mimetypes.add_type("text/html; charset=utf-8", ".html")
    server = ThreadingHTTPServer(("localhost", 8766), NamingHandler)
    print("Naming app with SQLite API: http://localhost:8766")
    server.serve_forever()


if __name__ == "__main__":
    main()
