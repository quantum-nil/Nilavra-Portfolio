"""Python backend server for Nilavra Nag's Digital Resume Portfolio.

Serves the static frontend (HTML, CSS, Vanilla JS) and provides REST API
endpoints for portfolio data, cached live GitHub stats, and contact messages.
"""

from __future__ import annotations

import json
import mimetypes
import os
import re
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
DATA_DIR = BASE_DIR / "data"
PORTFOLIO_FILE = DATA_DIR / "portfolio.json"
MESSAGES_FILE = DATA_DIR / "messages.jsonl"

GITHUB_USER = os.environ.get("GITHUB_USER", "quantum-nil")
GITHUB_CACHE_TTL_SECONDS = int(os.environ.get("GITHUB_CACHE_TTL_SECONDS", "600"))
_github_cache: dict[str, object] = {"timestamp": 0.0, "payload": None}


def load_portfolio() -> dict:
    with PORTFOLIO_FILE.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def save_portfolio(data: dict) -> None:
    with PORTFOLIO_FILE.open("w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=2, ensure_ascii=False)


def _slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or f"item-{int(time.time())}"


def upsert_portfolio_item(section: str, item: dict) -> dict:
    """Insert or update a card item in projects, hackathons, certificates, linkedinPosts, or youtubeVideos."""
    data = load_portfolio()
    if section == "youtubeVideos":
        target_list = data.setdefault("youtube", {}).setdefault("videos", [])
    elif section in ("projects", "hackathons", "certificates", "linkedinPosts"):
        target_list = data.setdefault(section, [])
    else:
        raise ValueError(f"Unsupported section: {section}")

    item_id = str(item.get("id") or "").strip()
    if not item_id:
        seed = str(item.get("title") or item.get("name") or "item")
        item_id = f"{_slugify(seed)}-{int(time.time()) % 10000}"
        item["id"] = item_id

    for idx, existing in enumerate(target_list):
        if existing.get("id") == item_id:
            target_list[idx] = item
            break
    else:
        target_list.insert(0, item)

    if section == "certificates":
        for stat in data.get("profile", {}).get("stats", []):
            if stat.get("label") == "Certificates":
                stat["value"] = str(len(target_list))

    save_portfolio(data)
    return data


def fetch_github_live() -> dict:
    """Fetch public GitHub profile & repo stats with an in-memory TTL cache."""
    now = time.time()
    cached_ts = float(_github_cache.get("timestamp") or 0.0)
    cached_payload = _github_cache.get("payload")
    if cached_payload is not None and (now - cached_ts) < GITHUB_CACHE_TTL_SECONDS:
        return cached_payload  # type: ignore[return-value]

    headers = {
        "User-Agent": "Nilavra-Portfolio-Server/1.0",
        "Accept": "application/vnd.github+json",
    }
    try:
        user_req = urllib.request.Request(
            f"https://api.github.com/users/{GITHUB_USER}", headers=headers
        )
        repos_req = urllib.request.Request(
            f"https://api.github.com/users/{GITHUB_USER}/repos?sort=updated&per_page=20",
            headers=headers,
        )
        with urllib.request.urlopen(user_req, timeout=6) as resp:
            user_data = json.loads(resp.read().decode("utf-8"))
        with urllib.request.urlopen(repos_req, timeout=6) as resp:
            repos_data = json.loads(resp.read().decode("utf-8"))

        payload = {
            "live": True,
            "fetchedAt": datetime.now(timezone.utc).isoformat(),
            "profile": {
                "publicRepos": user_data.get("public_repos", 0),
                "followers": user_data.get("followers", 0),
                "following": user_data.get("following", 0),
                "avatarUrl": user_data.get("avatar_url"),
            },
            "repos": {
                r["name"].lower(): {
                    "stars": r.get("stargazers_count", 0),
                    "forks": r.get("forks_count", 0),
                    "language": r.get("language"),
                    "updatedAt": r.get("updated_at"),
                }
                for r in repos_data
            },
        }
        _github_cache["timestamp"] = now
        _github_cache["payload"] = payload
        return payload
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
        return {
            "live": False,
            "error": str(exc),
            "profile": {"publicRepos": 6, "followers": 2, "following": 0},
            "repos": {},
        }


class PortfolioHandler(BaseHTTPRequestHandler):
    """HTTP handler serving static portfolio assets and JSON API routes."""

    server_version = "NilavraPortfolio/1.0"

    def _send_json(self, status: int, data: object) -> None:
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _serve_static(self, rel_path: str) -> None:
        spa_routes = {
            "",
            "/",
            "/about",
            "/skills",
            "/github",
            "/hackathons",
            "/certificates",
            "/linkedin",
            "/youtube",
        }
        if rel_path in spa_routes:
            rel_path = "index.html"
        else:
            rel_path = rel_path.lstrip("/")

        target = (STATIC_DIR / rel_path).resolve()
        if not str(target).startswith(str(STATIC_DIR.resolve())) or not target.is_file():
            self.send_error(HTTPStatus.NOT_FOUND, "File not found")
            return

        mime_type, _ = mimetypes.guess_type(str(target))
        content_type = mime_type or "application/octet-stream"
        if content_type.startswith("text/") or content_type in (
            "application/javascript",
            "application/json",
        ):
            content_type = f"{content_type}; charset=utf-8"

        data = target.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            self._send_json(HTTPStatus.OK, {"status": "ok"})
            return
        if parsed.path == "/api/portfolio":
            self._send_json(HTTPStatus.OK, load_portfolio())
            return
        if parsed.path == "/api/github-live":
            self._send_json(HTTPStatus.OK, fetch_github_live())
            return

        self._serve_static(parsed.path)

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/items":
            self._handle_upsert_item()
            return
        if parsed.path != "/api/contact":
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "Endpoint not found"})
            return

        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0 or length > 32_768:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid request body"})
            return

        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except json.JSONDecodeError:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Malformed JSON"})
            return

        name = str(payload.get("name", "")).strip()
        email = str(payload.get("email", "")).strip()
        message = str(payload.get("message", "")).strip()

        if len(name) < 2 or "@" not in email or len(message) < 5:
            self._send_json(
                HTTPStatus.UNPROCESSABLE_ENTITY,
                {"error": "Please provide your name, a valid email, and a short message."},
            )
            return

        entry = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "name": name,
            "email": email,
            "message": message,
        }
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        with MESSAGES_FILE.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(entry, ensure_ascii=False) + "\n")

        self._send_json(
            HTTPStatus.CREATED,
            {
                "ok": True,
                "message": "Thanks for reaching out! Your message has been saved.",
            },
        )

    def _handle_upsert_item(self) -> None:
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0 or length > 65_536:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid request body"})
            return
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except json.JSONDecodeError:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Malformed JSON"})
            return

        section = str(payload.get("section", "")).strip()
        item = payload.get("item")
        if not isinstance(item, dict):
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Missing item object"})
            return
        try:
            updated = upsert_portfolio_item(section, item)
        except ValueError as exc:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(exc)})
            return
        self._send_json(HTTPStatus.OK, {"ok": True, "portfolio": updated})

    def log_message(self, format: str, *args: object) -> None:  # noqa: A002
        print(f"[{self.log_date_time_string()}] {format % args}")


def run(host: str = "0.0.0.0", port: int = 8080) -> None:
    server = ThreadingHTTPServer((host, port), PortfolioHandler)
    print(f"Nilavra Portfolio server running at http://{host}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
        server.server_close()


if __name__ == "__main__":
    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", "8080"))
    run(host=host, port=port)
