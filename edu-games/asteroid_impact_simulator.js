/**
 * asteroid_impact_simulator.js
 * Interactive Asteroid Impact Physics & Earth Map Simulator for vritinmum Portal
 */
(function () {
  const LEAFLET_CSS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
  const LEAFLET_JS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';

  const COMPOSITIONS = [
    { id: 'iron', label: 'Iron', density: 7800, strength: 1e8, color: '#94a3b8', icon: '🪨' },
    { id: 'stone', label: 'Stone', density: 3000, strength: 1e7, color: '#a8a29e', icon: '🌑' },
    { id: 'carbon', label: 'Carbon', density: 1800, strength: 2e6, color: '#334155', icon: '⚫' },
    { id: 'comet', label: 'Comet', density: 600, strength: 1e5, color: '#38bdf8', icon: '❄️' },
    { id: 'gold', label: 'Gold', density: 19300, strength: 1.2e8, color: '#eab308', icon: '👑' }
  ];

  const PRESETS = [
    { name: 'Chelyabinsk (2013)', sub: '19m Stone • 19 km/s • 18°', d: 19, comp: 'stone', v: 19, angle: 18 },
    { name: 'Tunguska (1908)', sub: '60m Stone • 15 km/s • 30°', d: 60, comp: 'stone', v: 15, angle: 30 },
    { name: 'Barringer Crater', sub: '50m Iron • 13 km/s • 80°', d: 50, comp: 'iron', v: 13, angle: 80 },
    { name: 'City Killer (Apophis)', sub: '370m Stone • 30 km/s • 45°', d: 370, comp: 'stone', v: 30, angle: 45 }
  ];

  const LOCATIONS = [
    { label: 'NYC', name: 'New York City, USA', lat: 40.7128, lng: -74.0060, icon: '🗽' },
    { label: 'Tokyo', name: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503, icon: '🗼' },
    { label: 'London', name: 'London, UK', lat: 51.5074, lng: -0.1278, icon: '🎡' },
    { label: 'Paris', name: 'Paris, France', lat: 48.8566, lng: 2.3522, icon: '🥐' },
    { label: 'Barringer', name: 'Barringer Crater, AZ', lat: 35.0275, lng: -111.0225, icon: '🏜️' },
    { label: 'Chicxulub', name: 'Chicxulub, Mexico', lat: 21.4000, lng: -89.5167, icon: '🦖' }
  ];

  const TILE_LAYERS = {
    streets: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
  };

  function ensureLeaflet(callback) {
    if (window.L) {
      callback();
      return;
    }
    if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = LEAFLET_CSS;
      document.head.appendChild(link);
    }
    const existingScript = document.querySelector(`script[src="${LEAFLET_JS}"]`);
    if (existingScript) {
      existingScript.addEventListener('load', callback);
      return;
    }
    const script = document.createElement('script');
    script.src = LEAFLET_JS;
    script.onload = callback;
    document.head.appendChild(script);
  }

  function injectStyles() {
    if (document.getElementById('ais-styles')) return;
    const style = document.createElement('style');
    style.id = 'ais-styles';
    style.textContent = `
      .ais-root {
        display: flex;
        flex-wrap: wrap;
        width: 100%;
        min-height: 760px;
        background: #0b1120;
        border-radius: 18px;
        overflow: hidden;
        border: 1px solid #1e293b;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        color: #0f172a;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
      }
      .ais-map-stage {
        position: relative;
        flex: 1 1 620px;
        min-height: 620px;
        background: #090e1a;
        overflow: hidden;
      }
      .ais-map-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 1;
      }
      .ais-fx-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 400;
        pointer-events: none;
      }
      @keyframes ais-shake {
        0%, 100% { transform: translate(0, 0); }
        15% { transform: translate(-8px, 6px); }
        30% { transform: translate(7px, -7px); }
        45% { transform: translate(-6px, -4px); }
        60% { transform: translate(6px, 5px); }
        75% { transform: translate(-4px, 3px); }
        90% { transform: translate(3px, -2px); }
      }
      .ais-map-stage.shaking {
        animation: ais-shake 0.48s cubic-bezier(.36,.07,.19,.97) both;
      }
      .ais-hud-top {
        position: absolute;
        top: 16px;
        left: 16px;
        right: 16px;
        z-index: 500;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
        pointer-events: none;
      }
      .ais-pill-card {
        pointer-events: auto;
        background: rgba(255, 255, 255, 0.96);
        backdrop-filter: blur(10px);
        border-radius: 16px;
        padding: 12px 18px;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.25);
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .ais-title-dot {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #f97316;
        box-shadow: 0 0 12px #f97316;
      }
      .ais-toolbar-pill {
        pointer-events: auto;
        background: rgba(255, 255, 255, 0.96);
        backdrop-filter: blur(10px);
        border-radius: 999px;
        padding: 6px 10px;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.25);
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .ais-tbtn {
        border: none;
        background: transparent;
        color: #475569;
        font-weight: 700;
        font-size: 0.78rem;
        padding: 6px 11px;
        border-radius: 999px;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .ais-tbtn:hover { background: #f1f5f9; color: #0f172a; }
      .ais-tbtn.active { background: #0f172a; color: #ffffff; }

      .ais-hud-bottom {
        position: absolute;
        bottom: 18px;
        left: 16px;
        z-index: 500;
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-width: calc(100% - 75px);
        pointer-events: none;
      }
      .ais-search-bar {
        pointer-events: auto;
        background: rgba(255, 255, 255, 0.97);
        border-radius: 999px;
        padding: 5px 6px 5px 14px;
        display: flex;
        align-items: center;
        gap: 8px;
        width: 310px;
        max-width: 100%;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.28);
      }
      .ais-search-bar input {
        border: none;
        outline: none;
        flex: 1;
        font-size: 0.82rem;
        color: #0f172a;
        background: transparent;
      }
      .ais-go-btn {
        background: #0f172a;
        color: #fff;
        border: none;
        border-radius: 999px;
        padding: 6px 14px;
        font-size: 0.78rem;
        font-weight: 800;
        cursor: pointer;
      }
      .ais-coord-tag {
        pointer-events: auto;
        align-self: flex-start;
        background: rgba(15, 23, 42, 0.88);
        color: #e2e8f0;
        padding: 5px 12px;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 700;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .ais-loc-row {
        pointer-events: auto;
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .ais-loc-chip {
        background: rgba(255, 255, 255, 0.96);
        border: none;
        border-radius: 999px;
        padding: 6px 12px;
        font-size: 0.76rem;
        font-weight: 700;
        color: #1e293b;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      }
      .ais-loc-chip:hover { background: #f8fafc; transform: translateY(-1px); }

      /* Right Control Panel */
      .ais-sidebar {
        flex: 0 0 385px;
        max-width: 100%;
        background: #ffffff;
        padding: 22px;
        display: flex;
        flex-direction: column;
        gap: 16px;
        overflow-y: auto;
        max-height: 820px;
      }
      .ais-sb-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 10px;
      }
      .ais-energy-badge {
        background: #fef3c7;
        color: #b45309;
        border: 1px solid #fde68a;
        font-weight: 800;
        font-size: 0.78rem;
        padding: 5px 10px;
        border-radius: 999px;
        white-space: nowrap;
      }
      .ais-sec-label {
        font-size: 0.68rem;
        font-weight: 800;
        letter-spacing: 0.06em;
        color: #94a3b8;
        text-transform: uppercase;
        margin-bottom: 8px;
        display: flex;
        justify-content: space-between;
      }
      .ais-preset-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .ais-preset-btn {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 9px 10px;
        text-align: left;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .ais-preset-btn:hover { border-color: #f97316; background: #fff7ed; }
      .ais-preset-title { font-size: 0.78rem; font-weight: 800; color: #0f172a; }
      .ais-preset-sub { font-size: 0.68rem; color: #64748b; margin-top: 2px; }

      .ais-comp-grid {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 6px;
      }
      .ais-comp-btn {
        background: #f8fafc;
        border: 1.5px solid #e2e8f0;
        border-radius: 12px;
        padding: 8px 4px;
        text-align: center;
        cursor: pointer;
        font-size: 0.72rem;
        font-weight: 700;
        color: #334155;
      }
      .ais-comp-btn.active {
        background: #fef2f2;
        border-color: #ef4444;
        color: #991b1b;
      }

      .ais-slider-card {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        padding: 12px 14px;
      }
      .ais-slider-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 6px;
      }
      .ais-slider-val {
        font-size: 0.95rem;
        font-weight: 900;
        color: #0f172a;
      }
      .ais-slider-card input[type="range"] {
        width: 100%;
        accent-color: #ef4444;
        cursor: pointer;
      }
      .ais-slider-ticks {
        display: flex;
        justify-content: space-between;
        font-size: 0.68rem;
        color: #94a3b8;
        margin-top: 4px;
      }

      .ais-launch-btn {
        width: 100%;
        border: none;
        border-radius: 14px;
        padding: 15px;
        background: linear-gradient(135deg, #ef4444, #dc2626);
        color: #fff;
        font-size: 1rem;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 10px 24px rgba(239, 68, 68, 0.35);
        transition: transform 0.12s ease, opacity 0.15s ease;
      }
      .ais-launch-btn:hover:not(:disabled) { transform: translateY(-1px); }
      .ais-launch-btn:disabled { opacity: 0.65; cursor: wait; }

      .ais-results-box {
        background: #0f172a;
        color: #f8fafc;
        border-radius: 14px;
        padding: 14px;
        display: none;
      }
      .ais-results-box.show { display: block; }
      .ais-res-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-top: 8px;
      }
      .ais-res-item {
        background: #1e293b;
        border-radius: 10px;
        padding: 8px 10px;
      }
      .ais-res-k { font-size: 0.66rem; color: #94a3b8; text-transform: uppercase; font-weight: 700; }
      .ais-res-v { font-size: 0.88rem; font-weight: 800; color: #38bdf8; margin-top: 2px; }
    `;
    document.head.appendChild(style);
  }

  function calculateImpact(state) {
    const comp = COMPOSITIONS.find(c => c.id === state.comp) || COMPOSITIONS[1];
    const r = state.diameter / 2;
    const volume = (4 / 3) * Math.PI * Math.pow(r, 3);
    const mass = volume * comp.density;
    const vMs = state.speed * 1000;
    const keJoules = 0.5 * mass * vMs * vMs;
    const megatons = keJoules / 4.184e15;
    const sinTheta = Math.sin((state.angle * Math.PI) / 180);

    const isAirburst = state.diameter < 45 && comp.id !== 'iron' && comp.id !== 'gold';
    const craterDiameterM = isAirburst
      ? 0
      : 1.161 * Math.pow(comp.density / 2500, 1 / 3) * Math.pow(state.diameter, 0.78) * Math.pow(vMs, 0.44) * Math.pow(9.81, -0.22) * Math.pow(sinTheta, 1 / 3);

    const fireballRadiusM = 130 * Math.pow(Math.max(megatons, 0.001), 0.4);
    const thermalRadiusM = 1100 * Math.pow(Math.max(megatons, 0.001), 0.41);
    const blastRadiusM = 2200 * Math.pow(Math.max(megatons, 0.001), 0.33);
    const richter = Math.max(0, 0.67 * Math.log10(Math.max(keJoules, 1)) - 5.87);

    return {
      mass,
      megatons,
      isAirburst,
      craterDiameterM,
      fireballRadiusM,
      thermalRadiusM,
      blastRadiusM,
      richter
    };
  }

  function formatDist(meters, imperial) {
    if (imperial) {
      const feet = meters * 3.28084;
      if (feet < 5280) return `${Math.round(feet).toLocaleString()} ft`;
      return `${(feet / 5280).toFixed(2)} mi`;
    }
    if (meters < 1000) return `${Math.round(meters).toLocaleString()} m`;
    return `${(meters / 1000).toFixed(2)} km`;
  }

  function formatEnergy(mt) {
    if (mt < 0.001) return `~${Math.round(mt * 1e6)} t TNT`;
    if (mt < 1) return `~${Math.round(mt * 1000)} kt`;
    if (mt < 1000) return `~${Math.round(mt)} Mt`;
    return `~${(mt / 1000).toFixed(1)} Gt`;
  }

  function playWhooshSound(enabled, durationSec) {
    if (!enabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const bufferSize = Math.floor(ctx.sampleRate * durationSec);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 3.5;
      filter.frequency.setValueAtTime(1600, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + durationSec);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + durationSec * 0.85);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch (e) {}
  }

  function playBoomSound(enabled) {
    if (!enabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(115, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(22, ctx.currentTime + 0.95);
      gain.gain.setValueAtTime(0.38, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.05);
    } catch (e) {}
  }

  window.AsteroidImpactSimulator = {
    mount(container) {
      injectStyles();

      const state = {
        lat: 40.7128,
        lng: -74.0060,
        locName: 'New York City, USA',
        comp: 'stone',
        diameter: 120,
        speed: 20,
        angle: 45,
        imperial: false,
        mapStyle: 'streets',
        sound: true,
        isFalling: false
      };

      container.innerHTML = `
        <div class="ais-root">
          <div class="ais-map-stage" id="ais-map-stage">
            <div class="ais-hud-top">
              <div class="ais-pill-card">
                <span class="ais-title-dot"></span>
                <div>
                  <div style="font-weight:900; font-size:0.95rem; color:#0f172a;">Asteroid Launcher</div>
                  <div style="font-size:0.73rem; color:#64748b;">Click anywhere on Earth to set target</div>
                </div>
              </div>

              <div class="ais-toolbar-pill">
                <button class="ais-tbtn active" id="ais-unit-btn">Metric</button>
                <button class="ais-tbtn active" data-tile="streets">Streets</button>
                <button class="ais-tbtn" data-tile="satellite">Satellite</button>
                <button class="ais-tbtn" data-tile="dark">Dark</button>
                <button class="ais-tbtn" id="ais-sound-btn" title="Toggle Sound">🔊</button>
              </div>
            </div>

            <div class="ais-map-canvas" id="ais-leaflet-map"></div>
            <canvas class="ais-fx-canvas" id="ais-fx-canvas"></canvas>

            <div class="ais-hud-bottom">
              <form class="ais-search-bar" id="ais-search-form">
                <span>🔍</span>
                <input type="text" id="ais-search-input" placeholder="Search any real city or address..." />
                <button type="submit" class="ais-go-btn">Go</button>
              </form>

              <div class="ais-coord-tag" id="ais-coord-readout">
                <span style="width:8px;height:8px;border-radius:50%;background:#ef4444;display:inline-block;"></span>
                <span id="ais-coord-text">New York City, USA 40.71°N, 74.01°W</span>
              </div>

              <div class="ais-loc-row">
                ${LOCATIONS.map((l, idx) => `<button type="button" class="ais-loc-chip" data-loc-idx="${idx}">${l.icon} ${l.label}</button>`).join('')}
              </div>
            </div>
          </div>

          <aside class="ais-sidebar">
            <div class="ais-sb-header">
              <div>
                <div style="font-size:1.15rem; font-weight:900; color:#0f172a;">Design Your Asteroid</div>
                <div style="font-size:0.78rem; color:#64748b;">Customize mass, speed, and trajectory</div>
              </div>
              <div class="ais-energy-badge" id="ais-energy-pill">~130 Mt</div>
            </div>

            <div>
              <div class="ais-sec-label"><span>HISTORICAL PRESETS</span></div>
              <div class="ais-preset-grid">
                ${PRESETS.map((p, i) => `
                  <button type="button" class="ais-preset-btn" data-preset="${i}">
                    <div class="ais-preset-title">${p.name}</div>
                    <div class="ais-preset-sub">${p.sub}</div>
                  </button>
                `).join('')}
              </div>
            </div>

            <div>
              <div class="ais-sec-label">
                <span>COMPOSITION</span>
                <span id="ais-density-readout" style="color:#475569; font-family:monospace;">3,000 kg/m³</span>
              </div>
              <div class="ais-comp-grid">
                ${COMPOSITIONS.map(c => `
                  <button type="button" class="ais-comp-btn ${c.id === state.comp ? 'active' : ''}" data-comp="${c.id}">
                    <div style="font-size:1.15rem; margin-bottom:2px;">${c.icon}</div>
                    <div>${c.label}</div>
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="ais-slider-card">
              <div class="ais-slider-top">
                <span class="ais-sec-label" style="margin:0;">DIAMETER</span>
                <span class="ais-slider-val" id="ais-diam-val">120 m</span>
              </div>
              <input type="range" id="ais-diam-slider" min="10" max="1500" step="5" value="120" />
              <div class="ais-slider-ticks">
                <span>10 m (House)</span>
                <span id="ais-diam-ref">≈ Football field</span>
                <span>1.5 km</span>
              </div>
            </div>

            <div class="ais-slider-card">
              <div class="ais-slider-top">
                <span class="ais-sec-label" style="margin:0;">IMPACT SPEED</span>
                <span class="ais-slider-val" id="ais-speed-val">20 km/s</span>
              </div>
              <input type="range" id="ais-speed-slider" min="11" max="72" step="1" value="20" />
              <div class="ais-slider-ticks">
                <span>11 km/s</span>
                <span id="ais-mach-ref">Mach 58</span>
                <span>72 km/s</span>
              </div>
            </div>

            <div class="ais-slider-card">
              <div class="ais-slider-top">
                <span class="ais-sec-label" style="margin:0;">IMPACT ANGLE</span>
                <span class="ais-slider-val" id="ais-angle-val">45°</span>
              </div>
              <input type="range" id="ais-angle-slider" min="15" max="90" step="1" value="45" />
              <div class="ais-slider-ticks">
                <span>15° (Grazing)</span>
                <span>45° (Most Common)</span>
                <span>90° (Vertical)</span>
              </div>
            </div>

            <button type="button" class="ais-launch-btn" id="ais-launch-btn">🚀 Launch Asteroid</button>

            <div class="ais-results-box" id="ais-results-box">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:0.78rem; font-weight:800; color:#f97316; text-transform:uppercase;" id="ais-impact-type">Ground Impact Telemetry</span>
                <button type="button" id="ais-clear-rings" style="background:none;border:none;color:#94a3b8;font-size:0.72rem;cursor:pointer;text-decoration:underline;">Clear Rings</button>
              </div>
              <div class="ais-res-grid" id="ais-res-grid"></div>
            </div>
          </aside>
        </div>
      `;

      const mapStage = container.querySelector('#ais-map-stage');
      const mapEl = container.querySelector('#ais-leaflet-map');
      const fxCanvas = container.querySelector('#ais-fx-canvas');
      const fxCtx = fxCanvas.getContext('2d');
      const launchBtn = container.querySelector('#ais-launch-btn');
      const diamSlider = container.querySelector('#ais-diam-slider');
      const speedSlider = container.querySelector('#ais-speed-slider');
      const angleSlider = container.querySelector('#ais-angle-slider');

      function syncFxCanvasSize() {
        const rect = mapStage.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        fxCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
        fxCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
        fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function animateAsteroidFall(map, targetLatLng, stats, onImpactComplete) {
        syncFxCanvasSize();
        const rect = mapStage.getBoundingClientRect();
        const W = rect.width;
        const H = rect.height;

        const targetPt = map.latLngToContainerPoint(targetLatLng);
        // Trajectory angle: 90° falls straight down from top sky; 15° streaks across diagonally from upper-right sky
        const rad = ((90 - state.angle) * Math.PI) / 180;
        const travelDist = Math.max(H * 1.15, 750);
        const startX = targetPt.x + Math.sin(rad) * travelDist;
        const startY = targetPt.y - Math.cos(rad) * travelDist;

        // Faster speeds fall slightly quicker while keeping the streak dramatic
        const fallDurationMs = Math.max(650, 1250 - (state.speed - 11) * 9);
        playWhooshSound(state.sound, fallDurationMs / 1000);

        const particles = [];
        const rockRadius = Math.min(28, Math.max(7, Math.sqrt(state.diameter) * 0.72));
        const comp = COMPOSITIONS.find(c => c.id === state.comp) || COMPOSITIONS[1];
        const startTime = performance.now();

        function stepFall(now) {
          const elapsed = now - startTime;
          const t = Math.min(1, elapsed / fallDurationMs);
          // Slight atmospheric acceleration curve
          const easeT = t * (0.85 + 0.15 * t);

          const curPt = map.latLngToContainerPoint(targetLatLng);
          const curStartX = curPt.x + Math.sin(rad) * travelDist;
          const curStartY = curPt.y - Math.cos(rad) * travelDist;

          const x = curStartX + (curPt.x - curStartX) * easeT;
          const y = curStartY + (curPt.y - curStartY) * easeT;

          fxCtx.clearRect(0, 0, W, H);

          // Spawn glowing plasma & smoke particles along the entry path
          for (let i = 0; i < 4; i++) {
            particles.push({
              x: x + (Math.random() - 0.5) * rockRadius * 0.9,
              y: y + (Math.random() - 0.5) * rockRadius * 0.9,
              vx: (Math.random() - 0.5) * 1.6 - Math.sin(rad) * 1.2,
              vy: (Math.random() - 0.5) * 1.6 + Math.cos(rad) * 1.2,
              size: rockRadius * (0.45 + Math.random() * 0.65),
              alpha: 0.95,
              hue: Math.random() > 0.35 ? 28 : 48
            });
          }

          // Draw atmospheric plasma tail
          const tailLen = rockRadius * 7.5;
          const tailX = x - Math.sin(rad) * tailLen;
          const tailY = y + Math.cos(rad) * tailLen;
          const tailGrad = fxCtx.createLinearGradient(x, y, tailX, tailY);
          tailGrad.addColorStop(0, 'rgba(255, 250, 220, 0.95)');
          tailGrad.addColorStop(0.3, 'rgba(249, 115, 22, 0.75)');
          tailGrad.addColorStop(0.7, 'rgba(220, 38, 38, 0.28)');
          tailGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');

          fxCtx.beginPath();
          fxCtx.moveTo(x - Math.cos(rad) * rockRadius, y - Math.sin(rad) * rockRadius);
          fxCtx.lineTo(tailX, tailY);
          fxCtx.lineTo(x + Math.cos(rad) * rockRadius, y + Math.sin(rad) * rockRadius);
          fxCtx.closePath();
          fxCtx.fillStyle = tailGrad;
          fxCtx.fill();

          // Update & draw ember trail particles
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= 0.032;
            p.size *= 0.97;
            if (p.alpha <= 0) {
              particles.splice(i, 1);
              continue;
            }
            fxCtx.beginPath();
            fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            fxCtx.fillStyle = `hsla(${p.hue}, 100%, 58%, ${p.alpha})`;
            fxCtx.fill();
          }

          // Outer re-entry heat halo
          const halo = fxCtx.createRadialGradient(x, y, rockRadius * 0.3, x, y, rockRadius * 2.4);
          halo.addColorStop(0, 'rgba(255, 255, 255, 1)');
          halo.addColorStop(0.4, 'rgba(251, 146, 60, 0.85)');
          halo.addColorStop(1, 'rgba(239, 68, 68, 0)');
          fxCtx.beginPath();
          fxCtx.arc(x, y, rockRadius * 2.4, 0, Math.PI * 2);
          fxCtx.fillStyle = halo;
          fxCtx.fill();

          // Solid asteroid core
          fxCtx.beginPath();
          fxCtx.arc(x, y, rockRadius * 0.78, 0, Math.PI * 2);
          fxCtx.fillStyle = comp.color;
          fxCtx.fill();
          fxCtx.lineWidth = 2;
          fxCtx.strokeStyle = '#fef08a';
          fxCtx.stroke();

          if (t < 1) {
            requestAnimationFrame(stepFall);
          } else {
            // Impact Flash + Shockwave Burst!
            onImpactComplete();
            animateImpactExplosion(map, targetLatLng, particles);
          }
        }

        requestAnimationFrame(stepFall);
      }

      function animateImpactExplosion(map, targetLatLng, remainingParticles) {
        const rect = mapStage.getBoundingClientRect();
        const W = rect.width;
        const H = rect.height;
        const boomDuration = 750;
        const boomStart = performance.now();

        mapStage.classList.remove('shaking');
        void mapStage.offsetWidth;
        mapStage.classList.add('shaking');

        function stepBoom(now) {
          const p = Math.min(1, (now - boomStart) / boomDuration);
          const pt = map.latLngToContainerPoint(targetLatLng);

          fxCtx.clearRect(0, 0, W, H);

          // Screen flash fade
          if (p < 0.35) {
            const flashAlpha = (1 - p / 0.35) * 0.55;
            fxCtx.fillStyle = `rgba(255, 247, 237, ${flashAlpha})`;
            fxCtx.fillRect(0, 0, W, H);
          }

          // Expanding shockwave ring
          const ringR = 12 + p * 220;
          fxCtx.beginPath();
          fxCtx.arc(pt.x, pt.y, ringR, 0, Math.PI * 2);
          fxCtx.strokeStyle = `rgba(251, 146, 60, ${(1 - p) * 0.9})`;
          fxCtx.lineWidth = Math.max(1.5, (1 - p) * 8);
          fxCtx.stroke();

          // Bright core fireball flash
          const coreR = Math.max(4, (1 - p) * 85);
          const grad = fxCtx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, coreR);
          grad.addColorStop(0, `rgba(255, 255, 255, ${1 - p})`);
          grad.addColorStop(0.45, `rgba(249, 115, 22, ${(1 - p) * 0.85})`);
          grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
          fxCtx.beginPath();
          fxCtx.arc(pt.x, pt.y, coreR, 0, Math.PI * 2);
          fxCtx.fillStyle = grad;
          fxCtx.fill();

          // Fade remaining sparks
          for (let i = remainingParticles.length - 1; i >= 0; i--) {
            const sp = remainingParticles[i];
            sp.x += sp.vx * 1.5;
            sp.y += sp.vy * 1.5;
            sp.alpha -= 0.04;
            if (sp.alpha <= 0) {
              remainingParticles.splice(i, 1);
              continue;
            }
            fxCtx.beginPath();
            fxCtx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
            fxCtx.fillStyle = `hsla(${sp.hue}, 100%, 60%, ${sp.alpha})`;
            fxCtx.fill();
          }

          if (p < 1) {
            requestAnimationFrame(stepBoom);
          } else {
            fxCtx.clearRect(0, 0, W, H);
            mapStage.classList.remove('shaking');
          }
        }

        requestAnimationFrame(stepBoom);
      }

      function updateReadouts() {
        const comp = COMPOSITIONS.find(c => c.id === state.comp) || COMPOSITIONS[1];
        const stats = calculateImpact(state);

        container.querySelector('#ais-energy-pill').textContent = formatEnergy(stats.megatons);
        container.querySelector('#ais-density-readout').textContent = `${comp.density.toLocaleString()} kg/m³`;
        container.querySelector('#ais-diam-val').textContent = formatDist(state.diameter, state.imperial);
        container.querySelector('#ais-speed-val').textContent = state.imperial
          ? `${(state.speed * 0.621371).toFixed(1)} mi/s`
          : `${state.speed} km/s`;
        container.querySelector('#ais-mach-ref').textContent = `Mach ${Math.round((state.speed * 1000) / 343)}`;
        container.querySelector('#ais-angle-val').textContent = `${state.angle}°`;

        let refText = '≈ Football field';
        if (state.diameter < 30) refText = '≈ Bus / House';
        else if (state.diameter < 180) refText = '≈ Football field';
        else if (state.diameter < 500) refText = '≈ Skyscraper';
        else refText = '≈ Small Mountain';
        container.querySelector('#ais-diam-ref').textContent = refText;

        const ns = state.lat >= 0 ? 'N' : 'S';
        const ew = state.lng >= 0 ? 'E' : 'W';
        container.querySelector('#ais-coord-text').textContent =
          `${state.locName} ${Math.abs(state.lat).toFixed(2)}°${ns}, ${Math.abs(state.lng).toFixed(2)}°${ew}`;
      }

      ensureLeaflet(() => {
        const L = window.L;
        const map = L.map(mapEl, {
          center: [state.lat, state.lng],
          zoom: 11,
          zoomControl: false
        });

        L.control.zoom({ position: 'bottomright' }).addTo(map);

        let baseLayer = L.tileLayer(TILE_LAYERS.streets, {
          attribution: 'Tiles &copy; Esri',
          maxZoom: 18
        }).addTo(map);

        const impactGroup = L.layerGroup().addTo(map);

        const targetIcon = L.divIcon({
          className: 'ais-target-pin',
          html: `<div style="width:18px;height:18px;border-radius:50%;background:#ef4444;border:3px solid #fff;box-shadow:0 0 14px #ef4444;"></div>`,
          iconSize: [18, 18],
          iconAnchor: [9, 9]
        });

        const targetMarker = L.marker([state.lat, state.lng], { icon: targetIcon }).addTo(map);

        function setTarget(lat, lng, label) {
          state.lat = lat;
          state.lng = lng;
          state.locName = label || 'Custom Target';
          targetMarker.setLatLng([lat, lng]);
          updateReadouts();
        }

        map.on('click', (e) => {
          setTarget(e.latlng.lat, e.latlng.lng, 'Target Coordinates');
        });

        setTimeout(() => {
          map.invalidateSize();
          syncFxCanvasSize();
        }, 100);

        if (typeof ResizeObserver !== 'undefined') {
          new ResizeObserver(() => {
            map.invalidateSize();
            syncFxCanvasSize();
          }).observe(mapStage);
        }

        // Tile switcher
        container.querySelectorAll('[data-tile]').forEach(btn => {
          btn.addEventListener('click', () => {
            container.querySelectorAll('[data-tile]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const key = btn.getAttribute('data-tile');
            map.removeLayer(baseLayer);
            baseLayer = L.tileLayer(TILE_LAYERS[key], {
              attribution: key === 'dark' ? '&copy; CARTO' : 'Tiles &copy; Esri',
              maxZoom: 18
            }).addTo(map);
          });
        });

        // Preset city chips
        container.querySelectorAll('[data-loc-idx]').forEach(btn => {
          btn.addEventListener('click', () => {
            const loc = LOCATIONS[Number(btn.getAttribute('data-loc-idx'))];
            if (!loc) return;
            setTarget(loc.lat, loc.lng, loc.name);
            map.flyTo([loc.lat, loc.lng], 11, { duration: 0.9 });
          });
        });

        // Real city geocoding search via Nominatim
        container.querySelector('#ais-search-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const q = container.querySelector('#ais-search-input').value.trim();
          if (!q) return;
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`);
            const data = await res.json();
            if (data && data[0]) {
              const lat = parseFloat(data[0].lat);
              const lng = parseFloat(data[0].lon);
              const name = data[0].display_name.split(',').slice(0, 2).join(',');
              setTarget(lat, lng, name);
              map.flyTo([lat, lng], 11, { duration: 1.0 });
            }
          } catch (err) {}
        });

        // Launch simulation with animated sky entry!
        launchBtn.addEventListener('click', () => {
          if (state.isFalling) return;
          state.isFalling = true;
          launchBtn.disabled = true;
          launchBtn.textContent = '☄️ Incoming Asteroid...';

          const stats = calculateImpact(state);
          impactGroup.clearLayers();
          container.querySelector('#ais-results-box').classList.remove('show');

          const targetLatLng = L.latLng(state.lat, state.lng);

          animateAsteroidFall(map, targetLatLng, stats, () => {
            playBoomSound(state.sound);
            state.isFalling = false;
            launchBtn.disabled = false;
            launchBtn.textContent = '🚀 Launch Asteroid';

            // Shockwave ring
            L.circle([state.lat, state.lng], {
              radius: stats.blastRadiusM,
              color: '#38bdf8',
              weight: 2,
              fillColor: '#38bdf8',
              fillOpacity: 0.12
            }).addTo(impactGroup).bindTooltip(`Air Blast Shockwave: ${formatDist(stats.blastRadiusM, state.imperial)}`);

            // Thermal radiation ring
            L.circle([state.lat, state.lng], {
              radius: stats.thermalRadiusM,
              color: '#f97316',
              weight: 2,
              fillColor: '#f97316',
              fillOpacity: 0.18
            }).addTo(impactGroup).bindTooltip(`Thermal Burn Radius: ${formatDist(stats.thermalRadiusM, state.imperial)}`);

            // Fireball ring
            L.circle([state.lat, state.lng], {
              radius: stats.fireballRadiusM,
              color: '#fef08a',
              weight: 2,
              fillColor: '#ef4444',
              fillOpacity: 0.35
            }).addTo(impactGroup).bindTooltip(`Fireball: ${formatDist(stats.fireballRadiusM * 2, state.imperial)}`);

            // Crater ring
            if (!stats.isAirburst && stats.craterDiameterM > 0) {
              L.circle([state.lat, state.lng], {
                radius: stats.craterDiameterM / 2,
                color: '#0f172a',
                weight: 3,
                fillColor: '#1e293b',
                fillOpacity: 0.65
              }).addTo(impactGroup).bindTooltip(`Crater Diameter: ${formatDist(stats.craterDiameterM, state.imperial)}`);
            }

            const bounds = L.latLng([state.lat, state.lng]).toBounds(Math.max(stats.blastRadiusM * 2.4, 2000));
            map.fitBounds(bounds, { padding: [40, 40] });

            const resBox = container.querySelector('#ais-results-box');
            resBox.classList.add('show');
            container.querySelector('#ais-impact-type').textContent = stats.isAirburst
              ? '💥 High-Altitude Airburst'
              : '☄️ Surface Crater Impact';

            container.querySelector('#ais-res-grid').innerHTML = `
              <div class="ais-res-item">
                <div class="ais-res-k">Kinetic Energy</div>
                <div class="ais-res-v">${formatEnergy(stats.megatons)}</div>
              </div>
              <div class="ais-res-item">
                <div class="ais-res-k">Crater Width</div>
                <div class="ais-res-v">${stats.isAirburst ? 'None (Airburst)' : formatDist(stats.craterDiameterM, state.imperial)}</div>
              </div>
              <div class="ais-res-item">
                <div class="ais-res-k">Fireball Width</div>
                <div class="ais-res-v">${formatDist(stats.fireballRadiusM * 2, state.imperial)}</div>
              </div>
              <div class="ais-res-item">
                <div class="ais-res-k">Shockwave Radius</div>
                <div class="ais-res-v">${formatDist(stats.blastRadiusM, state.imperial)}</div>
              </div>
              <div class="ais-res-item">
                <div class="ais-res-k">Thermal Radius</div>
                <div class="ais-res-v">${formatDist(stats.thermalRadiusM, state.imperial)}</div>
              </div>
              <div class="ais-res-item">
                <div class="ais-res-k">Seismic Quake</div>
                <div class="ais-res-v">M ${stats.richter.toFixed(1)} Richter</div>
              </div>
            `;
          });
        });

        container.querySelector('#ais-clear-rings').addEventListener('click', () => {
          impactGroup.clearLayers();
          container.querySelector('#ais-results-box').classList.remove('show');
        });
      });

      // UI Controls
      container.querySelector('#ais-unit-btn').addEventListener('click', (e) => {
        state.imperial = !state.imperial;
        e.target.textContent = state.imperial ? 'Imperial' : 'Metric';
        updateReadouts();
      });

      container.querySelector('#ais-sound-btn').addEventListener('click', (e) => {
        state.sound = !state.sound;
        e.target.textContent = state.sound ? '🔊' : '🔇';
      });

      container.querySelectorAll('[data-comp]').forEach(btn => {
        btn.addEventListener('click', () => {
          container.querySelectorAll('[data-comp]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          state.comp = btn.getAttribute('data-comp');
          updateReadouts();
        });
      });

      container.querySelectorAll('[data-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const p = PRESETS[Number(btn.getAttribute('data-preset'))];
          if (!p) return;
          state.diameter = p.d;
          state.comp = p.comp;
          state.speed = p.v;
          state.angle = p.angle;
          diamSlider.value = p.d;
          speedSlider.value = p.v;
          angleSlider.value = p.angle;
          container.querySelectorAll('[data-comp]').forEach(b => {
            b.classList.toggle('active', b.getAttribute('data-comp') === p.comp);
          });
          updateReadouts();
        });
      });

      diamSlider.addEventListener('input', () => {
        state.diameter = Number(diamSlider.value);
        updateReadouts();
      });

      speedSlider.addEventListener('input', () => {
        state.speed = Number(speedSlider.value);
        updateReadouts();
      });

      angleSlider.addEventListener('input', () => {
        state.angle = Number(angleSlider.value);
        updateReadouts();
      });

      updateReadouts();
    }
  };
})();