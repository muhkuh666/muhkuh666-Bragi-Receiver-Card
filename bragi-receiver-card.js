/*
 * Bragi Receiver Card
 * Full control card for Onkyo / Integra / Pioneer receivers (e.g. Onkyo TX-8150)
 * based on the official Home Assistant Onkyo integration plus an optional eISCP helper.
 *
 * Named after Bragi, the Norse god of poetry and music.
 * MIT © muhkuh666 – https://github.com/muhkuh666/muhkuh666-Bragi-Receiver-Card
 */

const BRAGI_VERSION = "2.3.3";

/* ---------- MediaPlayerEntityFeature ---------- */
const F = {
  PAUSE: 1, SEEK: 2, VOLUME_SET: 4, VOLUME_MUTE: 8, PREVIOUS_TRACK: 16, NEXT_TRACK: 32,
  TURN_ON: 128, TURN_OFF: 256, PLAY_MEDIA: 512, VOLUME_STEP: 1024, SELECT_SOURCE: 2048,
  STOP: 4096, PLAY: 16384, SHUFFLE_SET: 32768, SELECT_SOUND_MODE: 65536, BROWSE_MEDIA: 131072, REPEAT_SET: 262144,
};

/* ---------- Themes (same palette as the rest of the card family) ---------- */
const HA_THEME = {
  bg: "var(--ha-card-background,var(--card-background-color,#fff))", fg: "var(--primary-text-color,#212121)", mut: "var(--secondary-text-color,#727272)",
  a1: "var(--accent-color,#ff9800)", a2: "var(--primary-color,#03a9f4)", hi: "var(--primary-text-color,#212121)", line: "var(--divider-color,rgba(127,127,127,.2))",
  tile: "rgba(127,127,127,.07)", sec: "rgba(127,127,127,.05)", glow: "transparent",
  ok: "var(--success-color,#43a047)", warn: "var(--warning-color,#ffa600)", bad: "var(--error-color,#db4437)", border: "var(--ha-card-border-color,var(--divider-color,transparent))",
  on: "var(--text-primary-color,#fff)", field: "var(--card-background-color,#fff)", cs: "normal", art: ".22",
};
const BRAGI_THEMES = {
  gold: {
    bg: "radial-gradient(120% 70% at 50% 0%,#3a2410 0%,#1d140c 45%,#120d09 100%)", fg: "#fff4dc", mut: "rgba(255,236,200,.62)",
    a1: "#ffb938", a2: "#ff7a2f", hi: "#fff6d0", line: "rgba(255,200,120,.14)", tile: "rgba(255,255,255,.045)", sec: "rgba(0,0,0,.18)",
    glow: "rgba(255,170,60,.28)", ok: "#9be59b", warn: "#ffcf6a", bad: "#ff8f80", border: "rgba(255,185,56,.18)",
    on: "#1d140c", field: "#24180e", cs: "dark", art: ".3",
  },
  aurora: {
    bg: "radial-gradient(120% 70% at 50% 0%,#0d3433 0%,#0a1a22 50%,#070d14 100%)", fg: "#e6fff8", mut: "rgba(200,255,240,.6)",
    a1: "#3ee6b0", a2: "#3a8dff", hi: "#d9fff3", line: "rgba(120,255,220,.13)", tile: "rgba(255,255,255,.045)", sec: "rgba(0,0,0,.2)",
    glow: "rgba(60,230,180,.22)", ok: "#7ff0b8", warn: "#ffd36a", bad: "#ff8f80", border: "rgba(62,230,176,.2)",
    on: "#06231c", field: "#0c2028", cs: "dark", art: ".3",
  },
  ember: {
    bg: "radial-gradient(120% 70% at 50% 0%,#40120b 0%,#1e0b08 48%,#100706 100%)", fg: "#ffece4", mut: "rgba(255,220,205,.6)",
    a1: "#ff5a36", a2: "#c2183a", hi: "#ffe0c2", line: "rgba(255,120,90,.14)", tile: "rgba(255,255,255,.045)", sec: "rgba(0,0,0,.2)",
    glow: "rgba(255,80,40,.28)", ok: "#9be59b", warn: "#ffcf6a", bad: "#ffb0a0", border: "rgba(255,90,54,.2)",
    on: "#fff", field: "#2a0f0a", cs: "dark", art: ".3",
  },  inferno: {
    bg: "radial-gradient(120% 70% at 50% 0%,#3d0a18 0%,#1a040b 48%,#100206 100%)", fg: "#ffe8ee", mut: "rgba(255,210,222,.6)",
    a1: "#ff2d55", a2: "#ff9f0a", hi: "#ffe0e8", line: "rgba(255,90,120,.14)", tile: "rgba(255,255,255,.045)", sec: "rgba(0,0,0,.2)",
    glow: "rgba(255,45,85,.26)", ok: "#9be59b", warn: "#ffcf6a", bad: "#ffb0a0", border: "rgba(255,45,85,.2)",
    on: "#fff", field: "#26070f", cs: "dark", art: ".3",
  },  muspel: {
    bg: "radial-gradient(120% 70% at 50% 0%,#33220a 0%,#170f05 48%,#0b0702 100%)", fg: "#fff4dc", mut: "rgba(255,236,200,.6)",
    a1: "#ff7a00", a2: "#ffd60a", hi: "#fff2c8", line: "rgba(255,180,60,.14)", tile: "rgba(255,255,255,.045)", sec: "rgba(0,0,0,.2)",
    glow: "rgba(255,140,0,.28)", ok: "#9be59b", warn: "#ffcf6a", bad: "#ffb0a0", border: "rgba(255,122,0,.2)",
    on: "#170f05", field: "#22170a", cs: "dark", art: ".3",
  },  glacier: {
    bg: "radial-gradient(120% 70% at 50% 0%,#0c2d47 0%,#06192a 48%,#020a12 100%)", fg: "#e6f6ff", mut: "rgba(200,235,255,.6)",
    a1: "#4fc3f7", a2: "#0288d1", hi: "#e0f6ff", line: "rgba(80,190,255,.14)", tile: "rgba(255,255,255,.045)", sec: "rgba(0,0,0,.2)",
    glow: "rgba(79,195,247,.24)", ok: "#9be59b", warn: "#ffcf6a", bad: "#ffb0a0", border: "rgba(79,195,247,.2)",
    on: "#06192a", field: "#0c2438", cs: "dark", art: ".3",
  },
  frost: {
    bg: "linear-gradient(180deg,#ffffff 0%,#eef5fb 55%,#e3edf6 100%)", fg: "#1b2a38", mut: "rgba(27,42,56,.58)",
    a1: "#2f9bff", a2: "#6a5cff", hi: "#0d3f73", line: "rgba(30,80,140,.12)", tile: "rgba(255,255,255,.75)", sec: "rgba(255,255,255,.6)",
    glow: "rgba(80,170,255,.22)", ok: "#1f9d55", warn: "#c77700", bad: "#d93b2b", border: "rgba(47,155,255,.2)",
    on: "#fff", field: "#ffffff", cs: "light", art: ".18",
  },
  midnight: {
    bg: "#15171c", fg: "#e8eaf0", mut: "rgba(232,234,240,.55)",
    a1: "#f5c542", a2: "#e0a92a", hi: "#ffffff", line: "rgba(255,255,255,.08)", tile: "rgba(255,255,255,.035)", sec: "rgba(255,255,255,.025)",
    glow: "transparent", ok: "#8fd88f", warn: "#f5c542", bad: "#ff8f80", border: "rgba(255,255,255,.06)",
    on: "#15171c", field: "#1d2027", cs: "dark", art: ".22",
  },
  dark: {
    ...HA_THEME, bg: "#1c2026", fg: "#e6e8eb", mut: "#9aa3ad", hi: "#ffffff", line: "rgba(255,255,255,.12)", tile: "rgba(255,255,255,.05)",
    sec: "#262b33", border: "rgba(255,255,255,.08)", field: "#262b33", cs: "dark", ok: "#7fd08a", warn: "#ffc861", bad: "#ff8f80",
  },
  light: {
    ...HA_THEME, bg: "#ffffff", fg: "#1d2229", mut: "#6b7480", hi: "#1d2229", line: "rgba(0,0,0,.1)", tile: "rgba(0,0,0,.04)",
    sec: "#eef0f3", border: "rgba(0,0,0,.08)", field: "#ffffff", cs: "light", ok: "#1f9d55", warn: "#c77700", bad: "#d93b2b",
  },
  ha: HA_THEME,
  auto: HA_THEME,
};

const ALL_TABS = ["sources", "sound", "radio", "receiver", "info", "zone2", "extras"];
const HDMI_OUTPUTS = ["no", "analog", "yes", "out", "out-sub", "sub", "hdbaset", "both", "up"];
const NET_RE = /net|network|usb|bluetooth|\bbt\b|spotify|airplay|chromecast|cast|stream|online|music server|media server|dlna|tidal|deezer|amazon|tunein|internet radio/i;
const TUNER_RE = /tuner|\bfm\b|\bam\b|dab/i;

const EIS_QUERY = ["PWR", "TFR", "SWL", "PMB", "MOT", "LTN", "SPA", "SPB", "DIM", "SLP", "FWV"];
const EIS_TUNER = ["TUN", "PRS", "DSN"];
const EIS_NET = ["NST", "NTI", "NAT", "NAL", "NTM"];

