"""
MariaDB / MySQL persistence & Auto-Migration module for Loy Krathong Online.

Enabled automatically when DB_HOST (or MYSQL_HOST) is set in the environment
(or in a local .env file next to server.py). When unset, server.py falls back
to rooms.json so local development works with zero setup.
"""

import json
import os
import threading

try:
    import pymysql
    from pymysql.cursors import DictCursor
except ImportError:
    pymysql = None
    DictCursor = None


MIGRATIONS = [
    (
        1,
        "001_create_rooms_table",
        [
            """
            CREATE TABLE IF NOT EXISTS rooms (
                room_id VARCHAR(40) NOT NULL PRIMARY KEY,
                code VARCHAR(16) NOT NULL,
                name VARCHAR(80) NOT NULL DEFAULT '',
                capacity TINYINT UNSIGNED NOT NULL DEFAULT 2,
                status VARCHAR(16) NOT NULL DEFAULT 'open',
                epoch INT NOT NULL DEFAULT 0,
                rev INT NOT NULL DEFAULT 1,
                friend_invite_name VARCHAR(60) NOT NULL DEFAULT '',
                slots_json LONGTEXT NOT NULL,
                fortunes_json LONGTEXT NOT NULL,
                lantern_wishes_json LONGTEXT NOT NULL,
                live_feed_json LONGTEXT NOT NULL,
                last_signal_json TEXT NULL,
                created_at_ms BIGINT NOT NULL DEFAULT 0,
                updated_at_ms BIGINT NOT NULL DEFAULT 0,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY uq_rooms_code (code),
                KEY idx_rooms_status (status),
                KEY idx_rooms_updated (updated_at_ms)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """
        ],
    ),
    (
        2,
        "002_create_room_krathongs_table",
        [
            """
            CREATE TABLE IF NOT EXISTS room_krathongs (
                room_id VARCHAR(40) NOT NULL,
                slot_index TINYINT UNSIGNED NOT NULL,
                author_name VARCHAR(60) NOT NULL DEFAULT '',
                wish VARCHAR(255) NOT NULL DEFAULT '',
                style VARCHAR(32) NOT NULL DEFAULT 'banana',
                flower VARCHAR(32) NOT NULL DEFAULT 'marigold',
                candle VARCHAR(32) NOT NULL DEFAULT 'gold',
                secret_lock TINYINT(1) NOT NULL DEFAULT 0,
                cheers INT NOT NULL DEFAULT 1,
                owner_id VARCHAR(64) NOT NULL DEFAULT '',
                replies_count INT NOT NULL DEFAULT 0,
                ts_ms BIGINT NOT NULL DEFAULT 0,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                PRIMARY KEY (room_id, slot_index),
                KEY idx_krathongs_ts (ts_ms),
                CONSTRAINT fk_krathongs_room
                    FOREIGN KEY (room_id) REFERENCES rooms(room_id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """
        ],
    ),
    (
        3,
        "003_create_room_live_wishes_table",
        [
            """
            CREATE TABLE IF NOT EXISTS room_live_wishes (
                wish_id VARCHAR(48) NOT NULL,
                room_id VARCHAR(40) NOT NULL,
                author VARCHAR(60) NOT NULL DEFAULT '',
                text VARCHAR(120) NOT NULL DEFAULT '',
                owner_id VARCHAR(64) NOT NULL DEFAULT '',
                is_deleted TINYINT(1) NOT NULL DEFAULT 0,
                ts_ms BIGINT NOT NULL DEFAULT 0,
                edited_at_ms BIGINT NOT NULL DEFAULT 0,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                PRIMARY KEY (room_id, wish_id),
                KEY idx_live_wishes_ts (ts_ms),
                CONSTRAINT fk_live_wishes_room
                    FOREIGN KEY (room_id) REFERENCES rooms(room_id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """
        ],
    ),
]


