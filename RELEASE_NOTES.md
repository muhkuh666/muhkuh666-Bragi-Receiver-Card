## 🎵 Bragi Receiver Card v2.3.2

### 🇬🇧 English
- Fix: no more refresh loop. Short "unavailable" blips of the Onkyo entity (e.g. while the integration reconnects) no longer trigger an eISCP refresh, which could knock the integration off again and make the card flicker between "unreachable" and normal
- Short outages up to 10 s are bridged – the card keeps showing the last state
- Fix: settings are only marked as "not supported" after they were missing in 3 complete replies in a row (before, one partial reply could hide bass/treble, speakers, display and sleep)
- The ↻ button in the Receiver tab re-checks all settings
- Default `eiscp_refresh` is now 60 s

### 🇩🇪 Deutsch
- Fix: keine Abfrage-Schleife mehr. Kurze „nicht verfügbar“-Aussetzer der Onkyo-Entität (z. B. beim Neuverbinden der Integration) lösen keine eISCP-Abfrage mehr aus, die die Integration erneut trennen und die Karte zwischen „nicht erreichbar“ und normal flackern lassen konnte
- Aussetzer bis 10 s werden überbrückt – die Karte zeigt weiter den letzten Stand
- Fix: Einstellungen gelten erst als „nicht unterstützt“, wenn sie in 3 vollständigen Antworten hintereinander fehlen (vorher konnte eine einzige unvollständige Antwort Bass/Höhen, Lautsprecher, Display und Sleep ausblenden)
- Der ↻-Knopf im Reiter „Receiver“ prüft alle Einstellungen neu
- Standard für `eiscp_refresh` ist jetzt 60 s

☕ Gefällt dir die Karte? / Like it? → [Buy me a coffee](https://buymeacoffee.com/muhkuh666)