/* ---------- Texts ---------- */
const I18N = {
  de: {
    on: "Eingeschaltet", off: "Aus", idle: "Bereit", playing: "Spielt", paused: "Pausiert", standby: "Standby", buffering: "Puffert",
    unavailable: "Nicht verfügbar", unknown: "Unbekannt",
    not_found: "Entität nicht gefunden", unreachable: "Receiver nicht erreichbar", quickstart: "Einschalten mit Quelle",
    power_on: "Einschalten", power_off: "Ausschalten", mute: "Stumm", unmute: "Ton an", vol_down: "Leiser", vol_up: "Lauter", volume: "Lautstärke",
    no_title: "Keine Titelinfo", prev: "Zurück", play: "Abspielen", pause: "Pause", stop: "Stopp", next: "Weiter", shuffle: "Zufall", repeat: "Wiederholen",
    browse: "Medien durchsuchen", position: "Position",
    t_sources: "Quellen", t_sound: "Klang", t_radio: "Radio", t_receiver: "Receiver", t_info: "Info", t_zone2: "Zone 2", t_extras: "Extras",
    presets: "Senderspeicher", preset: "Preset", tuner: "Tuner", tune_down: "Frequenz −", tune_up: "Frequenz +", prs_down: "Preset −", prs_up: "Preset +",
    preset_hint: "Presets gelten für den Tuner (FM/DAB), nicht für Netzwerk-Radio.",
    status: "Status", source: "Quelle", sound_mode: "Hörmodus", tuner_preset: "Tuner-Preset", firmware: "Firmware",
    audio: "Audio", video: "Video", hdmi: "HDMI-Ausgang", hdmi_pick: "Ausgang wählen …", no_info: "Der Receiver meldet gerade keine Audio-/Videoinformationen.",
    tone: "Klangregelung", bass: "Bass", treble: "Höhen", sub: "Subwoofer", mot: "Music Optimizer", pmb: "Phase Matching Bass", ltn: "Late Night",
    ltn_off: "Aus", ltn_low: "Niedrig", ltn_high: "Hoch", ltn_auto: "Auto",
    speakers: "Lautsprecher", spa: "Lautsprecher A", spb: "Lautsprecher B",
    display: "Display", dim_0: "Hell", dim_1: "Gedimmt", dim_2: "Dunkel", dim_3: "Aus", dim_8: "Hell, LED aus", dif: "Anzeige wechseln",
    sleep: "Sleep-Timer", sleep_off: "Aus", sleep_left: "noch {m} min",
    eis_missing: "Für Klangregelung, Lautsprecher, Display und Sleep-Timer den eISCP-Helfer einrichten und eiscp_host setzen (siehe README).",
    eis_error: "eISCP-Fehler", eis_loading: "Lade Receiver-Einstellungen …", refresh: "Aktualisieren", unsupported: "Vom Receiver nicht unterstützt",
    raw: "eISCP-Befehl senden", raw_ph: "z. B. TFRQSTN", send: "Senden", reply: "Antwort",
    zone2_name: "Zone 2", zone_on: "Zone 2 ein", zone_off: "Zone 2 aus", vol_preset: "Lautstärke-Preset",
    run_q: "{n} ausführen?",
  },
  en: {
    on: "On", off: "Off", idle: "Idle", playing: "Playing", paused: "Paused", standby: "Standby", buffering: "Buffering",
    unavailable: "Unavailable", unknown: "Unknown",
    not_found: "Entity not found", unreachable: "Receiver unreachable", quickstart: "Turn on with source",
    power_on: "Turn on", power_off: "Turn off", mute: "Mute", unmute: "Unmute", vol_down: "Volume down", vol_up: "Volume up", volume: "Volume",
    no_title: "No track info", prev: "Previous", play: "Play", pause: "Pause", stop: "Stop", next: "Next", shuffle: "Shuffle", repeat: "Repeat",
    browse: "Browse media", position: "Position",
    t_sources: "Sources", t_sound: "Sound", t_radio: "Radio", t_receiver: "Receiver", t_info: "Info", t_zone2: "Zone 2", t_extras: "Extras",
    presets: "Presets", preset: "Preset", tuner: "Tuner", tune_down: "Tune −", tune_up: "Tune +", prs_down: "Preset −", prs_up: "Preset +",
    preset_hint: "Presets apply to the tuner (FM/DAB), not to network radio.",
    status: "Status", source: "Source", sound_mode: "Listening mode", tuner_preset: "Tuner preset", firmware: "Firmware",
    audio: "Audio", video: "Video", hdmi: "HDMI output", hdmi_pick: "Choose output …", no_info: "The receiver currently reports no audio/video information.",
    tone: "Tone control", bass: "Bass", treble: "Treble", sub: "Subwoofer", mot: "Music Optimizer", pmb: "Phase Matching Bass", ltn: "Late Night",
    ltn_off: "Off", ltn_low: "Low", ltn_high: "High", ltn_auto: "Auto",
    speakers: "Speakers", spa: "Speaker A", spb: "Speaker B",
    display: "Display", dim_0: "Bright", dim_1: "Dim", dim_2: "Dark", dim_3: "Off", dim_8: "Bright, LED off", dif: "Change display",
    sleep: "Sleep timer", sleep_off: "Off", sleep_left: "{m} min left",
    eis_missing: "Set up the eISCP helper and eiscp_host for tone control, speakers, display and sleep timer (see README).",
    eis_error: "eISCP error", eis_loading: "Loading receiver settings …", refresh: "Refresh", unsupported: "Not supported by the receiver",
    raw: "Send eISCP command", raw_ph: "e.g. TFRQSTN", send: "Send", reply: "Reply",
    zone2_name: "Zone 2", zone_on: "Zone 2 on", zone_off: "Zone 2 off", vol_preset: "Volume preset",
    run_q: "Run {n}?",
  },
};

const INFO_LABELS = {
  de: {
    format: "Format", input_frequency: "Eingangsfrequenz", input_channels: "Eingangskanäle", listening_mode: "Hörmodus",
    output_channels: "Ausgangskanäle", output_frequency: "Ausgangsfrequenz", precision: "Auflösung",
    auto_phase_control_delay: "Phasenkorrektur-Verzögerung", auto_phase_control_phase: "Phasenkorrektur", upmix_mode: "Upmix-Modus",
    input_resolution: "Eingangsauflösung", input_color_schema: "Eingangs-Farbschema", input_color_depth: "Eingangs-Farbtiefe",
    output_resolution: "Ausgangsauflösung", output_color_schema: "Ausgangs-Farbschema", output_color_depth: "Ausgangs-Farbtiefe",
    picture_mode: "Bildmodus", input_hdr: "Eingangs-HDR", output_hdr: "Ausgangs-HDR",
  },
  en: {},
};

/* ---------- Icons ---------- */
const SOURCE_ICON_RULES = [
  [/spotify/, "mdi:spotify"], [/airplay/, "mdi:apple-airplay"], [/chromecast|cast/, "mdi:cast-audio"],
  [/bluetooth|\bbt\b/, "mdi:bluetooth-audio"], [/internet radio|tunein|radio net|vtuner/, "mdi:radio-tower"],
  [/tuner|\bfm\b|\bam\b|dab/, "mdi:radio"], [/net|network|online|stream|strm/, "mdi:web"], [/phono|vinyl/, "mdi:album"],
  [/\bcd\b/, "mdi:disc"], [/usb/, "mdi:usb"], [/\btv\b|tv audio|television/, "mdi:television"], [/blu|\bbd\b|dvd/, "mdi:disc-player"],
  [/game/, "mdi:gamepad-variant"], [/\bpc\b|computer/, "mdi:desktop-classic"], [/cbl|sat/, "mdi:satellite-variant"],
  [/opt|optical/, "mdi:surround-sound"], [/coax/, "mdi:audio-input-rca"], [/aux|line|video/, "mdi:audio-input-rca"],
  [/media server|dlna|music server|home media/, "mdi:server-network"], [/fav/, "mdi:star"],
];
const SOUND_ICON_RULES = [
  [/pure|direct/, "mdi:waveform"], [/mono/, "mdi:speaker"], [/all ch|all-ch|multi/, "mdi:surround-sound"], [/stereo/, "mdi:speaker-multiple"],
  [/game/, "mdi:gamepad-variant"], [/movie|theater|theatre|cinema/, "mdi:movie-open"], [/music|concert|orchestra|jazz/, "mdi:music"],
  [/dolby|dts|neural|surround/, "mdi:dolby"],
];

