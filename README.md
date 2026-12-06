# คืนวันเพ็ญริมน้ำ — Online Loy Krathong Web App

เว็บแอปลอยกระทงออนไลน์แบบห้องส่วนตัว สำหรับชวนเพื่อนมาลอยด้วยกันแบบ **1 ต่อ 1 (2 กระทง)** หรือ **2 ต่อ 2 (4 กระทง)** ซิงค์ภาพและเอฟเฟกต์แบบเรียลไทม์ พร้อมระบบสร้างภาพความทรงจำ (Share Moment) และหน้า Admin จัดการห้อง

A lightweight, private-room online Loy Krathong web app built with zero external runtime dependencies (Python 3 standard library + Vanilla JS, HTML5 Canvas, Web Audio API, and SVG). Designed for friends to float krathongs together in **1-on-1 (2 slots)** or **2-on-2 (4 slots)** rooms with real-time sync, interactive rituals, 1080p keepsake cards, and a built-in room admin dashboard.

---

## Preview / ตัวอย่างหน้าจอ

| Room Lobby Gate | Live Moonlit River |
| :---: | :---: |
| ![Room Lobby](docs/screenshots/lobby.png) | ![Live River](docs/screenshots/river.png) |

| Share Moment Studio (1080p) | Admin Room Dashboard |
| :---: | :---: |
| ![Share Moment Studio](docs/screenshots/moment-studio.png) | ![Admin Dashboard](docs/screenshots/admin.png) |

---

## ความสามารถหลัก (Features — ภาษาไทย)

- **ห้องส่วนตัวแยกอิสระ (Private Rooms — 1 ต่อ 1 และ 2 ต่อ 2)**
  - หน้าแรกบังคับสร้างห้องใหม่หรือกรอกรหัส 5 หลักก่อนเริ่มลอย ทุกห้องแยกข้อมูลขาดจากกัน (กระทง, คำอธิษฐาน, เซียมซี, โคมลอย, และคำอวยพรสดไม่ปนข้ามห้อง)
  - รองรับการสร้าง **ลิงก์ชวนแบบระบุชื่อเพื่อนปลายทาง** (`/?room=CODE&for=ชื่อเพื่อน`) พร้อม **QR Code แบบออฟไลน์** เพื่อนเปิดลิงก์แล้วเห็นการ์ดทักทายและกรอกชื่อให้อัตโนมัติ
- **ปรับแต่งกระทง + ระบบช่วยคิดคำอวยพร**
  - เลือกฐานกระทง SVG 6 แบบ (ใบตองพับ, บัวหลวง, แก้วเจียระไน, หงส์ทอง, กะลาขัดเงา, ขนมปังดอกไม้), ดอกไม้ 4 แบบ และโทนแสงเทียน 4 สี
  - มีหมวดช่วยคิดคำอวยพร 5 หมวด ปุ่มสุ่มคำอวยพร และปุ่มเติมคำลงท้าย พร้อมตัวเลือกซ่อนคำอวยพรไว้รอเปิดอ่านพร้อมกันเมื่อลอยครบ
- **โต้ตอบสดร่วมกันทั้งห้อง**
  - นับถอยหลัง **3-2-1** อัตโนมัติหลังปล่อยกระทง พร้อมพลุเฉลิมฉลอง กลีบดอกไม้ และพลุอัตโนมัติเป็นระยะ
  - **ส่งคำอวยพรสดแบบ IG** ติดค้างมุมซ้ายล่างพร้อม Animation สลับข้อความไปมา แก้ไขและลบข้อความของตัวเองได้
  - ฝากโน้ตตอบกลับสั้นๆ ใต้กระทงเพื่อน และส่งกำลังใจได้แบบเรียลไทม์
- **กิจกรรมคืนวันเพ็ญ & บรรยากาศ**
  - **ปล่อยทุกข์ (Let It Go):** เขียนเรื่องเหนื่อยใจลงกระดาษสาแล้วเผาให้สลายเป็นละอองดาว
  - **เซียมซีแสงจันทร์:** เขย่าติ้วรับคำอวยพร และเปิดอ่านคำทำนายฉบับเต็มจากในกระทงได้
  - **โคมลอยสลักข้อความ:** เขียนคำขอพรแล้วปล่อยขึ้นท้องฟ้าร่วมกัน
  - **สลับโทนท้องฟ้า 3 อารมณ์** (คืนเพ็ญสีทอง, น้ำเงินหยกแสงดาว, ม่วงสนธยา), มิกเซอร์เสียงบรรยากาศ 3 เลเยอร์ (Web Audio API) และโหมดชมวิวเต็มจอ (Zen Mode)
- **Share Moment Studio (1080p)**
  - สร้างภาพที่ระลึกคมชัดสูง 3 สัดส่วน: **IG Story (9:16)**, **Postcard (4:5)** และ **Polaroid Film** พร้อมพลุ โคมลอย ข้อความโคมลอยจริง คำอธิษฐาน และโน้ตตอบกลับ รองรับทั้งแชร์ตรง ดาวน์โหลด PNG และคัดลอกลงคลิปบอร์ด
