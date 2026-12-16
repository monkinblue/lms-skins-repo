# Retro & Sci-Fi LMS Skins Collection

A unified **Lyrion Music Server (LMS) Additional Repository** that lets you install and automatically update all three standalone retro & sci-fi web skins from a single URL—zero client apps required.

## One-URL Install (All 3 Skins)

Paste this URL once into LMS **Settings → Manage Plugins → Additional Repositories**:

```text
https://raw.githubusercontent.com/monkinblue/lms-skins-repo/main/repo.xml
```

### 3-Step LMS Install Instructions
1. Open Lyrion Music Server web settings and go to **Settings → Manage Plugins**.
2. Scroll to the bottom (**Additional Repositories**), paste `https://raw.githubusercontent.com/monkinblue/lms-skins-repo/main/repo.xml`, and click **Apply**.
3. Under **3rd Party Plugins** (or the **Retro & Sci-Fi LMS Skins Collection** section), check any or all of the skins below, click **Apply**, and restart LMS when prompted.

Once installed, open any skin from any browser, phone, tablet, or TV on your LAN—and switch seamlessly between installed skins from the built-in **Installed Skins** quick-switcher inside each skin's settings dialog!

---

## Included Skins

| Skin | Latest | Path | Aesthetic & Signature Features | Repository |
| :--- | :--- | :--- | :--- | :--- |
| **MU-TH-UR 6000** | `v1.1.0` | `http://<lms-host>:9000/muthur/` | 1979 *Alien* CRT mainframe terminal with molded plastic bezel, P39 Green / P3 Amber / Lab White phosphor modes, harmonic oscilloscope, spinning magnetic data reels, `/` `INQUIRY>` command palette, and full-screen Telemetry screensaver. | [monkinblue/lms-muthur-skin](https://github.com/monkinblue/lms-muthur-skin) |
| **Silverface SF-79 Hi-Fi** | `v1.1.0` | `http://<lms-host>:9000/hifi/` | 1970s brushed aluminum & black glass stereo receiver with walnut side cheeks, dual dB + Watts (8Ω) backlit VU meters with peak-hold needle, clickable direct-drive turntable with Hi-Res `45 RPM` strobe, opt-in relay clicks, and dark-room Rack Lock VU screensaver. | [monkinblue/lms-hifi-skin](https://github.com/monkinblue/lms-hifi-skin) |
| **LCARS 47 (TNG)** | `v1.2.0` | `http://<lms-host>:9000/lcars/` | *Star Trek: The Next Generation* Enterprise-D Okuda console with 1-tap TNG / Sovereign / Red Alert palettes, 32-band subspace harmonic analyzer + warp core, 10-deck interactive Enterprise-D Master Systems Display (MSD), Docked Wall controls, and Squeeze-LX `window.NativeReceiver` host callbacks. | [monkinblue/lms-lcars-skin](https://github.com/monkinblue/lms-lcars-skin) |

### Screenshots

![MU-TH-UR 6000 Command Deck](https://raw.githubusercontent.com/monkinblue/lms-muthur-skin/main/docs/screenshot-command-deck.jpg)

![LCARS 47 Main Bridge Audio Console](https://raw.githubusercontent.com/monkinblue/lms-lcars-skin/main/docs/screenshot-bridge-deck.jpg)

---

## Shared Capabilities Across All Skins

- **100% Offline Same-Origin LMS SPA:** Direct `/jsonrpc.js` + relative artwork URLs, zero external CDNs, full HTTP Basic Auth support.
- **Full LMS Music Vault & Plugins:** Albums, Artists, Genres, Folders, Search, Playlists, read/write `★` Favorites, and native XMLBrowser Apps & Internet Radio (Pandora/Pyrrha, TuneIn, SomaFM, etc.).
- **Multi-Room Sync Matrix:** Leader-preserving sync (`[leaderId, ["sync", joiningId]]`), proportional group volume (including muted members), Group All / Isolate All, and locally saved room presets.
- **Power-User & Hardware Controls:** Windowed play queue with reorder/remove, live CLI/JSON-RPC console, library rescan progress, sleep timer countdown, player audio preferences (ReplayGain, crossfade, digital volume, audio fade, inline player rename), and mobile-ready responsive layouts.

---

## Maintaining `repo.xml`

Whenever a skin ships a new GitHub Release, regenerate and cryptographically verify the unified manifest with Node.js (zero external dependencies):

```bash
node scripts/generate-master-repo.mjs --verify
```