def load_dotenv(path):
    """Lightweight .env loader (does not overwrite already-set env vars)."""
    if not path or not os.path.isfile(path):
        return
    try:
        with open(path, "r", encoding="utf-8") as fh:
            for raw in fh:
                line = raw.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, val = line.split("=", 1)
                key = key.strip()
                val = val.strip().strip('"').strip("'")
                if key and key not in os.environ:
                    os.environ[key] = val
    except OSError:
        pass


class RoomDatabase:
    def __init__(self, host, port, user, password, database):
        if pymysql is None:
            raise RuntimeError("pymysql is required when DB_HOST is configured (install python3-pymysql)")
        self.host = host
        self.port = int(port)
        self.user = user
        self.password = password
        self.database = database
        self._lock = threading.RLock()
        self._conn = None

    def _connect(self, use_db=True):
        kwargs = {
            "host": self.host,
            "port": self.port,
            "user": self.user,
            "password": self.password,
            "charset": "utf8mb4",
            "cursorclass": DictCursor,
            "autocommit": False,
            "connect_timeout": 5,
            "read_timeout": 10,
            "write_timeout": 10,
        }
        if use_db:
            kwargs["database"] = self.database
        return pymysql.connect(**kwargs)

    def _get_conn(self):
        if self._conn is None:
            self._conn = self._connect(use_db=True)
        else:
            try:
                self._conn.ping(reconnect=True)
            except Exception:
                try:
                    self._conn.close()
                except Exception:
                    pass
                self._conn = self._connect(use_db=True)
        return self._conn

    def run_migrations(self):
        """Ensure database exists and apply all pending versioned migrations idempotently."""
        with self._lock:
            # 1. Try creating database if user has global privilege; ignore if already created
            try:
                boot = self._connect(use_db=False)
                try:
                    with boot.cursor() as cur:
                        safe_db = self.database.replace("`", "")
                        cur.execute(
                            f"CREATE DATABASE IF NOT EXISTS `{safe_db}` "
                            "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
                        )
                    boot.commit()
                finally:
                    boot.close()
            except Exception:
                pass

            # 2. Ensure schema_migrations table exists and apply pending versions
            conn = self._get_conn()
            with conn.cursor() as cur:
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS schema_migrations (
                        version INT NOT NULL PRIMARY KEY,
                        name VARCHAR(120) NOT NULL,
                        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                    """
                )
            conn.commit()

            with conn.cursor() as cur:
                cur.execute("SELECT version FROM schema_migrations")
                applied = {int(row["version"]) for row in cur.fetchall()}

            newly_applied = []
            for version, name, statements in MIGRATIONS:
                if version in applied:
                    continue
                try:
                    with conn.cursor() as cur:
                        for sql in statements:
                            cur.execute(sql)
                        cur.execute(
                            "INSERT INTO schema_migrations (version, name) VALUES (%s, %s)",
                            (version, name),
                        )
                    conn.commit()
                    newly_applied.append(f"v{version}:{name}")
                    print(f"[DB] Auto-migration applied: v{version} ({name})", flush=True)
                except Exception:
                    conn.rollback()
                    raise

            return newly_applied

    def load_all_rooms(self):
        with self._lock:
            conn = self._get_conn()
            with conn.cursor() as cur:
                cur.execute("SELECT * FROM rooms ORDER BY created_at_ms ASC")
                rows = cur.fetchall()

        rooms = {}
        for row in rows:
            cap = int(row.get("capacity") or 2)
            if cap not in (2, 4):
                cap = 2
            try:
                slots = json.loads(row.get("slots_json") or "[]")
            except Exception:
                slots = [None] * cap
            try:
                fortunes = json.loads(row.get("fortunes_json") or "[]")
            except Exception:
                fortunes = [None] * cap
            try:
                lanterns = json.loads(row.get("lantern_wishes_json") or "[]")
            except Exception:
                lanterns = []
            try:
                live_feed = json.loads(row.get("live_feed_json") or "[]")
            except Exception:
                live_feed = []
            try:
                last_signal = json.loads(row["last_signal_json"]) if row.get("last_signal_json") else None
            except Exception:
                last_signal = None

            slots = (slots + [None] * cap)[:cap]
            fortunes = (fortunes + [None] * cap)[:cap]

            rooms[row["room_id"]] = {
                "roomId": row["room_id"],
                "code": row["code"],
                "name": row.get("name") or "",
                "capacity": cap,
                "status": row.get("status") or "open",
                "epoch": int(row.get("epoch") or 0),
                "rev": int(row.get("rev") or 1),
                "createdAt": int(row.get("created_at_ms") or 0),
                "updatedAt": int(row.get("updated_at_ms") or 0),
                "friendInviteName": row.get("friend_invite_name") or "",
                "slots": slots,
                "fortunes": fortunes,
                "lanternWishes": lanterns if isinstance(lanterns, list) else [],
                "liveFeed": live_feed if isinstance(live_feed, list) else [],
                "lastSignal": last_signal,
            }
        return rooms

    def upsert_room(self, room):
        if not room or not room.get("code"):
            return
        with self._lock:
            conn = self._get_conn()
            try:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO rooms (
                            room_id, code, name, capacity, status, epoch, rev,
                            friend_invite_name, slots_json, fortunes_json,
                            lantern_wishes_json, live_feed_json, last_signal_json,
                            created_at_ms, updated_at_ms
                        ) VALUES (
                            %s, %s, %s, %s, %s, %s, %s,
                            %s, %s, %s,
                            %s, %s, %s,
                            %s, %s
                        )
                        ON DUPLICATE KEY UPDATE
                            code = VALUES(code),
                            name = VALUES(name),
                            capacity = VALUES(capacity),
                            status = VALUES(status),
                            epoch = VALUES(epoch),
                            rev = VALUES(rev),
                            friend_invite_name = VALUES(friend_invite_name),
                            slots_json = VALUES(slots_json),
                            fortunes_json = VALUES(fortunes_json),
                            lantern_wishes_json = VALUES(lantern_wishes_json),
                            live_feed_json = VALUES(live_feed_json),
                            last_signal_json = VALUES(last_signal_json),
                            updated_at_ms = VALUES(updated_at_ms)
                        """,
                        (
                            room["roomId"],
                            room["code"],
                            room.get("name") or "",
                            int(room.get("capacity") or 2),
                            room.get("status") or "open",
                            int(room.get("epoch") or 0),
                            int(room.get("rev") or 1),
                            room.get("friendInviteName") or "",
                            json.dumps(room.get("slots") or [], ensure_ascii=False),
                            json.dumps(room.get("fortunes") or [], ensure_ascii=False),
                            json.dumps(room.get("lanternWishes") or [], ensure_ascii=False),
                            json.dumps(room.get("liveFeed") or [], ensure_ascii=False),
                            json.dumps(room["lastSignal"], ensure_ascii=False) if room.get("lastSignal") else None,
                            int(room.get("createdAt") or 0),
                            int(room.get("updatedAt") or 0),
                        ),
                    )

                    # Sync normalized room_krathongs table for easy browsing in db.nutthawut.dev
                    slots = room.get("slots") or []
                    active_indices = []
                    for idx, slot in enumerate(slots):
                        if not isinstance(slot, dict):
                            continue
                        active_indices.append(idx)
                        cur.execute(
                            """
                            INSERT INTO room_krathongs (
                                room_id, slot_index, author_name, wish, style, flower, candle,
                                secret_lock, cheers, owner_id, replies_count, ts_ms
                            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                            ON DUPLICATE KEY UPDATE
                                author_name = VALUES(author_name),
                                wish = VALUES(wish),
                                style = VALUES(style),
                                flower = VALUES(flower),
                                candle = VALUES(candle),
                                secret_lock = VALUES(secret_lock),
                                cheers = VALUES(cheers),
                                owner_id = VALUES(owner_id),
                                replies_count = VALUES(replies_count),
                                ts_ms = VALUES(ts_ms)
                            """,
                            (
                                room["roomId"],
                                idx,
                                (slot.get("name") or "")[:60],
                                (slot.get("wish") or "")[:255],
                                (slot.get("style") or "banana")[:32],
                                (slot.get("flower") or "marigold")[:32],
                                (slot.get("candle") or "gold")[:32],
                                1 if slot.get("secretLock") else 0,
                                int(slot.get("cheers") or 1),
                                (slot.get("owner") or "")[:64],
                                len(slot.get("replies") or []),
                                int(slot.get("ts") or 0),
                            ),
                        )
                    if active_indices:
                        placeholders = ",".join(["%s"] * len(active_indices))
                        cur.execute(
                            f"DELETE FROM room_krathongs WHERE room_id = %s AND slot_index NOT IN ({placeholders})",
                            [room["roomId"], *active_indices],
                        )
                    else:
                        cur.execute("DELETE FROM room_krathongs WHERE room_id = %s", (room["roomId"],))

                    # Sync normalized room_live_wishes table
                    live_feed = room.get("liveFeed") or []
                    if not live_feed:
                        cur.execute("DELETE FROM room_live_wishes WHERE room_id = %s", (room["roomId"],))
                    else:
                        wish_ids = []
                        for item in live_feed:
                            if not isinstance(item, dict) or not item.get("id"):
                                continue
                            wid = str(item["id"])[:48]
                            wish_ids.append(wid)
                            cur.execute(
                                """
                                INSERT INTO room_live_wishes (
                                    wish_id, room_id, author, text, owner_id, is_deleted, ts_ms, edited_at_ms
                                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                                ON DUPLICATE KEY UPDATE
                                    author = VALUES(author),
                                    text = VALUES(text),
                                    owner_id = VALUES(owner_id),
                                    is_deleted = VALUES(is_deleted),
                                    ts_ms = VALUES(ts_ms),
                                    edited_at_ms = VALUES(edited_at_ms)
                                """,
                                (
                                    wid,
                                    room["roomId"],
                                    (item.get("author") or "")[:60],
                                    (item.get("text") or "")[:120],
                                    (item.get("owner") or "")[:64],
                                    1 if item.get("deleted") else 0,
                                    int(item.get("ts") or 0),
                                    int(item.get("editedAt") or 0),
                                ),
                            )
                        if wish_ids:
                            placeholders = ",".join(["%s"] * len(wish_ids))
                            cur.execute(
                                f"DELETE FROM room_live_wishes WHERE room_id = %s AND wish_id NOT IN ({placeholders})",
                                [room["roomId"], *wish_ids],
                            )
                conn.commit()
            except Exception:
                conn.rollback()
                raise

    def delete_room(self, room_id):
        with self._lock:
            conn = self._get_conn()
            try:
                with conn.cursor() as cur:
                    cur.execute("DELETE FROM rooms WHERE room_id = %s", (room_id,))
                conn.commit()
            except Exception:
                conn.rollback()
                raise


def init_db_from_env(base_dir=None):
    if base_dir:
        load_dotenv(os.path.join(base_dir, ".env"))
    host = (os.environ.get("DB_HOST") or os.environ.get("MYSQL_HOST") or "").strip()
    if not host:
        return None
    port = int(os.environ.get("DB_PORT") or os.environ.get("MYSQL_PORT") or "3306")
    user = (os.environ.get("DB_USER") or os.environ.get("MYSQL_USER") or "krathong_app").strip()
    password = os.environ.get("DB_PASS") or os.environ.get("MYSQL_PASSWORD") or ""
    database = (os.environ.get("DB_NAME") or os.environ.get("MYSQL_DATABASE") or "krathong_db").strip()
    return RoomDatabase(host=host, port=port, user=user, password=password, database=database)
