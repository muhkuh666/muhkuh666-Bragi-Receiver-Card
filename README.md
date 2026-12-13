# 🎵 Bragi Receiver Card

**Full control card for Onkyo / Integra / Pioneer receivers in Home Assistant – made for the Onkyo TX-8150.**

Named after Bragi, the Norse god of poetry and music. Part of the card family with Freyr, Frigg, Surtr, Thor, Sleipnir, Aura, Helios and Sol & Luna.

🇩🇪 [Deutsche Anleitung](README.de.md)

![Preview](preview.png)

## Features

**Out of the box (official Onkyo integration)**
- **Power** – plus *Turn on with source* when the receiver is off
- **Volume** – slider with your own min/max, +/− (hold to repeat), mute, volume presets
- **Media** – artwork, title/artist/album, progress with seeking, previous/play/pause/stop/next, shuffle, repeat, media browser. Use a second entity (Cast/DLNA/Spotify) for artwork and transport.
- **Sources** – tile grid with automatic icons; rename, reorder or hide sources
- **Listening modes** – all `sound_mode_list` entries
- **Radio** – tuner presets via `play_media`
- **Info** – audio and video information (format, sample rate, channels …), optional HDMI output selector
- **Zone 2** – power, volume, mute, source

**With the eISCP helper (optional, see below)**
- **Tone control** – bass, treble, subwoofer level
- **Music Optimizer**, **Phase Matching Bass**, **Late Night**
- **Speakers A / B**
- **Display** – dimmer levels, change display
- **Sleep timer** – off / 15 / 30 / 60 / 90 min with remaining time
- **Tuner** – frequency, station name, tune ±, preset ±
- **Network playback without a second entity** – title/artist/album, time and transport for NET / USB / Bluetooth
- **Raw eISCP command field** – send any ISCP command and see the reply
- **CD player via RI** – play, pause, stop, skip, fast forward/rewind, open/close tray, repeat, random, display and track keypad for an Onkyo CD player connected with an RI cable (no track info – RI is one-way)
- Firmware version in *Info*

Controls the receiver doesn't support (reply `N/A`) are hidden automatically.

**Look & feel**
- Themes: **Bragi Gold**, Aurora, Ember, Frost (light), Midnight, **Automatic (HA theme)**, Dark, Light. These are the same palettes as the rest of the card family.
- Optional accent colours, artwork as blurred background, compact mode
- German & English, full visual editor

![Themes](themes.png)

![CD player](cd.png)

## Installation

### HACS (custom repository)
1. HACS → ⋮ → *Custom repositories* → `https://github.com/muhkuh666/muhkuh666-Bragi-Receiver-Card`, type **Dashboard**
2. Install **Bragi Receiver Card**, then reload the browser

### Manual
Copy `bragi-receiver-card.js` to `/config/www/` and add it as a dashboard resource (`/local/bragi-receiver-card.js`, JavaScript module).

## Configuration

```yaml
type: custom:bragi-receiver-card
entity: media_player.onkyo_tx_8150          # Onkyo integration
media_entity: media_player.tx_8150          # optional – Cast/DLNA entity for artwork & playback
zone2_entity: media_player.onkyo_tx_8150_zone_2   # optional
name: Onkyo TX-8150
theme: gold
min_volume: 0
max_volume: 100
volume_step: 2
default_volume: 20
volume_presets: [30, 40]
eiscp_host: 192.168.x.x                     # optional – YOUR receiver IP, enables the Receiver tab
presets:
  - { number: 1, name: WDR 2 }
  - { number: 2, name: 1LIVE }
# sources:                                  # optional – rename / order / icons
#   - { name: NET, label: Network }
#   - { name: TV, icon: mdi:television-classic }
# hide_sources: [AUX, USB]
# hide_sound_modes: [Mono]
# buttons:
#   - { name: Cinema, icon: mdi:movie, action: scene.turn_on, data: { entity_id: scene.cinema } }
#   - { name: Display, icon: mdi:monitor, eiscp: DIFTG }
```

