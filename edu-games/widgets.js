/**
 * widgets.js
 * Liquid Glass OS-Style Widget Hub (Open-Meteo Weather, Clock, Battery, Enhanced Focus Timer, Music Player, Upgraded Mini-Games Arcade, Notes)
 * Usage:
 *   Full Hub:     window.LiquidGlassWidgets.mount(document.getElementById('your-container'), { theme: 'dark', blur: 18, opacity: 0.16 });
 *   Single Card:  window.LiquidGlassWidgets.mountSingle(document.getElementById('card-slot'), 'games');
 *   widgetKey:    'clock' | 'weather' | 'battery' | 'focus' | 'music' | 'games' | 'notes'
 */
(function () {
  const DEFAULT_COORDS = { lat: 39.0912, lng: -84.8500, city: 'Lawrenceburg, IN' };

  const WIDGET_TRACKS = [
    {
      title: 'Restoration',
      subtitle: 'Ambient Synth Suite',
      file: 'Restoration.mp3',
      accent: '#38bdf8'
    },
    {
      title: 'SOLARIS',
      subtitle: 'Deep Space Electronic',
      file: 'SOLARIS.mp3',
      accent: '#fa1e4e'
    },
    {
      title: 'Wet Hands (Orchestral)',
      subtitle: 'Orchestral Arrangement',
      file: 'wet_hands_orchestral.mp3',
      accent: '#22c55e'
    },
    {
      title: 'Sweden (Orchestral)',
      subtitle: 'Orchestral Arrangement',
      file: 'sweden_orchestral.mp3',
      accent: '#a855f7'
    },
    {
      title: 'Mice on Venus (Orchestral)',
      subtitle: 'Orchestral Arrangement',
      file: 'mice_on_venus_orchestral.mp3',
      accent: '#f59e0b'
    }
  ];

  const MUSIC_BASE_PATHS = [
    'Assets/MUSIC/',
    'assets/music/',
    'edu-games/Assets/MUSIC/',
    'edu-games/assets/music/',
    'Vritinumum-main/Assets/MUSIC/'
  ];

  const WEATHER_CODES = {
    0: { label: 'Clear Sky', icon: '☀️' },
    1: { label: 'Mainly Clear', icon: '🌤️' },
    2: { label: 'Partly Cloudy', icon: '⛅' },
    3: { label: 'Overcast', icon: '☁️' },
    45: { label: 'Foggy', icon: '🌫️' },
    48: { label: 'Rime Fog', icon: '🌫️' },
    51: { label: 'Light Drizzle', icon: '🌦️' },
    53: { label: 'Drizzle', icon: '🌦️' },
    55: { label: 'Heavy Drizzle', icon: '🌧️' },
    61: { label: 'Light Rain', icon: '🌧️' },
    63: { label: 'Moderate Rain', icon: '🌧️' },
    65: { label: 'Heavy Rain', icon: '⛈️' },
    71: { label: 'Light Snow', icon: '🌨️' },
    73: { label: 'Snowfall', icon: '❄️' },
    75: { label: 'Heavy Snow', icon: '❄️' },
    80: { label: 'Rain Showers', icon: '🌦️' },
    81: { label: 'Heavy Showers', icon: '⛈️' },
    95: { label: 'Thunderstorm', icon: '⚡' },
    96: { label: 'Thunderstorm & Hail', icon: '⛈️' }
  };

  function injectStyles() {
    if (document.getElementById('lgw-styles')) return;
    const style = document.createElement('style');
    style.id = 'lgw-styles';
    style.textContent = `
      .lgw-hub {
        --lgw-blur: 18px;
        --lgw-tint: rgba(255, 255, 255, 0.14);
        --lgw-tint-hover: rgba(255, 255, 255, 0.20);
        --lgw-border: rgba(255, 255, 255, 0.34);
        --lgw-highlight: rgba(255, 255, 255, 0.55);
        --lgw-shadow: 0 20px 45px rgba(0, 0, 0, 0.28);
        --lgw-text: #ffffff;
        --lgw-subtext: rgba(255, 255, 255, 0.76);
        --lgw-accent: #38bdf8;
        --lgw-radius: 26px;

        position: relative;
        width: 100%;
        padding: 20px;
        box-sizing: border-box;
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif;
        color: var(--lgw-text);
      }

      /* Liquid Glass Surface + Specular Rim + Refraction Sheen */
      .lgw-glass {
        position: relative;
        background: linear-gradient(
          135deg,
          rgba(255, 255, 255, 0.24) 0%,
          var(--lgw-tint) 48%,
          rgba(255, 255, 255, 0.06) 100%
        );
        backdrop-filter: blur(var(--lgw-blur)) saturate(185%) contrast(106%);
        -webkit-backdrop-filter: blur(var(--lgw-blur)) saturate(185%) contrast(106%);
        border: 1px solid var(--lgw-border);
        border-radius: var(--lgw-radius);
        box-shadow:
          var(--lgw-shadow),
          inset 0 1.5px 1px var(--lgw-highlight),
          inset 0 -1.5px 2px rgba(0, 0, 0, 0.18);
        overflow: hidden;
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease, border-color 0.22s ease;
      }

      .lgw-glass::before {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: radial-gradient(
          circle at var(--mx, 20%) var(--my, 15%),
          rgba(255, 255, 255, 0.32) 0%,
          rgba(255, 255, 255, 0.06) 38%,
          transparent 70%
        );
        pointer-events: none;
        opacity: 0.85;
        transition: opacity 0.2s ease;
      }

      .lgw-glass:hover {
        transform: translateY(-2px);
        border-color: rgba(255, 255, 255, 0.52);
      }

      /* Top Glass Control Dock */
      .lgw-dock {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 18px;
        margin-bottom: 18px;
        border-radius: 999px;
      }

      .lgw-dock-group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
      }

      .lgw-pill-btn {
        background: rgba(255, 255, 255, 0.16);
        border: 1px solid rgba(255, 255, 255, 0.28);
        color: #fff;
        font-size: 0.74rem;
        font-weight: 700;
        padding: 5px 10px;
        border-radius: 999px;
        cursor: pointer;
        backdrop-filter: blur(8px);
        transition: all 0.15s ease;
      }
      .lgw-pill-btn:hover { background: rgba(255, 255, 255, 0.28); }
      .lgw-pill-btn.active {
        background: rgba(255, 255, 255, 0.92);
        color: #0f172a;
      }

      .lgw-slider-inline {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.74rem;
        font-weight: 700;
        color: var(--lgw-subtext);
      }
      .lgw-slider-inline input[type="range"] {
        width: 78px;
        accent-color: #38bdf8;
        cursor: pointer;
      }

      /* Bento Grid */
      .lgw-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(295px, 1fr));
        gap: 18px;
        align-items: stretch;
      }

      .lgw-card {
        padding: 20px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        min-height: 245px;
      }

      .lgw-card-hdr {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 10px;
        z-index: 1;
        flex-wrap: wrap;
      }

      .lgw-badge {
        font-size: 0.7rem;
        font-weight: 800;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--lgw-subtext);
        display: flex;
        align-items: center;
        gap: 6px;
      }

      /* Clock Widget */
      .lgw-time-big {
        font-size: 2.75rem;
        font-weight: 800;
        letter-spacing: -0.03em;
        line-height: 1.05;
        font-variant-numeric: tabular-nums;
      }
      .lgw-date-sub {
        font-size: 0.88rem;
        color: var(--lgw-subtext);
        margin-top: 4px;
        font-weight: 600;
      }

      /* Weather Widget (Open-Meteo) */
      .lgw-weather-main {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .lgw-temp-big {
        font-size: 2.8rem;
        font-weight: 800;
        letter-spacing: -0.03em;
        line-height: 1;
      }
      .lgw-weather-icon {
        font-size: 2.9rem;
        filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.25));
      }
      .lgw-forecast-strip {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1px solid rgba(255, 255, 255, 0.18);
        text-align: center;
      }
      .lgw-fc-item {
        background: rgba(255, 255, 255, 0.08);
        border-radius: 14px;
        padding: 6px 4px;
        font-size: 0.74rem;
      }
      .lgw-city-form {
        display: flex;
        gap: 6px;
        margin-top: 10px;
      }
      .lgw-input {
        flex: 1;
        background: rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.26);
        border-radius: 12px;
        padding: 6px 10px;
        color: #fff;
        font-size: 0.78rem;
        outline: none;
      }
      .lgw-input::placeholder { color: rgba(255, 255, 255, 0.55); }

      /* Battery & System Telemetry */
      .lgw-bat-ring-wrap {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .lgw-bat-ring {
        width: 78px;
        height: 78px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: conic-gradient(#4ade80 calc(var(--pct, 85) * 1%), rgba(255,255,255,0.14) 0);
        position: relative;
        flex-shrink: 0;
      }
      .lgw-bat-ring::after {
        content: "";
        position: absolute;
        inset: 8px;
        border-radius: 50%;
        background: rgba(15, 23, 42, 0.55);
        backdrop-filter: blur(8px);
      }
      .lgw-bat-pct {
        position: relative;
        z-index: 1;
        font-size: 0.98rem;
        font-weight: 800;
      }
      .lgw-stat-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 12px;
      }
      .lgw-stat-chip {
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 10px;
        padding: 3px 8px;
        font-size: 0.7rem;
        font-weight: 700;
      }

      /* Enhanced Focus / Pomodoro Timer */
      .lgw-timer-ring-box {
        position: relative;
        width: 146px;
        height: 146px;
        margin: 2px auto 10px;
        display: grid;
        place-items: center;
      }
      .lgw-timer-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        transform: rotate(-90deg);
      }
      .lgw-timer-track {
        fill: none;
        stroke: rgba(255, 255, 255, 0.15);
        stroke-width: 8;
      }
      .lgw-timer-prog {
        fill: none;
        stroke: var(--timer-color, #38bdf8);
        stroke-width: 8;
        stroke-linecap: round;
        transition: stroke-dashoffset 0.35s linear, stroke 0.25s ease;
      }
      .lgw-timer-center {
        position: relative;
        z-index: 1;
        text-align: center;
      }
      .lgw-timer-display {
        font-size: 1.85rem;
        font-weight: 900;
        letter-spacing: 0.01em;
        font-variant-numeric: tabular-nums;
        line-height: 1.05;
      }
      .lgw-timer-mode-lbl {
        font-size: 0.66rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.07em;
        color: var(--lgw-subtext);
        margin-top: 3px;
      }
      .lgw-timer-custom-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        margin-bottom: 10px;
      }
      .lgw-timer-num {
        width: 50px;
        background: rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.28);
        border-radius: 10px;
        padding: 4px 6px;
        color: #fff;
        font-size: 0.78rem;
        font-weight: 800;
        text-align: center;
        outline: none;
      }
      .lgw-btn-row {
        display: flex;
        justify-content: center;
        gap: 7px;
        flex-wrap: wrap;
      }

      /* Music Player Widget */
      .lgw-music-now {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: rgba(15, 23, 42, 0.34);
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 16px;
        padding: 10px 12px;
      }
      .lgw-music-disc {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        background: conic-gradient(from 45deg, var(--m-accent, #38bdf8), #0f172a, var(--m-accent, #38bdf8));
        border: 2px solid rgba(255, 255, 255, 0.45);
        display: grid;
        place-items: center;
        flex-shrink: 0;
        font-size: 0.95rem;
      }
      .lgw-music-disc.spinning {
        animation: lgwSpinDisc 6s linear infinite;
      }
      @keyframes lgwSpinDisc {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      .lgw-music-range {
        width: 100%;
        height: 5px;
        border-radius: 999px;
        accent-color: var(--m-accent, #38bdf8);
        cursor: pointer;
      }
      .lgw-music-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
        max-height: 92px;
        overflow-y: auto;
        margin-top: 6px;
      }
      .lgw-music-track-btn {
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid transparent;
        border-radius: 10px;
        padding: 5px 9px;
        color: rgba(255, 255, 255, 0.85);
        font-size: 0.74rem;
        font-weight: 700;
        cursor: pointer;
        text-align: left;
      }
      .lgw-music-track-btn:hover {
        background: rgba(255, 255, 255, 0.18);
      }
      .lgw-music-track-btn.active {
        background: rgba(255, 255, 255, 0.22);
        border-color: var(--m-accent, #38bdf8);
        color: #fff;
      }

      /* Quick Glass Scratchpad */
      .lgw-notes-area {
        width: 100%;
        flex: 1;
        min-height: 115px;
        resize: none;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 16px;
        padding: 10px 12px;
        color: #fff;
        font-size: 0.84rem;
        line-height: 1.45;
        outline: none;
        box-sizing: border-box;
      }
      .lgw-notes-area::placeholder { color: rgba(255, 255, 255, 0.5); }

      /* Upgraded Mini-Games Arcade */
      .lgw-arcade-tabs {
        display: flex;
        gap: 4px;
        flex-wrap: wrap;
        margin-bottom: 8px;
      }
      .lgw-game-stage {
        background: rgba(11, 17, 32, 0.48);
        border: 1px solid rgba(255, 255, 255, 0.22);
        border-radius: 18px;
        padding: 12px;
        min-height: 205px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;
      }
      .lgw-shake {
        animation: lgwArcadeShake 0.24s ease-in-out;
      }
      @keyframes lgwArcadeShake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
      }
      .lgw-float-pop {
        position: absolute;
        font-weight: 900;
        font-size: 0.85rem;
        pointer-events: none;
        animation: lgwFloatUp 0.65s ease-out forwards;
        z-index: 5;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.65);
      }
      @keyframes lgwFloatUp {
        0% { opacity: 1; transform: translateY(0) scale(0.9); }
        100% { opacity: 0; transform: translateY(-28px) scale(1.18); }
      }

      /* Tic-Tac-Toe */
      .lgw-ttt-grid {
        display: grid;
        grid-template-columns: repeat(3, 52px);
        gap: 6px;
      }
      .lgw-ttt-cell {
        width: 52px;
        height: 52px;
        border-radius: 14px;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(255, 255, 255, 0.12);
        color: #fff;
        font-size: 1.35rem;
        font-weight: 900;
        cursor: pointer;
        transition: background 0.15s ease, transform 0.12s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .lgw-ttt-cell:hover { background: rgba(255, 255, 255, 0.26); transform: scale(1.06); }
      .lgw-ttt-cell.win-cell {
        background: rgba(56, 189, 248, 0.42);
        border-color: #38bdf8;
        box-shadow: 0 0 14px rgba(56, 189, 248, 0.6);
        transform: scale(1.07);
      }

      /* Reflex Pad */
      .lgw-reaction-pad {
        width: 100%;
        height: 152px;
        border-radius: 16px;
        border: 1px solid rgba(255, 255, 255, 0.3);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-weight: 800;
        font-size: 1rem;
        user-select: none;
        text-align: center;
        padding: 10px;
        box-sizing: border-box;
        transition: background 0.12s ease, transform 0.1s ease;
      }
      .lgw-reaction-pad:active { transform: scale(0.98); }

      /* Neon Simon Pads */
      .lgw-simon-grid {
        display: grid;
        grid-template-columns: repeat(2, 74px);
        gap: 8px;
      }
      .lgw-simon-pad {
        width: 74px;
        height: 60px;
        border-radius: 14px;
        border: 1.5px solid rgba(255, 255, 255, 0.35);
        cursor: pointer;
        opacity: 0.62;
        transition: opacity 0.12s ease, transform 0.12s ease, box-shadow 0.12s ease;
      }
      .lgw-simon-pad.lit, .lgw-simon-pad:active {
        opacity: 1;
        transform: scale(1.06);
        box-shadow: 0 0 18px currentColor;
      }
    `;
    document.head.appendChild(style);
  }

  // Synthesized Arcade Audio Engine (Chimes, Pops, Combos, Simon Tones)
  const ArcadeSFX = {
    enabled: true,
    ctx: null,
    getCtx() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },
    tone(freq, dur = 0.12, type = 'sine', vol = 0.12, delay = 0) {
      try {
        const ctx = this.getCtx();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + delay + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + dur + 0.02);
      } catch (e) {}
    },
    pop(combo = 1) {
      const pitch = Math.min(1100, 420 + combo * 55);
      this.tone(pitch, 0.11, 'triangle', 0.14);
    },
    gold() {
      this.tone(660, 0.1, 'sine', 0.14, 0);
      this.tone(880, 0.12, 'sine', 0.15, 0.06);
      this.tone(1320, 0.18, 'triangle', 0.15, 0.12);
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.tone(f, 0.24, 'triangle', 0.14, i * 0.08);
      });
    },
    buzz() {
      this.tone(150, 0.22, 'sawtooth', 0.11, 0);
      this.tone(115, 0.24, 'sawtooth', 0.11, 0.08);
    }
  };

  function playGlassChime() {
    ArcadeSFX.win();
  }

  window.LiquidGlassWidgets = {
    mount(container, options = {}) {
      if (!container) return;
      injectStyles();

      const state = {
        blur: options.blur ?? 18,
        tintOpacity: options.opacity ?? 0.14,
        unit: 'F',
        coords: { ...DEFAULT_COORDS },
        timerMode: 'focus',
        timerSec: 25 * 60,
        timerTotal: 25 * 60,
        timerRunning: false,
        sessionsDone: 0,
        activeGame: 'orb',
        arcadeXP: 0
      };

      const CIRCUMFERENCE = 2 * Math.PI * 62;

      container.innerHTML = `
        <div class="lgw-hub" id="lgw-hub">
          <!-- Liquid Glass Refraction Control Dock -->
          <div class="lgw-glass lgw-dock">
            <div class="lgw-dock-group">
              <span style="font-weight:900; font-size:0.9rem; letter-spacing:-0.01em;">💧 Liquid Glass Widgets</span>
              <span class="lgw-stat-chip" id="lgw-net-status">● Online</span>
            </div>

            <div class="lgw-dock-group">
              <label class="lgw-slider-inline" title="Adjust Liquid Glass Backdrop Blur">
                <span>Blur</span>
                <input type="range" id="lgw-blur-slider" min="4" max="34" value="${state.blur}" />
              </label>

              <label class="lgw-slider-inline" title="Adjust Glass Frost Tint">
                <span>Frost</span>
                <input type="range" id="lgw-frost-slider" min="4" max="38" value="${Math.round(state.tintOpacity * 100)}" />
              </label>

              <button type="button" class="lgw-pill-btn active" id="lgw-unit-btn">°F / °C</button>
              <button type="button" class="lgw-pill-btn" id="lgw-geo-btn" title="Use Live GPS Location">📍 GPS</button>
            </div>
          </div>

          <!-- Responsive Liquid Glass Bento Grid -->
          <div class="lgw-grid">
            <!-- 1. Live Clock & World Time Widget -->
            <div class="lgw-glass lgw-card" data-widget="clock">
              <div class="lgw-card-hdr">
                <span class="lgw-badge">🕒 Live Time</span>
                <span class="lgw-stat-chip" id="lgw-tz-badge">Local</span>
              </div>
              <div>
                <div class="lgw-time-big" id="lgw-clock-time">--:--:--</div>
                <div class="lgw-date-sub" id="lgw-clock-date">Loading date...</div>
              </div>
              <div class="lgw-stat-pills" id="lgw-world-clocks"></div>
            </div>

            <!-- 2. Open-Meteo Live Weather Widget -->
            <div class="lgw-glass lgw-card" data-widget="weather">
              <div class="lgw-card-hdr">
                <span class="lgw-badge">🌦️ Open-Meteo Weather</span>
                <span class="lgw-stat-chip" id="lgw-weather-city">${state.coords.city}</span>
              </div>

              <div class="lgw-weather-main">
                <div>
                  <div class="lgw-temp-big" id="lgw-weather-temp">--°</div>
                  <div class="lgw-date-sub" id="lgw-weather-desc">Fetching live forecast...</div>
                </div>
                <div class="lgw-weather-icon" id="lgw-weather-icon">⛅</div>
              </div>

              <div class="lgw-stat-pills" id="lgw-weather-meta">
                <span class="lgw-stat-chip">💨 Wind: --</span>
                <span class="lgw-stat-chip">💧 Humidity: --%</span>
              </div>

              <div class="lgw-forecast-strip" id="lgw-forecast-strip"></div>

              <form class="lgw-city-form" id="lgw-city-form">
                <input class="lgw-input" id="lgw-city-input" placeholder="Search city (e.g. Tokyo, NYC)..." />
                <button type="submit" class="lgw-pill-btn">Go</button>
              </form>
            </div>

            <!-- 3. Battery & Device Telemetry Widget -->
            <div class="lgw-glass lgw-card" data-widget="battery">
              <div class="lgw-card-hdr">
                <span class="lgw-badge">🔋 Battery & Device</span>
                <span class="lgw-stat-chip" id="lgw-bat-state">Checking...</span>
              </div>

              <div class="lgw-bat-ring-wrap">
                <div class="lgw-bat-ring" id="lgw-bat-ring" style="--pct: 85;">
                  <span class="lgw-bat-pct" id="lgw-bat-pct">--%</span>
                </div>
                <div>
                  <div style="font-weight:800; font-size:0.98rem;" id="lgw-bat-headline">Power Telemetry</div>
                  <div style="font-size:0.78rem; color:var(--lgw-subtext); margin-top:3px;" id="lgw-bat-sub">
                    Reading hardware sensor...
                  </div>
                </div>
              </div>

              <div class="lgw-stat-pills" id="lgw-device-pills"></div>
            </div>

            <!-- 4. Upgraded Focus & Countdown Timer Widget -->
            <div class="lgw-glass lgw-card" data-widget="focus" id="lgw-timer-card">
              <div class="lgw-card-hdr">
                <span class="lgw-badge">⏱️ Focus Timer</span>
                <div style="display:flex; gap:4px; align-items:center;">
                  <button type="button" class="lgw-pill-btn active" id="lgw-mode-focus">Focus</button>
                  <button type="button" class="lgw-pill-btn" id="lgw-mode-break">Break</button>
                  <span class="lgw-stat-chip" id="lgw-sessions-badge" title="Completed Sessions">★ 0</span>
                </div>
              </div>

              <div class="lgw-timer-ring-box">
                <svg class="lgw-timer-svg" viewBox="0 0 140 140">
                  <circle class="lgw-timer-track" cx="70" cy="70" r="62"></circle>
                  <circle
                    class="lgw-timer-prog"
                    id="lgw-timer-ring-prog"
                    cx="70"
                    cy="70"
                    r="62"
                    stroke-dasharray="${CIRCUMFERENCE.toFixed(2)}"
                    stroke-dashoffset="0"
                  ></circle>
                </svg>
                <div class="lgw-timer-center">
                  <div class="lgw-timer-display" id="lgw-timer-display">25:00</div>
                  <div class="lgw-timer-mode-lbl" id="lgw-timer-status">Ready</div>
                </div>
              </div>

              <div class="lgw-timer-custom-row">
                <button type="button" class="lgw-pill-btn" data-preset-min="5">5m</button>
                <button type="button" class="lgw-pill-btn" data-preset-min="15">15m</button>
                <button type="button" class="lgw-pill-btn" data-preset-min="25">25m</button>
                <input type="number" id="lgw-custom-min" class="lgw-timer-num" min="1" max="180" value="25" title="Custom Minutes" />
                <button type="button" class="lgw-pill-btn" id="lgw-set-custom-btn">Set</button>
              </div>

              <div class="lgw-btn-row">
                <button type="button" class="lgw-pill-btn active" id="lgw-timer-toggle">▶ Start</button>
                <button type="button" class="lgw-pill-btn" id="lgw-timer-add1">+1m</button>
                <button type="button" class="lgw-pill-btn" id="lgw-timer-add5">+5m</button>
                <button type="button" class="lgw-pill-btn" id="lgw-timer-reset">↺ Reset</button>
              </div>
            </div>

            <!-- 5. Liquid Glass Music Player Widget -->
            <div class="lgw-glass lgw-card" data-widget="music" id="lgw-music-card">
              <div class="lgw-card-hdr">
                <span class="lgw-badge">🎧 Soundtrack</span>
                <div style="display:flex; gap:4px; align-items:center;">
                  <button type="button" class="lgw-pill-btn" id="lgw-m-shuffle" title="Shuffle">🔀</button>
                  <button type="button" class="lgw-pill-btn active" id="lgw-m-loop" title="Loop Playlist">🔁</button>
                </div>
              </div>

              <div class="lgw-music-now">
                <div class="lgw-music-disc" id="lgw-m-disc">🎵</div>
                <div style="flex:1; min-width:0;">
                  <div id="lgw-m-title" style="font-weight:800; font-size:0.9rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Restoration</div>
                  <div id="lgw-m-sub" style="font-size:0.72rem; color:var(--lgw-subtext);">Ambient Synth Suite</div>
                </div>
              </div>

              <div style="margin: 8px 0 4px;">
                <input type="range" id="lgw-m-seek" class="lgw-music-range" min="0" max="100" value="0" step="0.1" />
                <div style="display:flex; justify-content:space-between; font-size:0.68rem; color:var(--lgw-subtext); font-variant-numeric:tabular-nums; margin-top:2px;">
                  <span id="lgw-m-cur">0:00</span>
                  <span id="lgw-m-dur">0:00</span>
                </div>
              </div>

              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                <div style="display:flex; gap:6px; align-items:center;">
                  <button type="button" class="lgw-pill-btn" id="lgw-m-prev" title="Previous">⏮</button>
                  <button type="button" class="lgw-pill-btn active" id="lgw-m-play" style="padding:5px 14px;">▶ Play</button>
                  <button type="button" class="lgw-pill-btn" id="lgw-m-next" title="Next">⏭</button>
                </div>
                <div style="display:flex; align-items:center; gap:5px; width:86px;">
                  <span id="lgw-m-vol-icon" style="font-size:0.78rem;">🔊</span>
                  <input type="range" id="lgw-m-vol" class="lgw-music-range" min="0" max="1" step="0.02" value="0.75" />
                </div>
              </div>

              <div class="lgw-music-list" id="lgw-m-list">
                ${WIDGET_TRACKS.map(
                  (tr, idx) => `
                  <button type="button" class="lgw-music-track-btn ${idx === 0 ? 'active' : ''}" data-m-idx="${idx}">
                    <span>${idx + 1}. ${tr.title}</span>
                    <span style="font-size:0.65rem; opacity:0.75;">MP3</span>
                  </button>
                `
                ).join('')}
              </div>
            </div>

            <!-- 6. Upgraded Liquid Glass Mini-Games Arcade -->
            <div class="lgw-glass lgw-card" data-widget="games">
              <div class="lgw-card-hdr">
                <span class="lgw-badge">🎮 Arcade</span>
                <div style="display:flex; gap:4px; align-items:center;">
                  <span class="lgw-stat-chip" id="lgw-arcade-xp" style="color:#fde047;">Lv.1 • 0 XP</span>
                  <button type="button" class="lgw-pill-btn active" id="lgw-arcade-sfx" title="Toggle Arcade Sound">🔊 SFX</button>
                </div>
              </div>

              <div class="lgw-arcade-tabs">
                <button type="button" class="lgw-pill-btn active" data-game="orb">🫧 Orb Frenzy</button>
                <button type="button" class="lgw-pill-btn" data-game="reaction">⚡ Reflex</button>
                <button type="button" class="lgw-pill-btn" data-game="ttt">⭕ Tic-Tac-Toe</button>
                <button type="button" class="lgw-pill-btn" data-game="simon">🧠 Simon</button>
              </div>

              <div class="lgw-game-stage" id="lgw-game-stage"></div>
            </div>

            <!-- 7. Frosted Scratchpad Notes Widget -->
            <div class="lgw-glass lgw-card" data-widget="notes">
              <div class="lgw-card-hdr">
                <span class="lgw-badge">📝 Glass Notes</span>
                <button type="button" class="lgw-pill-btn" id="lgw-notes-clear">Clear</button>
              </div>
              <textarea
                class="lgw-notes-area"
                id="lgw-notes-area"
                placeholder="Type quick notes here — auto-saved to your browser..."
              ></textarea>
            </div>
          </div>
        </div>
      `;

      const hub = container.querySelector('#lgw-hub');

      // Specular mouse refraction tracking across all glass widgets
      hub.addEventListener('pointermove', (e) => {
        const cards = hub.querySelectorAll('.lgw-glass');
        cards.forEach((card) => {
          const rect = card.getBoundingClientRect();
          const mx = ((e.clientX - rect.left) / rect.width) * 100;
          const my = ((e.clientY - rect.top) / rect.height) * 100;
          card.style.setProperty('--mx', `${mx.toFixed(1)}%`);
          card.style.setProperty('--my', `${my.toFixed(1)}%`);
        });
      });

      // Blur & Frost controls
      const blurSlider = container.querySelector('#lgw-blur-slider');
      const frostSlider = container.querySelector('#lgw-frost-slider');
      blurSlider.addEventListener('input', () => {
        hub.style.setProperty('--lgw-blur', `${blurSlider.value}px`);
      });
      frostSlider.addEventListener('input', () => {
        const op = Number(frostSlider.value) / 100;
        hub.style.setProperty('--lgw-tint', `rgba(255, 255, 255, ${op})`);
      });

      // 1. CLOCK & WORLD TIME
      function updateClock() {
        const clockTimeEl = container.querySelector('#lgw-clock-time');
        if (!clockTimeEl) return;
        const now = new Date();
        clockTimeEl.textContent = now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
        container.querySelector('#lgw-clock-date').textContent = now.toLocaleDateString([], {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
        container.querySelector('#lgw-tz-badge').textContent = tz.split('/').pop().replace('_', ' ');

        const zones = [
          { label: 'UTC', tz: 'UTC' },
          { label: 'London', tz: 'Europe/London' },
          { label: 'Tokyo', tz: 'Asia/Tokyo' }
        ];
        container.querySelector('#lgw-world-clocks').innerHTML = zones
          .map((z) => {
            const t = now.toLocaleTimeString([], {
              timeZone: z.tz,
              hour: '2-digit',
              minute: '2-digit'
            });
            return `<span class="lgw-stat-chip">${z.label}: <b>${t}</b></span>`;
          })
          .join('');
      }
      updateClock();
      const clockInterval = setInterval(updateClock, 1000);

      // 2. OPEN-METEO WEATHER API
      let lastWeatherData = null;

      function renderWeather() {
        if (!lastWeatherData) return;
        const tempEl = container.querySelector('#lgw-weather-temp');
        if (!tempEl) return;

        const cur = lastWeatherData.current;
        const daily = lastWeatherData.daily;
        const isF = state.unit === 'F';

        const toDispTemp = (c) => (isF ? Math.round((c * 9) / 5 + 32) : Math.round(c));
        const codeInfo = WEATHER_CODES[cur.weather_code] || { label: 'Clear', icon: '🌤️' };

        container.querySelector('#lgw-weather-city').textContent = state.coords.city;
        tempEl.textContent = `${toDispTemp(cur.temperature_2m)}°${state.unit}`;
        container.querySelector('#lgw-weather-desc').textContent = `${codeInfo.label} • Feels ${toDispTemp(cur.apparent_temperature)}°`;
        container.querySelector('#lgw-weather-icon').textContent = codeInfo.icon;

        const windVal = isF
          ? `${Math.round(cur.wind_speed_10m * 0.621371)} mph`
          : `${Math.round(cur.wind_speed_10m)} km/h`;

        container.querySelector('#lgw-weather-meta').innerHTML = `
          <span class="lgw-stat-chip">💨 Wind: ${windVal}</span>
          <span class="lgw-stat-chip">💧 Humidity: ${cur.relative_humidity_2m}%</span>
        `;

        if (daily && daily.time) {
          container.querySelector('#lgw-forecast-strip').innerHTML = daily.time
            .slice(0, 4)
            .map((dateStr, idx) => {
              const dayName = new Date(dateStr + 'T12:00:00').toLocaleDateString([], { weekday: 'short' });
              const dIcon = (WEATHER_CODES[daily.weather_code[idx]] || { icon: '🌤️' }).icon;
              const hi = toDispTemp(daily.temperature_2m_max[idx]);
              const lo = toDispTemp(daily.temperature_2m_min[idx]);
              return `
                <div class="lgw-fc-item">
                  <div style="font-weight:700; opacity:0.8;">${dayName}</div>
                  <div style="font-size:1.1rem; margin:2px 0;">${dIcon}</div>
                  <div style="font-weight:800;">${hi}° <span style="opacity:0.65;">${lo}°</span></div>
                </div>
              `;
            })
            .join('');
        }
      }

      async function fetchOpenMeteo(lat, lng, cityLabel) {
        state.coords = { lat, lng, city: cityLabel || state.coords.city };
        const descEl = container.querySelector('#lgw-weather-desc');
        if (descEl) descEl.textContent = 'Updating Open-Meteo...';
        try {
          const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
          const res = await fetch(url);
          lastWeatherData = await res.json();
          renderWeather();
        } catch (err) {
          if (descEl) descEl.textContent = 'Weather offline — check connection';
        }
      }

      fetchOpenMeteo(state.coords.lat, state.coords.lng, state.coords.city);

      container.querySelector('#lgw-unit-btn').addEventListener('click', () => {
        state.unit = state.unit === 'F' ? 'C' : 'F';
        renderWeather();
      });

      container.querySelector('#lgw-geo-btn').addEventListener('click', () => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition((pos) => {
          fetchOpenMeteo(pos.coords.latitude, pos.coords.longitude, 'Current GPS');
        });
      });

      container.querySelector('#lgw-city-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const q = container.querySelector('#lgw-city-input').value.trim();
        if (!q) return;
        try {
          const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`);
          const geoData = await geoRes.json();
          if (geoData.results && geoData.results[0]) {
            const r = geoData.results[0];
            const label = r.admin1 ? `${r.name}, ${r.admin1}` : `${r.name}, ${r.country_code}`;
            fetchOpenMeteo(r.latitude, r.longitude, label);
          }
        } catch (err) {}
      });

      // 3. BATTERY & DEVICE TELEMETRY
      async function initBatteryAndDevice() {
        const ring = container.querySelector('#lgw-bat-ring');
        const pctEl = container.querySelector('#lgw-bat-pct');
        const stateEl = container.querySelector('#lgw-bat-state');
        const headEl = container.querySelector('#lgw-bat-headline');
        const subEl = container.querySelector('#lgw-bat-sub');

        function applyBattery(levelPct, charging, dischargingTime) {
          if (!ring || !pctEl) return;
          ring.style.setProperty('--pct', levelPct);
          const color = charging ? '#38bdf8' : levelPct <= 20 ? '#f87171' : '#4ade80';
          ring.style.background = `conic-gradient(${color} ${levelPct}%, rgba(255,255,255,0.14) 0)`;
          pctEl.textContent = `${levelPct}%`;
          stateEl.textContent = charging ? '⚡ Charging' : '🔋 On Battery';
          headEl.textContent = charging ? 'Plugged In & Charging' : `${levelPct}% Remaining`;
          if (!charging && dischargingTime && isFinite(dischargingTime) && dischargingTime > 0) {
            const hrs = Math.floor(dischargingTime / 3600);
            const mins = Math.round((dischargingTime % 3600) / 60);
            subEl.textContent = `Est. ${hrs}h ${mins}m left`;
          } else {
            subEl.textContent = charging ? 'Power adapter connected' : 'Battery health nominal';
          }
        }

        if ('getBattery' in navigator) {
          try {
            const bat = await navigator.getBattery();
            const sync = () => applyBattery(Math.round(bat.level * 100), bat.charging, bat.dischargingTime);
            sync();
            bat.addEventListener('levelchange', sync);
            bat.addEventListener('chargingchange', sync);
          } catch (e) {
            applyBattery(100, true, 0);
          }
        } else {
          applyBattery(100, true, 0);
          if (subEl) subEl.textContent = 'AC Desktop / Browser Sandbox';
        }

        const cores = navigator.hardwareConcurrency || '—';
        const mem = navigator.deviceMemory ? `${navigator.deviceMemory} GB RAM` : 'Web Engine';
        const resStr = `${window.screen.width}×${window.screen.height}`;
        const devPills = container.querySelector('#lgw-device-pills');
        if (devPills) {
          devPills.innerHTML = `
            <span class="lgw-stat-chip">🧠 ${cores} Cores</span>
            <span class="lgw-stat-chip">💾 ${mem}</span>
            <span class="lgw-stat-chip">🖥️ ${resStr}</span>
          `;
        }

        const updateNet = () => {
          const el = container.querySelector('#lgw-net-status');
          if (el) el.textContent = navigator.onLine ? '● Online' : '○ Offline';
        };
        window.addEventListener('online', updateNet);
        window.addEventListener('offline', updateNet);
      }
      initBatteryAndDevice();

      // 4. UPGRADED FOCUS & POMODORO TIMER
      const timerCard = container.querySelector('#lgw-timer-card');
      const timerDisplay = container.querySelector('#lgw-timer-display');
      const timerStatus = container.querySelector('#lgw-timer-status');
      const timerRingProg = container.querySelector('#lgw-timer-ring-prog');
      const timerToggle = container.querySelector('#lgw-timer-toggle');
      const modeFocusBtn = container.querySelector('#lgw-mode-focus');
      const modeBreakBtn = container.querySelector('#lgw-mode-break');
      const customMinInput = container.querySelector('#lgw-custom-min');
      const sessionsBadge = container.querySelector('#lgw-sessions-badge');
      let timerInterval = null;

      function renderTimer() {
        if (!timerDisplay) return;
        const hrs = Math.floor(state.timerSec / 3600);
        const mins = Math.floor((state.timerSec % 3600) / 60);
        const secs = state.timerSec % 60;

        timerDisplay.textContent =
          hrs > 0
            ? `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
            : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

        const ratio = state.timerTotal > 0 ? Math.max(0, Math.min(1, state.timerSec / state.timerTotal)) : 0;
        const offset = CIRCUMFERENCE * (1 - ratio);
        if (timerRingProg) {
          timerRingProg.style.strokeDashoffset = offset.toFixed(2);
        }

        const accentColor = state.timerMode === 'break' ? '#22c55e' : '#38bdf8';
        if (timerCard) timerCard.style.setProperty('--timer-color', accentColor);
        if (timerStatus) {
          timerStatus.textContent = state.timerRunning
            ? state.timerMode === 'break'
              ? 'Break Active'
              : 'Focusing...'
            : state.timerSec === 0
            ? 'Complete!'
            : state.timerMode === 'break'
            ? 'Break Ready'
            : 'Focus Ready';
        }
      }

      function setTimerDuration(minutes, mode = state.timerMode) {
        clearInterval(timerInterval);
        state.timerRunning = false;
        state.timerMode = mode;
        const clamped = Math.max(1, Math.min(180, Math.round(minutes)));
        state.timerTotal = clamped * 60;
        state.timerSec = state.timerTotal;
        customMinInput.value = clamped;
        timerToggle.textContent = '▶ Start';
        modeFocusBtn.classList.toggle('active', mode === 'focus');
        modeBreakBtn.classList.toggle('active', mode === 'break');
        renderTimer();
      }

      modeFocusBtn.addEventListener('click', () => setTimerDuration(25, 'focus'));
      modeBreakBtn.addEventListener('click', () => setTimerDuration(5, 'break'));

      container.querySelector('#lgw-set-custom-btn').addEventListener('click', () => {
        setTimerDuration(Number(customMinInput.value) || 25, state.timerMode);
      });

      customMinInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          setTimerDuration(Number(customMinInput.value) || 25, state.timerMode);
        }
      });

      container.querySelectorAll('[data-preset-min]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setTimerDuration(Number(btn.getAttribute('data-preset-min')), state.timerMode);
        });
      });

      container.querySelector('#lgw-timer-add1').addEventListener('click', () => {
        state.timerSec += 60;
        state.timerTotal = Math.max(state.timerTotal, state.timerSec);
        renderTimer();
      });

      container.querySelector('#lgw-timer-add5').addEventListener('click', () => {
        state.timerSec += 300;
        state.timerTotal = Math.max(state.timerTotal, state.timerSec);
        renderTimer();
      });

      timerToggle.addEventListener('click', () => {
        if (state.timerRunning) {
          clearInterval(timerInterval);
          state.timerRunning = false;
          timerToggle.textContent = '▶ Resume';
          renderTimer();
        } else {
          if (state.timerSec <= 0) state.timerSec = state.timerTotal;
          state.timerRunning = true;
          timerToggle.textContent = '⏸ Pause';
          renderTimer();
          timerInterval = setInterval(() => {
            state.timerSec--;
            renderTimer();
            if (state.timerSec <= 0) {
              clearInterval(timerInterval);
              state.timerRunning = false;
              timerToggle.textContent = '▶ Start';
              if (state.timerMode === 'focus') {
                state.sessionsDone++;
                if (sessionsBadge) sessionsBadge.textContent = `★ ${state.sessionsDone}`;
              }
              renderTimer();
              playGlassChime();
            }
          }, 1000);
        }
      });

      container.querySelector('#lgw-timer-reset').addEventListener('click', () => {
        clearInterval(timerInterval);
        state.timerRunning = false;
        state.timerSec = state.timerTotal;
        timerToggle.textContent = '▶ Start';
        renderTimer();
      });

      renderTimer();

      // 5. LIQUID GLASS MUSIC PLAYER WIDGET (Assets/MUSIC/)
      const musicCard = container.querySelector('#lgw-music-card');
      const mDisc = container.querySelector('#lgw-m-disc');
      const mTitle = container.querySelector('#lgw-m-title');
      const mSub = container.querySelector('#lgw-m-sub');
      const mSeek = container.querySelector('#lgw-m-seek');
      const mCur = container.querySelector('#lgw-m-cur');
      const mDur = container.querySelector('#lgw-m-dur');
      const mPlayBtn = container.querySelector('#lgw-m-play');
      const mPrevBtn = container.querySelector('#lgw-m-prev');
      const mNextBtn = container.querySelector('#lgw-m-next');
      const mShuffleBtn = container.querySelector('#lgw-m-shuffle');
      const mLoopBtn = container.querySelector('#lgw-m-loop');
      const mVolSlider = container.querySelector('#lgw-m-vol');
      const mVolIcon = container.querySelector('#lgw-m-vol-icon');

      const wAudio = new Audio();
      wAudio.preload = 'metadata';
      wAudio.volume = 0.75;

      let trackIdx = 0;
      let pathTry = 0;
      let mShuffle = false;
      let mLoop = true;

      function fmtMusicTime(sec) {
        if (!Number.isFinite(sec) || sec < 0) return '0:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${String(s).padStart(2, '0')}`;
      }

      function syncWidgetMusicUI() {
        const tr = WIDGET_TRACKS[trackIdx];
        if (musicCard) musicCard.style.setProperty('--m-accent', tr.accent);
        if (mTitle) mTitle.textContent = tr.title;
        if (mSub) mSub.textContent = tr.subtitle;
        if (mPlayBtn) mPlayBtn.textContent = wAudio.paused ? '▶ Play' : '⏸ Pause';
        if (mDisc) mDisc.classList.toggle('spinning', !wAudio.paused);
        if (mShuffleBtn) mShuffleBtn.classList.toggle('active', mShuffle);
        if (mLoopBtn) mLoopBtn.classList.toggle('active', mLoop);

        container.querySelectorAll('[data-m-idx]').forEach((btn) => {
          btn.classList.toggle('active', Number(btn.getAttribute('data-m-idx')) === trackIdx);
        });
      }

      function loadWidgetTrack(idx, autoPlay = false) {
        trackIdx = (idx + WIDGET_TRACKS.length) % WIDGET_TRACKS.length;
        pathTry = 0;
        wAudio.src = MUSIC_BASE_PATHS[pathTry] + WIDGET_TRACKS[trackIdx].file;
        if (mSeek) mSeek.value = 0;
        if (mCur) mCur.textContent = '0:00';
        if (mDur) mDur.textContent = '0:00';
        syncWidgetMusicUI();

        if (autoPlay) {
          wAudio.play().then(syncWidgetMusicUI).catch((err) => {
            if (mSub) mSub.textContent = `Notice: ${err.message}`;
            syncWidgetMusicUI();
          });
        }
      }

      wAudio.addEventListener('error', () => {
        pathTry++;
        if (pathTry < MUSIC_BASE_PATHS.length) {
          wAudio.src = MUSIC_BASE_PATHS[pathTry] + WIDGET_TRACKS[trackIdx].file;
          wAudio.play().then(syncWidgetMusicUI).catch(() => {});
        } else if (mSub) {
          mSub.textContent = `Missing: ${WIDGET_TRACKS[trackIdx].file}`;
          syncWidgetMusicUI();
        }
      });

      function nextWidgetTrack() {
        if (mShuffle && WIDGET_TRACKS.length > 1) {
          let next = trackIdx;
          while (next === trackIdx) {
            next = Math.floor(Math.random() * WIDGET_TRACKS.length);
          }
          loadWidgetTrack(next, true);
        } else {
          loadWidgetTrack(trackIdx + 1, true);
        }
      }

      mPlayBtn.addEventListener('click', () => {
        if (!wAudio.src) {
          loadWidgetTrack(trackIdx, true);
          return;
        }
        if (wAudio.paused) {
          wAudio.play().then(syncWidgetMusicUI).catch(() => {});
        } else {
          wAudio.pause();
          syncWidgetMusicUI();
        }
      });

      mPrevBtn.addEventListener('click', () => loadWidgetTrack(trackIdx - 1, true));
      mNextBtn.addEventListener('click', nextWidgetTrack);

      mShuffleBtn.addEventListener('click', () => {
        mShuffle = !mShuffle;
        syncWidgetMusicUI();
      });

      mLoopBtn.addEventListener('click', () => {
        mLoop = !mLoop;
        syncWidgetMusicUI();
      });

      mVolSlider.addEventListener('input', (e) => {
        const v = Number(e.target.value);
        wAudio.volume = v;
        if (mVolIcon) mVolIcon.textContent = v === 0 ? '🔇' : v < 0.45 ? '🔉' : '🔊';
      });

      mSeek.addEventListener('input', (e) => {
        if (Number.isFinite(wAudio.duration) && wAudio.duration > 0) {
          wAudio.currentTime = (Number(e.target.value) / 100) * wAudio.duration;
        }
      });

      wAudio.addEventListener('timeupdate', () => {
        if (Number.isFinite(wAudio.duration) && wAudio.duration > 0) {
          mSeek.value = (wAudio.currentTime / wAudio.duration) * 100;
          mCur.textContent = fmtMusicTime(wAudio.currentTime);
          mDur.textContent = fmtMusicTime(wAudio.duration);
        }
      });

      wAudio.addEventListener('play', syncWidgetMusicUI);
      wAudio.addEventListener('pause', syncWidgetMusicUI);
      wAudio.addEventListener('ended', () => {
        if (mLoop || trackIdx < WIDGET_TRACKS.length - 1) {
          nextWidgetTrack();
        } else {
          syncWidgetMusicUI();
        }
      });

      container.querySelectorAll('[data-m-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          loadWidgetTrack(Number(btn.getAttribute('data-m-idx')), true);
        });
      });

      loadWidgetTrack(0, false);

      // 6. UPGRADED LIQUID GLASS MINI-GAMES ARCADE
      const gameStage = container.querySelector('#lgw-game-stage');
      const xpBadge = container.querySelector('#lgw-arcade-xp');
      const sfxToggleBtn = container.querySelector('#lgw-arcade-sfx');
      let activeOrbTimer = null;
      let activeSimonTimers = [];

      function addArcadeXP(pts) {
        state.arcadeXP = Math.max(0, state.arcadeXP + pts);
        const lvl = Math.floor(state.arcadeXP / 100) + 1;
        if (xpBadge) xpBadge.textContent = `Lv.${lvl} • ${state.arcadeXP} XP`;
      }

      function spawnFloatingText(stageEl, text, xPct, yPct, color = '#fde047') {
        if (!stageEl) return;
        const el = document.createElement('div');
        el.className = 'lgw-float-pop';
        el.textContent = text;
        el.style.left = `${xPct}%`;
        el.style.top = `${yPct}%`;
        el.style.color = color;
        stageEl.appendChild(el);
        setTimeout(() => el.remove(), 660);
      }

      function triggerStageShake() {
        if (!gameStage) return;
        gameStage.classList.remove('lgw-shake');
        void gameStage.offsetWidth;
        gameStage.classList.add('lgw-shake');
      }

      sfxToggleBtn.addEventListener('click', () => {
        ArcadeSFX.enabled = !ArcadeSFX.enabled;
        sfxToggleBtn.classList.toggle('active', ArcadeSFX.enabled);
        sfxToggleBtn.textContent = ArcadeSFX.enabled ? '🔊 SFX' : '🔇 Mute';
        if (ArcadeSFX.enabled) ArcadeSFX.pop(2);
      });

      function cleanupMiniGameTimers() {
        clearInterval(activeOrbTimer);
        activeSimonTimers.forEach((t) => clearTimeout(t));
        activeSimonTimers = [];
      }

      // GAME A: ORB FRENZY (Combos + Golden Time Orbs + Spike Bombs)
      function loadOrbPopGame() {
        cleanupMiniGameTimers();
        let score = 0;
        let timeLeft = 20;
        let combo = 0;
        let highScore = Number(localStorage.getItem('lgw_orb_best') || 0);
        let running = false;

        function renderStartScreen(finalMsg = '') {
          gameStage.innerHTML = `
            <div style="text-align:center; display:flex; flex-direction:column; align-items:center; gap:8px;">
              <div style="font-size:1.05rem; font-weight:900;">${finalMsg || '🫧 Orb Frenzy'}</div>
              <div style="font-size:0.74rem; color:var(--lgw-subtext); line-height:1.4;">
                🫧 Orb: <b>+10</b> &nbsp;|&nbsp; 🌟 Gold: <b>+50 & +2s</b> &nbsp;|&nbsp; 💥 Spike: <b>-15</b>
              </div>
              <div class="lgw-stat-chip">🏆 Best Score: ${highScore}</div>
              <button type="button" class="lgw-pill-btn active" id="lgw-orb-start" style="padding:7px 18px; font-size:0.82rem;">
                ▶ Start 20s Frenzy
              </button>
            </div>
          `;
          gameStage.querySelector('#lgw-orb-start').addEventListener('click', startFrenzy);
        }

        function startFrenzy() {
          score = 0;
          timeLeft = 20;
          combo = 0;
          running = true;

          gameStage.innerHTML = `
            <div style="width:100%; display:flex; justify-content:space-between; align-items:center; font-size:0.74rem; font-weight:800; margin-bottom:6px;">
              <span id="lgw-orb-score">Score: 0</span>
              <span id="lgw-orb-combo" style="color:#38bdf8;">Combo x1</span>
              <span id="lgw-orb-time" style="color:#fde047;">20s</span>
            </div>
            <div id="lgw-orb-arena" style="position:relative; width:100%; height:146px; border-radius:14px; overflow:hidden; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.14);"></div>
          `;

          const arena = gameStage.querySelector('#lgw-orb-arena');
          const scoreEl = gameStage.querySelector('#lgw-orb-score');
          const comboEl = gameStage.querySelector('#lgw-orb-combo');
          const timeEl = gameStage.querySelector('#lgw-orb-time');

          function spawnWave() {
            if (!running || timeLeft <= 0 || !arena) return;
            arena.innerHTML = '';

            // Always spawn 1 target orb (25% chance Golden Star Orb)
            const isGold = Math.random() < 0.25;
            const gx = 8 + Math.random() * 72;
            const gy = 8 + Math.random() * 64;

            const orb = document.createElement('button');
            orb.type = 'button';
            orb.textContent = isGold ? '🌟' : '🫧';
            orb.style.cssText = `
              position:absolute; left:${gx}%; top:${gy}%;
              width:${isGold ? 42 : 38}px; height:${isGold ? 42 : 38}px;
              border-radius:50%;
              border:1.5px solid ${isGold ? '#fde047' : 'rgba(255,255,255,0.75)'};
              background:${
                isGold
                  ? 'radial-gradient(circle at 30% 30%, #fef08a, rgba(245,158,11,0.45))'
                  : 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.75), rgba(56,189,248,0.35))'
              };
              font-size:1.15rem; cursor:pointer;
              box-shadow:0 4px 14px ${isGold ? 'rgba(250,204,21,0.45)' : 'rgba(0,0,0,0.3)'};
              transition:transform 0.08s ease;
            `;
            orb.addEventListener('click', () => {
              combo++;
              const mult = Math.min(4, 1 + Math.floor(combo / 3));
              const pts = (isGold ? 50 : 10) * mult;
              score += pts;
              addArcadeXP(isGold ? 15 : 5);

              if (isGold) {
                timeLeft += 2;
                ArcadeSFX.gold();
                spawnFloatingText(arena, `+${pts} & +2s!`, gx, gy, '#fde047');
              } else {
                ArcadeSFX.pop(combo);
                spawnFloatingText(arena, `+${pts}`, gx, gy, '#38bdf8');
              }

              scoreEl.textContent = `Score: ${score}`;
              comboEl.textContent = `Combo x${mult}`;
              timeEl.textContent = `${timeLeft}s`;
              spawnWave();
            });
            arena.appendChild(orb);

            // 35% chance to also spawn a Spike Bomb decoy
            if (Math.random() < 0.35) {
              const bx = (gx + 38) % 76;
              const by = (gy + 34) % 66;
              const bomb = document.createElement('button');
              bomb.type = 'button';
              bomb.textContent = '💥';
              bomb.style.cssText = `
                position:absolute; left:${bx}%; top:${by}%;
                width:34px; height:34px; border-radius:50%;
                border:1px solid #f87171;
                background:radial-gradient(circle at 30% 30%, rgba(248,113,113,0.65), rgba(127,29,29,0.55));
                font-size:1rem; cursor:pointer;
              `;
              bomb.addEventListener('click', () => {
                combo = 0;
                score = Math.max(0, score - 15);
                ArcadeSFX.buzz();
                triggerStageShake();
                spawnFloatingText(arena, '-15!', bx, by, '#f87171');
                scoreEl.textContent = `Score: ${score}`;
                comboEl.textContent = 'Combo x1';
                spawnWave();
              });
              arena.appendChild(bomb);
            }
          }

          spawnWave();
          activeOrbTimer = setInterval(() => {
            timeLeft--;
            if (timeLeft <= 0) {
              running = false;
              clearInterval(activeOrbTimer);
              if (score > highScore) {
                highScore = score;
                try {
                  localStorage.setItem('lgw_orb_best', String(highScore));
                } catch (e) {}
                ArcadeSFX.win();
              }
              renderStartScreen(`🏁 Final Score: ${score}`);
            } else if (timeEl) {
              timeEl.textContent = `${timeLeft}s`;
            }
          }, 1000);
        }

        renderStartScreen();
      }

      // GAME B: REFLEX DASH (5-Round Average + Speed Rank)
      function loadReactionGame() {
        cleanupMiniGameTimers();
        let phase = 'idle';
        let startTs = 0;
        let waitTimeout = null;
        let bestMs = null;
        let history = [];

        function getRank(ms) {
          if (ms < 190) return '⚡ GODLIKE';
          if (ms < 245) return '🔥 PRO';
          if (ms < 310) return '🚀 FAST';
          return '👍 SOLID';
        }

        gameStage.innerHTML = `
          <div class="lgw-reaction-pad" id="lgw-rx-pad" style="background: rgba(56, 189, 248, 0.22);">
            <div id="lgw-rx-title" style="font-size:1.05rem;">⚡ Tap to Test Reflexes</div>
            <div id="lgw-rx-sub" style="font-size:0.75rem; opacity:0.85; margin-top:4px;">Wait for green, then tap immediately!</div>
            <div id="lgw-rx-avg" style="font-size:0.7rem; color:#fde047; margin-top:6px; font-weight:700;">5-Round Average: --</div>
          </div>
        `;
        const pad = gameStage.querySelector('#lgw-rx-pad');
        const title = gameStage.querySelector('#lgw-rx-title');
        const sub = gameStage.querySelector('#lgw-rx-sub');
        const avgEl = gameStage.querySelector('#lgw-rx-avg');

        pad.addEventListener('click', () => {
          if (phase === 'idle') {
            phase = 'wait';
            pad.style.background = 'rgba(244, 63, 94, 0.38)';
            title.textContent = 'Wait for Green...';
            sub.textContent = 'Steady... do not tap early';
            waitTimeout = setTimeout(() => {
              phase = 'go';
              startTs = performance.now();
              pad.style.background = 'rgba(34, 197, 94, 0.5)';
              title.textContent = 'TAP NOW!';
              sub.textContent = 'GO!';
              ArcadeSFX.tone(880, 0.08, 'sine', 0.1);
            }, 1100 + Math.random() * 2100);
          } else if (phase === 'wait') {
            clearTimeout(waitTimeout);
            phase = 'idle';
            ArcadeSFX.buzz();
            triggerStageShake();
            pad.style.background = 'rgba(245, 158, 11, 0.35)';
            title.textContent = 'Too Soon! 😅';
            sub.textContent = 'False start — tap to retry';
          } else if (phase === 'go') {
            const ms = Math.round(performance.now() - startTs);
            bestMs = bestMs === null ? ms : Math.min(bestMs, ms);
            history.push(ms);
            if (history.length > 5) history.shift();
            const avg = Math.round(history.reduce((a, b) => a + b, 0) / history.length);

            addArcadeXP(ms < 250 ? 20 : 10);
            ArcadeSFX.pop(3);

            phase = 'idle';
            pad.style.background = 'rgba(56, 189, 248, 0.25)';
            title.textContent = `${ms} ms • ${getRank(ms)}`;
            sub.textContent = `Best: ${bestMs} ms • Tap for next round`;
            avgEl.textContent = `Last ${history.length} Avg: ${avg} ms`;
          }
        });
      }

      // GAME C: TIC-TAC-TOE (Smart AI + Win Highlight + Record)
      function loadTicTacToe() {
        cleanupMiniGameTimers();
        let board = Array(9).fill('');
        let over = false;
        let smartAI = true;
        let stats = { w: 0, l: 0, d: 0 };
        const wins = [
          [0, 1, 2], [3, 4, 5], [6, 7, 8],
          [0, 3, 6], [1, 4, 7], [2, 5, 8],
          [0, 4, 8], [2, 4, 6]
        ];

        function checkResult(b) {
          for (const line of wins) {
            const [a, c, d] = line;
            if (b[a] && b[a] === b[c] && b[a] === b[d]) {
              return { winner: b[a], line };
            }
          }
          return b.includes('') ? null : { winner: 'Draw', line: [] };
        }

        function findBestAIMove(b) {
          const empty = b.map((v, i) => (v === '' ? i : -1)).filter((i) => i !== -1);
          if (!smartAI || empty.length === 0) {
            return empty[Math.floor(Math.random() * empty.length)];
          }
          // 1. Win if possible
          for (const idx of empty) {
            const copy = [...b];
            copy[idx] = 'O';
            if (checkResult(copy)?.winner === 'O') return idx;
          }
          // 2. Block X from winning
          for (const idx of empty) {
            const copy = [...b];
            copy[idx] = 'X';
            if (checkResult(copy)?.winner === 'X') return idx;
          }
          // 3. Take center or corner
          if (b[4] === '') return 4;
          const corners = [0, 2, 6, 8].filter((i) => b[i] === '');
          if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];
          return empty[Math.floor(Math.random() * empty.length)];
        }

        function renderTTT() {
          const res = checkResult(board);
          let status = 'Your Turn (X)';
          if (res && !over) {
            over = true;
            if (res.winner === 'X') {
              stats.w++;
              addArcadeXP(30);
              ArcadeSFX.win();
            } else if (res.winner === 'O') {
              stats.l++;
              ArcadeSFX.buzz();
            } else {
              stats.d++;
              addArcadeXP(10);
            }
          }
          if (res) {
            status = res.winner === 'Draw' ? '🤝 Draw Game!' : res.winner === 'X' ? '🎉 You Win (+30 XP)!' : '🤖 AI Wins!';
          }
          const winSet = new Set(res?.line || []);

          gameStage.innerHTML = `
            <div style="width:100%; display:flex; justify-content:space-between; align-items:center; font-size:0.72rem; font-weight:800; margin-bottom:6px;">
              <span>${status}</span>
              <span style="color:#fde047;">W:${stats.w} L:${stats.l} D:${stats.d}</span>
            </div>
            <div class="lgw-ttt-grid">
              ${board
                .map(
                  (v, i) => `
                <button type="button" class="lgw-ttt-cell ${winSet.has(i) ? 'win-cell' : ''}" data-idx="${i}" style="color:${v === 'X' ? '#38bdf8' : '#f472b6'};">
                  ${v}
                </button>`
                )
                .join('')}
            </div>
            <div style="display:flex; gap:6px; margin-top:8px;">
              <button type="button" class="lgw-pill-btn" id="lgw-ttt-ai">${smartAI ? '🧠 Smart AI' : '🎲 Easy AI'}</button>
              <button type="button" class="lgw-pill-btn active" id="lgw-ttt-reset">New Round</button>
            </div>
          `;

          gameStage.querySelectorAll('.lgw-ttt-cell').forEach((cell) => {
            cell.addEventListener('click', () => {
              const i = Number(cell.getAttribute('data-idx'));
              if (over || board[i]) return;
              board[i] = 'X';
              ArcadeSFX.pop(1);
              if (!checkResult(board)) {
                const aiPick = findBestAIMove(board);
                if (aiPick !== undefined) board[aiPick] = 'O';
              }
              renderTTT();
            });
          });

          gameStage.querySelector('#lgw-ttt-ai').addEventListener('click', () => {
            smartAI = !smartAI;
            renderTTT();
          });

          gameStage.querySelector('#lgw-ttt-reset').addEventListener('click', () => {
            board = Array(9).fill('');
            over = false;
            renderTTT();
          });
        }
        renderTTT();
      }

      // GAME D: NEON SIMON MEMORY
      function loadSimonGame() {
        cleanupMiniGameTimers();
        const PADS = [
          { id: 0, bg: '#0284c7', color: '#38bdf8', freq: 329.63 },
          { id: 1, bg: '#16a34a', color: '#4ade80', freq: 392.0 },
          { id: 2, bg: '#d97706', color: '#facc15', freq: 440.0 },
          { id: 3, bg: '#e11d48', color: '#fb7185', freq: 523.25 }
        ];
        let seq = [];
        let playerIdx = 0;
        let acceptingInput = false;

        gameStage.innerHTML = `
          <div style="width:100%; display:flex; justify-content:space-between; align-items:center; font-size:0.74rem; font-weight:800; margin-bottom:8px;">
            <span id="lgw-simon-msg">Memorize the Neon Pattern</span>
            <span class="lgw-stat-chip" id="lgw-simon-round">Round 0</span>
          </div>
          <div class="lgw-simon-grid">
            ${PADS.map(
              (p) => `<button type="button" class="lgw-simon-pad" data-spad="${p.id}" style="background:${p.bg}; color:${p.color};"></button>`
            ).join('')}
          </div>
          <button type="button" class="lgw-pill-btn active" id="lgw-simon-start" style="margin-top:9px;">▶ Start Pattern</button>
        `;

        const msgEl = gameStage.querySelector('#lgw-simon-msg');
        const roundEl = gameStage.querySelector('#lgw-simon-round');
        const startBtn = gameStage.querySelector('#lgw-simon-start');
        const padEls = Array.from(gameStage.querySelectorAll('.lgw-simon-pad'));

        function flashPad(id, dur = 280) {
          const el = padEls[id];
          const cfg = PADS[id];
          if (!el || !cfg) return;
          el.classList.add('lit');
          ArcadeSFX.tone(cfg.freq, dur / 1000, 'triangle', 0.14);
          const t = setTimeout(() => el.classList.remove('lit'), dur);
          activeSimonTimers.push(t);
        }

        function nextSimonRound() {
          acceptingInput = false;
          playerIdx = 0;
          seq.push(Math.floor(Math.random() * 4));
          roundEl.textContent = `Round ${seq.length}`;
          msgEl.textContent = '👀 Watch closely...';
          const stepDelay = Math.max(320, 560 - seq.length * 22);

          seq.forEach((padId, i) => {
            const t = setTimeout(() => {
              flashPad(padId, Math.round(stepDelay * 0.65));
            }, 400 + i * stepDelay);
            activeSimonTimers.push(t);
          });

          const readyT = setTimeout(() => {
            acceptingInput = true;
            msgEl.textContent = '🎯 Your turn!';
          }, 420 + seq.length * stepDelay);
          activeSimonTimers.push(readyT);
        }

        padEls.forEach((btn) => {
          btn.addEventListener('click', () => {
            if (!acceptingInput) return;
            const id = Number(btn.getAttribute('data-spad'));
            flashPad(id, 200);

            if (id !== seq[playerIdx]) {
              acceptingInput = false;
              ArcadeSFX.buzz();
              triggerStageShake();
              msgEl.textContent = `💥 Missed at Round ${seq.length}!`;
              startBtn.textContent = '↺ Play Again';
              startBtn.style.display = 'inline-block';
              return;
            }

            playerIdx++;
            if (playerIdx >= seq.length) {
              acceptingInput = false;
              addArcadeXP(15);
              msgEl.textContent = '✨ Nice! +15 XP';
              const t = setTimeout(nextSimonRound, 650);
              activeSimonTimers.push(t);
            }
          });
        });

        startBtn.addEventListener('click', () => {
          cleanupMiniGameTimers();
          seq = [];
          startBtn.style.display = 'none';
          nextSimonRound();
        });
      }

      function switchGame(gameId) {
        state.activeGame = gameId;
        container.querySelectorAll('[data-game]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-game') === gameId);
        });
        if (gameId === 'orb') loadOrbPopGame();
        else if (gameId === 'reaction') loadReactionGame();
        else if (gameId === 'ttt') loadTicTacToe();
        else loadSimonGame();
      }

      container.querySelectorAll('[data-game]').forEach((btn) => {
        btn.addEventListener('click', () => switchGame(btn.getAttribute('data-game')));
      });
      switchGame('orb');

      // 7. AUTO-SAVING NOTES
      const notesArea = container.querySelector('#lgw-notes-area');
      const STORAGE_KEY = 'lgw_scratchpad_v1';
      try {
        notesArea.value = localStorage.getItem(STORAGE_KEY) || '';
      } catch (e) {}

      notesArea.addEventListener('input', () => {
        try {
          localStorage.setItem(STORAGE_KEY, notesArea.value);
        } catch (e) {}
      });

      container.querySelector('#lgw-notes-clear').addEventListener('click', () => {
        notesArea.value = '';
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (e) {}
      });

      return {
        destroy() {
          clearInterval(clockInterval);
          clearInterval(timerInterval);
          cleanupMiniGameTimers();
          wAudio.pause();
          wAudio.src = '';
          container.innerHTML = '';
        }
      };
    },

    /**
     * Mounts a single live widget card directly inside a grid slot without the full hub dock.
     * widgetKey: 'clock' | 'weather' | 'battery' | 'focus' | 'music' | 'games' | 'notes'
     */
    mountSingle(container, widgetKey, options = {}) {
      if (!container) return;
      const temp = document.createElement('div');
      temp.style.height = '100%';
      const instance = this.mount(temp, options);

      const hub = temp.querySelector('#lgw-hub');
      if (hub) {
        hub.style.padding = '0';
        hub.style.height = '100%';
      }

      const dock = temp.querySelector('.lgw-dock');
      if (dock) dock.remove();

      const grid = temp.querySelector('.lgw-grid');
      const cards = Array.from(temp.querySelectorAll('.lgw-card'));

      cards.forEach((card) => {
        const key = card.getAttribute('data-widget');
        if (key !== widgetKey) {
          card.remove();
        } else {
          card.style.minHeight = '320px';
          card.style.height = '100%';
          card.style.borderRadius = '16px';
        }
      });

      if (grid) {
        grid.style.display = 'block';
        grid.style.height = '100%';
      }

      container.innerHTML = '';
      container.appendChild(temp);
      return instance;
    }
  };
})();