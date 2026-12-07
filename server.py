"""
Loy Krathong Pier Server
------------------------
Run:  python server.py        (default http://localhost:8080)

Serves the web app + a small JSON API:
  Public : GET /api/join?code=ABCDE          join an admin-created room by code
           GET|POST /api/room?id=<roomId>    shared room state (slot-wise merge)
  Admin  : POST /api/admin/login             {user, pass} -> bearer token
           /api/admin/rooms ...              create / list / edit / reset / delete rooms

Security notes
  * Admin password is NEVER stored in plain text. Only a salted PBKDF2-SHA256 hash
    lives in this file (override with ADMIN_USER / ADMIN_SALT / ADMIN_HASH env vars).
  * Only an explicit allow-list of front-end files is served, so server.py,
    rooms.json and any notes in this folder can not be downloaded.
  * Login is rate-limited per IP; tokens expire after 8 hours.
  * Use HTTPS (reverse proxy / tunnel) when exposing the admin page to the internet.
"""

import hashlib
import hmac
import json
import os
import re
import secrets
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

import db

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
db.load_dotenv(os.path.join(BASE_DIR, ".env"))
PORT = int(os.environ.get("PORT", "8080"))
HOST = os.environ.get("HOST", "0.0.0.0")
ROOMS_FILE = os.path.join(BASE_DIR, "rooms.json")

ADMIN_USER = os.environ.get("ADMIN_USER", "nutthawut10")
ADMIN_SALT = bytes.fromhex(os.environ.get("ADMIN_SALT", "87e72dd27db9c5185909b4c60f341c87"))
ADMIN_HASH = bytes.fromhex(
    os.environ.get("ADMIN_HASH", "9320c56fa8b5e98e4d59b5dae7d8574342c4379001a01cda941d1a590736fd9f")
)
PBKDF2_ROUNDS = 200000

TOKEN_TTL = 8 * 3600
LOGIN_WINDOW = 300
LOGIN_MAX_FAILS = 5
CREATE_WINDOW = 300
CREATE_MAX_PER_IP = 15
JOIN_MISS_WINDOW = 300
JOIN_MAX_MISSES = 20
MAX_BODY = 65536
MAX_ADMIN_ROOMS = 200
MAX_ADHOC_ROOMS = 500
CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"

STATIC_FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/admin": ("admin.html", "text/html; charset=utf-8"),
    "/admin.html": ("admin.html", "text/html; charset=utf-8"),
    "/styles.css": ("styles.css", "text/css; charset=utf-8"),
    "/admin.css": ("admin.css", "text/css; charset=utf-8"),
    "/app.js": ("app.js", "application/javascript; charset=utf-8"),
    "/admin.js": ("admin.js", "application/javascript; charset=utf-8"),
    "/audio.js": ("audio.js", "application/javascript; charset=utf-8"),
    "/krathong-svg.js": ("krathong-svg.js", "application/javascript; charset=utf-8"),
    "/qr.js": ("qr.js", "application/javascript; charset=utf-8"),
    "/robots.txt": ("robots.txt", "text/plain; charset=utf-8"),
    "/sitemap.xml": ("sitemap.xml", "application/xml; charset=utf-8"),
    "/favicon.svg": ("favicon.svg", "image/svg+xml"),
    "/site.webmanifest": ("site.webmanifest", "application/manifest+json; charset=utf-8"),
    "/og-image.png": ("og-image.png", "image/png"),
}

LOCK = threading.RLock()
DB = None           # RoomDatabase instance when DB_HOST is configured (MariaDB/MySQL)
ROOMS = {}          # roomId -> state (admin rooms + ad-hoc private piers)
CODE_INDEX = {}     # CODE -> roomId (admin rooms only)
TOKENS = {}         # token -> expiry timestamp
LOGIN_FAILS = {}    # ip -> [timestamps]
CREATE_HITS = {}    # ip -> [timestamps]
JOIN_MISSES = {}    # ip -> [timestamps]


# --------------------------------------------------------------------------
# Helpers
# --------------------------------------------------------------------------
def now_ms():
    return int(time.time() * 1000)


def clean_text(value, limit):
    if not isinstance(value, str):
        return ""
    return re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", value).strip()[:limit]


def clean_int(value, lo, hi, default):
    try:
        number = int(value)
    except (TypeError, ValueError):
        return default
    return max(lo, min(hi, number))


