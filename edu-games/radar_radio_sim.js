// Interactive RF Hardware Builder, IQ Constellation, Spectrum & Radar Ops Lab (v3.0)
// File: edu Games/radar_radio_sim.js

function mountRadarRadioLab(targetOrId = document.body) {
  const container =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId)
      : targetOrId || document.body;
  if (!container) return;

  if (window.__radarRadioRafId) {
    cancelAnimationFrame(window.__radarRadioRafId);
    window.__radarRadioRafId = null;
  }

  if (!document.getElementById('pwr-tailwind-cdn') && !window.tailwind) {
    const tw = document.createElement('script');
    tw.id = 'pwr-tailwind-cdn';
    tw.src = 'https://cdn.tailwindcss.com';
    document.head.appendChild(tw);
  }
  if (!document.getElementById('pwr-google-fonts')) {
    const gf = document.createElement('link');
    gf.id = 'pwr-google-fonts';
    gf.rel = 'stylesheet';
    gf.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=JetBrains+Mono:wght@400;600;700&display=swap';
    document.head.appendChild(gf);
  }

  if (!document.getElementById('rr-lab-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'rr-lab-styles';
    styleEl.textContent = `
      .rr-root {
        background-color: #070b14;
        color: #f1f5f9;
        font-family: 'Inter', sans-serif;
        border-radius: 12px;
        border: 1px solid #263142;
        overflow: hidden;
      }
      .rr-root * {
        box-sizing: border-box;
      }
      .rr-root .font-mono-tech {
        font-family: 'JetBrains Mono', monospace;
        font-variant-numeric: tabular-nums;
      }
      .rr-root .panel-bezel {
        background: linear-gradient(145deg, #111827 0%, #0b101b 100%);
        border: 1px solid #263246;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 6px 18px rgba(0, 0, 0, 0.55);
        border-radius: 10px;
      }
      .rr-root .ctrl-btn {
        background: #152033;
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 7px;
        transition: all 0.12s ease;
        user-select: none;
      }
      .rr-root .ctrl-btn:hover:not(:disabled) {
        border-color: #38bdf8;
        color: #ffffff;
      }
      .rr-root .ctrl-btn.active {
        background: #2563eb;
        border-color: #93c5fd;
        color: #ffffff;
        font-weight: 800;
      }
      .rr-root input[type="range"] {
        accent-color: #38bdf8;
        cursor: pointer;
      }
    `;
    document.head.appendChild(styleEl);
  }

  container.innerHTML = `
<div class="rr-root flex flex-col">
  <!-- TOP HUD -->
  <header class="bg-[#0b101b] border-b border-slate-800 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <div class="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]"></div>
      <h1 class="text-xs sm:text-sm font-black tracking-wider uppercase text-slate-100">
        RF HARDWARE BUILDER, IQ CONSTELLATION &amp; RADAR OPS v3
      </h1>
      <span id="rr-link-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/70 font-bold">
        ✅ TX &amp; RX LOCKED
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <button id="rr-sound-btn" onclick="rrToggleAudio()" class="ctrl-btn active px-2 py-1 text-[10px] font-mono-tech text-amber-300 cursor-pointer">🔊 Audio: ON</button>
      <button id="rr-autoping-btn" onclick="rrToggleAutoPing()" class="ctrl-btn px-2 py-1 text-[10px] font-mono-tech text-sky-300 cursor-pointer">🔄 Auto-Ping: OFF</button>
      <button onclick="rrLoadRigPreset('full_link')" class="ctrl-btn px-2.5 py-1 text-[10px] font-mono-tech text-emerald-300 font-bold cursor-pointer">⚡ Full Rig</button>
      <button onclick="rrLoadRigPreset('radar_only')" class="ctrl-btn px-2.5 py-1 text-[10px] font-mono-tech text-cyan-300 cursor-pointer">📡 Radar Rig</button>
      <button onclick="rrLoadRigPreset('empty')" class="ctrl-btn px-2.5 py-1 text-[10px] font-mono-tech text-rose-300 cursor-pointer">🗑️ Clear</button>
    </div>
  </header>

  <!-- MAIN WORKSPACE -->
  <div class="p-2.5 grid grid-cols-1 xl:grid-cols-12 gap-2.5">

    <!-- LEFT COLUMN: MISSIONS, PART PALETTE, TEXT PACKET & CHANNEL (5 COLS) -->
    <div class="xl:col-span-5 flex flex-col gap-2">

      <!-- 1. ENGINEERING MISSIONS BAR (6 MISSIONS) -->
      <section class="panel-bezel p-2 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-purple-400">1. RF &amp; Radar Engineering Missions</span>
          <span id="rr-mission-status" class="font-mono-tech text-[10px] text-amber-300 font-bold">MISSION 1/6</span>
        </div>
        <div class="grid grid-cols-6 gap-1 text-[9.5px] font-mono-tech">
          <button onclick="rrSelectMission(0)" data-rrmiss="0" class="ctrl-btn active py-1 cursor-pointer">M1</button>
          <button onclick="rrSelectMission(1)" data-rrmiss="1" class="ctrl-btn py-1 cursor-pointer">M2</button>
          <button onclick="rrSelectMission(2)" data-rrmiss="2" class="ctrl-btn py-1 cursor-pointer">M3</button>
          <button onclick="rrSelectMission(3)" data-rrmiss="3" class="ctrl-btn py-1 cursor-pointer">M4</button>
          <button onclick="rrSelectMission(4)" data-rrmiss="4" class="ctrl-btn py-1 cursor-pointer">M5</button>
          <button onclick="rrSelectMission(5)" data-rrmiss="5" class="ctrl-btn py-1 cursor-pointer">M6</button>
        </div>
        <p id="rr-mission-desc" class="text-[10.5px] text-slate-300 m-0 leading-snug bg-[#060a12] border border-slate-800 rounded p-1.5">
          <strong>Mission 1 (Orbital Relay):</strong> Set Link Distance ≥ 140 km and deliver a packet with <strong>0.0% BER</strong>.
        </p>
      </section>

      <!-- 2. BUILD & WIRE RF HARDWARE PALETTE (14 MODULES) -->
      <section class="panel-bezel p-2 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">2. RF Hardware Palette (14 Modules)</span>
          <span class="font-mono-tech text-[9.5px] text-slate-400">Select part → click workbench</span>
        </div>

        <div class="grid grid-cols-4 gap-1 text-[9.5px] font-mono-tech">
          <button onclick="rrSelectPart('terminal')" data-rrpart="terminal" class="ctrl-btn py-1 px-1 text-center cursor-pointer">⌨️ Data Term</button>
          <button onclick="rrSelectPart('encryptor')" data-rrpart="encryptor" class="ctrl-btn py-1 px-1 text-center text-indigo-300 cursor-pointer">🔐 AES Crypt</button>
          <button onclick="rrSelectPart('modulator')" data-rrpart="modulator" class="ctrl-btn py-1 px-1 text-center cursor-pointer">〰️ Modulator</button>
          <button onclick="rrSelectPart('pa')" data-rrpart="pa" class="ctrl-btn py-1 px-1 text-center cursor-pointer">🔋 Power Amp</button>

          <button onclick="rrSelectPart('duplexer')" data-rrpart="duplexer" class="ctrl-btn py-1 px-1 text-center cursor-pointer">🔀 T/R Switch</button>
          <button onclick="rrSelectPart('antenna_dish')" data-rrpart="antenna_dish" class="ctrl-btn py-1 px-1 text-center text-sky-300 cursor-pointer">📡 Dish Ant.</button>
          <button onclick="rrSelectPart('antenna_omni')" data-rrpart="antenna_omni" class="ctrl-btn py-1 px-1 text-center text-sky-300 cursor-pointer">🗼 Omni Ant.</button>
          <button onclick="rrSelectPart('lna')" data-rrpart="lna" class="ctrl-btn py-1 px-1 text-center text-emerald-300 cursor-pointer">📶 RX LNA</button>

          <button onclick="rrSelectPart('filter')" data-rrpart="filter" class="ctrl-btn py-1 px-1 text-center text-cyan-300 cursor-pointer">🎛️ BP Filter</button>
          <button onclick="rrSelectPart('fec')" data-rrpart="fec" class="ctrl-btn py-1 px-1 text-center text-amber-300 cursor-pointer">🛡️ FEC Fix</button>
          <button onclick="rrSelectPart('demod')" data-rrpart="demod" class="ctrl-btn py-1 px-1 text-center text-emerald-300 cursor-pointer">📟 Packet RX</button>
          <button onclick="rrSelectPart('ppi')" data-rrpart="ppi" class="ctrl-btn py-1 px-1 text-center text-purple-300 cursor-pointer">🎯 Radar PPI</button>

          <button onclick="rrSelectPart('spectrum')" data-rrpart="spectrum" class="ctrl-btn py-1 px-1 text-center text-pink-300 col-span-2 cursor-pointer">📊 FFT Spectrum</button>
          <button onclick="rrSelectPart('iqscope')" data-rrpart="iqscope" class="ctrl-btn py-1 px-1 text-center text-blue-300 col-span-2 cursor-pointer">🔵 IQ Constellation</button>
        </div>

        <div class="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-800 text-[10px] font-mono-tech">
          <button onclick="rrSetWorkbenchTool('interact')" data-rrtool="interact" class="ctrl-btn active py-1 cursor-pointer">🖐️ Move / Wire</button>
          <button onclick="rrSetWorkbenchTool('place')" data-rrtool="place" class="ctrl-btn py-1 text-amber-300 cursor-pointer">➕ Place Part</button>
          <button onclick="rrSetWorkbenchTool('delete')" data-rrtool="delete" class="ctrl-btn py-1 text-rose-300 cursor-pointer">✂️ Cut / Delete</button>
        </div>
      </section>

      <!-- 3. 2-WAY TEXT PACKET TRANSCEIVER -->
      <section class="panel-bezel p-2 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-sky-400">3. 2-Way Text Packet Transceiver</span>
          <span id="rr-pkt-status" class="font-mono-tech text-[10px] text-emerald-300 font-bold">READY TO TRANSMIT</span>
        </div>

        <div class="flex gap-1.5">
          <input
            id="rr-packet-input"
            type="text"
            maxlength="44"
            value="REQUEST ORBITAL VECTOR"
            placeholder="Type message packet to send..."
            class="flex-1 bg-[#060a12] border border-slate-700 focus:border-sky-400 outline-none text-slate-100 text-xs rounded-lg px-2.5 py-1.5 font-mono-tech"
          />
          <button
            onclick="rrSendTextPacket()"
            class="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-mono-tech text-xs font-extrabold cursor-pointer whitespace-nowrap"
          >
            📤 Send
          </button>
        </div>

        <div class="grid grid-cols-4 gap-1 text-[9.5px] font-mono-tech">
          <button onclick="rrSetMod('QAM16')" data-rrmod="QAM16" class="ctrl-btn active py-1 cursor-pointer">16-QAM</button>
          <button onclick="rrSetMod('FSK')" data-rrmod="FSK" class="ctrl-btn py-1 cursor-pointer">FSK</button>
          <button onclick="rrSetMod('FM')" data-rrmod="FM" class="ctrl-btn py-1 cursor-pointer">FM</button>
          <button onclick="rrSetMod('PULSE')" data-rrmod="PULSE" class="ctrl-btn py-1 text-amber-300 cursor-pointer">Radar Ping</button>
        </div>

        <div class="bg-[#050810] border border-slate-800 rounded-lg p-2 space-y-1 font-mono-tech text-[10.5px]">
          <div class="flex items-center justify-between gap-2">
            <div class="min-w-0 flex-1">
              <span class="text-[8.5px] text-slate-400 block">RX DECODED PACKET:</span>
              <div id="rr-rx-output" class="text-emerald-300 font-bold truncate">Waiting for transmission...</div>
            </div>
            <div class="text-right shrink-0">
              <span class="text-[8.5px] text-slate-400 block">BER / DATA RATE</span>
              <span id="rr-ber-val" class="text-[11px] font-bold text-emerald-300">0.0% • 48 Mbps</span>
            </div>
          </div>
          <div class="border-t border-slate-800/80 pt-1 flex items-center justify-between gap-2">
            <div class="min-w-0 flex-1">
              <span class="text-[8.5px] text-purple-300 block">GROUND CONTROL RETURN ECHO:</span>
              <div id="rr-ack-output" class="text-purple-200 truncate text-[10px]">--</div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. ATMOSPHERE, RF & RADAR CONTROLS -->
      <section class="panel-bezel p-2 space-y-1.5">
        <div class="grid grid-cols-4 gap-1 text-[9.5px] font-mono-tech">
          <button onclick="rrSetWeather('clear')" data-rrwx="clear" class="ctrl-btn active py-1 cursor-pointer">☀️ Clear</button>
          <button onclick="rrSetWeather('rain')" data-rrwx="rain" class="ctrl-btn py-1 text-sky-300 cursor-pointer">🌧️ Rain Fade</button>
          <button onclick="rrSetWeather('solar')" data-rrwx="solar" class="ctrl-btn py-1 text-amber-300 cursor-pointer">🌞 Solar Flare</button>
          <button onclick="rrSetWeather('skip')" data-rrwx="skip" class="ctrl-btn py-1 text-emerald-300 cursor-pointer">🌐 Iono Skip</button>
        </div>

        <div class="grid grid-cols-2 gap-2 text-[10.5px] font-mono-tech">
          <div>
            <div class="flex justify-between text-slate-300">
              <span>Carrier Freq</span>
              <span id="rr-freq-val" class="text-sky-300 font-bold">2.40 GHz</span>
            </div>
            <input id="rr-freq" type="range" min="30" max="12000" step="30" value="2400" class="w-full" />
          </div>

          <div>
            <div class="flex justify-between text-slate-300">
              <span>TX Power</span>
              <span id="rr-pow-val" class="text-amber-300 font-bold">40 W</span>
            </div>
            <input id="rr-pow" type="range" min="1" max="300" step="1" value="40" class="w-full" />
          </div>

          <div>
            <div class="flex justify-between text-slate-300">
              <span>Link Distance</span>
              <span id="rr-dist-val" class="text-purple-300 font-bold">75 km</span>
            </div>
            <input id="rr-dist" type="range" min="5" max="450" step="5" value="75" class="w-full" />
          </div>

          <div>
            <div class="flex justify-between text-slate-300">
              <span>Radar Sweep</span>
              <span id="rr-rpm-val" class="text-emerald-300 font-bold">24 RPM</span>
            </div>
            <input id="rr-rpm" type="range" min="6" max="60" step="2" value="24" class="w-full" />
          </div>
        </div>

        <div class="grid grid-cols-4 gap-1 pt-1 border-t border-slate-800 text-[9.5px] font-mono-tech">
          <button onclick="rrSpawnRadarTarget('jet')" class="ctrl-btn py-1 text-emerald-300 cursor-pointer">+✈️ Jet</button>
          <button onclick="rrSpawnRadarTarget('stealth')" class="ctrl-btn py-1 text-purple-300 cursor-pointer">+🦇 Stealth</button>
          <button id="rr-mti-btn" onclick="rrToggleMTI()" class="ctrl-btn active py-1 text-cyan-300 cursor-pointer">🎯 MTI: ON</button>
          <button id="rr-jam-btn" onclick="rrToggleJammer()" class="ctrl-btn py-1 text-rose-300 cursor-pointer">⚡ Jammer: OFF</button>
        </div>
      </section>
    </div>

    <!-- RIGHT COLUMN: WORKBENCH, PPI RADAR SCOPE, SPECTRUM & IQ CONSTELLATION (7 COLS) -->
    <div class="xl:col-span-7 flex flex-col gap-2">
      <div class="panel-bezel p-2 flex flex-col">

        <!-- Live Telemetry Bar -->
        <div class="bg-[#060911] border border-slate-800 rounded-lg p-2 mb-1.5 grid grid-cols-4 gap-2 font-mono-tech text-center">
          <div>
            <div class="text-[9px] text-slate-400">LINK SNR</div>
            <div id="rr-hud-snr" class="text-xs font-bold text-sky-300">+21.8 dB</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">PATH + WX LOSS</div>
            <div id="rr-hud-fspl" class="text-xs font-bold text-amber-300">137.5 dB</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">LOCKED TARGET</div>
            <div id="rr-hud-target" class="text-[11px] font-bold text-emerald-300 truncate">Click PPI Blip</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">TARGET TELEMETRY</div>
            <div id="rr-hud-tgtinfo" class="text-[10px] font-bold text-purple-300 truncate">No Lock</div>
          </div>
        </div>

        <!-- Unified Simulation Canvas -->
        <div class="relative w-full bg-[#04070d] rounded-lg overflow-hidden border border-slate-800" style="aspect-ratio: 16 / 10;">
          <canvas id="rrBuildCanvas" width="840" height="525" class="w-full h-full block cursor-crosshair"></canvas>
        </div>

        <!-- Diagnostic Note Bar -->
        <div class="mt-2 bg-[#080d17] border border-slate-800 rounded-lg p-2">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-0.5">
            <span class="font-mono-tech text-[10px] font-bold text-sky-400">📡 RF CHANNEL &amp; TELEMETRY LOG</span>
            <span class="font-mono-tech text-[9.5px] text-emerald-300">
              High GHz suffers Rain Fade • Low MHz bounces off Ionosphere!
            </span>
          </div>
          <p id="rr-edu-note" class="text-[11px] text-slate-300 m-0 leading-snug">
            2-Way RF &amp; Radar Rig online! Send a text packet to receive a live Ground Control return packet across the airwaves.
          </p>
        </div>
      </div>
    </div>

  </div>
</div>
`;

  const canvas = document.getElementById('rrBuildCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const SPEED_OF_LIGHT = 299792458;

  const PART_DEFS = {
    terminal:     { label: 'Data Term',  sub: '2-Way TX',   color: '#38bdf8', hasIn: false, hasOut: true,  w: 78, h: 38 },
    encryptor:    { label: 'AES Crypt',  sub: '256-Bit',    color: '#818cf8', hasIn: true,  hasOut: true,  w: 78, h: 38 },
    modulator:    { label: 'Modulator',  sub: 'RF Carrier', color: '#6366f1', hasIn: true,  hasOut: true,  w: 78, h: 38 },
    pa:           { label: 'Power Amp',  sub: '+16 dB PA',  color: '#f59e0b', hasIn: true,  hasOut: true,  w: 78, h: 38 },
    duplexer:     { label: 'T/R Switch', sub: 'Duplexer',   color: '#fb7185', hasIn: true,  hasOut: true,  w: 78, h: 38 },
    antenna_dish: { label: 'Dish Ant.',  sub: '+19 dBi',    color: '#22d3ee', hasIn: true,  hasOut: true,  w: 78, h: 38 },
    antenna_omni: { label: 'Omni Ant.',  sub: '+3 dBi',     color: '#38bdf8', hasIn: true,  hasOut: true,  w: 78, h: 38 },
    lna:          { label: 'RX LNA',     sub: '+15 dB LNA', color: '#34d399', hasIn: true,  hasOut: true,  w: 78, h: 38 },
    filter:       { label: 'BP Filter',  sub: '+11 dB SNR', color: '#2dd4bf', hasIn: true,  hasOut: true,  w: 78, h: 38 },
    fec:          { label: 'FEC Fix',    sub: 'Error Heal', color: '#fbbf24', hasIn: true,  hasOut: true,  w: 78, h: 38 },
    demod:        { label: 'Packet RX',  sub: 'Decoder',    color: '#10b981', hasIn: true,  hasOut: false, w: 78, h: 38 },
    ppi:          { label: 'Radar PPI',  sub: 'Echo Scope', color: '#c084fc', hasIn: true,  hasOut: false, w: 78, h: 38 },
    spectrum:     { label: 'Spectrum',   sub: 'FFT Scope',  color: '#f472b6', hasIn: true,  hasOut: false, w: 78, h: 38 },
    iqscope:      { label: 'IQ Scope',   sub: 'Phase Plot', color: '#60a5fa', hasIn: true,  hasOut: false, w: 78, h: 38 }
  };

  const MISSIONS = [
    {
      desc: '<strong>Mission 1 (Orbital Relay):</strong> Set Link Distance ≥ 140 km and deliver a packet with <strong>0.0% BER</strong>.',
      setup() {
        state.distanceKm = 150;
        rrSetWeather('clear');
        state.jammerOn = false;
        document.getElementById('rr-dist').value = 150;
        syncSliders();
      },
      check(res) {
        return res && res.ber === 0 && state.distanceKm >= 140;
      }
    },
    {
      desc: '<strong>Mission 2 (Rain Fade Mitigation):</strong> Heavy Rain attenuates high GHz! Tune Carrier Freq ≤ 1,200 MHz (L-Band) and send a 0.0% BER packet.',
      setup() {
        state.freqMHz = 9600;
        state.distanceKm = 110;
        document.getElementById('rr-freq').value = 9600;
        document.getElementById('rr-dist').value = 110;
        rrSetWeather('rain');
        syncSliders();
      },
      check(res) {
        return res && res.ber === 0 && state.weather === 'rain' && state.freqMHz <= 1200;
      }
    },
    {
      desc: '<strong>Mission 3 (Ionospheric Over-The-Horizon):</strong> Send a clean packet across <strong>400 km</strong> by switching Weather to <strong>🌐 Iono Skip</strong> and tuning below 60 MHz (HF/VHF)!',
      setup() {
        state.distanceKm = 400;
        document.getElementById('rr-dist').value = 400;
        rrSetWeather('skip');
        syncSliders();
      },
      check(res) {
        return res && res.ber === 0 && state.distanceKm >= 380 && state.freqMHz <= 90;
      }
    },
    {
      desc: '<strong>Mission 4 (Encrypted Link):</strong> Place & wire a <strong>🔐 AES Crypt</strong> block into your TX chain and send a secure packet with 0.0% BER.',
      setup() {
        rrSetWeather('clear');
        syncSliders();
      },
      check(res, circuit) {
        return res && res.ber === 0 && circuit.hasCrypt;
      }
    },
    {
      desc: '<strong>Mission 5 (Stealth Intercept):</strong> Tune Carrier Freq ≥ 8,000 MHz (X-Band), spawn a <strong>+🦇 Stealth</strong> target, and click its blip on the Radar PPI!',
      setup() {
        rrSetWeather('clear');
        rrSpawnRadarTarget('stealth');
        syncSliders();
      },
      check() {
        const locked = state.radarTargets.find((t) => t.id === state.lockedTargetId);
        return Boolean(locked && locked.type === 'stealth' && state.freqMHz >= 8000);
      }
    },
    {
      desc: '<strong>Mission 6 (Jammer + Solar Storm):</strong> Defeat simultaneous Jammer + Solar Flare interference using <strong>🎛️ BP Filter</strong> + <strong>🛡️ FEC Fix</strong> (0.0% BER).',
      setup() {
        rrSetWeather('solar');
        state.jammerOn = true;
        document.getElementById('rr-jam-btn').textContent = '⚡ Jammer: ON';
        document.getElementById('rr-jam-btn').classList.add('active');
        syncSliders();
      },
      check(res, circuit) {
        return res && res.ber === 0 && circuit.hasFilter && circuit.hasFEC;
      }
    }
  ];

  const state = {
    missionIdx: 0,
    completedMissions: new Set(),
    audioOn: true,
    autoPing: false,
    autoPingTimer: 0,
    audioCtx: null,
    tool: 'interact',
    selectedPart: 'encryptor',
    modulation: 'QAM16',
    weather: 'clear',
    freqMHz: 2400,
    txPowerW: 40,
    distanceKm: 75,
    radarRpm: 24,
    mtiOn: true,
    jammerOn: false,
    nodes: [],
    wires: [],
    nextId: 1,
    draggingNode: null,
    dragOffX: 0,
    dragOffY: 0,
    wiringFromNode: null,
    mouseX: 0,
    mouseY: 0,
    time: 0,
    activePacket: null,
    returnPacket: null,
    radarSweep: 0,
    lockedTargetId: null,
    radarTargets: [],
    radarBlips: [],
    clutterDots: []
  };

  for (let i = 0; i < 45; i++) {
    state.clutterDots.push({
      ang: Math.random() * Math.PI * 2,
      dist: 0.14 + Math.random() * 0.45
    });
  }

  function playTone(freq, duration = 0.06, type = 'sine', vol = 0.04) {
    if (!state.audioOn) return;
    try {
      if (!state.audioCtx) {
        state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (state.audioCtx.state === 'suspended') state.audioCtx.resume();
      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, state.audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, state.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, state.audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(state.audioCtx.destination);
      osc.start();
      osc.stop(state.audioCtx.currentTime + duration);
    } catch (e) {}
  }

  function playPacketBurstAudio(isReturn = false) {
    if (!state.audioOn) return;
    const freqs = isReturn ? [1560, 1320, 1760, 2080] : [980, 1320, 980, 1560, 1760];
    freqs.forEach((f, idx) => {
      setTimeout(() => playTone(f, 0.05, 'triangle', 0.04), idx * 50);
    });
  }

  window.rrToggleAudio = function() {
    state.audioOn = !state.audioOn;
    const btn = document.getElementById('rr-sound-btn');
    btn.textContent = state.audioOn ? '🔊 Audio: ON' : '🔇 Audio: OFF';
    btn.classList.toggle('active', state.audioOn);
  };

  window.rrToggleAutoPing = function() {
    state.autoPing = !state.autoPing;
    state.autoPingTimer = 0;
    const btn = document.getElementById('rr-autoping-btn');
    btn.textContent = state.autoPing ? '🔄 Auto-Ping: ON' : '🔄 Auto-Ping: OFF';
    btn.classList.toggle('active', state.autoPing);
    if (state.autoPing) rrSendTextPacket();
  };

  window.rrSetWeather = function(wx) {
    state.weather = wx;
    document.querySelectorAll('[data-rrwx]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-rrwx') === wx);
    });
    evaluateCircuit();
  };

  function createNode(type, x, y) {
    const def = PART_DEFS[type];
    const node = {
      id: state.nextId++,
      type,
      label: def.label,
      sub: def.sub,
      color: def.color,
      hasIn: def.hasIn,
      hasOut: def.hasOut,
      x,
      y,
      w: def.w,
      h: def.h
    };
    state.nodes.push(node);
    return node;
  }

  function addWire(fromNode, toNode) {
    if (!fromNode || !toNode || fromNode.id === toNode.id) return;
    if (!fromNode.hasOut || !toNode.hasIn) return;
    const exists = state.wires.some((w) => w.from === fromNode.id && w.to === toNode.id);
    if (!exists) {
      state.wires.push({ from: fromNode.id, to: toNode.id });
      playTone(660, 0.05, 'sine', 0.03);
    }
  }

  window.rrSpawnRadarTarget = function(type = 'jet') {
    if (state.radarTargets.length >= 9) state.radarTargets.shift();
    const prefixes = type === 'stealth' ? ['B2-GHOST', 'F117-VPR', 'SR72-DRK'] : ['UAL-412', 'DAL-809', 'AAL-119', 'CARGO-5'];
    const label = prefixes[Math.floor(Math.random() * prefixes.length)];
    state.radarTargets.push({
      id: `T-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      type,
      label,
      ang: Math.random() * Math.PI * 2,
      dist: 0.3 + Math.random() * 0.55,
      speed: (Math.random() > 0.5 ? 1 : -1) * (type === 'stealth' ? 0.22 : 0.14),
      mach: type === 'stealth' ? (1.8 + Math.random() * 0.9).toFixed(1) : (0.78 + Math.random() * 0.15).toFixed(2)
    });
  };

  function initDefaultTargets() {
    state.radarTargets = [];
    state.radarBlips = [];
    rrSpawnRadarTarget('jet');
    rrSpawnRadarTarget('jet');
    rrSpawnRadarTarget('stealth');
  }

  window.rrSelectMission = function(idx) {
    state.missionIdx = idx;
    document.querySelectorAll('[data-rrmiss]').forEach((b) => {
      b.classList.toggle('active', Number(b.getAttribute('data-rrmiss')) === idx);
    });
    const m = MISSIONS[idx];
    document.getElementById('rr-mission-desc').innerHTML = m.desc;
    m.setup();
    updateMissionStatusUI();
  };

  function updateMissionStatusUI() {
    const done = state.completedMissions.has(state.missionIdx);
    const el = document.getElementById('rr-mission-status');
    el.textContent = done
      ? `✅ MISSION ${state.missionIdx + 1} COMPLETE (${state.completedMissions.size}/6)`
      : `MISSION ${state.missionIdx + 1}/6 (${state.completedMissions.size} DONE)`;
    el.className = `font-mono-tech text-[10px] font-bold ${done ? 'text-emerald-300' : 'text-amber-300'}`;
  }

  window.rrLoadRigPreset = function(preset) {
    state.nodes = [];
    state.wires = [];
    state.nextId = 1;
    state.activePacket = null;
    state.returnPacket = null;

    if (preset === 'empty') {
      evaluateCircuit();
      return;
    }

    if (preset === 'full_link') {
      // TX Chain
      const term  = createNode('terminal', 16, 40);
      const mod   = createNode('modulator', 118, 40);
      const pa    = createNode('pa', 220, 40);
      const dup   = createNode('duplexer', 322, 40);
      const txAnt = createNode('antenna_dish', 445, 40);

      addWire(term, mod);
      addWire(mod, pa);
      addWire(pa, dup);
      addWire(dup, txAnt);

      // RX & Scopes Chain
      const rxAnt = createNode('antenna_dish', 16, 178);
      const lna   = createNode('lna', 118, 178);
      const filt  = createNode('filter', 220, 178);
      const demod = createNode('demod', 326, 178);
      const ppi   = createNode('ppi', 445, 110);
      const spec  = createNode('spectrum', 445, 162);
      const iq    = createNode('iqscope', 445, 214);

      addWire(rxAnt, lna);
      addWire(lna, filt);
      addWire(filt, demod);
      addWire(dup, ppi);
      addWire(filt, spec);
      addWire(filt, iq);
    } else if (preset === 'radar_only') {
      const mod  = createNode('modulator', 40, 80);
      const pa   = createNode('pa', 165, 80);
      const dup  = createNode('duplexer', 290, 80);
      const ant  = createNode('antenna_dish', 440, 46);
      const ppi  = createNode('ppi', 440, 126);
      const spec = createNode('spectrum', 440, 204);

      addWire(mod, pa);
      addWire(pa, dup);
      addWire(dup, ant);
      addWire(dup, ppi);
      addWire(dup, spec);
      rrSetMod('PULSE');
    }

    evaluateCircuit();
  };

  window.rrSelectPart = function(partKey) {
    state.selectedPart = partKey;
    document.querySelectorAll('[data-rrpart]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-rrpart') === partKey);
    });
    rrSetWorkbenchTool('place');
  };

  window.rrSetWorkbenchTool = function(tool) {
    state.tool = tool;
    state.wiringFromNode = null;
    document.querySelectorAll('[data-rrtool]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-rrtool') === tool);
    });
  };

  window.rrSetMod = function(mod) {
    state.modulation = mod;
    document.querySelectorAll('[data-rrmod]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-rrmod') === mod);
    });
    evaluateCircuit();
  };

  window.rrToggleMTI = function() {
    state.mtiOn = !state.mtiOn;
    const btn = document.getElementById('rr-mti-btn');
    btn.textContent = state.mtiOn ? '🎯 MTI: ON' : '🎯 MTI: OFF';
    btn.classList.toggle('active', state.mtiOn);
  };

  window.rrToggleJammer = function() {
    state.jammerOn = !state.jammerOn;
    const btn = document.getElementById('rr-jam-btn');
    btn.textContent = state.jammerOn ? '⚡ Jammer: ON' : '⚡ Jammer: OFF';
    btn.classList.toggle('active', state.jammerOn);
    evaluateCircuit();
  };

  function findPathNodes(startTypes, endTypes) {
    const startNodes = state.nodes.filter((n) => startTypes.includes(n.type));
    for (const s of startNodes) {
      const visited = new Set([s.id]);
      const queue = [[s]];
      while (queue.length > 0) {
        const path = queue.shift();
        const curr = path[path.length - 1];
        if (endTypes.includes(curr.type) && path.length > 1) return path;
        const outWires = state.wires.filter((w) => w.from === curr.id);
        for (const w of outWires) {
          if (!visited.has(w.to)) {
            visited.add(w.to);
            const nextNode = state.nodes.find((n) => n.id === w.to);
            if (nextNode) queue.push([...path, nextNode]);
          }
        }
      }
    }
    return null;
  }

  function evaluateCircuit() {
    const txPath = findPathNodes(['terminal'], ['antenna_dish', 'antenna_omni']);
    const hasMod = txPath ? txPath.some((n) => n.type === 'modulator') : false;
    const hasPA = txPath ? txPath.some((n) => n.type === 'pa') : false;
    const hasCrypt = txPath ? txPath.some((n) => n.type === 'encryptor') : false;
    const txAnt = txPath ? txPath[txPath.length - 1] : null;
    const txValid = Boolean(txPath && hasMod && txAnt);

    const rxPath = findPathNodes(['antenna_dish', 'antenna_omni'], ['demod']);
    const hasLNA = rxPath ? rxPath.some((n) => n.type === 'lna') : false;
    const hasFilter = rxPath ? rxPath.some((n) => n.type === 'filter') : false;
    const hasFEC = rxPath ? rxPath.some((n) => n.type === 'fec') : false;
    const rxAnt = rxPath ? rxPath[0] : null;
    const rxValid = Boolean(rxPath && rxAnt);

    const radarTxPath = findPathNodes(['modulator', 'terminal'], ['antenna_dish', 'antenna_omni']);
    const radarScopePath = findPathNodes(['duplexer'], ['ppi']);
    const radarValid = Boolean(radarTxPath && radarTxPath.some((n) => n.type === 'duplexer') && radarScopePath);

    const spectrumValid = Boolean(findPathNodes(['antenna_dish', 'antenna_omni', 'duplexer'], ['spectrum']));
    const iqValid = Boolean(findPathNodes(['antenna_dish', 'antenna_omni', 'duplexer'], ['iqscope']));

    const txGain = txAnt ? (txAnt.type === 'antenna_dish' ? 19 : 3) : 0;
    const rxGain = rxAnt ? (rxAnt.type === 'antenna_dish' ? 19 : 3) : 0;
    const paBoost = hasPA ? 16 : 0;
    const lnaBoost = hasLNA ? 15 : 0;
    const filterBoost = hasFilter ? 11 : 0;

    // Path Loss + Weather Attenuation / Ionospheric Skip Gain
    const dMeters = state.distanceKm * 1000;
    const freqHz = state.freqMHz * 1e6;
    let totalLoss = 20 * Math.log10((4 * Math.PI * dMeters * freqHz) / SPEED_OF_LIGHT);

    if (state.weather === 'rain' && state.freqMHz > 2000) {
      totalLoss += ((state.freqMHz - 2000) / 10000) * 24;
    } else if (state.weather === 'skip' && state.freqMHz <= 90) {
      totalLoss -= 22; // Ionospheric skywave reflection boost!
    }

    const txDbm = 10 * Math.log10(state.txPowerW * 1000) + paBoost;
    let noiseFloor = -107;
    if (state.weather === 'solar') noiseFloor += 14;
    if (state.jammerOn) noiseFloor += 26;
    if (hasFilter) noiseFloor -= filterBoost;

    const rxDbm = txDbm + txGain + rxGain + lnaBoost - totalLoss;
    const snr = rxDbm - noiseFloor;

    document.getElementById('rr-hud-fspl').textContent = `${totalLoss.toFixed(1)} dB`;
    const snrEl = document.getElementById('rr-hud-snr');
    snrEl.textContent = txValid && rxValid ? `${snr >= 0 ? '+' : ''}${snr.toFixed(1)} dB` : '-- dB';
    snrEl.className = `text-xs font-bold ${snr > 12 ? 'text-emerald-300' : snr > 2 ? 'text-amber-300' : 'text-rose-400'}`;

    const badge = document.getElementById('rr-link-badge');
    if (txValid && rxValid) {
      badge.textContent = `✅ RF LINK LOCKED • SNR ${snr >= 0 ? '+' : ''}${snr.toFixed(1)} dB`;
      badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/70 font-bold';
    } else {
      badge.textContent = '⚠️ WIRE TX & RX ANTENNAS TO COMPLETE LINK';
      badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-700/70 font-bold';
    }

    return {
      txValid,
      rxValid,
      radarValid,
      spectrumValid,
      iqValid,
      snr,
      hasPA,
      hasLNA,
      hasFilter,
      hasFEC,
      hasCrypt
    };
  }

  function decodePacket(text, snr, mod, hasFEC) {
    const reqSnr = mod === 'FSK' ? 6 : mod === 'FM' ? 10 : mod === 'QAM16' ? 14 : 12;
    const dataRate = mod === 'QAM16' ? '64 Mbps' : mod === 'FM' ? '12 Mbps' : '2.4 Mbps';
    const margin = snr - reqSnr;
    let errorProb = 0;

    if (margin >= 6) errorProb = 0;
    else if (margin >= 0) errorProb = (6 - margin) * 0.025;
    else errorProb = Math.min(0.65, 0.18 + Math.abs(margin) * 0.04);

    let totalBits = 0;
    let flippedBits = 0;
    let outChars = '';

    for (let i = 0; i < text.length; i++) {
      let code = text.charCodeAt(i);
      for (let b = 0; b < 7; b++) {
        totalBits++;
        if (Math.random() < errorProb) {
          code ^= 1 << b;
          flippedBits++;
        }
      }
      outChars += code >= 32 && code <= 126 ? String.fromCharCode(code) : '?';
    }

    let ber = totalBits > 0 ? (flippedBits / totalBits) * 100 : 0;
    if (hasFEC && ber > 0 && ber <= 14.0) {
      ber = 0;
      outChars = text;
    }

    return { decoded: outChars, ber, dataRate };
  }

  function generateGroundControlReply(receivedText, circuit) {
    const upper = receivedText.toUpperCase();
    const prefix = circuit.hasCrypt ? '[AES-256 VERIFIED] ' : '';
    if (upper.includes('ORBIT') || upper.includes('VECTOR')) {
      return `${prefix}ACK: APOGEE 408 KM • INCL 51.6°`;
    }
    if (upper.includes('RADAR') || upper.includes('TARGET')) {
      return `${prefix}ACK: ${state.radarTargets.length} CONTACTS TRACKED`;
    }
    if (upper.includes('HELLO') || upper.includes('PING')) {
      return `${prefix}PONG: LINK SNR ${circuit.snr.toFixed(1)} dB`;
    }
    return `${prefix}ACK RX: "${receivedText.slice(0, 18)}"`;
  }

  window.rrSendTextPacket = function() {
    const input = document.getElementById('rr-packet-input');
    const msg = (input.value || 'PING').trim();
    const circuit = evaluateCircuit();

    if (!circuit.txValid) {
      document.getElementById('rr-pkt-status').textContent = '❌ TX CIRCUIT OPEN';
      document.getElementById('rr-pkt-status').className = 'font-mono-tech text-[10px] text-rose-400 font-bold';
      document.getElementById('rr-rx-output').textContent = '[Wire Data Term → Modulator → Antenna first]';
      return;
    }

    playPacketBurstAudio(false);
    state.activePacket = {
      text: msg,
      displayLabel: circuit.hasCrypt ? '🔒 AES-CIPHER-PKT' : msg,
      progress: 0,
      circuit
    };
    document.getElementById('rr-pkt-status').textContent = '📡 UPLINK TRANSMITTING...';
    document.getElementById('rr-pkt-status').className = 'font-mono-tech text-[10px] text-amber-300 font-bold';
  };

  document.getElementById('rr-packet-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') rrSendTextPacket();
  });

  function finalizePacketArrival(pkt) {
    const c = pkt.circuit;
    if (!c.rxValid) {
      document.getElementById('rr-pkt-status').textContent = '⚠️ NO RX DECODER WIRED';
      document.getElementById('rr-rx-output').textContent = '[Signal lost — wire RX Antenna → LNA → Packet RX]';
      document.getElementById('rr-ber-val').textContent = '100%';
      return;
    }

    const res = decodePacket(pkt.text, c.snr, state.modulation, c.hasFEC);
    const rxOut = document.getElementById('rr-rx-output');
    const berEl = document.getElementById('rr-ber-val');
    const stEl = document.getElementById('rr-pkt-status');

    rxOut.textContent = res.decoded;
    berEl.textContent = `${res.ber.toFixed(1)}% • ${res.dataRate}`;

    if (res.ber === 0) {
      stEl.textContent = c.hasCrypt ? '✅ AES PACKET DECODED (100%)' : '✅ PACKET DECODED (100%)';
      stEl.className = 'font-mono-tech text-[10px] text-emerald-300 font-bold';
      rxOut.className = 'text-emerald-300 font-bold truncate';
      berEl.className = 'text-[11px] font-bold text-emerald-300';

      // Trigger live Ground Control Return Echo packet!
      const replyMsg = generateGroundControlReply(res.decoded, c);
      playPacketBurstAudio(true);
      state.returnPacket = {
        text: replyMsg,
        progress: 0
      };
    } else {
      stEl.textContent = '⚠️ CORRUPTED (SWITCH TO FSK / ADD FILTER)';
      stEl.className = 'font-mono-tech text-[10px] text-rose-400 font-bold';
      rxOut.className = 'text-rose-400 font-bold truncate';
      berEl.className = 'text-[11px] font-bold text-rose-400';
      document.getElementById('rr-ack-output').textContent = '[NO ACK — UPLINK CRC FAILED]';
    }

    const m = MISSIONS[state.missionIdx];
    if (m && m.check(res, c)) {
      state.completedMissions.add(state.missionIdx);
      updateMissionStatusUI();
      playTone(1046, 0.18, 'triangle', 0.06);
    }
  }

  function syncSliders() {
    state.freqMHz = Number(document.getElementById('rr-freq').value);
    state.txPowerW = Number(document.getElementById('rr-pow').value);
    state.distanceKm = Number(document.getElementById('rr-dist').value);
    state.radarRpm = Number(document.getElementById('rr-rpm').value);

    document.getElementById('rr-freq-val').textContent =
      state.freqMHz >= 1000 ? `${(state.freqMHz / 1000).toFixed(2)} GHz` : `${state.freqMHz} MHz`;
    document.getElementById('rr-pow-val').textContent = `${state.txPowerW} W`;
    document.getElementById('rr-dist-val').textContent = `${state.distanceKm} km`;
    document.getElementById('rr-rpm-val').textContent = `${state.radarRpm} RPM`;

    evaluateCircuit();
  }

  ['rr-freq', 'rr-pow', 'rr-dist', 'rr-rpm'].forEach((id) => {
    document.getElementById(id).addEventListener('input', syncSliders);
  });

  // Canvas Interaction
  const WORKBENCH_W = 556;
  const RADAR_CX = 700;
  const RADAR_CY = 148;
  const RADAR_R = 104;

  function getPortPositions(node) {
    return {
      inX: node.x,
      inY: node.y + node.h * 0.5,
      outX: node.x + node.w,
      outY: node.y + node.h * 0.5
    };
  }

  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (W / rect.width);
    const my = (e.clientY - rect.top) * (H / rect.height);
    state.mouseX = mx;
    state.mouseY = my;

    // 1. Radar PPI Target Lock / Spawn
    if (Math.hypot(mx - RADAR_CX, my - RADAR_CY) <= RADAR_R) {
      let nearest = null;
      let bestDist = 22;
      for (const t of state.radarTargets) {
        const tx = RADAR_CX + Math.cos(t.ang) * t.dist * RADAR_R;
        const ty = RADAR_CY + Math.sin(t.ang) * t.dist * RADAR_R;
        const d = Math.hypot(mx - tx, my - ty);
        if (d < bestDist) {
          bestDist = d;
          nearest = t;
        }
      }
      if (nearest) {
        state.lockedTargetId = nearest.id;
        playTone(1240, 0.08, 'sine', 0.04);
        const m = MISSIONS[state.missionIdx];
        if (m && m.check(null, evaluateCircuit())) {
          state.completedMissions.add(state.missionIdx);
          updateMissionStatusUI();
        }
      } else {
        const ang = Math.atan2(my - RADAR_CY, mx - RADAR_CX);
        const dist = Math.min(0.9, Math.hypot(mx - RADAR_CX, my - RADAR_CY) / RADAR_R);
        state.radarTargets.push({
          id: `T-${Date.now()}`,
          type: e.shiftKey ? 'stealth' : 'jet',
          label: e.shiftKey ? 'STEALTH-X' : `FLT-${Math.floor(100 + Math.random() * 899)}`,
          ang,
          dist,
          speed: 0.15,
          mach: e.shiftKey ? '2.1' : '0.84'
        });
      }
      return;
    }

    // 2. Workbench area
    if (mx <= WORKBENCH_W) {
      if (state.tool === 'place') {
        const def = PART_DEFS[state.selectedPart];
        const nx = Math.max(8, Math.min(WORKBENCH_W - def.w - 8, mx - def.w * 0.5));
        const ny = Math.max(28, Math.min(265 - def.h, my - def.h * 0.5));
        createNode(state.selectedPart, nx, ny);
        rrSetWorkbenchTool('interact');
        evaluateCircuit();
        return;
      }

      if (state.tool === 'delete') {
        for (let i = state.nodes.length - 1; i >= 0; i--) {
          const n = state.nodes[i];
          if (mx >= n.x - 6 && mx <= n.x + n.w + 6 && my >= n.y - 6 && my <= n.y + n.h + 6) {
            state.wires = state.wires.filter((w) => w.from !== n.id && w.to !== n.id);
            state.nodes.splice(i, 1);
            evaluateCircuit();
            return;
          }
        }
        for (let i = state.wires.length - 1; i >= 0; i--) {
          const w = state.wires[i];
          const n1 = state.nodes.find((n) => n.id === w.from);
          const n2 = state.nodes.find((n) => n.id === w.to);
          if (!n1 || !n2) continue;
          const p1 = getPortPositions(n1);
          const p2 = getPortPositions(n2);
          if (Math.hypot(mx - (p1.outX + p2.inX) * 0.5, my - (p1.outY + p2.inY) * 0.5) < 22) {
            state.wires.splice(i, 1);
            evaluateCircuit();
            return;
          }
        }
        return;
      }

      for (const n of state.nodes) {
        if (!n.hasOut) continue;
        const p = getPortPositions(n);
        if (Math.hypot(mx - p.outX, my - p.outY) <= 13) {
          state.wiringFromNode = n;
          return;
        }
      }

      for (let i = state.nodes.length - 1; i >= 0; i--) {
        const n = state.nodes[i];
        if (mx >= n.x && mx <= n.x + n.w && my >= n.y && my <= n.y + n.h) {
          state.draggingNode = n;
          state.dragOffX = mx - n.x;
          state.dragOffY = my - n.y;
          return;
        }
      }
    }
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = (e.clientX - rect.left) * (W / rect.width);
    state.mouseY = (e.clientY - rect.top) * (H / rect.height);

    if (state.draggingNode) {
      state.draggingNode.x = Math.max(8, Math.min(WORKBENCH_W - state.draggingNode.w - 8, state.mouseX - state.dragOffX));
      state.draggingNode.y = Math.max(28, Math.min(265 - state.draggingNode.h, state.mouseY - state.dragOffY));
    }
  });

  canvas.addEventListener('mouseup', () => {
    if (state.wiringFromNode) {
      for (const target of state.nodes) {
        if (!target.hasIn || target.id === state.wiringFromNode.id) continue;
        const p = getPortPositions(target);
        if (Math.hypot(state.mouseX - p.inX, state.mouseY - p.inY) <= 16) {
          addWire(state.wiringFromNode, target);
          evaluateCircuit();
          break;
        }
      }
    }
    state.draggingNode = null;
    state.wiringFromNode = null;
  });

  function stepSimulation(dt) {
    state.time += dt;
    const circuit = evaluateCircuit();

    if (state.autoPing) {
      state.autoPingTimer += dt;
      if (state.autoPingTimer >= 3.2 && !state.activePacket) {
        state.autoPingTimer = 0;
        rrSendTextPacket();
      }
    }

    if (state.activePacket) {
      state.activePacket.progress += dt * 0.85;
      if (state.activePacket.progress >= 1.0) {
        const fin = state.activePacket;
        state.activePacket = null;
        finalizePacketArrival(fin);
      }
    }

    if (state.returnPacket) {
      state.returnPacket.progress += dt * 0.88;
      if (state.returnPacket.progress >= 1.0) {
        document.getElementById('rr-ack-output').textContent = state.returnPacket.text;
        state.returnPacket = null;
      }
    }

    // Radar sweep
    const omega = (state.radarRpm * Math.PI * 2) / 60;
    state.radarSweep = (state.radarSweep + omega * dt) % (Math.PI * 2);

    for (const t of state.radarTargets) {
      t.ang = (t.ang + t.speed * dt + Math.PI * 2) % (Math.PI * 2);
      if (circuit.radarValid) {
        let diff = Math.abs(t.ang - state.radarSweep);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        const stealthDetectable = t.type !== 'stealth' || state.freqMHz >= 5500;
        if (diff < 0.14 && stealthDetectable) {
          const exists = state.radarBlips.find((b) => b.targetId === t.id && b.life > 0.7);
          if (!exists) {
            state.radarBlips.push({
              targetId: t.id,
              ang: t.ang,
              dist: t.dist,
              label: t.label,
              isStealth: t.type === 'stealth',
              life: 1.0
            });
          }
        }
      }
    }

    const locked = state.radarTargets.find((t) => t.id === state.lockedTargetId);
    if (locked) {
      const rangeKm = Math.round(locked.dist * 250);
      const bearingDeg = Math.round(((locked.ang * 180) / Math.PI + 360) % 360);
      document.getElementById('rr-hud-target').textContent = `${locked.label}`;
      document.getElementById('rr-hud-tgtinfo').textContent = `${rangeKm}km • ${bearingDeg}° • M${locked.mach}`;
    }

    for (let i = state.radarBlips.length - 1; i >= 0; i--) {
      state.radarBlips[i].life -= dt * 0.34;
      if (state.radarBlips[i].life <= 0) state.radarBlips.splice(i, 1);
    }
  }

  function renderCanvas() {
    ctx.fillStyle = '#04070d';
    ctx.fillRect(0, 0, W, H);
    const circuit = evaluateCircuit();

    // 1. TOP-LEFT WORKBENCH
    ctx.fillStyle = '#070c17';
    ctx.fillRect(6, 6, WORKBENCH_W - 10, 268);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(6, 6, WORKBENCH_W - 10, 268);

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.18)';
    for (let gx = 20; gx < WORKBENCH_W - 10; gx += 24) {
      ctx.beginPath(); ctx.moveTo(gx, 26); ctx.lineTo(gx, 268); ctx.stroke();
    }
    for (let gy = 26; gy < 268; gy += 24) {
      ctx.beginPath(); ctx.moveTo(12, gy); ctx.lineTo(WORKBENCH_W - 10, gy); ctx.stroke();
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 9.5px "JetBrains Mono", monospace';
    ctx.fillText('RF HARDWARE WORKBENCH (DRAG BLOCKS • WIRE OUTPUT ● TO INPUT ●)', 14, 21);

    for (const w of state.wires) {
      const n1 = state.nodes.find((n) => n.id === w.from);
      const n2 = state.nodes.find((n) => n.id === w.to);
      if (!n1 || !n2) continue;
      const p1 = getPortPositions(n1);
      const p2 = getPortPositions(n2);
      const cp = Math.max(24, Math.abs(p2.inX - p1.outX) * 0.45);

      ctx.strokeStyle = state.activePacket ? '#38bdf8' : state.returnPacket ? '#c084fc' : '#475569';
      ctx.lineWidth = state.activePacket || state.returnPacket ? 2.8 : 2;
      ctx.beginPath();
      ctx.moveTo(p1.outX, p1.outY);
      ctx.bezierCurveTo(p1.outX + cp, p1.outY, p2.inX - cp, p2.inY, p2.inX, p2.inY);
      ctx.stroke();

      const t = (state.time * (state.activePacket ? 2.6 : 0.9)) % 1;
      ctx.fillStyle = state.activePacket ? '#facc15' : state.returnPacket ? '#e879f9' : '#38bdf8';
      ctx.beginPath();
      ctx.arc((1 - t) * p1.outX + t * p2.inX, (1 - t) * p1.outY + t * p2.inY, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    if (state.wiringFromNode) {
      const p = getPortPositions(state.wiringFromNode);
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.outX, p.outY);
      ctx.lineTo(state.mouseX, state.mouseY);
      ctx.stroke();
      ctx.restore();
    }

    for (const n of state.nodes) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(n.x, n.y, n.w, n.h);
      ctx.strokeStyle = n.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(n.x, n.y, n.w, n.h);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x + n.w * 0.5, n.y + 16);
      ctx.fillStyle = n.color;
      ctx.font = '600 7.5px "JetBrains Mono", monospace';
      ctx.fillText(n.sub, n.x + n.w * 0.5, n.y + 29);
      ctx.textAlign = 'left';

      const ports = getPortPositions(n);
      if (n.hasIn) {
        ctx.fillStyle = '#10b981';
        ctx.beginPath(); ctx.arc(ports.inX, ports.inY, 5, 0, Math.PI * 2); ctx.fill();
      }
      if (n.hasOut) {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.arc(ports.outX, ports.outY, 5, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 2. TOP-RIGHT RADAR PPI SCOPE
    ctx.fillStyle = '#050c0a';
    ctx.fillRect(562, 6, W - 568, 268);
    ctx.strokeStyle = circuit.radarValid ? '#10b981' : '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(562, 6, W - 568, 268);

    ctx.fillStyle = '#6ee7b7';
    ctx.font = '800 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('RADAR PPI SCOPE (CLICK BLIP TO LOCK)', RADAR_CX, 21);

    ctx.strokeStyle = 'rgba(16, 185, 129, 0.24)';
    [0.33, 0.66, 1.0].forEach((f) => {
      ctx.beginPath();
      ctx.arc(RADAR_CX, RADAR_CY, RADAR_R * f, 0, Math.PI * 2);
      ctx.stroke();
    });

    if (circuit.radarValid) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
      ctx.beginPath();
      ctx.moveTo(RADAR_CX, RADAR_CY);
      ctx.arc(RADAR_CX, RADAR_CY, RADAR_R, state.radarSweep - 0.35, state.radarSweep);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(RADAR_CX, RADAR_CY);
      ctx.lineTo(RADAR_CX + Math.cos(state.radarSweep) * RADAR_R, RADAR_CY + Math.sin(state.radarSweep) * RADAR_R);
      ctx.stroke();

      if (!state.mtiOn) {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.5)';
        for (const c of state.clutterDots) {
          ctx.fillRect(
            RADAR_CX + Math.cos(c.ang) * c.dist * RADAR_R,
            RADAR_CY + Math.sin(c.ang) * c.dist * RADAR_R,
            2,
            2
          );
        }
      }

      for (const b of state.radarBlips) {
        const bx = RADAR_CX + Math.cos(b.ang) * b.dist * RADAR_R;
        const by = RADAR_CY + Math.sin(b.ang) * b.dist * RADAR_R;
        ctx.globalAlpha = Math.max(0, b.life);
        ctx.fillStyle = b.isStealth ? '#c084fc' : '#34d399';
        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '700 8px "JetBrains Mono", monospace';
        ctx.fillText(b.label, bx + 20, by + 3);
      }
      ctx.globalAlpha = 1.0;

      const locked = state.radarTargets.find((t) => t.id === state.lockedTargetId);
      if (locked) {
        const lx = RADAR_CX + Math.cos(locked.ang) * locked.dist * RADAR_R;
        const ly = RADAR_CY + Math.sin(locked.ang) * locked.dist * RADAR_R;
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(lx - 8, ly - 8, 16, 16);
      }
    } else {
      ctx.fillStyle = '#64748b';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillText('WIRE T/R SWITCH → RADAR PPI', RADAR_CX, RADAR_CY);
    }
    ctx.textAlign = 'left';

    // 3. BOTTOM ROW: AIRGAP PROPAGATION + SPECTRUM ANALYZER + IQ CONSTELLATION
    const botY = 282;
    const botH = H - botY - 6;
    const airW = circuit.spectrumValid || circuit.iqValid ? 450 : W - 12;

    ctx.fillStyle = '#060b14';
    ctx.fillRect(6, botY, airW, botH);
    ctx.strokeStyle = '#1e3a5f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(6, botY, airW, botH);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '800 9px "JetBrains Mono", monospace';
    ctx.fillText(`2-WAY RF AIRGAP (${state.distanceKm} km • ${state.weather.toUpperCase()})`, 14, botY + 17);

    const txX = 48;
    const rxX = airW - 44;
    const midY = botY + botH * 0.56;

    // Weather visual cues in airgap
    if (state.weather === 'rain') {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 24; i++) {
        const rx = 70 + ((i * 37 + state.time * 90) % (airW - 120));
        const ry = botY + 28 + ((i * 29 + state.time * 180) % (botH - 55));
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 10); ctx.stroke();
      }
    } else if (state.weather === 'skip') {
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(70, botY + 34);
      ctx.lineTo(airW - 70, botY + 34);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (circuit.txValid) {
      const amp = Math.min(32, 11 + (state.txPowerW / 300) * 21);
      const baseF = 0.05 + (state.freqMHz / 12000) * 0.14;
      ctx.strokeStyle = state.activePacket ? '#facc15' : state.returnPacket ? '#e879f9' : 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = state.activePacket || state.returnPacket ? 2.4 : 1.6;
      ctx.beginPath();

      for (let x = txX + 12; x <= rxX - 12; x += 3) {
        const norm = (x - txX) / (rxX - txX);
        const atten = 1 - norm * Math.min(0.68, state.distanceKm / 480);
        const yOff = Math.sin(x * baseF - state.time * 15) * amp * atten;
        const noise = (state.jammerOn || state.weather === 'solar' ? (Math.random() - 0.5) * 16 : (Math.random() - 0.5) * 3);
        const py = midY + yOff + noise;
        if (x === txX + 12) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();
    }

    // Uplink Packet Capsule (Left -> Right)
    if (state.activePacket) {
      const px = txX + 16 + state.activePacket.progress * (rxX - txX - 32);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px - 68, midY - 46, 136, 20);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(px - 68, midY - 46, 136, 20);
      ctx.fillStyle = '#fef08a';
      ctx.font = '800 8.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(state.activePacket.displayLabel.slice(0, 18), px, midY - 33);
      ctx.textAlign = 'left';
    }

    // Ground Control Return Echo Capsule (Right -> Left)
    if (state.returnPacket) {
      const px = rxX - 16 - state.returnPacket.progress * (rxX - txX - 32);
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(px - 68, midY + 16, 136, 20);
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(px - 68, midY + 16, 136, 20);
      ctx.fillStyle = '#f5d0fe';
      ctx.font = '800 8.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(state.returnPacket.text.slice(0, 18), px, midY + 29);
      ctx.textAlign = 'left';
    }

    // TX & RX Towers
    ctx.strokeStyle = circuit.txValid ? '#38bdf8' : '#475569';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(txX - 9, midY + 40); ctx.lineTo(txX, midY - 12); ctx.lineTo(txX + 9, midY + 40); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.font = '800 8.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText('TX', txX, midY + 53);

    ctx.strokeStyle = circuit.rxValid ? '#34d399' : '#475569';
    ctx.beginPath(); ctx.moveTo(rxX - 9, midY + 40); ctx.lineTo(rxX, midY - 12); ctx.lineTo(rxX + 9, midY + 40); ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.fillText('RX', rxX, midY + 53);
    ctx.textAlign = 'left';

    // 4. SPECTRUM ANALYZER & IQ CONSTELLATION SCOPES
    if (circuit.spectrumValid || circuit.iqValid) {
      const rightStart = 462;
      const rightTotalW = W - rightStart - 6;
      const halfW = Math.floor((rightTotalW - 6) / 2);

      // FFT Spectrum Box
      ctx.fillStyle = '#070612';
      ctx.fillRect(rightStart, botY, halfW, botH);
      ctx.strokeStyle = circuit.spectrumValid ? '#f472b6' : '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rightStart, botY, halfW, botH);

      ctx.fillStyle = '#f9a8d4';
      ctx.font = '800 8.5px "JetBrains Mono", monospace';
      ctx.fillText('FFT SPECTRUM', rightStart + 8, botY + 16);

      if (circuit.spectrumValid) {
        const peakX = rightStart + 18 + (state.freqMHz / 12000) * (halfW - 36);
        const baseY = botY + botH - 18;
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = rightStart + 8; x <= rightStart + halfW - 8; x += 2) {
          const d = Math.abs(x - peakX);
          const lobe = circuit.txValid ? Math.exp(-(d * d) / 110) * 110 : 0;
          const nf = (state.jammerOn && !circuit.hasFilter ? 34 : 10) + Math.random() * 7;
          const y = baseY - lobe - nf;
          if (x === rightStart + 8) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // IQ Constellation Plot Box
      const iqX = rightStart + halfW + 6;
      ctx.fillStyle = '#050814';
      ctx.fillRect(iqX, botY, halfW, botH);
      ctx.strokeStyle = circuit.iqValid ? '#60a5fa' : '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(iqX, botY, halfW, botH);

      ctx.fillStyle = '#93c5fd';
      ctx.font = '800 8.5px "JetBrains Mono", monospace';
      ctx.fillText('IQ CONSTELLATION', iqX + 8, botY + 16);

      const cx = iqX + halfW * 0.5;
      const cy = botY + botH * 0.54;
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.25)';
      ctx.beginPath();
      ctx.moveTo(iqX + 12, cy); ctx.lineTo(iqX + halfW - 12, cy);
      ctx.moveTo(cx, botY + 26); ctx.lineTo(cx, botY + botH - 12);
      ctx.stroke();

      if (circuit.iqValid && circuit.txValid && circuit.rxValid) {
        const jitter = Math.max(1.5, Math.min(26, (24 - circuit.snr) * 1.1));
        const grid = state.modulation === 'QAM16' ? [-1.5, -0.5, 0.5, 1.5] : [-1, 1];
        const scale = state.modulation === 'QAM16' ? 28 : 42;
        ctx.fillStyle = circuit.snr > 12 ? '#34d399' : '#facc15';

        for (const gx of grid) {
          for (const gy of grid) {
            for (let k = 0; k < 3; k++) {
              const px = cx + gx * scale + (Math.random() - 0.5) * jitter;
              const py = cy + gy * scale + (Math.random() - 0.5) * jitter;
              ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
            }
          }
        }
      }
    }
  }

  let lastTs = performance.now();
  function loop(now) {
    if (!document.getElementById('rrBuildCanvas')) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    stepSimulation(dt);
    renderCanvas();
    window.__radarRadioRafId = requestAnimationFrame(loop);
  }

  initDefaultTargets();
  rrLoadRigPreset('full_link');
  syncSliders();
  updateMissionStatusUI();
  window.__radarRadioRafId = requestAnimationFrame(loop);
}

window.RadarRadioLab = {
  mount: mountRadarRadioLab
};