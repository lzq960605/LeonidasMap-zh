# LeonidasMap

🇺🇸 **English** | 🇧🇷 [Português (Brasil)](README.pt-BR.md)

**LeonidasMap** is a PS5 homebrew payload (`.elf`) that runs a local HTTP server directly on your jailbroken PS5 and serves an interactive map for **Leonida**, connected live to the game.

Pin any marker from your PS5 browser, phone, or PC on the same local network to create blips in-game, track your live player position, and manage collectibles — all offline on your LAN.

> **Story Mode only.** Do not use this payload online. LeonidasMap has no online features.

---

## Demo

### PS5 Browser & In-Game Markers
![LeonidasMap — PS5 Browser & In-Game](media/leonidasmap-show.gif)

[Watch full video (MP4)](media/leonidasmap-show.mp4)

### Mobile Companion (Live Sync)
![LeonidasMap — Mobile Companion](media/leonidasmap-mobile.gif)

[Watch full video (MP4)](media/leonidasmap-mobile.mp4)

---

## Features

- **Live player tracking**: displays your real-time position and heading on the map.
- **In-game marker pinning**: click/select any location on the map to place a blip directly on your in-game map, including localized item descriptions (**EN** / **PT-BR**).
- **In-game quick remove (`R1 + D-Pad Down`)**: hold **R1** and press **D-Pad Down** while playing to remove the nearest pinned marker within **10 m** and mark it as collected.
- **DualSense-ready web UI**: designed to feel close to the in-game map controls inside the PS5 browser, while also working with touch (mobile) and mouse/keyboard (PC).
- **Bilingual (EN / PT-BR)**: switch language in the UI (`EN | PT`); both the interface and PS5 system notifications update and persist automatically.
- **Self-contained web UI**: HTML, CSS, JavaScript, and icons are embedded inside `leonidasmap.elf` — only the map data (`config.json`, `markers.json`, `tiles/`) goes to `/data/leonidasmap`.
- **PS5 Media shortcut**: optionally registers a `LeonidasMap` shortcut tile in the PS5 Media tab.

---

## Requirements

- Jailbroken PS5 with an ELF loader (e.g., `elfldr` on port `9021`).
- Tested on **`PPSA38500` (`01.002.001`)** (Story Mode only).
- Map data pack (`leonidasmap-data.zip` from [Releases](../../releases)).

---

## Installation

1. **Download the latest release** from the [Releases](../../releases) page:
   - `leonidasmap.elf`
   - `leonidasmap-data.zip`
2. **Copy the map data to your PS5** (via FTP or USB) into:
   ```text
   /data/leonidasmap/
   ├── config.json
   ├── markers.json
   ├── LICENSE-DATA.txt
   └── tiles/
   ```
3. **Send the payload** to your PS5 ELF loader (replace `<PS5-IP>` with your console's IP address):
   ```bash
   nc -N <PS5-IP> 9021 < leonidasmap.elf
   ```
4. Once loaded, a PS5 notification will appear with your map URL:
   ```text
   http://<PS5-IP>:9793
   ```
   Open it from the PS5 browser (or the `LeonidasMap` tile in the Media tab), your phone, or your PC.

> **Note:** You can change the port (`9793` by default) or toggle the Media tile inside `/data/leonidasmap/config.json`.

---

## Controls

### In-Game (DualSense)

| Shortcut | Action |
|---|---|
| **Hold `R1` + `D-Pad Down`** | Remove nearest pinned marker (within 10 m) and mark as collected |

### Map Web UI (PS5 Browser / DualSense)

| Input | Action |
|---|---|
| **Left Stick** | Pan map |
| **`L2` / `R2`** | Zoom out / Zoom in |
| **`L3` or `△`** | Center map on player |
| **`□`** | Toggle legend & filters |
| **`D-Pad ↑ / ↓`** | Navigate legend items |
| **`D-Pad ← / →` or `L1 / R1`** | Switch / step through categories |
| **`✕`** | Select focused item / pin marker in-game |
| **`○`** | Back / close panel |

---

## Troubleshooting & Bug Reports

If something doesn't work as expected, open the live log in your browser:

- Current run: `http://<PS5-IP>:9793/api/log`
- Previous run: `http://<PS5-IP>:9793/api/log?old=1`

Please open a [GitHub Issue](../../issues) and include your PS5 firmware, game title ID/version, and the log output.

---

## Security & Transparency

The compiled PS5 payload (`leonidasmap.elf`) is distributed as a closed-source binary to protect internal game-integration code from unauthorized repackaging, while keeping everything verifiable and transparent:

- **100% offline / LAN only**: the payload makes **no outbound internet connections**. It only opens a local HTTP server on port `9793` (configurable).
- **Open web UI source**: the entire frontend served by the payload (`index.html`, `app.js`, `style.css`, Leaflet) is published in [`web/`](web/) — zero analytics, zero trackers, zero external requests.
- **Restricted disk access**: only reads/writes inside `/data/leonidasmap/` (`config.json`, `markers.json`, `collected.json`, `lang.txt`, `leonidasmap.log`) and optionally registers the PS5 Media tab shortcut (can be disabled via `"mediaTile": { "enabled": false }` in `config.json`).
- **Scoped to `PPSA38500` only**: only attaches to `eboot.bin` of `PPSA38500` when the game is running.
- **Live auditable log**: inspect everything the payload does at any time via `http://<PS5-IP>:9793/api/log`.
- **Integrity check (SHA-256)**: verify downloads against [`SHA256SUMS.txt`](SHA256SUMS.txt):
  ```bash
  shasum -a 256 -c SHA256SUMS.txt
  ```

---

## Roadmap (v2)

- **Nearest uncollected finder**: quickly locate and pin the closest uncollected item in the active category based on your live position.
- **Category-specific in-game icons & colors**: distinct map icons and colors per category to make multiple pinned markers easier to tell apart in-game.
- **Custom user pins & notes**: create and save your own custom markers with titles and notes directly on the console.
- **Cross-device progress sync & backup**: seamless progress sync across the PS5 browser, phone, and PC, plus export/import backup.
- **Broader game-update resilience**: improved automatic adaptation to future game patches with minimal reconfiguration.
- **Wildlife & animal spawn areas**: parse `.bin` / `.pbf` heatmap data to show animal habitats and concentration zones on the map (or toggleable density areas alongside hunting spots).

---

## Credits & Data Licenses

- **Map tiles (`tiles/`)**: [gtadb.org](https://map.gtadb.org) and contributors — licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Map markers (`markers.json`)**: [fbritoferreira](https://github.com/fbritoferreira/gta6) community map data — licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (converted to LeonidasMap format).
- See [LICENSE-DATA.txt](LICENSE-DATA.txt) and [LICENSE](LICENSE) for full details.