### Options

| Option | Default | Description |
|---|---|---|
| `entity` | – | media_player of the Onkyo integration (**required**) |
| `media_entity` | – | second media_player for artwork, title and transport |
| `zone2_entity` | – | media_player of zone 2 |
| `name` | friendly name | Title |
| `theme` | `gold` | `gold`, `aurora`, `ember`, `frost`, `midnight`, `auto` (HA theme), `dark`, `light` |
| `accent_color`, `accent_color_2` | – | Override accent colours (`[r, g, b]` or CSS colour) |
| `language` | `auto` | `auto`, `de`, `en` |
| `min_volume` / `max_volume` | `0` / `100` | Slider limits in % |
| `volume_step` | `2` | Step for +/− in % |
| `default_volume` | `20` | First volume preset button (`volume` is accepted as well) |
| `volume_presets` | `[]` | Additional volume preset buttons |
| `hold_repeat` | `true` | Holding +/− repeats |
| `tabs` | all | Order/selection: `sources`, `sound`, `radio`, `receiver`, `info`, `zone2`, `extras` |
| `default_tab` | `sources` | Tab shown first |
| `sources` / `hide_sources` | all | Filter, order, rename (`label`) and set icons (`icon`) for sources |
| `sound_modes` / `hide_sound_modes` | all | The same for listening modes |
| `presets` | – | Tuner presets `{number, name}` |
| `buttons` | – | Own buttons `{name, icon, action, data, confirm}` or `{name, icon, eiscp: "CMD"}` |
| `show_header`, `show_media`, `show_volume`, `show_tabs` | `true` | Show/hide areas |
| `show_artwork_background` | `true` | Blurred artwork behind the card |
| `show_quickstart` | `true` | Source tiles when the receiver is off |
| `show_hdmi` | `false` | HDMI output selector in *Info* (the TX-8150 has no HDMI) |
| `show_raw` | `true` | eISCP command field in *Extras* |
| `compact` | `false` | Compact layout |
| `eiscp_host` | – | Receiver IP (optionally `ip:port`) – enables eISCP features |
| `eiscp_service` | `shell_command.bragi_eiscp` | Service that runs the helper |
| `eiscp_refresh` | `30` | Seconds between refreshes while the card is visible |
| `cd_player` | `auto` | `auto` shows CD controls when the source is CD (via eISCP/RI), `off` hides them |
| `cd_name` | – | Name shown for the CD player, e.g. `Onkyo C-7030` |
| `cd_sources` | – | Source names that count as CD (default: `CD`) |

## eISCP helper (advanced receiver control)

The official integration exposes power, volume, mute, source, listening mode, presets and audio/video info. Everything else the receiver can do – tone, speakers, dimmer, sleep, tuner, network playback – is only reachable over Onkyo's eISCP protocol. A browser card can't open TCP connections, so a tiny Python helper does it through a `shell_command`:

1. Copy [`bragi/bragi_eiscp.py`](bragi/bragi_eiscp.py) to `/config/bragi/bragi_eiscp.py`
2. Add the shell command, e.g. from [`bragi/bragi_package.yaml`](bragi/bragi_package.yaml):
   ```yaml
   shell_command:
     bragi_eiscp: "python3 /config/bragi/bragi_eiscp.py {{ host }} {{ commands }}"
   ```
3. Restart Home Assistant and set `eiscp_host` in the card (give the receiver a fixed IP in your router).

The helper only accepts ISCP command syntax (letters, digits, `+ - .`). Test it from the HA terminal:
```
python3 /config/bragi/bragi_eiscp.py 192.168.x.x TFRQSTN,DIMQSTN
```

---

☕ Like it? → [Buy me a coffee](https://buymeacoffee.com/muhkuh666)

MIT © muhkuh666
