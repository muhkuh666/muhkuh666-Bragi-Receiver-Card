# 🎵 Bragi Receiver Card

**Karte für die volle Steuerung von Onkyo-, Integra- und Pioneer-Receivern in Home Assistant, gemacht für den Onkyo TX-8150.**

Benannt nach Bragi, dem nordischen Gott der Dichtkunst und Musik. Teil der Kartenfamilie mit Freyr, Frigg, Surtr, Thor, Sleipnir, Aura, Helios und Sol & Luna.

🇬🇧 [English](README.md)

![Vorschau](preview.png)

## Funktionen

**Direkt über die offizielle Onkyo-Integration**
- **Ein/Aus**, dazu *Einschalten mit Quelle*, wenn der Receiver aus ist
- **Lautstärke**: Regler mit eigenen Grenzen, +/− (gedrückt halten wiederholt), Stumm und Lautstärke-Presets
- **Medien**: Cover, Titel/Künstler/Album, Fortschritt mit Spulen, Zurück/Play/Pause/Stopp/Weiter, Zufall, Wiederholen und Medienbrowser. Für Cover und Wiedergabe kann eine zweite Entität (Cast/DLNA/Spotify) dienen.
- **Quellen** als Kachelraster mit automatischen Symbolen; Quellen lassen sich umbenennen, sortieren und ausblenden
- **Hörmodi**: alle Einträge aus `sound_mode_list`
- **Radio**: Tuner-Presets über `play_media`
- **Info**: Audio- und Videoinformationen, optional HDMI-Ausgangswahl
- **Zone 2**: Ein/Aus, Lautstärke, Stumm, Quelle

**Mit dem eISCP-Helfer (optional, siehe unten)**
- **Klangregelung**: Bass, Höhen, Subwoofer-Pegel
- **Music Optimizer**, **Phase Matching Bass**, **Late Night**
- **Lautsprecher A / B**
- **Display**: Dimmerstufen, Anzeige wechseln
- **Sleep-Timer**: Aus / 15 / 30 / 60 / 90 min, mit Restzeit
- **Tuner**: Frequenz, Sendername, Frequenz ±, Preset ±
- **Netzwerk-Wiedergabe ohne zweite Entität**: Titel/Künstler/Album, Zeit und Steuerung für NET / USB / Bluetooth
- **eISCP-Befehlsfeld**: beliebige ISCP-Befehle senden und die Antwort sehen
- **CD-Player über RI**: Play, Pause, Stopp, Titel vor/zurück, Spulen, Schublade auf/zu, Wiederholen, Zufall, Anzeige und Zifferntasten für einen Onkyo-CD-Player am RI-Kabel (ohne Titelanzeige, RI ist nur eine Richtung)
- Firmware-Version unter *Info*

Was der Receiver nicht unterstützt (Antwort `N/A`), wird automatisch ausgeblendet.

**Aussehen**
- Designs: **Bragi Gold**, Nordlicht, Glut, Frost (hell), Midnight, **Automatisch (HA-Theme)**, Dunkel und Hell. Es sind dieselben Farbpaletten wie bei den anderen Karten der Familie.
- Optionale Akzentfarben, Cover als unscharfer Hintergrund, Kompaktmodus
- Deutsch & Englisch, vollständiger grafischer Editor

![Designs](themes.png)

## Installation

### HACS (benutzerdefiniertes Repository)
1. HACS → ⋮ → *Benutzerdefinierte Repositories* → `https://github.com/muhkuh666/muhkuh666-Bragi-Receiver-Card`, Typ **Dashboard**
2. **Bragi Receiver Card** installieren und den Browser neu laden

### Manuell
`bragi-receiver-card.js` nach `/config/www/` kopieren und als Dashboard-Ressource hinzufügen (`/local/bragi-receiver-card.js`, JavaScript-Modul).

## Konfiguration

```yaml
type: custom:bragi-receiver-card
entity: media_player.onkyo_tx_8150          # Onkyo-Integration
media_entity: media_player.tx_8150          # optional – Cast/DLNA für Cover & Wiedergabe
zone2_entity: media_player.onkyo_tx_8150_zone_2   # optional
name: Onkyo TX-8150
theme: gold
min_volume: 0
max_volume: 100
volume_step: 2
default_volume: 20
volume_presets: [30, 40]
eiscp_host: 192.168.x.x                     # optional – IP DEINES Receivers, aktiviert den Reiter „Receiver“
presets:
  - { number: 1, name: WDR 2 }
  - { number: 2, name: 1LIVE }
# sources:
#   - { name: NET, label: Netzwerk }
# hide_sources: [AUX, USB]
# buttons:
#   - { name: Kino, icon: mdi:movie, action: scene.turn_on, data: { entity_id: scene.kino } }
#   - { name: Display, icon: mdi:monitor, eiscp: DIFTG }
```

Alle Optionen stehen in der Tabelle der [englischen Anleitung](README.md#options) und lassen sich auch im grafischen Editor einstellen.

## eISCP-Helfer (erweiterte Receiver-Steuerung)

Die offizielle Integration bietet Ein/Aus, Lautstärke, Stumm, Quelle, Hörmodus, Presets und Audio-/Video-Infos. Alles andere, also Klang, Lautsprecher, Dimmer, Sleep, Tuner und Netzwerk-Wiedergabe, erreicht man nur über Onkyos eISCP-Protokoll. Eine Karte im Browser kann keine TCP-Verbindungen öffnen. Deshalb übernimmt das ein kleines Python-Skript über einen `shell_command`:

1. [`bragi/bragi_eiscp.py`](bragi/bragi_eiscp.py) nach `/config/bragi/bragi_eiscp.py` kopieren
2. Den Shell-Befehl eintragen, z. B. aus [`bragi/bragi_package.yaml`](bragi/bragi_package.yaml):
   ```yaml
   shell_command:
     bragi_eiscp: "python3 /config/bragi/bragi_eiscp.py {{ host }} {{ commands }}"
   ```
3. Home Assistant neu starten und in der Karte `eiscp_host` setzen. Gib dem Receiver dafür im Router eine feste IP.

Der Helfer nimmt nur gültige ISCP-Befehle an (Buchstaben, Ziffern, `+ - .`). Du kannst ihn im HA-Terminal testen:
```
python3 /config/bragi/bragi_eiscp.py 192.168.x.x TFRQSTN,DIMQSTN
```

---

☕ Gefällt dir die Karte? → [Buy me a coffee](https://buymeacoffee.com/muhkuh666)

MIT © muhkuh666