def sanitize_live_feed(raw_list):
    if not isinstance(raw_list, list):
        return []
    out = []
    seen = set()
    for item in raw_list[-24:]:
        if not isinstance(item, dict):
            continue
        fid = clean_text(item.get("id"), 40)
        deleted = bool(item.get("deleted"))
        text = clean_text(item.get("text"), 60)
        if not fid or fid in seen or (not deleted and not text):
            continue
        seen.add(fid)
        out.append({
            "id": fid,
            "author": clean_text(item.get("author"), 28) or "เพื่อน",
            "text": "" if deleted else text,
            "owner": clean_text(item.get("owner"), 40),
            "ts": clean_int(item.get("ts"), 0, 99999999999999, 0),
            "editedAt": clean_int(item.get("editedAt"), 0, 99999999999999, 0),
            "deleted": deleted,
        })
    return out[-20:]


def merge_live_feed(cur_list, inc_list):
    by_id = {}
    for item in (cur_list or []):
        if isinstance(item, dict) and item.get("id"):
            by_id[item["id"]] = dict(item)
    for inc in sanitize_live_feed(inc_list):
        fid = inc["id"]
        if fid not in by_id:
            by_id[fid] = inc
        else:
            cur = by_id[fid]
            # Only the original owner can edit or delete their own live wish
            same_owner = not cur.get("owner") or cur.get("owner") == inc.get("owner")
            if same_owner:
                cur_ver = max(cur.get("editedAt", 0), cur.get("ts", 0))
                inc_ver = max(inc.get("editedAt", 0), inc.get("ts", 0))
                if inc.get("deleted") and not cur.get("deleted") and inc_ver >= cur_ver:
                    cur["deleted"] = True
                    cur["text"] = ""
                    cur["editedAt"] = inc_ver
                elif not cur.get("deleted") and not inc.get("deleted") and inc.get("editedAt", 0) > cur.get("editedAt", 0):
                    cur["text"] = inc["text"]
                    cur["editedAt"] = inc["editedAt"]
    merged = sorted(by_id.values(), key=lambda x: x.get("ts", 0))
    return merged[-20:]


def sanitize_replies(raw_list):
    if not isinstance(raw_list, list):
        return []
    out = []
    seen = set()
    for item in raw_list[-8:]:
        if not isinstance(item, dict):
            continue
        rid = clean_text(item.get("id"), 40)
        text = clean_text(item.get("text"), 80)
        if not rid or not text or rid in seen:
            continue
        seen.add(rid)
        out.append({
            "id": rid,
            "author": clean_text(item.get("author"), 28) or "เพื่อน",
            "text": text,
            "ts": clean_int(item.get("ts"), 0, 99999999999999, 0),
        })
    return out[-6:]


def merge_replies(cur_list, inc_list):
    by_id = {}
    for item in (cur_list or []):
        if isinstance(item, dict) and item.get("id"):
            by_id[item["id"]] = item
    for item in (inc_list or []):
        if isinstance(item, dict) and item.get("id") and item["id"] not in by_id:
            by_id[item["id"]] = item
    merged = sorted(by_id.values(), key=lambda x: x.get("ts", 0))
    return merged[-6:]


def sanitize_slot(raw):
    if not isinstance(raw, dict):
        return None
    wish = clean_text(raw.get("wish"), 160)
    if not wish:
        return None
    return {
        "name": clean_text(raw.get("name"), 28) or "เพื่อน",
        "wish": wish,
        "style": clean_text(raw.get("style"), 20) or "banana",
        "flower": clean_text(raw.get("flower"), 20) or "marigold",
        "candle": clean_text(raw.get("candle"), 20) or "gold",
        "secretLock": bool(raw.get("secretLock")),
        "cheers": clean_int(raw.get("cheers"), 1, 99999, 1),
        "owner": clean_text(raw.get("owner"), 40),
        "ts": clean_int(raw.get("ts"), 0, 99999999999999, 0),
        "replies": sanitize_replies(raw.get("replies")),
    }


def sanitize_fortune(raw):
    if not isinstance(raw, dict):
        return None
    return {
        "num": clean_text(raw.get("num"), 16),
        "title": clean_text(raw.get("title"), 60),
        "meaning": clean_text(raw.get("meaning"), 300),
        "tag": clean_text(raw.get("tag"), 60),
        "ts": clean_int(raw.get("ts"), 0, 99999999999999, 0),
    }


