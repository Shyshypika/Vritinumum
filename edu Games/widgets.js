/**
 * widgets.js
 * Liquid Glass OS-Style Widget Hub (Open-Meteo Weather, Clock, Battery, Focus Timer, Notes, Mini-Games)
 * Usage:
 *   Full Hub:     window.LiquidGlassWidgets.mount(document.getElementById('your-container'), { theme: 'dark', blur: 18, opacity: 0.16 });
 *   Single Card:  window.LiquidGlassWidgets.mountSingle(document.getElementById('card-slot'), 'weather');
 */
(function () {
  const DEFAULT_COORDS = { lat: 39.0912, lng: -84.8500, city: 'Lawrenceburg, IN' };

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
        font-size: 0.78rem;
        font-weight: 700;
        padding: 6px 12px;
        border-radius: 999px;
        cursor: pointer;
        backdrop-filter: blur(8px);
        transition: all 0.15s ease;
      }
      .lgw-pill-btn:hover { background: rgba(255, 255, 255, 0.28); }
      .lgw-pill-btn.active {
        background: rgba(255, 255, 255, 0.9);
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
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 18px;
        align-items: stretch;
      }

      .lgw-card {
        padding: 20px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        min-height: 215px;
      }

      .lgw-card-wide {
        grid-column: span 2;
      }
      @media (max-width: 720px) {
        .lgw-card-wide { grid-column: span 1; }
      }

      .lgw-card-hdr {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 12px;
        z-index: 1;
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
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 10px;
        padding: 4px 9px;
        font-size: 0.72rem;
        font-weight: 600;
      }

      /* Focus / Pomodoro Timer */
      .lgw-timer-display {
        font-size: 2.6rem;
        font-weight: 800;
        text-align: center;
        letter-spacing: 0.02em;
        font-variant-numeric: tabular-nums;
        margin: 6px 0 12px;
      }
      .lgw-btn-row {
        display: flex;
        justify-content: center;
        gap: 8px;
        flex-wrap: wrap;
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

      /* Mini-Games Arcade */
      .lgw-game-stage {
        background: rgba(15, 23, 42, 0.35);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 18px;
        padding: 12px;
        min-height: 185px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        position: relative;
      }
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
        background: rgba(255, 255, 255, 0.14);
        color: #fff;
        font-size: 1.35rem;
        font-weight: 900;
        cursor: pointer;
        transition: background 0.15s ease, transform 0.1s ease;
      }
      .lgw-ttt-cell:hover { background: rgba(255, 255, 255, 0.26); transform: scale(1.04); }

      .lgw-reaction-pad {
        width: 100%;
        height: 145px;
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
        transition: background 0.15s ease;
      }
    `;
    document.head.appendChild(style);
  }

  function playGlassChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.11);
        gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + idx * 0.11 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.11 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.11);
        osc.stop(ctx.currentTime + idx * 0.11 + 0.6);
      });
    } catch (e) {}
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
        timerSec: 25 * 60,
        timerDefault: 25 * 60,
        timerRunning: false,
        activeGame: 'reaction'
      };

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
            <div class="lgw-glass lgw-card">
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
            <div class="lgw-glass lgw-card">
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
            <div class="lgw-glass lgw-card">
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

            <!-- 4. Focus & Countdown Timer Widget -->
            <div class="lgw-glass lgw-card">
              <div class="lgw-card-hdr">
                <span class="lgw-badge">⏱️ Focus Timer</span>
                <div style="display:flex; gap:4px;">
                  <button type="button" class="lgw-pill-btn" data-preset-min="5">5m</button>
                  <button type="button" class="lgw-pill-btn" data-preset-min="15">15m</button>
                  <button type="button" class="lgw-pill-btn" data-preset-min="25">25m</button>
                </div>
              </div>

              <div class="lgw-timer-display" id="lgw-timer-display">25:00</div>

              <div class="lgw-btn-row">
                <button type="button" class="lgw-pill-btn active" id="lgw-timer-toggle">▶ Start</button>
                <button type="button" class="lgw-pill-btn" id="lgw-timer-reset">↺ Reset</button>
              </div>
            </div>

            <!-- 5. Liquid Glass Mini-Games Arcade -->
            <div class="lgw-glass lgw-card">
              <div class="lgw-card-hdr">
                <span class="lgw-badge">🎮 Mini-Games</span>
                <div style="display:flex; gap:4px;">
                  <button type="button" class="lgw-pill-btn active" data-game="reaction">⚡ Reflex</button>
                  <button type="button" class="lgw-pill-btn" data-game="ttt">⭕ Tic-Tac-Toe</button>
                  <button type="button" class="lgw-pill-btn" data-game="orb">🫧 Orb Pop</button>
                </div>
              </div>

              <div class="lgw-game-stage" id="lgw-game-stage"></div>
            </div>

            <!-- 6. Frosted Scratchpad Notes Widget -->
            <div class="lgw-glass lgw-card">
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

      // 2. OPEN-METEO WEATHER API (No API key required)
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

      // 4. FOCUS TIMER
      const timerDisplay = container.querySelector('#lgw-timer-display');
      const timerToggle = container.querySelector('#lgw-timer-toggle');
      let timerInterval = null;

      function renderTimer() {
        if (!timerDisplay) return;
        const m = Math.floor(state.timerSec / 60);
        const s = state.timerSec % 60;
        timerDisplay.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }

      timerToggle.addEventListener('click', () => {
        if (state.timerRunning) {
          clearInterval(timerInterval);
          state.timerRunning = false;
          timerToggle.textContent = '▶ Resume';
        } else {
          if (state.timerSec <= 0) state.timerSec = state.timerDefault;
          state.timerRunning = true;
          timerToggle.textContent = '⏸ Pause';
          timerInterval = setInterval(() => {
            state.timerSec--;
            renderTimer();
            if (state.timerSec <= 0) {
              clearInterval(timerInterval);
              state.timerRunning = false;
              timerToggle.textContent = '▶ Start';
              playGlassChime();
            }
          }, 1000);
        }
      });

      container.querySelector('#lgw-timer-reset').addEventListener('click', () => {
        clearInterval(timerInterval);
        state.timerRunning = false;
        state.timerSec = state.timerDefault;
        timerToggle.textContent = '▶ Start';
        renderTimer();
      });

      container.querySelectorAll('[data-preset-min]').forEach((btn) => {
        btn.addEventListener('click', () => {
          clearInterval(timerInterval);
          state.timerRunning = false;
          state.timerDefault = Number(btn.getAttribute('data-preset-min')) * 60;
          state.timerSec = state.timerDefault;
          timerToggle.textContent = '▶ Start';
          renderTimer();
        });
      });

      // 5. MINI-GAMES ARCADE
      const gameStage = container.querySelector('#lgw-game-stage');
      let activeOrbTimer = null;

      function loadReactionGame() {
        clearInterval(activeOrbTimer);
        let phase = 'idle'; // idle | wait | go
        let startTs = 0;
        let waitTimeout = null;
        let bestMs = null;

        gameStage.innerHTML = `
          <div class="lgw-reaction-pad" id="lgw-rx-pad" style="background: rgba(56, 189, 248, 0.22);">
            <div id="lgw-rx-title">⚡ Tap to Test Reflexes</div>
            <div id="lgw-rx-sub" style="font-size:0.75rem; opacity:0.8; margin-top:4px;">Wait for green, then tap fast!</div>
          </div>
        `;
        const pad = gameStage.querySelector('#lgw-rx-pad');
        const title = gameStage.querySelector('#lgw-rx-title');
        const sub = gameStage.querySelector('#lgw-rx-sub');

        pad.addEventListener('click', () => {
          if (phase === 'idle') {
            phase = 'wait';
            pad.style.background = 'rgba(244, 63, 94, 0.35)';
            title.textContent = 'Wait for Green...';
            sub.textContent = 'Do not tap yet';
            waitTimeout = setTimeout(() => {
              phase = 'go';
              startTs = performance.now();
              pad.style.background = 'rgba(34, 197, 94, 0.45)';
              title.textContent = 'TAP NOW!';
              sub.textContent = 'Go!';
            }, 1200 + Math.random() * 2200);
          } else if (phase === 'wait') {
            clearTimeout(waitTimeout);
            phase = 'idle';
            pad.style.background = 'rgba(245, 158, 11, 0.32)';
            title.textContent = 'Too Soon! 😅';
            sub.textContent = 'Tap to try again';
          } else if (phase === 'go') {
            const ms = Math.round(performance.now() - startTs);
            bestMs = bestMs === null ? ms : Math.min(bestMs, ms);
            phase = 'idle';
            pad.style.background = 'rgba(56, 189, 248, 0.25)';
            title.textContent = `${ms} ms`;
            sub.textContent = `Best: ${bestMs} ms • Tap to play again`;
          }
        });
      }

      function loadTicTacToe() {
        clearInterval(activeOrbTimer);
        let board = Array(9).fill('');
        let turn = 'X';
        let over = false;
        const wins = [
          [0, 1, 2], [3, 4, 5], [6, 7, 8],
          [0, 3, 6], [1, 4, 7], [2, 5, 8],
          [0, 4, 8], [2, 4, 6]
        ];

        function checkWinner(b) {
          for (const [a, c, d] of wins) {
            if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
          }
          return b.includes('') ? null : 'Draw';
        }

        function renderTTT() {
          const res = checkWinner(board);
          let status = `Turn: ${turn}`;
          if (res === 'Draw') { status = '🤝 Draw!'; over = true; }
          else if (res) { status = `🎉 ${res} Wins!`; over = true; }

          gameStage.innerHTML = `
            <div style="font-size:0.78rem; font-weight:800; margin-bottom:8px;">${status}</div>
            <div class="lgw-ttt-grid">
              ${board.map((v, i) => `<button type="button" class="lgw-ttt-cell" data-idx="${i}">${v}</button>`).join('')}
            </div>
            <button type="button" class="lgw-pill-btn" id="lgw-ttt-reset" style="margin-top:8px;">New Round</button>
          `;

          gameStage.querySelectorAll('.lgw-ttt-cell').forEach((cell) => {
            cell.addEventListener('click', () => {
              const i = Number(cell.getAttribute('data-idx'));
              if (over || board[i]) return;
              board[i] = turn;
              if (!checkWinner(board)) {
                const empty = board.map((val, idx) => (val === '' ? idx : -1)).filter((idx) => idx !== -1);
                if (empty.length > 0) {
                  const pick = empty[Math.floor(Math.random() * empty.length)];
                  board[pick] = 'O';
                }
              }
              renderTTT();
            });
          });

          gameStage.querySelector('#lgw-ttt-reset').addEventListener('click', () => {
            board = Array(9).fill('');
            turn = 'X';
            over = false;
            renderTTT();
          });
        }
        renderTTT();
      }

      function loadOrbPopGame() {
        clearInterval(activeOrbTimer);
        let score = 0;
        let timeLeft = 15;
        gameStage.innerHTML = `
          <div style="width:100%; display:flex; justify-content:space-between; font-size:0.76rem; font-weight:800; margin-bottom:6px;">
            <span id="lgw-orb-score">Score: 0</span>
            <span id="lgw-orb-time">15s</span>
          </div>
          <div id="lgw-orb-arena" style="position:relative; width:100%; height:135px; border-radius:14px; overflow:hidden; background:rgba(255,255,255,0.06);"></div>
        `;
        const arena = gameStage.querySelector('#lgw-orb-arena');
        const scoreEl = gameStage.querySelector('#lgw-orb-score');
        const timeEl = gameStage.querySelector('#lgw-orb-time');

        function spawnOrb() {
          if (timeLeft <= 0 || !arena) return;
          arena.innerHTML = '';
          const orb = document.createElement('button');
          orb.type = 'button';
          orb.textContent = '🫧';
          orb.style.cssText = `
            position:absolute;
            left:${10 + Math.random() * 72}%;
            top:${10 + Math.random() * 65}%;
            width:38px; height:38px;
            border-radius:50%;
            border:1px solid rgba(255,255,255,0.65);
            background:radial-gradient(circle at 30% 30%, rgba(255,255,255,0.7), rgba(56,189,248,0.3));
            font-size:1.1rem;
            cursor:pointer;
            box-shadow:0 4px 12px rgba(0,0,0,0.25);
          `;
          orb.addEventListener('click', () => {
            score++;
            scoreEl.textContent = `Score: ${score}`;
            spawnOrb();
          });
          arena.appendChild(orb);
        }

        spawnOrb();
        activeOrbTimer = setInterval(() => {
          timeLeft--;
          if (timeLeft <= 0) {
            clearInterval(activeOrbTimer);
            if (timeEl) timeEl.textContent = 'Done!';
            if (arena) arena.innerHTML = `<div style="height:100%; display:grid; place-items:center; font-weight:800;">🫧 Final Score: ${score}</div>`;
          } else {
            if (timeEl) timeEl.textContent = `${timeLeft}s`;
          }
        }, 1000);
      }

      function switchGame(gameId) {
        state.activeGame = gameId;
        container.querySelectorAll('[data-game]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-game') === gameId);
        });
        if (gameId === 'reaction') loadReactionGame();
        else if (gameId === 'ttt') loadTicTacToe();
        else loadOrbPopGame();
      }

      container.querySelectorAll('[data-game]').forEach((btn) => {
        btn.addEventListener('click', () => switchGame(btn.getAttribute('data-game')));
      });
      switchGame('reaction');

      // 6. AUTO-SAVING NOTES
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
          clearInterval(activeOrbTimer);
          container.innerHTML = '';
        }
      };
    },

    /**
     * Mounts a single live widget card directly inside a grid slot without the full hub dock.
     * widgetKey: 'clock' | 'weather' | 'battery' | 'focus' | 'games' | 'notes'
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
      const indexMap = {
        clock: 0,
        weather: 1,
        battery: 2,
        focus: 3,
        games: 4,
        notes: 5
      };

      const targetIdx = indexMap[widgetKey] ?? 0;
      cards.forEach((card, idx) => {
        if (idx !== targetIdx) {
          card.remove();
        } else {
          card.style.minHeight = '310px';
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