/* ---------- Helpers ---------- */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const iconFor = (name, rules, fallback) => {
  const n = String(name || "").toLowerCase();
  for (const [re, icon] of rules) if (re.test(n)) return icon;
  return fallback;
};
const fmtTime = (sec) => {
  if (sec == null || isNaN(sec)) return "";
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = String(sec % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
};
/* eISCP signed hex values: "-A" … "00" … "+C" */
const hexToInt = (s) => {
  if (s == null) return null;
  const m = String(s).trim().match(/^([+-]?)([0-9A-F]{1,2})$/i);
  if (!m) return null;
  const v = parseInt(m[2], 16);
  return m[1] === "-" ? -v : v;
};
const intToHex = (v) => (v === 0 ? "00" : (v > 0 ? "+" : "-") + Math.abs(v).toString(16).toUpperCase());
const isNA = (v) => v == null || /^N\/?A$/i.test(String(v).trim());

const BRAGI_DEFAULTS = {
  theme: "gold",
  language: "auto",
  min_volume: 0,
  max_volume: 100,
  volume_step: 2,
  default_volume: 20,
  volume_presets: [],
  tabs: ALL_TABS,
  default_tab: "sources",
  show_header: true,
  show_media: true,
  show_volume: true,
  show_tabs: true,
  show_artwork_background: true,
  show_quickstart: true,
  show_hdmi: false,
  show_raw: true,
  compact: false,
  hold_repeat: true,
  eiscp_service: "shell_command.bragi_eiscp",
  eiscp_refresh: 60,
};

class BragiReceiverCard extends HTMLElement {
  static getConfigElement() { return document.createElement("bragi-receiver-card-editor"); }

  static getStubConfig(hass) {
    const ids = Object.keys(hass?.states || {}).filter((e) => e.startsWith("media_player."));
    const mp = ids.find((e) => /onkyo|integra|pioneer|tx_|receiver/.test(e)) || ids[0];
    return { entity: mp || "media_player.onkyo" };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._ui = { tab: null, dragging: false, raw: "", rawReply: "" };
    this._eis = { values: {}, at: 0, busy: false, error: null };
    this._lastSig = null;
    this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
    this.shadowRoot.addEventListener("input", (e) => this._onInput(e));
    this.shadowRoot.addEventListener("change", (e) => this._onChange(e));
    this.shadowRoot.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.matches?.("input[data-raw]")) this._sendRaw();
    });
    this.shadowRoot.addEventListener("pointerdown", (e) => this._onPointerDown(e));
    const stop = () => { this._ui.dragging = false; this._stopRepeat(); };
    this.shadowRoot.addEventListener("pointerup", stop);
    this.shadowRoot.addEventListener("pointercancel", stop);
    this.shadowRoot.addEventListener("pointerleave", (e) => { if (e.target === this.shadowRoot.host) stop(); }, true);
  }

  setConfig(config) {
    if (!config || !config.entity) throw new Error("Bragi Receiver Card: 'entity' (media_player) is required.");
    const num = (v, d) => (v === undefined || v === null || v === "" || isNaN(Number(v)) ? d : Number(v));
    const c = { ...BRAGI_DEFAULTS, ...config };
    c.min_volume = num(config.min_volume, 0);
    c.max_volume = num(config.max_volume, 100);
    if (c.max_volume <= c.min_volume) c.max_volume = c.min_volume + 1;
    c.volume_step = num(config.volume_step, 2);
    c.default_volume = config.default_volume === undefined && config.volume !== undefined ? num(config.volume, null) : num(config.default_volume, 20);
    c.eiscp_refresh = num(config.eiscp_refresh, 60);
    if (!Array.isArray(c.tabs) || !c.tabs.length) c.tabs = ALL_TABS;
    if (!Array.isArray(c.volume_presets)) c.volume_presets = [];
    this._config = c;
    this._ui.tab = c.default_tab;
    this._eis.unsupported = new Set();
    this._eis.miss = {};
    this._lastSig = null;
    if (this._hass) this._render();
  }

  getCardSize() { return this._config?.compact ? 6 : 9; }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: "auto" }; }

  connectedCallback() {
    this._timer = setInterval(() => this._tick(), 1000);
  }
  disconnectedCallback() {
    clearInterval(this._timer);
    clearTimeout(this._graceTimer);
    this._stopRepeat();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (!this._config) return;
    const c = this._config;
    const sig = [c.entity, c.media_entity, c.zone2_entity].map((e) => (e ? hass.states[e] : null));
    const main = sig[0];
    // bridge short "unavailable" blips (e.g. the integration reconnecting) – keep showing the last good state
    if (main && main.state !== "unavailable") this._goodAt = Date.now();
    else if (main && this._goodAt && Date.now() - this._goodAt < 10000) {
      clearTimeout(this._graceTimer);
      this._graceTimer = setTimeout(() => this._rerender(), 10500 - (Date.now() - this._goodAt));
      return;
    }
    const changed = !this._lastSig || sig.some((s, i) => s !== this._lastSig[i]);
    if (!first && changed) {
      const prev = this._lastSig?.[0];
      // real power or source change -> refresh receiver details (ignore unavailable flaps, max every 20 s)
      const ok = (x) => x && !["unavailable", "unknown"].includes(x.state);
      if (ok(prev) && ok(main) && (prev.state !== main.state || prev.attributes.source !== main.attributes.source)
        && Date.now() - (this._eis.forcedAt || 0) > 20000) {
        this._eis.forcedAt = Date.now();
        setTimeout(() => this._eisRefresh(true), 1500);
      }
    }
    if (!changed || this._ui.dragging) return;
    this._lastSig = sig;
    this._render();
    if (first) this._eisRefresh();
  }

  /* ---------- basics ---------- */
  get _lang() {
    const l = this._config?.language;
    if (l === "de" || l === "en") return l;
    return (this._hass?.language || navigator.language || "en").toLowerCase().startsWith("de") ? "de" : "en";
  }
  _t(k, vars) {
    let s = I18N[this._lang][k] ?? I18N.en[k] ?? k;
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace(`{${a}}`, b);
    return s;
  }
  _st(id) { return id ? this._hass?.states[id] : undefined; }
  _supports(st, feat) { return !!st && ((st.attributes.supported_features || 0) & feat) === feat; }
  _call(domain, service, data) { return this._hass.callService(domain, service, data); }
  _mp(service, entity, data = {}) { return this._call("media_player", service, { entity_id: entity, ...data }); }
  _isOn(st) { return !!st && !["off", "standby", "unavailable", "unknown"].includes(st.state); }
  _volPct(st) { const l = st?.attributes.volume_level; return l == null ? null : Math.round(l * 100); }
  _setVolPct(entity, pct) {
    const c = this._config;
    pct = Math.min(c.max_volume, Math.max(c.min_volume, Math.round(pct)));
    return this._mp("volume_set", entity, { volume_level: pct / 100 });
  }
  _stateText(st) { return this._t(st.state) || st.state; }

  /* ---------- eISCP ---------- */
  get _eisOn() { return !!this._config?.eiscp_host && !!this._config?.eiscp_service; }

  async _eis_(commands) {
    if (!this._eisOn) return null;
    const [domain, service] = this._config.eiscp_service.split(".");
    const res = await this._hass.callWS({
      type: "call_service", domain, service,
      service_data: { host: this._config.eiscp_host, commands: commands.join(",") },
      return_response: true,
    });
    const out = res?.response?.stdout ?? res?.response ?? "";
    let data;
    try { data = typeof out === "string" ? JSON.parse(out.trim() || "{}") : out; } catch (e) { throw new Error(String(out).slice(0, 120)); }
    if (data && !data.error && commands.length && commands.every((x) => x.endsWith("QSTN")) && !Object.keys(data).length) throw new Error("no reply from receiver");
    if (data.error) throw new Error(String(data.error).includes(this._config.eiscp_host) ? data.error : `${data.error} [${this._config.eiscp_host}]`);
    return data;
  }

  async _eisRun(commands, { rerender = true } = {}) {
    if (!this._eisOn) return null;
    try {
      const data = await this._eis_(commands);
      Object.assign(this._eis.values, data || {});
      this._eis.error = null;
      return data;
    } catch (e) {
      // one silent retry – the receiver sometimes needs a moment after standby
      try {
        const data = await this._eis_(commands);
        Object.assign(this._eis.values, data || {});
        this._eis.error = null;
        return data;
      } catch (e2) {
        this._eis.error = e2.message || String(e2);
        return null;
      }
    } finally {
      if (rerender) this._rerender();
    }
  }

  _eisRefresh(force = false) {
    if (!this._eisOn || this._eis.busy) return;
    const st = this._st(this._config.entity);
    if (!st || !this._isOn(st)) return;
    if (!force && Date.now() - this._eis.at < this._config.eiscp_refresh * 1000) return;
    const src = String(st.attributes.source || "");
    const skip = this._eis.unsupported || (this._eis.unsupported = new Set());
    let cmds = [...EIS_QUERY];
    if (TUNER_RE.test(src)) cmds.push(...EIS_TUNER);
    if (NET_RE.test(src)) cmds.push(...EIS_NET);
    cmds = cmds.filter((k) => k === "PWR" || !skip.has(k));
    this._eis.busy = true;
    this._eis.at = Date.now();
    this._eisRun(cmds.map((c) => c + "QSTN"), { rerender: false }).then((data) => {
      // remember commands the receiver never answers (unsupported) and skip them next time
      // only a reply that answered most queries counts; a command missing in 3 such replies in a row is unsupported
      const answered = data ? cmds.filter((k) => k in data).length : 0;
      if (answered >= Math.ceil(cmds.length / 2)) {
        const miss = this._eis.miss || (this._eis.miss = {});
        for (const k of cmds) {
          if (k in data) { miss[k] = 0; continue; }
          if (["PWR", "NTI", "NAT", "NAL", "NTM", "NST", "DSN", "TUN", "PRS"].includes(k)) continue;
          miss[k] = (miss[k] || 0) + 1;
          if (miss[k] >= 3) skip.add(k);
        }
      }
    }).finally(() => {
      this._eis.busy = false;
      this._eis.loaded = true;
      this._rerender();
    });
  }

  async _sendRaw() {
    const inp = this.shadowRoot.querySelector("input[data-raw]");
    const cmd = (inp?.value || "").trim().toUpperCase();
    if (!cmd) return;
    this._ui.raw = cmd;
    try {
      const data = await this._eis_([cmd]);
      Object.assign(this._eis.values, data || {});
      this._ui.rawReply = JSON.stringify(data);
    } catch (e) {
      this._ui.rawReply = `${this._t("eis_error")}: ${e.message}`;
    }
    this._rerender();
  }

  _rerender() { this._lastSig = null; if (this._hass) this.hass = this._hass; }

  /* ---------- derived ---------- */
  _sourceList(st) {
    const c = this._config;
    const list = st?.attributes.source_list || [];
    let items = Array.isArray(c.sources) && c.sources.length
      ? c.sources.map((s) => (typeof s === "string" ? { name: s } : s)).filter((s) => s && s.name)
      : list.map((name) => ({ name }));
    const hide = (c.hide_sources || []).map((s) => String(s).toLowerCase());
    return items.filter((s) => !hide.includes(String(s.name).toLowerCase()))
      .map((s) => ({ ...s, label: s.label || s.name, icon: s.icon || iconFor(s.name, SOURCE_ICON_RULES, "mdi:import") }));
  }
  _soundList(st) {
    const c = this._config;
    const list = st?.attributes.sound_mode_list || [];
    let items = Array.isArray(c.sound_modes) && c.sound_modes.length
      ? c.sound_modes.map((s) => (typeof s === "string" ? { name: s } : s)).filter((s) => s && s.name)
      : list.map((name) => ({ name }));
    const hide = (c.hide_sound_modes || []).map((s) => String(s).toLowerCase());
    return items.filter((s) => !hide.includes(String(s.name).toLowerCase()))
      .map((s) => ({ ...s, label: s.label || s.name, icon: s.icon || iconFor(s.name, SOUND_ICON_RULES, "mdi:tune-vertical") }));
  }
  _labelFor(list, name) { return list.find((s) => s.name === name)?.label || name; }

  _mediaSource() {
    const media = this._st(this._config.media_entity);
    const main = this._st(this._config.entity);
    const netSrc = NET_RE.test(String(main?.attributes.source || ""));
    if (media && this._isOn(media) && (media.attributes.media_title || media.attributes.entity_picture) && (netSrc || ["playing", "paused", "buffering"].includes(media.state))) return media;
    return main;
  }
  _transportEntity() {
    const media = this._st(this._config.media_entity);
    const main = this._st(this._config.entity);
    // the media entity (DLNA/Cast) can only play network content: offer its buttons only when it has
    // something loaded or a network source is selected – otherwise e.g. "Play" on CD fails (UPnP 701)
    const netSrc = NET_RE.test(String(main?.attributes.source || ""));
    const busy = media && (["playing", "paused", "buffering"].includes(media.state) || !!media.attributes.media_title);
    if (media && this._isOn(media) && (media.attributes.supported_features & (F.PLAY | F.PAUSE | F.NEXT_TRACK)) && (busy || netSrc)) return media;
    if (main && (main.attributes.supported_features & (F.PLAY | F.PAUSE | F.NEXT_TRACK))) return main;
    return null;
  }
  _netInfo() {
    // fallback track info via eISCP for NET/USB/BT sources
    const v = this._eis.values;
    const st = this._st(this._config.entity);
    if (!this._eisOn || !st || !NET_RE.test(String(st.attributes.source || ""))) return null;
    const title = !isNA(v.NTI) ? v.NTI : "";
    if (!title && !v.NST) return null;
    const nst = String(v.NST || "");
    let pos = null, dur = null;
    const tm = String(v.NTM || "").match(/^(\d+):(\d+)(?::(\d+))?\/(\d+):(\d+)(?::(\d+))?$/);
    if (tm) {
      const toS = (a, b, c) => (c != null ? (+a) * 3600 + (+b) * 60 + (+c) : (+a) * 60 + (+b));
      pos = toS(tm[1], tm[2], tm[3]); dur = toS(tm[4], tm[5], tm[6]);
    }
    return {
      title, artist: !isNA(v.NAT) ? v.NAT : "", album: !isNA(v.NAL) ? v.NAL : "",
      playing: nst[0] === "P", repeat: nst[1] || "-", shuffle: nst[2] || "-", pos, dur,
    };
  }
  _progress(st) {
    const a = st?.attributes || {};
    if (a.media_duration == null || a.media_position == null) return null;
    let pos = a.media_position;
    if (st.state === "playing" && a.media_position_updated_at) pos += (Date.now() - new Date(a.media_position_updated_at).getTime()) / 1000;
    return { pos: Math.min(pos, a.media_duration), dur: a.media_duration };
  }

  _tick() {
    if (!this._hass || !this._config) return;
    const st = this._mediaSource();
    const bar = this.shadowRoot.querySelector(".progress .fill");
    if (bar && st && st.state === "playing") {
      const p = this._progress(st);
      if (p) {
        bar.style.width = `${(p.pos / p.dur) * 100}%`;
        const cur = this.shadowRoot.querySelector(".progress .cur");
        if (cur) cur.textContent = fmtTime(p.pos);
      }
    }
    if (this._eisOn && this.isConnected && document.visibilityState !== "hidden") this._eisRefresh();
  }

  /* ---------- events ---------- */
  _onPointerDown(e) {
    if (e.target.matches?.("input[type=range]")) { this._ui.dragging = true; return; }
    const el = e.target.closest?.("[data-action=vol-up],[data-action=vol-down]");
    if (!el || !this._config.hold_repeat || e.button > 0) return;
    this._stopRepeat();
    this._repeatStep = { entity: el.dataset.entity || this._config.entity, dir: el.dataset.action === "vol-up" ? 1 : -1, local: null };
    this._repeatHandled = true;
    this._volStep();
    this._repeatTimer = setTimeout(() => { this._repeatInt = setInterval(() => this._volStep(), 220); }, 450);
  }
  _stopRepeat() {
    clearTimeout(this._repeatTimer); clearInterval(this._repeatInt);
    this._repeatTimer = this._repeatInt = null;
    this._repeatStep = null;
  }
  _volStep(entity, dir) {
    const r = this._repeatStep;
    entity = entity || r?.entity; dir = dir ?? r?.dir;
    const st = this._st(entity);
    if (!st) return;
    if (!this._supports(st, F.VOLUME_SET)) { this._mp(dir > 0 ? "volume_up" : "volume_down", entity); return; }
    const c = this._config;
    const base = r && r.local != null ? r.local : this._volPct(st) ?? c.min_volume;
    const next = Math.min(c.max_volume, Math.max(c.min_volume, base + dir * c.volume_step));
    if (r) r.local = next;
    const lbl = this.shadowRoot.querySelector(`[data-vol-label="${CSS.escape(entity)}"]`);
    this._ui.touched = true;
    if (lbl) lbl.textContent = `${next}%`;
    this._setVolPct(entity, next);
  }

  _onClick(e) {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const c = this._config;
    const main = c.entity;
    const a = el.dataset.action;
    const v = el.dataset.value;
    const target = el.dataset.entity || main;
    const st = this._st(target);
    switch (a) {
      case "power":
        this._mp(this._isOn(st) ? "turn_off" : "turn_on", target);
        break;
      case "quickstart":
        this._mp("turn_on", main).then(() => setTimeout(() => this._mp("select_source", main, { source: v }), 1500));
        break;
      case "mute":
        this._mp("volume_mute", target, { is_volume_muted: !st?.attributes.is_volume_muted });
        break;
      case "vol-up":
      case "vol-down":
        if (this._repeatHandled) { this._repeatHandled = false; break; }
        this._volStep(target, a === "vol-up" ? 1 : -1);
        break;
      case "vol-set":
        this._setVolPct(target, Number(v));
        break;
      case "source":
        this._mp("select_source", target, { source: v });
        break;
      case "sound":
        this._mp("select_sound_mode", target, { sound_mode: v });
        break;
      case "preset":
        this._mp("play_media", target, { media_content_type: "radio", media_content_id: String(v) }).then(() => this._eisRefresh(true));
        break;
      case "transport": {
        const t = this._transportEntity();
        if (!t) break;
        if (v === "play_pause") this._mp(t.state === "playing" ? (this._supports(t, F.PAUSE) ? "media_pause" : "media_stop") : "media_play", t.entity_id);
        else if (v === "shuffle") this._mp("shuffle_set", t.entity_id, { shuffle: !t.attributes.shuffle });
        else if (v === "repeat") {
          const order = ["off", "all", "one"];
          this._mp("repeat_set", t.entity_id, { repeat: order[(order.indexOf(t.attributes.repeat || "off") + 1) % 3] });
        } else this._mp(v, t.entity_id);
        break;
      }
      case "eis":
        this._eisRun(v.split("|")).then(() => {
          if (/^(NTC|TUN|PRS)/.test(v)) setTimeout(() => this._eisRefresh(true), 1200);
        });
        break;
      case "eis-refresh":
        this._eis.unsupported = new Set();
        this._eis.miss = {};
        this._eisRefresh(true);
        break;
      case "raw-send":
        this._sendRaw();
        break;
      case "tab":
        this._ui.tab = v;
        if (v === "receiver" || v === "radio") this._eisRefresh();
        this._rerender();
        break;
      case "more-info":
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: target }, bubbles: true, composed: true }));
        break;
      case "browse":
        history.pushState(null, "", `/media-browser/${target}`);
        window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
        break;
      case "button": {
        const b = (c.buttons || [])[Number(v)];
        if (!b) break;
        const svc = b.action || b.service;
        if (b.eiscp) { this._eisRun(String(b.eiscp).split(",")); break; }
        if (!svc || !svc.includes(".")) break;
        if (b.confirm && !window.confirm(typeof b.confirm === "string" ? b.confirm : this._t("run_q", { n: b.name || svc }))) break;
        const [dom, srv] = svc.split(".");
        this._call(dom, srv, { ...(b.data || b.service_data || {}), ...(b.target || {}) });
        break;
      }
    }
  }

  _onInput(e) {
    const el = e.target;
    this._ui.touched = true;
    if (el.matches("input[type=range][data-vol]")) {
      const lbl = this.shadowRoot.querySelector(`[data-vol-label="${CSS.escape(el.dataset.vol)}"]`);
      if (lbl) lbl.textContent = `${el.value}%`;
      this._fill(el);
    } else if (el.matches("input[type=range][data-eis-range]")) {
      const lbl = this.shadowRoot.querySelector(`[data-eis-label="${el.dataset.eisRange}"]`);
      const n = Number(el.value);
      if (lbl) lbl.textContent = `${n > 0 ? "+" : ""}${n}`;
      this._fill(el);
    }
  }

  _fill(el) {
    const min = Number(el.min), max = Number(el.max), v = Number(el.value);
    el.style.setProperty("--fill", `${((v - min) / (max - min)) * 100}%`);
  }

  _onChange(e) {
    const el = e.target;
    this._ui.touched = true;
    this._ui.dragging = false;
    if (el.matches("input[type=range][data-vol]")) {
      this._setVolPct(el.dataset.vol, Number(el.value));
    } else if (el.matches("input[type=range][data-seek]")) {
      const t = this._transportEntity();
      if (t) this._mp("media_seek", t.entity_id, { seek_position: Number(el.value) });
    } else if (el.matches("input[type=range][data-eis-range]")) {
      this._eisRun([`${el.dataset.eisRange}${intToHex(Number(el.value))}`]);
    } else if (el.matches("select[data-select=source]")) {
      this._mp("select_source", el.dataset.entity, { source: el.value });
    } else if (el.matches("select[data-select=hdmi]")) {
      this._call("media_player", "onkyo_select_hdmi_output", { entity_id: el.dataset.entity, hdmi_output: el.value });
    } else if (el.matches("input[data-raw]")) {
      this._ui.raw = el.value;
    }
  }

  /* ---------- render helpers ---------- */
  _btn(action, icon, { value, entity, title, cls = "", active = false, disabled = false } = {}) {
    return `<button class="ib ${cls} ${active ? "active" : ""}" data-action="${action}"
      ${value !== undefined ? `data-value="${esc(value)}"` : ""} ${entity ? `data-entity="${esc(entity)}"` : ""}
      ${title ? `title="${esc(title)}" aria-label="${esc(title)}"` : ""} ${disabled ? "disabled" : ""}>
      <ha-icon icon="${icon}"></ha-icon></button>`;
  }
  _chip(action, item, active, entity, extraCls = "") {
    return `<button class="chip ${extraCls} ${active ? "active" : ""}" data-action="${action}" data-value="${esc(item.value ?? item.name)}"
      ${entity ? `data-entity="${esc(entity)}"` : ""} title="${esc(item.label)}">
      ${item.icon ? `<ha-icon icon="${esc(item.icon)}"></ha-icon>` : ""}<span>${esc(item.label)}</span></button>`;
  }
  _toggle(label, icon, cmd, val) {
    const on = val === "01";
    return `<button class="toggle ${on ? "active" : ""}" data-action="eis" data-value="${cmd}${on ? "00" : "01"}" aria-pressed="${on}">
      <ha-icon icon="${icon}"></ha-icon><span>${esc(label)}</span><i class="sw"></i></button>`;
  }
  _eisSlider(label, icon, cmd, value, min, max, step) {
    const v = Math.min(max, Math.max(min, value ?? 0));
    const fill = ((v - min) / (max - min)) * 100;
    return `<div class="eis-row">
      <div class="eis-lbl"><ha-icon icon="${icon}"></ha-icon>${esc(label)}</div>
      <input type="range" class="range center" data-eis-range="${cmd}" min="${min}" max="${max}" step="${step}" value="${v}" style="--fill:${fill}%" aria-label="${esc(label)}">
      <b class="eis-val" data-eis-label="${cmd}">${v > 0 ? "+" : ""}${v}</b>
    </div>`;
  }

  _volumeRow(st, entity, compact = false) {
    const c = this._config;
    const pct = this._volPct(st);
    const muted = !!st.attributes.is_volume_muted;
    const canSet = this._supports(st, F.VOLUME_SET);
    const canStep = canSet || this._supports(st, F.VOLUME_STEP);
    const canMute = this._supports(st, F.VOLUME_MUTE);
    const val = pct == null ? c.min_volume : Math.min(c.max_volume, Math.max(c.min_volume, pct));
    const fill = ((val - c.min_volume) / (c.max_volume - c.min_volume)) * 100;
    const volIcon = muted ? "mdi:volume-off" : pct > 60 ? "mdi:volume-high" : pct > 25 ? "mdi:volume-medium" : "mdi:volume-low";
    const presets = !compact && canSet ? [...new Set([...(c.default_volume != null ? [c.default_volume] : []), ...c.volume_presets.map(Number)])].filter((n) => !isNaN(n)) : [];
    return `<div class="vol ${compact ? "compact" : ""} ${muted ? "muted" : ""}">
      ${canMute ? this._btn("mute", volIcon, { entity, title: muted ? this._t("unmute") : this._t("mute"), active: muted, cls: muted ? "warn" : "" }) : ""}
      ${canStep ? this._btn("vol-down", "mdi:minus", { entity, title: this._t("vol_down") }) : ""}
      ${canSet ? `<input type="range" class="range" data-vol="${esc(entity)}" min="${c.min_volume}" max="${c.max_volume}" step="1" value="${val}" style="--fill:${fill}%" aria-label="${esc(this._t("volume"))}">` : `<div class="spacer"></div>`}
      ${canStep ? this._btn("vol-up", "mdi:plus", { entity, title: this._t("vol_up") }) : ""}
      <span class="vol-val" data-vol-label="${esc(entity)}">${pct == null ? "–" : `${pct}%`}</span>
    </div>
    ${presets.length ? `<div class="vpresets">${presets.map((p) => `<button class="pill ${p === pct ? "active" : ""}" data-action="vol-set" data-value="${p}" data-entity="${esc(entity)}" title="${esc(this._t("vol_preset"))}">${p}%</button>`).join("")}</div>` : ""}`;
  }

  _mediaBlock() {
    const c = this._config;
    const mst = this._mediaSource();
    if (!mst) return "";
    const a = mst.attributes;
    const net = !a.media_title ? this._netInfo() : null;
    const title = a.media_title || net?.title || "";
    const sub = [a.media_artist || net?.artist, a.media_album_name || net?.album].filter(Boolean).join(" · ") || a.media_channel || a.app_name || "";
    const art = a.entity_picture_local || a.entity_picture;
    let p = this._progress(mst);
    if (!p && net?.dur) p = { pos: net.pos, dur: net.dur };
    const t = this._transportEntity();
    const tb = [];
    if (t) {
      const playing = t.state === "playing";
      if (this._supports(t, F.SHUFFLE_SET)) tb.push(this._btn("transport", "mdi:shuffle-variant", { value: "shuffle", title: this._t("shuffle"), active: !!t.attributes.shuffle, cls: "sm" }));
      if (this._supports(t, F.PREVIOUS_TRACK)) tb.push(this._btn("transport", "mdi:skip-previous", { value: "media_previous_track", title: this._t("prev") }));
      if (this._supports(t, F.PLAY) || this._supports(t, F.PAUSE)) tb.push(this._btn("transport", playing ? "mdi:pause" : "mdi:play", { value: "play_pause", title: playing ? this._t("pause") : this._t("play"), cls: "big" }));
      if (this._supports(t, F.STOP)) tb.push(this._btn("transport", "mdi:stop", { value: "media_stop", title: this._t("stop") }));
      if (this._supports(t, F.NEXT_TRACK)) tb.push(this._btn("transport", "mdi:skip-next", { value: "media_next_track", title: this._t("next") }));
      if (this._supports(t, F.REPEAT_SET)) {
        const r = t.attributes.repeat || "off";
        tb.push(this._btn("transport", r === "one" ? "mdi:repeat-once" : r === "all" ? "mdi:repeat" : "mdi:repeat-off", { value: "repeat", title: this._t("repeat"), active: r !== "off", cls: "sm" }));
      }
      if (this._supports(t, F.BROWSE_MEDIA)) tb.push(this._btn("browse", "mdi:folder-music", { entity: t.entity_id, title: this._t("browse"), cls: "sm" }));
    } else if (net) {
      // network transport via eISCP (NTC)
      tb.push(this._btn("eis", "mdi:shuffle-variant", { value: "NTCRANDOM", title: this._t("shuffle"), active: net.shuffle !== "-", cls: "sm" }));
      tb.push(this._btn("eis", "mdi:skip-previous", { value: "NTCTRDN", title: this._t("prev") }));
      tb.push(this._btn("eis", net.playing ? "mdi:pause" : "mdi:play", { value: net.playing ? "NTCPAUSE" : "NTCPLAY", title: net.playing ? this._t("pause") : this._t("play"), cls: "big" }));
      tb.push(this._btn("eis", "mdi:stop", { value: "NTCSTOP", title: this._t("stop") }));
      tb.push(this._btn("eis", "mdi:skip-next", { value: "NTCTRUP", title: this._t("next") }));
      tb.push(this._btn("eis", net.repeat === "1" ? "mdi:repeat-once" : net.repeat !== "-" ? "mdi:repeat" : "mdi:repeat-off", { value: "NTCREPEAT", title: this._t("repeat"), active: net.repeat !== "-", cls: "sm" }));
    }
    if (!title && !art && !tb.length) return "";
    const canSeek = p && t && this._supports(t, F.SEEK);
    return `<div class="media">
      ${art ? `<div class="art" data-action="more-info" data-entity="${esc(mst.entity_id)}" style="background-image:url('${esc(art)}')"></div>`
        : `<div class="art empty" data-action="more-info" data-entity="${esc(mst.entity_id)}"><ha-icon icon="${esc(iconFor(this._st(c.entity)?.attributes.source, SOURCE_ICON_RULES, "mdi:music-note"))}"></ha-icon></div>`}
      <div class="meta">
        <div class="title">${esc(title || this._t("no_title"))}</div>
        ${sub ? `<div class="sub">${esc(sub)}</div>` : ""}
        ${p ? `<div class="progress ${canSeek ? "seek" : ""}">
            <div class="bar"><div class="fill" style="width:${(p.pos / p.dur) * 100}%"></div>
            ${canSeek ? `<input type="range" data-seek min="0" max="${Math.floor(p.dur)}" value="${Math.floor(p.pos)}" aria-label="${esc(this._t("position"))}">` : ""}</div>
            <div class="times"><span class="cur">${fmtTime(p.pos)}</span><span>${fmtTime(p.dur)}</span></div></div>` : ""}
      </div>
    </div>
    ${tb.length ? `<div class="transport">${tb.join("")}</div>` : ""}`;
  }

  _tabs(st) {
    const c = this._config;
    const a = st.attributes;
    const avail = {
      sources: this._supports(st, F.SELECT_SOURCE) && this._sourceList(st).length > 0,
      sound: this._supports(st, F.SELECT_SOUND_MODE) && this._soundList(st).length > 0,
      radio: ((c.presets || []).length > 0 && this._supports(st, F.PLAY_MEDIA)) || (this._eisOn && TUNER_RE.test(String(a.source || ""))),
      receiver: true,
      info: true,
      zone2: !!this._st(c.zone2_entity),
      extras: (c.buttons || []).length > 0 || (this._eisOn && c.show_raw),
    };
    const icons = { sources: "mdi:import", sound: "mdi:tune-vertical", radio: "mdi:radio", receiver: "mdi:amplifier", info: "mdi:information-outline", zone2: "mdi:home-sound-out", extras: "mdi:gesture-tap-button" };
    return c.tabs.filter((t) => ALL_TABS.includes(t) && avail[t]).map((t) => [t, icons[t], this._t(`t_${t}`)]);
  }

  _tabContent(tab, st) {
    const c = this._config;
    const a = st.attributes;
    const main = c.entity;
    const v = this._eis.values;

    if (tab === "sources") {
      return `<div class="chips">${this._sourceList(st).map((s) => this._chip("source", s, s.name === a.source, main)).join("")}</div>`;
    }
    if (tab === "sound") {
      return `<div class="chips">${this._soundList(st).map((s) => this._chip("sound", s, s.name === a.sound_mode, main)).join("")}</div>`;
    }
    if (tab === "radio") {
      const curPrs = a.preset != null ? String(a.preset) : !isNA(v.PRS) ? String(parseInt(v.PRS, 16)) : null;
      let html = "";
      if (this._eisOn && TUNER_RE.test(String(a.source || ""))) {
        let freq = "";
        if (!isNA(v.TUN) && /^\d{5,6}$/.test(v.TUN)) {
          const n = parseInt(v.TUN, 10);
          freq = n >= 8000 && n <= 10800 ? `${(n / 100).toFixed(2)} MHz` : `${n} kHz`;
        }
        const name = !isNA(v.DSN) ? v.DSN : "";
        html += `<div class="tuner">
          ${this._btn("eis", "mdi:skip-backward", { value: "PRSDOWN", title: this._t("prs_down"), cls: "sm" })}
          ${this._btn("eis", "mdi:chevron-left", { value: "TUNDOWN", title: this._t("tune_down") })}
          <div class="freq"><b>${esc(freq || name || this._t("tuner"))}</b><span>${esc(freq && name ? name : curPrs ? `${this._t("preset")} ${curPrs}` : "")}</span></div>
          ${this._btn("eis", "mdi:chevron-right", { value: "TUNUP", title: this._t("tune_up") })}
          ${this._btn("eis", "mdi:skip-forward", { value: "PRSUP", title: this._t("prs_up"), cls: "sm" })}
        </div>`;
      }
      if ((c.presets || []).length) {
        html += `<div class="chips presets">${c.presets.map((p) => (typeof p === "object" ? p : { number: p })).map((p) =>
          `<button class="chip ${curPrs === String(p.number) ? "active" : ""}" data-action="preset" data-value="${esc(p.number)}" title="${esc(this._t("preset"))} ${esc(p.number)}">
            <span class="num">${esc(p.number)}</span><span>${esc(p.name || `${this._t("preset")} ${p.number}`)}</span></button>`).join("")}</div>
          <div class="hint">${esc(this._t("preset_hint"))}</div>`;
      }
      return html;
    }
    if (tab === "receiver") {
      if (!this._eisOn) return `<div class="hint box"><ha-icon icon="mdi:information-outline"></ha-icon>${esc(this._t("eis_missing"))}</div>`;
      if (!this._eis.loaded && !Object.keys(v).length) return `<div class="hint box"><ha-icon icon="mdi:loading" class="spin"></ha-icon>${esc(this._t("eis_loading"))}</div>${this._eisError()}`;
      const parts = [];
      // tone
      const tone = [];
      const tfr = String(v.TFR || "").match(/B([+-]?[0-9A-F]{1,2})T([+-]?[0-9A-F]{1,2})/i);
      if (tfr) {
        tone.push(this._eisSlider(this._t("bass"), "mdi:speaker", "TFRB", hexToInt(tfr[1]), -10, 10, 2));
        tone.push(this._eisSlider(this._t("treble"), "mdi:music-clef-treble", "TFRT", hexToInt(tfr[2]), -10, 10, 2));
      }
      if (!isNA(v.SWL) && hexToInt(v.SWL) != null) tone.push(this._eisSlider(this._t("sub"), "mdi:speaker-wireless", "SWL", hexToInt(v.SWL), -15, 12, 1));
      const tg = [];
      if (/^0[01]$/.test(v.MOT || "")) tg.push(this._toggle(this._t("mot"), "mdi:auto-fix", "MOT", v.MOT));
      if (/^0[01]$/.test(v.PMB || "")) tg.push(this._toggle(this._t("pmb"), "mdi:sine-wave", "PMB", v.PMB));
      if (tone.length || tg.length) parts.push(this._section(this._t("tone"), "mdi:tune-vertical-variant", tone.join("") + (tg.length ? `<div class="toggles">${tg.join("")}</div>` : "")));
      if (/^0[0-3]$/.test(v.LTN || "")) {
        const opts = [["00", "ltn_off"], ["01", "ltn_low"], ["02", "ltn_high"], ["03", "ltn_auto"]];
        parts.push(this._section(this._t("ltn"), "mdi:weather-night", `<div class="seg">${opts.map(([k, l]) =>
          `<button class="${v.LTN === k ? "active" : ""}" data-action="eis" data-value="LTN${k}">${esc(this._t(l))}</button>`).join("")}</div>`));
      }
      // speakers
      const spk = [];
      if (/^0[01]$/.test(v.SPA || "")) spk.push(this._toggle(this._t("spa"), "mdi:speaker", "SPA", v.SPA));
      if (/^0[01]$/.test(v.SPB || "")) spk.push(this._toggle(this._t("spb"), "mdi:speaker-multiple", "SPB", v.SPB));
      if (spk.length) parts.push(this._section(this._t("speakers"), "mdi:speaker-multiple", `<div class="toggles">${spk.join("")}</div>`));
      // display
      if (/^0[0-38]$/.test(v.DIM || "")) {
        const opts = ["00", "01", "02", "03", "08"];
        parts.push(this._section(this._t("display"), "mdi:brightness-6", `<div class="seg">${opts.map((k) =>
          `<button class="${v.DIM === k ? "active" : ""}" data-action="eis" data-value="DIM${k}">${esc(this._t(`dim_${Number(k)}`))}</button>`).join("")}</div>
          <button class="pill wide" data-action="eis" data-value="DIFTG"><ha-icon icon="mdi:monitor-shimmer"></ha-icon>${esc(this._t("dif"))}</button>`));
      }
      // sleep
      if (!isNA(v.SLP) && v.SLP != null) {
        const mins = v.SLP === "OFF" || v.SLP === "00" ? 0 : parseInt(v.SLP, 16) || 0;
        const opts = [[0, "OFF"], [15, "0F"], [30, "1E"], [60, "3C"], [90, "5A"]];
        parts.push(this._section(this._t("sleep") + (mins ? ` · ${this._t("sleep_left", { m: mins })}` : ""), "mdi:sleep", `<div class="seg">${opts.map(([m, code]) =>
          `<button class="${(m === 0 && !mins) || (m && m === mins) ? "active" : ""}" data-action="eis" data-value="SLP${code}">${m ? `${m}′` : esc(this._t("sleep_off"))}</button>`).join("")}</div>`));
      }
      if (!parts.length && !this._eis.error) parts.push(`<div class="hint">${esc(this._t("unsupported"))}</div>`);
      return `<div class="rcv">${parts.join("")}</div>${this._eisError()}
        <div class="foot">${this._btn("eis-refresh", "mdi:refresh", { title: this._t("refresh"), cls: `sm ${this._eis.busy ? "spin" : ""}` })}</div>`;
    }
    if (tab === "info") {
      const L = INFO_LABELS[this._lang] || {};
      const pretty = (k) => L[k] || String(k).replace(/_/g, " ").replace(/^\w/, (x) => x.toUpperCase());
      const block = (title, icon, obj) => {
        if (!obj || typeof obj !== "object") return "";
        const rows = Object.entries(obj).filter(([, x]) => x !== "" && x != null && !isNA(x));
        if (!rows.length) return "";
        return `<div class="info-block"><div class="info-h"><ha-icon icon="${icon}"></ha-icon>${esc(title)}</div>
          ${rows.map(([k, x]) => `<div class="row"><span>${esc(pretty(k))}</span><b>${esc(x)}</b></div>`).join("")}</div>`;
      };
      const general = {};
      if (a.source) general[this._t("source")] = this._labelFor(this._sourceList(st), a.source);
      if (a.sound_mode) general[this._t("sound_mode")] = a.sound_mode;
      if (a.preset != null) general[this._t("tuner_preset")] = a.preset;
      if (a.volume_level != null) general[this._t("volume")] = `${this._volPct(st)}%`;
      if (!isNA(v.FWV) && v.FWV) general[this._t("firmware")] = v.FWV;
      let html = block(this._t("status"), "mdi:amplifier", general) + block(this._t("audio"), "mdi:waveform", a.audio_information) + block(this._t("video"), "mdi:video", a.video_information);
      if (c.show_hdmi) {
        html += `<div class="info-block"><div class="info-h"><ha-icon icon="mdi:video-input-hdmi"></ha-icon>${esc(this._t("hdmi"))}</div>
          <select data-select="hdmi" data-entity="${esc(main)}"><option value="" disabled selected>${esc(this._t("hdmi_pick"))}</option>
          ${(c.hdmi_outputs || HDMI_OUTPUTS).map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("")}</select></div>`;
      }
      return `<div class="info">${html || `<div class="hint">${esc(this._t("no_info"))}</div>`}</div>`;
    }
    if (tab === "zone2") {
      const z = this._st(c.zone2_entity);
      if (!z) return "";
      const on = this._isOn(z);
      const srcs = z.attributes.source_list || [];
      return `<div class="zone">
        <div class="zone-head">
          <div class="zone-name" data-action="more-info" data-entity="${esc(z.entity_id)}">${esc(z.attributes.friendly_name || this._t("zone2_name"))}
            <span class="state">${esc(this._stateText(z))}${on && z.attributes.source ? ` · ${esc(z.attributes.source)}` : ""}</span></div>
          ${this._btn("power", "mdi:power", { entity: z.entity_id, title: on ? this._t("zone_off") : this._t("zone_on"), cls: on ? "power on" : "power" })}
        </div>
        ${on ? this._volumeRow(z, z.entity_id, true) : ""}
        ${on && srcs.length && this._supports(z, F.SELECT_SOURCE)
          ? `<select data-select="source" data-entity="${esc(z.entity_id)}">${srcs.map((s) => `<option ${s === z.attributes.source ? "selected" : ""} value="${esc(s)}">${esc(s)}</option>`).join("")}</select>` : ""}
      </div>`;
    }
    if (tab === "extras") {
      let html = "";
      if ((c.buttons || []).length) {
        html += `<div class="chips">${c.buttons.map((b, i) => `<button class="chip" data-action="button" data-value="${i}" title="${esc(b.name || b.action || b.service || b.eiscp)}">
          <ha-icon icon="${esc(b.icon || "mdi:gesture-tap")}"></ha-icon><span>${esc(b.name || b.action || b.service || b.eiscp)}</span></button>`).join("")}</div>`;
      }
      if (this._eisOn && c.show_raw) {
        html += `<div class="raw"><div class="info-h"><ha-icon icon="mdi:console-line"></ha-icon>${esc(this._t("raw"))}</div>
          <div class="raw-row"><input data-raw type="text" spellcheck="false" autocomplete="off" placeholder="${esc(this._t("raw_ph"))}" value="${esc(this._ui.raw)}">
          <button class="pill" data-action="raw-send">${esc(this._t("send"))}</button></div>
          ${this._ui.rawReply ? `<code class="reply">${esc(this._t("reply"))}: ${esc(this._ui.rawReply)}</code>` : ""}</div>`;
      }
      return html;
    }
    return "";
  }

  _section(title, icon, body) {
    return `<div class="sec"><div class="info-h"><ha-icon icon="${icon}"></ha-icon>${esc(title)}</div>${body}</div>`;
  }
  _eisError() {
    return this._eis.error ? `<div class="warn small"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>${esc(this._t("eis_error"))}: ${esc(this._eis.error)}</div>` : "";
  }

  _header(st, name) {
    const on = this._isOn(st);
    const a = st.attributes;
    const src = a.source ? this._labelFor(this._sourceList(st), a.source) : "";
    const line = on ? [src, a.sound_mode].filter(Boolean).join(" · ") || this._stateText(st) : this._stateText(st);
    const canPower = this._supports(st, on ? F.TURN_OFF : F.TURN_ON);
    return `<div class="head">
      <div class="logo ${on ? "on" : ""}"><ha-icon icon="mdi:audio-video"></ha-icon></div>
      <div class="name" data-action="more-info" data-entity="${esc(st.entity_id)}">
        <div class="n">${esc(name)}</div><div class="state">${esc(line)}</div>
      </div>
      ${canPower ? this._btn("power", "mdi:power", { entity: st.entity_id, title: on ? this._t("power_off") : this._t("power_on"), cls: on ? "power on" : "power" }) : ""}
    </div>`;
  }

  _themeVars() {
    const c = this._config;
    const th = { ...(BRAGI_THEMES[c.theme] || BRAGI_THEMES.gold) };
    const rgb = (x) => (Array.isArray(x) && x.length === 3 ? `rgb(${x.join(",")})` : typeof x === "string" && x ? x : null);
    if (rgb(c.accent_color)) th.a1 = rgb(c.accent_color);
    if (rgb(c.accent_color_2)) th.a2 = rgb(c.accent_color_2);
    return Object.entries(th).filter(([k]) => k !== "cs").map(([k, x]) => `--${k}:${x}`).join(";") + `;color-scheme:${th.cs || "normal"}`;
  }

  _render() {
    const c = this._config;
    const st = this._st(c.entity);
    const name = c.name || st?.attributes.friendly_name || "Receiver";
    // keep focus/text of the raw input across re-renders
    const rawFocus = this.shadowRoot.activeElement?.matches?.("input[data-raw]");
    if (rawFocus) this._ui.raw = this.shadowRoot.activeElement.value;
    let body;

    if (!st) {
      body = `<div class="warn"><ha-icon icon="mdi:alert"></ha-icon>${esc(this._t("not_found"))}: <code>${esc(c.entity)}</code></div>`;
    } else if (st.state === "unavailable") {
      body = `${c.show_header ? this._header(st, name) : ""}<div class="warn"><ha-icon icon="mdi:lan-disconnect"></ha-icon>${esc(this._t("unreachable"))}</div>`;
    } else if (!this._isOn(st)) {
      const quick = c.show_quickstart && this._supports(st, F.SELECT_SOURCE) ? this._sourceList(st) : [];
      body = `${this._header(st, name)}
        ${quick.length ? `<div class="section-h">${esc(this._t("quickstart"))}</div>
        <div class="chips">${quick.map((s) => this._chip("quickstart", s, false)).join("")}</div>` : ""}`;
    } else {
      const tabs = c.show_tabs ? this._tabs(st) : [];
      let tab = this._ui.tab;
      if (!tabs.find((t) => t[0] === tab)) tab = tabs[0]?.[0];
      body = `${c.show_header ? this._header(st, name) : ""}
        ${c.show_media ? this._mediaBlock() : ""}
        ${c.show_volume ? this._volumeRow(st, c.entity) : ""}
        ${tabs.length > 1 ? `<div class="tabs ${tabs.length > 5 ? "dense" : ""}" role="tablist">${tabs.map(([id, icon, label]) =>
          `<button class="tab ${id === tab ? "active" : ""}" role="tab" aria-selected="${id === tab}" data-action="tab" data-value="${id}"><ha-icon icon="${icon}"></ha-icon><span>${esc(label)}</span></button>`).join("")}</div>` : ""}
        ${tab ? `<div class="tab-body">${this._tabContent(tab, st)}</div>` : ""}`;
    }

    const mst = st && this._isOn(st) ? this._mediaSource() : null;
    const art = mst && (mst.attributes.entity_picture_local || mst.attributes.entity_picture);
    const html = `<style>${BragiReceiverCard.styles}</style>
      <ha-card style="${this._themeVars()}" class="${c.compact ? "compact" : ""}">
        ${c.show_artwork_background && art ? `<div class="bg" style="background-image:url('${esc(art)}')"></div>` : ""}
        <div class="wrap ${st && this._isOn(st) ? "is-on" : "is-off"}">${body}</div>
      </ha-card>`;
    // nothing visible changed (e.g. after a routine receiver query) -> leave the page alone, no flicker
    // a control that was moved by hand always needs a rebuild, its position is not part of the HTML
    if (html === this._html && !this._ui.touched) return;
    this._html = html;
    this._ui.touched = false;
    this.shadowRoot.innerHTML = html;
    const tabNow = this.shadowRoot.querySelector(".tab.active")?.dataset.value || "";
    if (tabNow !== this._shownTab) this.shadowRoot.querySelector(".tab-body")?.classList.add("in"); // fade only when switching tabs
    this._shownTab = tabNow;
    if (rawFocus) {
      const inp = this.shadowRoot.querySelector("input[data-raw]");
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }
  }

  static get styles() {
    return `
      :host { display: block; }
      ha-card { display: block; position: relative; overflow: hidden; isolation: isolate; background: var(--bg); color: var(--fg);
        border: 1px solid var(--border); border-radius: var(--ha-card-border-radius, 16px); }
      .bg { position: absolute; inset: -30px; z-index: -1; background-size: cover; background-position: center;
        filter: blur(34px) saturate(1.4); opacity: var(--art); pointer-events: none; }
      .wrap { position: relative; padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 12px; }
      ha-card.compact .wrap { padding: 10px 12px 12px; gap: 9px; }
      ha-icon { --mdc-icon-size: 22px; }
      button { font: inherit; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
      button:disabled { opacity: .4; cursor: default; }
      button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid var(--a1); outline-offset: 2px; }

      .head { display: flex; align-items: center; gap: 12px; }
      .logo { width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center; flex: 0 0 auto;
        background: var(--tile); color: var(--mut); border: 1px solid var(--line); transition: all .3s; }
      .logo.on { background: linear-gradient(135deg, var(--a1), var(--a2)); color: var(--on); border-color: transparent; box-shadow: 0 0 18px var(--glow); }
      .name { flex: 1; min-width: 0; cursor: pointer; }
      .n { font-size: 1.12em; font-weight: 600; color: var(--hi); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .state { font-size: .85em; color: var(--mut); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 400; }

      .ib { width: 40px; height: 40px; border-radius: 50%; border: none; background: transparent; color: var(--fg);
        display: grid; place-items: center; flex: 0 0 auto; transition: background .2s, color .2s, transform .1s; touch-action: manipulation; }
      .ib:hover { background: var(--tile); }
      .ib:active { transform: scale(.92); }
      .ib.active { color: var(--a1); }
      .ib.warn { color: var(--bad); }
      .ib.sm ha-icon { --mdc-icon-size: 20px; }
      .ib.big { width: 56px; height: 56px; background: linear-gradient(135deg, var(--a1), var(--a2)); color: var(--on); box-shadow: 0 4px 18px var(--glow); }
      .ib.big ha-icon { --mdc-icon-size: 30px; }
      .ib.power { background: var(--tile); color: var(--mut); border: 1px solid var(--line); }
      .ib.power.on { color: var(--ok); border-color: color-mix(in srgb, var(--ok) 40%, transparent); box-shadow: 0 0 12px color-mix(in srgb, var(--ok) 30%, transparent); }

      .media { display: flex; gap: 14px; align-items: center; }
      .art { width: 104px; height: 104px; border-radius: 14px; background-size: cover; background-position: center; flex: 0 0 auto;
        box-shadow: 0 8px 22px rgba(0,0,0,.35), 0 0 0 1px var(--line); cursor: pointer; }
      ha-card.compact .art { width: 72px; height: 72px; border-radius: 10px; }
      .art.empty { display: grid; place-items: center; background: var(--tile); box-shadow: none; border: 1px solid var(--line); color: var(--a1); }
      .art.empty ha-icon { --mdc-icon-size: 42px; }
      .meta { flex: 1; min-width: 0; }
      .title { font-weight: 600; font-size: 1.05em; color: var(--hi); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      .sub { color: var(--mut); font-size: .9em; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .progress { margin-top: 10px; }
      .progress .bar { position: relative; height: 4px; border-radius: 2px; background: var(--line); }
      .progress .fill { height: 100%; border-radius: 2px; background: linear-gradient(90deg, var(--a1), var(--a2)); }
      .progress.seek input { position: absolute; inset: -8px 0; width: 100%; opacity: 0; cursor: pointer; margin: 0; }
      .times { display: flex; justify-content: space-between; font-size: .75em; color: var(--mut); margin-top: 4px; font-variant-numeric: tabular-nums; }
      .transport { display: flex; justify-content: center; align-items: center; gap: 6px; flex-wrap: wrap; }

      .vol { display: flex; align-items: center; gap: 4px; padding: 6px 8px; border-radius: 14px; background: var(--tile); border: 1px solid var(--line); }
      .vol.compact { background: transparent; border: none; padding: 0; }
      .vol-val { min-width: 44px; text-align: right; font-weight: 700; color: var(--hi); font-variant-numeric: tabular-nums; }
      .vol.muted .range { filter: grayscale(1); opacity: .45; }
      .vpresets { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; margin-top: -4px; }
      .spacer { flex: 1; }

      .range { flex: 1; min-width: 60px; height: 28px; margin: 0 4px; background: transparent; -webkit-appearance: none; appearance: none; --fill: 50%; touch-action: pan-y; }
      .range::-webkit-slider-runnable-track { height: 8px; border-radius: 4px;
        background: linear-gradient(90deg, var(--a1), var(--a2)) 0/var(--fill) 100% no-repeat, var(--line); }
      .range::-moz-range-track { height: 8px; border-radius: 4px; background: var(--line); }
      .range::-moz-range-progress { height: 8px; border-radius: 4px; background: var(--a1); }
      .range::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; margin-top: -6px; border-radius: 50%;
        background: var(--hi); border: 3px solid var(--a1); box-shadow: 0 1px 6px rgba(0,0,0,.4); }
      .range::-moz-range-thumb { width: 14px; height: 14px; border: 3px solid var(--a1); border-radius: 50%; background: var(--hi); }

      .pill { border: 1px solid var(--line); background: var(--tile); color: var(--fg); border-radius: 999px; padding: 5px 12px; font-size: .82em;
        display: inline-flex; align-items: center; gap: 6px; }
      .pill ha-icon { --mdc-icon-size: 18px; }
      .pill:hover { border-color: var(--a1); }
      .pill.active { background: linear-gradient(135deg, var(--a1), var(--a2)); color: var(--on); border-color: transparent; font-weight: 600; }
      .pill.wide { margin-top: 8px; }

      .tabs { display: flex; gap: 2px; overflow-x: auto; scrollbar-width: none; border-bottom: 1px solid var(--line); }
      .tabs::-webkit-scrollbar { display: none; }
      .tab { flex: 1 0 auto; display: flex; align-items: center; justify-content: center; gap: 6px; background: none; border: none;
        padding: 9px 10px; border-bottom: 2px solid transparent; color: var(--mut); font-size: .88em; }
      .tab ha-icon { --mdc-icon-size: 18px; }
      .tabs.dense .tab:not(.active) span { display: none; }
      .tabs.dense .tab { padding: 9px 8px; }
      .tab.active { color: var(--hi); border-bottom-color: var(--a1); font-weight: 600; }
      .tab.active ha-icon { color: var(--a1); }
      .tab-body.in { animation: fade .2s ease; }
      @keyframes fade { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } }

      .section-h { font-size: .78em; text-transform: uppercase; letter-spacing: .07em; color: var(--mut); }
      .chips { display: grid; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 8px; }
      .chip { display: flex; align-items: center; gap: 8px; padding: 9px 10px; border-radius: 12px; text-align: left; min-width: 0;
        border: 1px solid var(--line); background: var(--tile); color: var(--fg); font-size: .88em; transition: all .2s; }
      .chip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .chip ha-icon { --mdc-icon-size: 20px; flex: 0 0 auto; color: var(--mut); }
      .chip:hover { border-color: var(--a1); }
      .chip.active { background: linear-gradient(135deg, color-mix(in srgb, var(--a1) 32%, transparent), color-mix(in srgb, var(--a2) 18%, transparent));
        border-color: var(--a1); font-weight: 600; color: var(--hi); box-shadow: 0 0 14px var(--glow); }
      .chip.active ha-icon { color: var(--a1); }
      .chip .num { width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; flex: 0 0 auto;
        background: var(--line); font-size: .8em; font-weight: 700; }
      .chip.active .num { background: var(--a1); color: var(--on); }

      .tuner { display: flex; align-items: center; gap: 4px; padding: 8px; margin-bottom: 10px; border-radius: 14px; background: var(--tile); border: 1px solid var(--line); }
      .freq { flex: 1; text-align: center; display: flex; flex-direction: column; min-width: 0; }
      .freq b { font-size: 1.35em; color: var(--hi); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .freq span { font-size: .8em; color: var(--mut); }

      .rcv, .info { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 10px; }
      .sec, .info-block, .raw { padding: 10px 12px; border-radius: 12px; background: var(--tile); border: 1px solid var(--line); }
      .info-h { display: flex; align-items: center; gap: 6px; font-weight: 600; margin-bottom: 8px; color: var(--hi); font-size: .92em; }
      .info-h ha-icon { --mdc-icon-size: 18px; color: var(--a1); }
      .row { display: flex; justify-content: space-between; gap: 10px; font-size: .86em; padding: 4px 0; border-top: 1px solid var(--line); }
      .row span { color: var(--mut); }
      .row b { font-weight: 600; text-align: right; }

      .eis-row { display: grid; grid-template-columns: 112px minmax(90px, 1fr) 40px; align-items: center; gap: 8px; }
      .eis-lbl { display: flex; align-items: center; gap: 6px; font-size: .86em; color: var(--mut); white-space: nowrap; }
      .eis-lbl ha-icon { --mdc-icon-size: 18px; }
      .eis-val { text-align: right; font-variant-numeric: tabular-nums; color: var(--hi); }
      .toggles { display: flex; flex-direction: column; gap: 6px; margin-top: 6px; }
      .toggle { display: flex; align-items: center; gap: 8px; border: none; background: none; padding: 6px 0; text-align: left; color: var(--fg); font-size: .88em; }
      .toggle ha-icon { --mdc-icon-size: 18px; color: var(--mut); }
      .toggle span { flex: 1; }
      .toggle .sw { width: 36px; height: 20px; border-radius: 10px; background: var(--line); position: relative; transition: background .2s; }
      .toggle .sw::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--mut); transition: all .2s; }
      .toggle.active .sw { background: linear-gradient(90deg, var(--a1), var(--a2)); }
      .toggle.active .sw::after { left: 18px; background: var(--on); }
      .toggle.active ha-icon { color: var(--a1); }
      .seg { display: flex; flex-wrap: wrap; gap: 4px; }
      .seg button { flex: 1 0 auto; border: 1px solid var(--line); background: var(--sec); border-radius: 9px; padding: 6px 8px; font-size: .82em; color: var(--fg); }
      .seg button.active { background: linear-gradient(135deg, var(--a1), var(--a2)); color: var(--on); border-color: transparent; font-weight: 600; }
      .foot { display: flex; justify-content: flex-end; margin-top: 4px; }

      .zone { display: flex; flex-direction: column; gap: 10px; }
      .zone-head { display: flex; align-items: center; gap: 10px; }
      .zone-name { flex: 1; font-weight: 600; cursor: pointer; display: flex; flex-direction: column; color: var(--hi); }
      select, .raw input { width: 100%; box-sizing: border-box; padding: 9px 10px; border-radius: 10px; border: 1px solid var(--line);
        background: var(--field); color: var(--fg); font: inherit; }
      .raw-row { display: flex; gap: 8px; }
      .raw input { font-family: ui-monospace, Consolas, monospace; text-transform: uppercase; }
      .raw input::placeholder { text-transform: none; color: var(--mut); }
      .reply { display: block; margin-top: 8px; font-size: .78em; color: var(--mut); word-break: break-all; }

      .hint { font-size: .8em; color: var(--mut); margin-top: 6px; }
      .hint.box { display: flex; gap: 8px; align-items: flex-start; padding: 10px 12px; border-radius: 12px; background: var(--tile); border: 1px dashed var(--line); margin: 0; }
      .warn { display: flex; align-items: center; gap: 8px; color: var(--warn); }
      .warn.small { font-size: .8em; margin-top: 8px; }
      .spin, .spin ha-icon { animation: spin 1s linear infinite; }
      @keyframes spin { to { transform: rotate(360deg); } }
      @media (prefers-reduced-motion: reduce) { .tab-body.in, .spin, .spin ha-icon { animation: none; } }
    `;
  }
}