def new_room_state(room_id, capacity=2, code="", name="", status="open"):
    ts = now_ms()
    return {
        "roomId": room_id,
        "code": code,
        "name": name,
        "capacity": capacity,
        "status": status,
        "epoch": 0,
        "rev": 1,
        "createdAt": ts,
        "updatedAt": ts,
        "friendInviteName": "",
        "slots": [None] * capacity,
        "fortunes": [None] * capacity,
        "lanternWishes": [],
        "liveFeed": [],
        "lastSignal": None,
    }


def public_view(room):
    keys = (
        "roomId", "code", "name", "capacity", "status", "epoch", "rev", "updatedAt",
        "friendInviteName", "slots", "fortunes", "lanternWishes", "lastSignal",
    )
    view = {k: room.get(k) for k in keys}
    view["liveFeed"] = [x for x in (room.get("liveFeed") or []) if isinstance(x, dict) and not x.get("deleted")][-12:]
    return view


def merge_incoming(room, incoming):
    """Slot-wise merge so two people editing different slots never overwrite each other."""
    cap = room["capacity"]
    in_slots = incoming.get("slots") if isinstance(incoming.get("slots"), list) else []
    in_fort = incoming.get("fortunes") if isinstance(incoming.get("fortunes"), list) else []

    for i in range(cap):
        inc = sanitize_slot(in_slots[i]) if i < len(in_slots) else None
        if inc is not None:
            cur = room["slots"][i]
            if cur is None:
                room["slots"][i] = inc
            elif cur.get("owner") and inc.get("owner") != cur.get("owner"):
                cur["cheers"] = max(cur["cheers"], inc["cheers"])
                cur["replies"] = merge_replies(cur.get("replies"), inc.get("replies"))
            elif inc["ts"] >= cur["ts"]:
                inc["cheers"] = max(inc["cheers"], cur["cheers"])
                inc["replies"] = merge_replies(cur.get("replies"), inc.get("replies"))
                room["slots"][i] = inc
            else:
                cur["cheers"] = max(cur["cheers"], inc["cheers"])
                cur["replies"] = merge_replies(cur.get("replies"), inc.get("replies"))

        ft = sanitize_fortune(in_fort[i]) if i < len(in_fort) else None
        if ft and (room["fortunes"][i] is None or ft["ts"] >= room["fortunes"][i]["ts"]):
            room["fortunes"][i] = ft

    lanterns = incoming.get("lanternWishes")
    if isinstance(lanterns, list):
        for text in lanterns[-6:]:
            text = clean_text(text, 36)
            if text and text not in room["lanternWishes"]:
                room["lanternWishes"].append(text)
        room["lanternWishes"] = room["lanternWishes"][-6:]

    if isinstance(incoming.get("liveFeed"), list):
        room["liveFeed"] = merge_live_feed(room.get("liveFeed"), incoming.get("liveFeed"))

    sig = incoming.get("lastSignal")
    if isinstance(sig, dict) and sig.get("id"):
        cur_sig = room.get("lastSignal") or {}
        if sig.get("id") != cur_sig.get("id"):
            room["lastSignal"] = {
                "id": clean_text(sig.get("id"), 40),
                "type": clean_text(sig.get("type"), 20),
                "text": clean_text(sig.get("text"), 36),
            }

    invite = clean_text(incoming.get("friendInviteName"), 28)
    if invite and not room.get("code"):
        room["friendInviteName"] = invite

    room["rev"] = int(room.get("rev", 0)) + 1
    room["updatedAt"] = now_ms()