- **หน้าผู้ดูแลระบบ (`/admin`)**
  - สร้างห้องทีละ 1–10 ห้อง (2 หรือ 4 กระทง), ดูสถานะกระทงสด, เปลี่ยนชื่อ, เปิด/ปิดห้อง, ล้างกระทงรายใบ, รีเซ็ตทั้งห้อง และลบห้อง

---

## Features (English)

- **Isolated Private Rooms (1v1 & 2v2):** Users create a room (2 or 4 krathongs) or join via a 5-character room code (`/?room=CODE`). Supports personalized invite links (`&for=Name`) with auto-greeting and name pre-fill, plus an offline-capable QR code generator (`qr.js`).
- **Interactive Krathong Studio:** 6 handcrafted SVG krathong bases, 4 flower accents, 4 candle tones, a 5-category Thai wish helper, and an optional secret-wish lock that unlocks once all slots in the room are filled.
- **Real-Time Room Sync:** Slot-wise merging on the backend so multiple participants never overwrite each other. Includes automatic 3-2-1 launch countdowns, synced fireworks/petals/shooting stars, mini reply notes on each krathong, and a persistent IG-style rotating live wish card with edit/delete support.
- **Full-Moon Rituals & Audio:** Paper-burn worry release ritual, Moonlit Fortune Slip viewer attached to each krathong, custom inscribed sky lanterns, 3 live sky/river moods, procedural 3-layer Web Audio soundscape mixer, and Zen full-screen mode.
- **1080p Share Moment Studio:** Exports crisp PNG keepsakes in `9:16` IG Story, `4:5` Postcard, and Polaroid formats with fireworks, sky lanterns, wishes, and replies.
- **Admin Dashboard (`/admin`):** PBKDF2-SHA256 authenticated dashboard with per-IP login rate limiting to create, rename, open/close, clear individual slots, reset, or delete rooms.

---

## การติดตั้งและรันโปรเจกต์ (Quick Start)

ใช้แค่ **Python 3.8+** ไม่ต้องลงแพ็กเกจเสริมใดๆ (`pip install` ไม่จำเป็น)

Requires **Python 3.8+** only — no external dependencies.

```bash
git clone https://github.com/nutthawut10/loy-krathong-online.git
cd loy-krathong-online
python server.py
```

จากนั้นเปิดเบราว์เซอร์ไปที่ / Then open in your browser:
- **Web App:** `http://localhost:8080/`
- **Admin Dashboard:** `http://localhost:8080/admin`

หากต้องการเปิดให้เพื่อนในวง Wi-Fi / LAN เดียวกันเข้าใช้งาน สามารถใช้ IP ของเครื่องได้ทันที เช่น `http://192.168.x.x:8080/`

---

## การตั้งค่า Environment Variables (Configuration)

คุณสามารถกำหนดพอร์ตและบัญชี Admin ของตัวเองผ่านตัวแปรสภาพแวดล้อมได้ (ไม่เก็บรหัสผ่านแบบ Plaintext ในโค้ด):

You can customize the port and admin credentials via environment variables (passwords are verified with salted PBKDF2-SHA256, never stored in plaintext):

| Variable | Default | Description |
| :--- | :--- | :--- |
| `HOST` | `0.0.0.0` | Bind address |
| `PORT` | `8080` | HTTP server port |
| `ADMIN_USER` | *(configured in server.py)* | Admin username |
| `ADMIN_SALT` | *(hex salt)* | 16-byte hex salt for PBKDF2-SHA256 |
| `ADMIN_HASH` | *(hex hash)* | 32-byte hex digest (200,000 rounds) |

สร้าง Salt และ Hash สำหรับรหัสผ่านใหม่ด้วยคำสั่ง Python:

```bash
python -c "import os, hashlib; s=os.urandom(16); h=hashlib.pbkdf2_hmac('sha256', b'YOUR_NEW_PASSWORD', s, 200000); print('ADMIN_SALT=' + s.hex()); print('ADMIN_HASH=' + h.hex())"
```

---

## โครงสร้างไฟล์ (Project Structure)

```text
.
├── server.py          # Python HTTP server, room sync API, admin auth & persistence
├── index.html         # Main Loy Krathong web app & modals
├── styles.css         # Responsive UI styles (320px mobile to 4K desktop)
├── app.js             # Canvas scene, physics, real-time sync, rituals & Moment Studio
├── krathong-svg.js    # Procedural SVG krathong & thumbnail generator
├── audio.js           # Procedural 3-layer Web Audio soundscape & SFX engine
├── qr.js              # Offline ISO/IEC 18004 QR code canvas renderer
├── admin.html         # Admin login & room management dashboard
├── admin.css          # Admin dashboard styles
├── admin.js           # Admin dashboard client logic
└── docs/screenshots/  # Preview images used in this README
```

---

## License & Credits

- Developed by **Quety Nutthawut**
- Released under the [MIT License](LICENSE)