/* ---------- Visual editor ---------- */
class BragiReceiverCardEditor extends HTMLElement {
  setConfig(config) { this._config = { ...config }; this._render(); }
  set hass(h) { this._hass = h; if (this._form) this._form.hass = h; else this._render(); }

  _render() {
    if (!this._hass || !this._config) return;
    const de = (this._config.language === "de") || (this._config.language !== "en" && (this._hass.language || "").startsWith("de"));
    const L = (d, e) => (de ? d : e);
    const opt = (v, d, e) => ({ value: v, label: L(d, e) });
    if (!this._form) {
      this._form = document.createElement("ha-form");
      const labels = {
        entity: L("Receiver (Onkyo-Integration)", "Receiver (Onkyo integration)"),
        media_entity: L("Medien-Entität (optional – Cover, Titel, Wiedergabe)", "Media entity (optional – artwork, title, playback)"),
        zone2_entity: L("Zone 2 (optional)", "Zone 2 (optional)"),
        name: L("Titel", "Title"),
        theme: L("Design", "Theme"),
        language: L("Sprache", "Language"),
        accent_color: L("Akzentfarbe 1 (optional)", "Accent colour 1 (optional)"),
        accent_color_2: L("Akzentfarbe 2 (optional)", "Accent colour 2 (optional)"),
        min_volume: L("Min. Lautstärke %", "Min volume %"),
        max_volume: L("Max. Lautstärke %", "Max volume %"),
        volume_step: L("Schrittweite %", "Step %"),
        default_volume: L("Standard-Lautstärke %", "Default volume %"),
        hold_repeat: L("+/− gedrückt halten wiederholt", "Hold +/− to repeat"),
        tabs: L("Reiter (Reihenfolge)", "Tabs (order)"),
        default_tab: L("Start-Reiter", "Start tab"),
        show_header: L("Kopfzeile", "Header"),
        show_media: L("Medien & Cover", "Media & artwork"),
        show_volume: L("Lautstärke", "Volume"),
        show_tabs: L("Reiter", "Tabs"),
        show_artwork_background: L("Cover als Hintergrund", "Artwork as background"),
        show_quickstart: L("Schnellstart mit Quelle (wenn aus)", "Quick start with source (when off)"),
        show_hdmi: L("HDMI-Ausgangswahl", "HDMI output selector"),
        show_raw: L("eISCP-Befehlsfeld (Extras)", "eISCP command field (Extras)"),
        compact: L("Kompakt", "Compact"),
        eiscp_host: L("Receiver-IP für eISCP (optional)", "Receiver IP for eISCP (optional)"),
        eiscp_service: L("eISCP-Dienst", "eISCP service"),
        eiscp_refresh: L("eISCP-Aktualisierung (s)", "eISCP refresh (s)"),
      };
      this._form.computeLabel = (s) => labels[s.name] || s.title || s.name;
      this._form.addEventListener("value-changed", (e) => {
        const cfg = { ...this._config, ...e.detail.value };
        for (const k of ["media_entity", "zone2_entity", "accent_color", "accent_color_2", "name", "eiscp_host"]) if (!cfg[k] || (Array.isArray(cfg[k]) && !cfg[k].length)) delete cfg[k];
        // keep the YAML short: drop values that equal the defaults
        for (const [k, d] of Object.entries(BRAGI_DEFAULTS)) if (k in cfg && JSON.stringify(cfg[k]) === JSON.stringify(d)) delete cfg[k];
        this._config = cfg;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: cfg }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    const tabOpts = [
      opt("sources", "Quellen", "Sources"), opt("sound", "Klang", "Sound"), opt("radio", "Radio", "Radio"), opt("receiver", "Receiver", "Receiver"),
      opt("info", "Info", "Info"), opt("zone2", "Zone 2", "Zone 2"), opt("extras", "Extras", "Extras"),
    ];
    this._form.hass = this._hass;
    this._form.data = { ...BRAGI_DEFAULTS, ...this._config };
    this._form.schema = [
      { name: "entity", required: true, selector: { entity: { domain: "media_player" } } },
      { name: "media_entity", selector: { entity: { domain: "media_player" } } },
      { name: "zone2_entity", selector: { entity: { domain: "media_player" } } },
      { name: "name", selector: { text: {} } },
      { type: "expandable", name: "", title: L("Aussehen", "Appearance"), schema: [
        { type: "grid", name: "", schema: [
          { name: "theme", selector: { select: { mode: "dropdown", options: [
            opt("gold", "Bragi Gold", "Bragi Gold"), opt("aurora", "Nordlicht", "Aurora"), opt("ember", "Glut", "Ember"),
            opt("inferno", "Inferno", "Inferno"), opt("muspel", "Muspelheim", "Muspelheim"),
            opt("frost", "Frost (hell)", "Frost (light)"), opt("glacier", "Frost (blau)", "Frost (blue)"), opt("midnight", "Midnight (schlicht)", "Midnight (minimal)"),
            opt("auto", "Automatisch (HA-Theme)", "Automatic (HA theme)"), opt("dark", "Dunkel", "Dark"), opt("light", "Hell", "Light"),
          ] } } },
          { name: "language", selector: { select: { mode: "dropdown", options: [opt("auto", "Automatisch", "Automatic"), { value: "de", label: "Deutsch" }, { value: "en", label: "English" }] } } },
          { name: "accent_color", selector: { color_rgb: {} } },
          { name: "accent_color_2", selector: { color_rgb: {} } },
        ] },
        { type: "grid", name: "", schema: [
          { name: "show_header", selector: { boolean: {} } },
          { name: "show_media", selector: { boolean: {} } },
          { name: "show_volume", selector: { boolean: {} } },
          { name: "show_tabs", selector: { boolean: {} } },
          { name: "show_artwork_background", selector: { boolean: {} } },
          { name: "show_quickstart", selector: { boolean: {} } },
          { name: "show_hdmi", selector: { boolean: {} } },
          { name: "compact", selector: { boolean: {} } },
        ] },
      ] },
      { type: "expandable", name: "", title: L("Lautstärke", "Volume"), schema: [
        { type: "grid", name: "", schema: [
          { name: "min_volume", selector: { number: { min: 0, max: 100, mode: "box", unit_of_measurement: "%" } } },
          { name: "max_volume", selector: { number: { min: 1, max: 100, mode: "box", unit_of_measurement: "%" } } },
          { name: "volume_step", selector: { number: { min: 1, max: 20, mode: "box", unit_of_measurement: "%" } } },
          { name: "default_volume", selector: { number: { min: 0, max: 100, mode: "box", unit_of_measurement: "%" } } },
        ] },
        { name: "hold_repeat", selector: { boolean: {} } },
      ] },
      { type: "expandable", name: "", title: L("Reiter", "Tabs"), schema: [
        { name: "tabs", selector: { select: { multiple: true, reorder: true, mode: "list", options: tabOpts } } },
        { name: "default_tab", selector: { select: { mode: "dropdown", options: tabOpts } } },
      ] },
      { type: "expandable", name: "", title: L("Erweiterte Receiver-Steuerung (eISCP)", "Advanced receiver control (eISCP)"), schema: [
        { name: "eiscp_host", selector: { text: {} } },
        { type: "grid", name: "", schema: [
          { name: "eiscp_service", selector: { text: {} } },
          { name: "eiscp_refresh", selector: { number: { min: 5, max: 600, mode: "box", unit_of_measurement: "s" } } },
        ] },
        { name: "show_raw", selector: { boolean: {} } },
      ] },
    ];
  }
}

if (!customElements.get("bragi-receiver-card")) customElements.define("bragi-receiver-card", BragiReceiverCard);
if (!customElements.get("bragi-receiver-card-editor")) customElements.define("bragi-receiver-card-editor", BragiReceiverCardEditor);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "bragi-receiver-card")) {
  window.customCards.push({
    type: "bragi-receiver-card",
    name: "Bragi Receiver Card",
    description: "Full control for Onkyo / Integra / Pioneer receivers – sources, listening modes, tone, speakers, tuner, zone 2 and more",
    preview: true,
    documentationURL: "https://github.com/muhkuh666/muhkuh666-Bragi-Receiver-Card",
  });
}
console.info(`%c BRAGI-RECEIVER-CARD %c v${BRAGI_VERSION} `, "color:#1d140c;background:#ffb938;font-weight:700", "color:#ffb938;background:#1d140c");