def save_rooms(room=None):
    if DB is not None:
        if room is not None:
            if room.get("code"):
                DB.upsert_room(room)
        else:
            for r in ROOMS.values():
                if r.get("code"):
                    DB.upsert_room(r)
        return
    data = {rid: r for rid, r in ROOMS.items() if r.get("code")}
    fd, tmp_path = tempfile.mkstemp(dir=BASE_DIR, prefix=".rooms-", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            json.dump(data, fh, ensure_ascii=False)
        for attempt in range(3):
            try:
                os.replace(tmp_path, ROOMS_FILE)
                return
            except PermissionError:
                if attempt == 2:
                    raise
                time.sleep(0.015)
    except Exception:
        try:
            os.remove(tmp_path)
        except OSError:
            pass


def delete_persisted_room(room_id):
    if DB is not None:
        DB.delete_room(room_id)
    else:
        save_rooms()


def _load_legacy_json_file():
    if not os.path.exists(ROOMS_FILE):
        return {}
    try:
        with open(ROOMS_FILE, "r", encoding="utf-8") as fh:
            data = json.load(fh)
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def load_rooms():
    global DB
    DB = db.init_db_from_env(BASE_DIR)
    if DB is not None:
        applied = DB.run_migrations()
        loaded = DB.load_all_rooms()
        for rid, room in loaded.items():
            if room.get("code") and room.get("capacity") in (2, 4):
                ROOMS[rid] = room
                CODE_INDEX[room["code"]] = rid
        # Auto-import any legacy rooms.json entries not yet in MariaDB
        legacy = _load_legacy_json_file()
        migrated_count = 0
        for rid, room in legacy.items():
            if isinstance(room, dict) and room.get("code") and room.get("capacity") in (2, 4):
                if rid not in ROOMS and room["code"] not in CODE_INDEX:
                    room.setdefault("epoch", 0)
                    room.setdefault("rev", 1)
                    room.setdefault("liveFeed", [])
                    DB.upsert_room(room)
                    ROOMS[rid] = room
                    CODE_INDEX[room["code"]] = rid
                    migrated_count += 1
        print(
            f"[DB] Connected to MariaDB `{DB.database}` on {DB.host}:{DB.port} "
            f"(rooms={len(ROOMS)}, new_migrations={len(applied)}, legacy_imported={migrated_count})",
            flush=True,
        )
        return

    data = _load_legacy_json_file()
    for rid, room in data.items():
        if isinstance(room, dict) and room.get("code") and room.get("capacity") in (2, 4):
            room.setdefault("epoch", 0)
            room.setdefault("rev", 1)
            room.setdefault("liveFeed", [])
            ROOMS[rid] = room
            CODE_INDEX[room["code"]] = rid


def generate_code():
    for _ in range(50):
        code = "".join(secrets.choice(CODE_ALPHABET) for _ in range(5))
        if code not in CODE_INDEX:
            return code
    raise RuntimeError("could not allocate room code")


def verify_admin(user, password):
    expected_user = ADMIN_USER.encode()
    given_user = (user or "").encode()
    digest = hashlib.pbkdf2_hmac("sha256", (password or "").encode(), ADMIN_SALT, PBKDF2_ROUNDS)
    ok_user = hmac.compare_digest(expected_user, given_user)
    ok_pass = hmac.compare_digest(ADMIN_HASH, digest)
    return ok_user and ok_pass


def prune_tokens():
    t = time.time()
    for tok in [k for k, exp in TOKENS.items() if exp < t]:
        TOKENS.pop(tok, None)


def summarize(room):
    return {
        "roomId": room["roomId"],
        "code": room["code"],
        "name": room["name"],
        "capacity": room["capacity"],
        "status": room["status"],
        "createdAt": room.get("createdAt", 0),
        "updatedAt": room.get("updatedAt", 0),
        "filled": sum(1 for s in room["slots"] if s),
        "slots": [
            {"name": s["name"], "style": s["style"], "flower": s["flower"], "candle": s["candle"]} if s else None
            for s in room["slots"]
        ],
    }


# --------------------------------------------------------------------------
# HTTP handler
# --------------------------------------------------------------------------
class Handler(BaseHTTPRequestHandler):
    server_version = "LoyKrathong/2.0"

    def log_message(self, fmt, *args):
        pass

    # ---- response helpers ----
    def _security_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Frame-Options", "DENY")

    def _json(self, status, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        self.send_header("Content-Length", str(len(body)))
        self._security_headers()
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None
        if length <= 0 or length > MAX_BODY:
            return None
        try:
            data = json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            return None
        return data if isinstance(data, dict) else None

    def _client_ip(self):
        peer = self.client_address[0]
        if peer in ("127.0.0.1", "::1"):
            real_ip = (self.headers.get("X-Real-IP") or "").strip()
            if real_ip:
                return real_ip
            xff = (self.headers.get("X-Forwarded-For") or "").split(",")[0].strip()
            if xff:
                return xff
        return peer

    def _admin_ok(self):
        header = self.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return False
        token = header[7:].strip()
        with LOCK:
            prune_tokens()
            return token in TOKENS

    # ---- static ----
    def _serve_static(self, path, head_only=False):
        entry = STATIC_FILES.get(path)
        if not entry:
            self.send_error(404)
            return
        filename, ctype = entry
        full = os.path.join(BASE_DIR, filename)
        try:
            with open(full, "rb") as fh:
                body = fh.read()
        except OSError:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        if path in ("/og-image.png", "/favicon.svg"):
            self.send_header("Cache-Control", "public, max-age=86400")
        else:
            self.send_header("Cache-Control", "no-cache")
        if path in ("/admin", "/admin.html"):
            self.send_header("X-Robots-Tag", "noindex, nofollow")
        self.send_header("Content-Length", str(len(body)))
        self._security_headers()
        self.end_headers()
        if not head_only:
            self.wfile.write(body)

    # ---- routing ----
    def do_HEAD(self):
        path = urlparse(self.path).path
        if path.startswith("/api/"):
            self.send_error(405)
            return
        return self._serve_static(path, head_only=True)
    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)

        if path == "/api/join":
            return self._api_join(query)
        if path == "/api/room":
            return self._api_room_get(query)
        if path == "/api/admin/rooms":
            if not self._admin_ok():
                return self._json(401, {"error": "unauthorized"})
            with LOCK:
                rooms = [summarize(r) for r in ROOMS.values() if r.get("code")]
            rooms.sort(key=lambda r: r["createdAt"], reverse=True)
            return self._json(200, {"rooms": rooms})
        if path.startswith("/api/"):
            return self._json(404, {"error": "not found"})
        return self._serve_static(path)

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)

        if path == "/api/room":
            return self._api_room_post(query)
        if path == "/api/rooms":
            return self._api_public_create_room()
        if path == "/api/admin/login":
            return self._api_admin_login()
        if path == "/api/admin/logout":
            header = self.headers.get("Authorization", "")
            with LOCK:
                TOKENS.pop(header[7:].strip(), None)
            return self._json(200, {"ok": True})
        if path.startswith("/api/admin/"):
            if not self._admin_ok():
                return self._json(401, {"error": "unauthorized"})
            return self._admin_post(path)
        self.send_error(404)

    def do_PATCH(self):
        path = urlparse(self.path).path
        if not self._admin_ok():
            return self._json(401, {"error": "unauthorized"})
        match = re.fullmatch(r"/api/admin/rooms/([A-Za-z0-9]{3,8})", path)
        if not match:
            return self._json(404, {"error": "not found"})
        body = self._read_json()
        if body is None:
            return self._json(400, {"error": "invalid json"})
        with LOCK:
            room = self._room_by_code(match.group(1))
            if not room:
                return self._json(404, {"error": "room not found"})
            if "name" in body:
                name = clean_text(body.get("name"), 40)
                if not name:
                    return self._json(400, {"error": "ชื่อห้องห้ามว่าง"})
                room["name"] = name
            if body.get("status") in ("open", "closed"):
                room["status"] = body["status"]
            if "capacity" in body:
                cap = clean_int(body.get("capacity"), 0, 99, 0)
                if cap not in (2, 4):
                    return self._json(400, {"error": "capacity must be 2 or 4"})
                if cap < room["capacity"] and any(room["slots"][cap:]):
                    return self._json(409, {"error": "มีกระทงอยู่ในช่องที่จะลดออก กรุณาล้างช่องก่อน"})
                room["slots"] = (room["slots"] + [None] * cap)[:cap]
                room["fortunes"] = (room["fortunes"] + [None] * cap)[:cap]
                room["capacity"] = cap
                room["epoch"] += 1
            room["rev"] = int(room.get("rev", 0)) + 1
            room["updatedAt"] = now_ms()
            save_rooms(room)
            return self._json(200, summarize(room))

    def do_DELETE(self):
        path = urlparse(self.path).path
        if not self._admin_ok():
            return self._json(401, {"error": "unauthorized"})
        match = re.fullmatch(r"/api/admin/rooms/([A-Za-z0-9]{3,8})", path)
        if not match:
            return self._json(404, {"error": "not found"})
        with LOCK:
            room = self._room_by_code(match.group(1))
            if not room:
                return self._json(404, {"error": "room not found"})
            ROOMS.pop(room["roomId"], None)
            CODE_INDEX.pop(room["code"], None)
            delete_persisted_room(room["roomId"])
        return self._json(200, {"ok": True})

    # ---- public API ----
    def _room_by_code(self, code):
        rid = CODE_INDEX.get((code or "").strip().upper())
        return ROOMS.get(rid) if rid else None

    def _api_join(self, query):
        code = (query.get("code") or [""])[0]
        ip = self._client_ip()
        t = time.time()
        with LOCK:
            for k in [ip_k for ip_k, ts_list in JOIN_MISSES.items() if not ts_list or t - ts_list[-1] >= JOIN_MISS_WINDOW]:
                JOIN_MISSES.pop(k, None)
            misses = [x for x in JOIN_MISSES.get(ip, []) if t - x < JOIN_MISS_WINDOW]
            JOIN_MISSES[ip] = misses
            if len(misses) >= JOIN_MAX_MISSES:
                return self._json(429, {"error": "ลองกรอกรหัสห้องผิดหลายครั้ง กรุณารอสักครู่แล้วลองใหม่"})
            room = self._room_by_code(code)
            if not room:
                JOIN_MISSES.setdefault(ip, []).append(t)
                return self._json(404, {"error": "ไม่พบห้องนี้ ตรวจสอบรหัสห้องอีกครั้ง"})
            if room["status"] != "open":
                return self._json(403, {"error": "ห้องนี้ปิดรับผู้เข้าร่วมแล้ว"})
            return self._json(200, public_view(room))

    def _api_room_get(self, query):
        room_id = (query.get("id") or [""])[0].strip()
        if not room_id:
            return self._json(400, {"error": "missing room id"})
        with LOCK:
            room = ROOMS.get(room_id)
            if not room:
                if room_id.startswith("room-"):
                    return self._json(200, {"deleted": True})
                return self._json(200, {"empty": True})
            return self._json(200, public_view(room))

    def _api_room_post(self, query):
        room_id = (query.get("id") or [""])[0].strip()
        if not re.fullmatch(r"[A-Za-z0-9_-]{6,40}", room_id):
            return self._json(400, {"error": "invalid room id"})
        body = self._read_json()
        if body is None:
            return self._json(400, {"error": "invalid payload"})
        body_rid = clean_text(body.get("roomId"), 40)
        if body_rid and body_rid != room_id:
            return self._json(400, {"error": "room id mismatch"})
        with LOCK:
            room = ROOMS.get(room_id)
            if room is None:
                if room_id.startswith("room-"):
                    return self._json(404, {"error": "room not found"})
                adhoc = [k for k, v in ROOMS.items() if not v.get("code")]
                if len(adhoc) >= MAX_ADHOC_ROOMS:
                    ROOMS.pop(adhoc[0], None)
                room = new_room_state(room_id, 2)
                ROOMS[room_id] = room
            if room.get("code") and room["status"] != "open":
                return self._json(403, {"error": "ห้องนี้ปิดแล้ว"})
            merge_incoming(room, body)
            if room.get("code"):
                save_rooms(room)
            return self._json(200, public_view(room))

    def _api_public_create_room(self):
        ip = self._client_ip()
        t = time.time()
        with LOCK:
            for k in [ip_k for ip_k, ts_list in CREATE_HITS.items() if not ts_list or t - ts_list[-1] >= CREATE_WINDOW]:
                CREATE_HITS.pop(k, None)
            hits = [x for x in CREATE_HITS.get(ip, []) if t - x < CREATE_WINDOW]
            CREATE_HITS[ip] = hits
            if len(hits) >= CREATE_MAX_PER_IP:
                return self._json(429, {"error": "สร้างห้องถี่เกินไป กรุณารอสักครู่แล้วลองใหม่"})
        body = self._read_json()
        if body is None:
            return self._json(400, {"error": "ข้อมูลไม่ถูกต้อง"})
        name = clean_text(body.get("name"), 40) or "ห้องลอยกระทง"
        capacity = clean_int(body.get("capacity"), 0, 99, 2)
        if capacity not in (2, 4):
            return self._json(400, {"error": "เลือกรูปแบบห้องได้เฉพาะ 2 หรือ 4 กระทง"})
        with LOCK:
            coded_rooms = [r for r in ROOMS.values() if r.get("code")]
            if len(coded_rooms) >= MAX_ADMIN_ROOMS:
                return self._json(400, {"error": "จำนวนห้องในระบบเต็มชั่วคราว กรุณาลองใหม่ภายหลัง"})
            code = generate_code()
            room_id = "room-" + code.lower()
            room = new_room_state(room_id, capacity, code, name)
            ROOMS[room_id] = room
            CODE_INDEX[code] = room_id
            CREATE_HITS.setdefault(ip, []).append(t)
            save_rooms(room)
            return self._json(201, public_view(room))

    # ---- admin API ----
    def _api_admin_login(self):
        ip = self._client_ip()
        t = time.time()
        with LOCK:
            for k in [ip_k for ip_k, ts_list in LOGIN_FAILS.items() if not ts_list or t - ts_list[-1] >= LOGIN_WINDOW]:
                LOGIN_FAILS.pop(k, None)
            fails = [x for x in LOGIN_FAILS.get(ip, []) if t - x < LOGIN_WINDOW]
            LOGIN_FAILS[ip] = fails
            if len(fails) >= LOGIN_MAX_FAILS:
                wait = int(LOGIN_WINDOW - (t - fails[0]))
                return self._json(429, {"error": f"พยายามเข้าสู่ระบบผิดหลายครั้ง กรุณารอ {wait} วินาที"})
        body = self._read_json() or {}
        ok = verify_admin(clean_text(body.get("user"), 80), body.get("pass") if isinstance(body.get("pass"), str) else "")
        with LOCK:
            if not ok:
                LOGIN_FAILS.setdefault(ip, []).append(t)
                return self._json(401, {"error": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง"})
            LOGIN_FAILS.pop(ip, None)
            prune_tokens()
            token = secrets.token_urlsafe(32)
            TOKENS[token] = t + TOKEN_TTL
        return self._json(200, {"token": token, "expiresIn": TOKEN_TTL})

    def _admin_post(self, path):
        if path == "/api/admin/rooms":
            body = self._read_json()
            if body is None:
                return self._json(400, {"error": "invalid json"})
            name = clean_text(body.get("name"), 40) or "ห้องลอยกระทง"
            capacity = clean_int(body.get("capacity"), 0, 99, 2)
            if capacity not in (2, 4):
                return self._json(400, {"error": "capacity must be 2 or 4"})
            count = clean_int(body.get("count"), 1, 10, 1)
            created = []
            with LOCK:
                admin_total = sum(1 for r in ROOMS.values() if r.get("code"))
                if admin_total + count > MAX_ADMIN_ROOMS:
                    return self._json(400, {"error": "จำนวนห้องเต็มแล้ว กรุณาลบห้องเก่าก่อน"})
                for n in range(count):
                    code = generate_code()
                    room_id = "room-" + code.lower()
                    label = name if count == 1 else f"{name} {n + 1}"
                    room = new_room_state(room_id, capacity, code, label)
                    ROOMS[room_id] = room
                    CODE_INDEX[code] = room_id
                    save_rooms(room)
                    created.append(summarize(room))
            return self._json(201, {"rooms": created})

        match = re.fullmatch(r"/api/admin/rooms/([A-Za-z0-9]{3,8})/reset", path)
        if match:
            with LOCK:
                room = self._room_by_code(match.group(1))
                if not room:
                    return self._json(404, {"error": "room not found"})
                room["slots"] = [None] * room["capacity"]
                room["fortunes"] = [None] * room["capacity"]
                room["lanternWishes"] = []
                room["liveFeed"] = []
                room["lastSignal"] = None
                room["epoch"] += 1
                room["rev"] = int(room.get("rev", 0)) + 1
                room["updatedAt"] = now_ms()
                save_rooms(room)
                return self._json(200, summarize(room))

        match = re.fullmatch(r"/api/admin/rooms/([A-Za-z0-9]{3,8})/slots/(\d)/clear", path)
        if match:
            idx = int(match.group(2))
            with LOCK:
                room = self._room_by_code(match.group(1))
                if not room:
                    return self._json(404, {"error": "room not found"})
                if idx >= room["capacity"]:
                    return self._json(400, {"error": "invalid slot"})
                room["slots"][idx] = None
                room["fortunes"][idx] = None
                room["epoch"] += 1
                room["rev"] = int(room.get("rev", 0)) + 1
                room["updatedAt"] = now_ms()
                save_rooms(room)
                return self._json(200, summarize(room))

        return self._json(404, {"error": "not found"})


def main():
    load_rooms()
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"Loy Krathong server running at http://localhost:{PORT}  (admin: /admin)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
