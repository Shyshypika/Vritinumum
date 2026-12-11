// Westinghouse 4-Loop PWR // Unit-1 Full-Scope Control Room Simulator
// File: edu Games/pwr_simulator.js
// Self-contained JavaScript module that renders and executes the complete PWR simulator

function mountPWRSimulator(targetOrId = document.body) {
  const container =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId)
      : targetOrId || document.body;
  if (!container) return;

  // Cancel any previously running loop if remounted
  if (window.__pwrSimRafId) {
    cancelAnimationFrame(window.__pwrSimRafId);
    window.__pwrSimRafId = null;
  }

  // Ensure Tailwind CSS & Google Fonts are loaded in host document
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
    gf.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap';
    document.head.appendChild(gf);
  }

  const htmlMarkup = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Westinghouse 4-Loop PWR // Unit-1 Full-Scope Control Room</title>
  <style>
    .pwr-sim-root {
      --bg-console: #0a0e14;
      --bg-panel: #11161f;
      --bg-bezel: #18202c;
      --border-metal: #2a3545;
      --accent-cyan: #38bdf8;
      --accent-amber: #f59e0b;
      --accent-red: #ef4444;
      --accent-green: #10b981;
      background-color: var(--bg-console);
      color: #e2e8f0;
      font-family: 'Inter', sans-serif;
      margin: 0;
      padding: 0;
      overflow-x: hidden;
      border-radius: 12px;
      border: 1px solid #253040;
    }

    .pwr-sim-root * {
      box-sizing: border-box;
      user-select: none;
    }

    .pwr-sim-root .font-mono-tech {
      font-family: 'JetBrains Mono', monospace;
      font-variant-numeric: tabular-nums;
    }

    .pwr-sim-root .panel-bezel {
      background: linear-gradient(145deg, #141b25 0%, #0e131b 100%);
      border: 1px solid #283344;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.05),
        0 6px 18px rgba(0, 0, 0, 0.6);
      border-radius: 10px;
    }

    .pwr-sim-root .digital-display {
      background: #06090d;
      border: 1px solid #232e3e;
      box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.9);
      border-radius: 6px;
    }

    .pwr-sim-root input[type="range"].control-slider {
      -webkit-appearance: none;
      appearance: none;
      width: 100%;
      height: 8px;
      background: #080c11;
      border: 1px solid #2a3647;
      border-radius: 5px;
      outline: none;
      box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.9);
    }

    .pwr-sim-root input[type="range"].control-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 18px;
      height: 18px;
      border-radius: 4px;
      background: linear-gradient(180deg, #64748b 0%, #334155 100%);
      border: 1px solid #94a3b8;
      cursor: pointer;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255,255,255,0.35);
      transition: background 0.12s ease;
    }

    .pwr-sim-root input[type="range"].control-slider::-webkit-slider-thumb:hover {
      background: linear-gradient(180deg, #38bdf8 0%, #0284c7 100%);
      border-color: #bae6fd;
    }

    .pwr-sim-root .annunciator-tile {
      background: #12171e;
      border: 1px solid #26303f;
      color: #475569;
      border-radius: 5px;
      transition: all 0.12s ease;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      font-weight: 700;
      font-size: 0.64rem;
      line-height: 1.15;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 4px 3px;
      min-height: 34px;
    }

    .pwr-sim-root .annunciator-tile.active-amber {
      background: radial-gradient(circle at center, #78350f 0%, #451a03 100%);
      border-color: #f59e0b;
      color: #fef3c7;
      box-shadow: 0 0 12px rgba(245, 158, 11, 0.55), inset 0 0 6px rgba(245, 158, 11, 0.45);
      animation: pwr-pulse-amber 0.9s infinite alternate;
    }

    .pwr-sim-root .annunciator-tile.active-red {
      background: radial-gradient(circle at center, #991b1b 0%, #450a0a 100%);
      border-color: #ef4444;
      color: #fee2e2;
      box-shadow: 0 0 16px rgba(239, 68, 68, 0.8), inset 0 0 10px rgba(239, 68, 68, 0.6);
      animation: pwr-pulse-red 0.42s infinite alternate;
    }

    .pwr-sim-root .annunciator-tile.active-cyan {
      background: radial-gradient(circle at center, #075985 0%, #0c4a6e 100%);
      border-color: #38bdf8;
      color: #e0f2fe;
      box-shadow: 0 0 12px rgba(56, 189, 248, 0.5);
    }

    @keyframes pwr-pulse-amber {
      from { opacity: 0.82; }
      to { opacity: 1; }
    }

    @keyframes pwr-pulse-red {
      from { opacity: 0.72; }
      to { opacity: 1; }
    }

    .pwr-sim-root .scram-guard-frame {
      position: relative;
      background: repeating-linear-gradient(
        -45deg,
        #eab308,
        #eab308 8px,
        #18181b 8px,
        #18181b 16px
      );
      padding: 5px;
      border-radius: 10px;
      border: 1px solid #52525b;
      box-shadow: 0 4px 12px rgba(0,0,0,0.75);
      overflow: hidden;
    }

    .pwr-sim-root .scram-cover {
      position: absolute;
      inset: 4px;
      background: linear-gradient(180deg, rgba(239, 68, 68, 0.28) 0%, rgba(127, 29, 29, 0.45) 100%);
      backdrop-filter: blur(1.5px);
      border: 2px solid rgba(252, 165, 165, 0.75);
      border-radius: 7px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 15;
      cursor: pointer;
      transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
      transform-origin: top center;
    }

    .pwr-sim-root .scram-cover.flipped-open {
      transform: perspective(400px) rotateX(84deg);
      opacity: 0;
      pointer-events: none;
    }

    .pwr-sim-root .scram-btn {
      background: radial-gradient(circle at 35% 30%, #ff5555 0%, #dc2626 55%, #7f1d1d 100%);
      border: 2px solid #fca5a5;
      color: #ffffff;
      font-weight: 800;
      letter-spacing: 0.08em;
      border-radius: 7px;
      box-shadow:
        0 4px 0 #450a0a,
        0 8px 18px rgba(220, 38, 38, 0.55);
      transition: transform 0.06s ease, box-shadow 0.06s ease;
    }

    .pwr-sim-root .scram-btn:active {
      transform: translateY(3px);
      box-shadow:
        0 1px 0 #450a0a,
        0 3px 8px rgba(220, 38, 38, 0.65);
    }

    .pwr-sim-root .tactile-btn {
      background: linear-gradient(180deg, #232e3e 0%, #161e29 100%);
      border: 1px solid #38465b;
      color: #cbd5e1;
      border-radius: 6px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.07);
      transition: all 0.1s ease;
    }

    .pwr-sim-root .tactile-btn:hover {
      border-color: #64748b;
      color: #ffffff;
    }

    .pwr-sim-root .tactile-btn.engaged-cyan {
      background: linear-gradient(180deg, #0284c7 0%, #0369a1 100%);
      border-color: #7dd3fc;
      color: #ffffff;
      box-shadow: 0 0 10px rgba(56, 189, 248, 0.45);
    }

    .pwr-sim-root .tactile-btn.engaged-amber {
      background: linear-gradient(180deg, #d97706 0%, #b45309 100%);
      border-color: #fcd34d;
      color: #ffffff;
      box-shadow: 0 0 10px rgba(245, 158, 11, 0.45);
    }

    .pwr-sim-root .tactile-btn.engaged-red {
      background: linear-gradient(180deg, #dc2626 0%, #991b1b 100%);
      border-color: #fca5a5;
      color: #ffffff;
      box-shadow: 0 0 10px rgba(239, 68, 68, 0.5);
    }

    .pwr-sim-root .tactile-btn.engaged-green {
      background: linear-gradient(180deg, #059669 0%, #047857 100%);
      border-color: #6ee7b7;
      color: #ffffff;
      box-shadow: 0 0 10px rgba(16, 185, 129, 0.45);
    }

    .pwr-sim-root .subsys-tab {
      background: #10161f;
      border: 1px solid #263142;
      color: #94a3b8;
      border-radius: 6px;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.03em;
      padding: 6px 4px;
      transition: all 0.12s ease;
    }

    .pwr-sim-root .subsys-tab:hover {
      color: #e2e8f0;
      border-color: #475569;
    }

    .pwr-sim-root .subsys-tab.active-tab {
      background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
      border-color: #38bdf8;
      color: #38bdf8;
      box-shadow: 0 0 10px rgba(56, 189, 248, 0.25);
    }

    .pwr-sim-root .log-scroll::-webkit-scrollbar {
      width: 5px;
    }
    .pwr-sim-root .log-scroll::-webkit-scrollbar-track {
      background: #070a0f;
    }
    .pwr-sim-root .log-scroll::-webkit-scrollbar-thumb {
      background: #2b3648;
      border-radius: 3px;
    }
  </style>
</head>
<body>
<div class="pwr-sim-root flex flex-col">

  <!-- TOP STATUS BAR / MAIN CONTROL ROOM HEADER -->
  <header class="bg-[#0d121a] border-b border-[#253040] px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 rounded-t-[11px]">
    <div class="flex items-center gap-2.5">
      <div class="w-3.5 h-3.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" id="system-status-led"></div>
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <h1 class="text-xs sm:text-sm font-extrabold tracking-wider uppercase text-slate-100">
            WESTINGHOUSE 4-LOOP PWR // UNIT-1 CONTROL ROOM
          </h1>
          <span id="reactor-mode-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-emerald-950/90 text-emerald-300 border border-emerald-700/70">
            MODE 1: POWER OPERATION
          </span>
          <span id="rps-mode-header-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-amber-950/90 text-amber-300 border border-amber-600/80">
            RPS: MANUAL SCRAM ONLY
          </span>
        </div>
      </div>
    </div>

    <!-- Scenario Presets, Time Warp & Web Audio Controls -->
    <div class="flex flex-wrap items-center gap-1.5">
      <button id="btn-timewarp" onclick="cycleTimeScale()" class="tactile-btn px-2 py-1 text-[11px] font-mono-tech font-bold text-amber-300 cursor-pointer" title="Accelerate time for Xe-135 / Boron transients">
        SPEED: 1x
      </button>
      <div class="h-4 w-[1px] bg-slate-700 mx-0.5"></div>
      <button onclick="loadScenario('nominal')" class="tactile-btn px-2 py-1 text-[11px] font-medium cursor-pointer">100% Power</button>
      <button onclick="loadScenario('startup')" class="tactile-btn px-2 py-1 text-[11px] font-medium cursor-pointer">Cold Startup</button>
      <button onclick="loadScenario('lossFeedwater')" class="tactile-btn px-2 py-1 text-[11px] font-medium cursor-pointer">Loss of FW</button>
      <button onclick="loadScenario('rcpSeizure')" class="tactile-btn px-2 py-1 text-[11px] font-medium cursor-pointer">RCP 1B Seizure</button>
      <button onclick="loadScenario('xenonPeak')" class="tactile-btn px-2 py-1 text-[11px] font-medium cursor-pointer">Xe-135 Peak</button>
      <button onclick="loadScenario('steamBreak')" class="tactile-btn px-2 py-1 text-[11px] font-medium cursor-pointer">Steam Break</button>
      <div class="h-4 w-[1px] bg-slate-700 mx-0.5"></div>
      <button id="geiger-toggle-btn" onclick="toggleGeigerTicks()" class="tactile-btn px-2 py-1 text-[11px] font-mono-tech cursor-pointer" title="Toggle Ex-Core Ion Chamber Pulse Ticks">
        PULSE: OFF
      </button>
      <button id="audio-toggle-btn" onclick="toggleAudio()" class="tactile-btn px-2 py-1 text-[11px] font-mono-tech flex items-center gap-1 cursor-pointer" title="Toggle Control Room Sound Synthesizer">
        <span id="audio-icon">🔇</span>
        <span id="audio-label">AUDIO OFF</span>
      </button>
    </div>
  </header>

  <!-- MAIN CONTROL ROOM WORKSPACE -->
  <main class="flex-1 p-2 sm:p-3 grid grid-cols-1 xl:grid-cols-12 gap-2.5 max-w-[1920px] w-full mx-auto">

    <!-- LEFT/CENTER COLUMN (7 cols): 4x4 ANNUNCIATOR MATRIX + INTERACTIVE P&ID + STRIP CHART & LOG -->
    <div class="xl:col-span-7 flex flex-col gap-2.5">

      <!-- 4x4 WESTINGHOUSE ANNUNCIATOR ALARM WINDOW MATRIX -->
      <section class="panel-bezel p-2">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5 px-1">
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-bold tracking-widest uppercase text-slate-400">First-Out Annunciator Matrix</span>
            <span id="trip-reason-banner" class="font-mono-tech text-[11px] text-slate-400">ALL INTERLOCKS NORMAL</span>
          </div>
          <div class="flex items-center gap-1.5">
            <button onclick="acknowledgeAlarms()" class="tactile-btn px-2 py-0.5 text-[10px] font-mono-tech uppercase text-amber-300 cursor-pointer">
              ACK HORN
            </button>
            <button onclick="resetAnnunciators()" class="tactile-btn px-2 py-0.5 text-[10px] font-mono-tech uppercase text-slate-300 cursor-pointer">
              RESET TILES
            </button>
          </div>
        </div>
        <div class="grid grid-cols-4 sm:grid-cols-8 gap-1">
          <div id="alm-hi-flux" class="annunciator-tile">HI NEUTRON<br>FLUX &gt;108%</div>
          <div id="alm-low-dnbr" class="annunciator-tile">LOW DNBR<br>&lt; 1.30</div>
          <div id="alm-pzr-hi-p" class="annunciator-tile">PZR PRESS<br>HI &gt;162B</div>
          <div id="alm-pzr-lo-p" class="annunciator-tile">PZR PRESS<br>LO &lt;142B</div>
          <div id="alm-pzr-lvl" class="annunciator-tile">PZR LEVEL<br>DEV / LOW</div>
          <div id="alm-sg-lvl" class="annunciator-tile">SG LO-LO<br>LEVEL &lt;25%</div>
          <div id="alm-rcp-trip" class="annunciator-tile">RCP 1A/1B<br>FLOW TRIP</div>
          <div id="alm-turb-trip" class="annunciator-tile">TURBINE<br>TRIPPED</div>
          <div id="alm-hi-clad" class="annunciator-tile">HI CLAD<br>TEMP &gt;420°C</div>
          <div id="alm-fuel-melt" class="annunciator-tile">CORE DAMAGE<br>CLAD OXID</div>
          <div id="alm-xe-poison" class="annunciator-tile">XE-135 PEAK<br>POISONING</div>
          <div id="alm-boron-dil" class="annunciator-tile">CVCS BORON<br>DILUTION</div>
          <div id="alm-porv-open" class="annunciator-tile">PZR PORV<br>RELIEVING</div>
          <div id="alm-cntmt-p" class="annunciator-tile">CONTAINMENT<br>HI PRESS</div>
          <div id="alm-fast-sur" class="annunciator-tile">FAST PERIOD<br>&lt; 15 SEC</div>
          <div id="alm-scram" class="annunciator-tile">REACTOR<br>SCRAM TRIP</div>
        </div>
      </section>

      <!-- INTERACTIVE CLICKABLE P&ID CROSS-SECTION SCHEMATIC -->
      <section class="panel-bezel p-2 flex flex-col relative">
        <div class="flex flex-wrap items-center justify-between gap-2 px-1 pb-1.5 border-b border-slate-800">
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold uppercase tracking-wider text-sky-400">Interactive 4-Loop NSSS &amp; Balance-of-Plant P&amp;ID</span>
            <span class="text-[10px] text-slate-400 hidden sm:inline">| Click any vessel/pump/turbine to focus controls</span>
          </div>
          <div class="flex items-center gap-3 text-[10px] font-mono-tech">
            <span class="text-sky-400">● Cold Leg</span>
            <span class="text-orange-400">● Hot Leg</span>
            <span class="text-slate-200">● Live Steam</span>
          </div>
        </div>

        <div class="relative w-full bg-[#060a0f] rounded-lg mt-1.5 overflow-hidden border border-slate-800/90" style="aspect-ratio: 2 / 1;">
          <canvas id="reactorCanvas" width="760" height="380" class="w-full h-full block cursor-pointer"></canvas>
          <div id="pid-tooltip" class="hidden pointer-events-none absolute z-20 bg-slate-950/95 border border-sky-500/70 rounded px-2.5 py-1.5 text-[11px] font-mono-tech text-slate-100 shadow-xl"></div>
        </div>
      </section>

      <!-- BOTTOM SPLIT: MULTI-PEN STRIP CHART + EX-CORE NEUTRON PULSE + EVENT LOG -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
        <section class="lg:col-span-7 panel-bezel p-2 flex flex-col gap-1.5">
          <div class="flex flex-wrap items-center justify-between gap-1 px-1">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-300">Strip-Chart &amp; Ex-Core Ion Chamber</span>
            <div class="flex items-center gap-2 text-[10px] font-mono-tech">
              <span class="text-emerald-400">■ Pwr</span>
              <span class="text-amber-400">■ T-Avg</span>
              <span class="text-sky-400">■ Press</span>
              <span class="text-cyan-300">■ SG Lvl</span>
              <span class="text-purple-400">■ ρ</span>
            </div>
          </div>
          <div class="grid grid-cols-12 gap-1.5 h-[125px]">
            <div class="col-span-8 bg-[#05080c] rounded border border-slate-800 overflow-hidden">
              <canvas id="trendCanvas" width="420" height="125" class="w-full h-full block"></canvas>
            </div>
            <div class="col-span-4 bg-[#05080c] rounded border border-slate-800 overflow-hidden relative">
              <canvas id="pulseCanvas" width="200" height="125" class="w-full h-full block"></canvas>
              <div class="absolute top-1 left-1.5 text-[9px] font-mono-tech text-emerald-400/90 pointer-events-none">
                N-16 DETECTOR<br><span id="lbl-cps">1.2e8 cps</span>
              </div>
            </div>
          </div>
        </section>

        <section class="lg:col-span-5 panel-bezel p-2 flex flex-col">
          <div class="flex items-center justify-between px-1 pb-1 border-b border-slate-800">
            <span class="text-[11px] font-bold uppercase tracking-wider text-slate-300">Control Room Event Log</span>
            <span id="sim-clock" class="font-mono-tech text-[11px] text-sky-400">T+ 00:00:00</span>
          </div>
          <div id="event-log-box" class="log-scroll flex-1 h-[118px] overflow-y-auto mt-1 space-y-1 pr-1 font-mono-tech text-[10px]">
          </div>
        </section>
      </div>
    </div>

    <!-- RIGHT COLUMN (5 cols): TELEMETRY CLUSTER + SUBSYSTEM CONTROL DESK + GUARDED MANUAL SCRAM -->
    <div class="xl:col-span-5 flex flex-col gap-2.5">

      <!-- PRIMARY PLANT DIGITAL TELEMETRY CLUSTER -->
      <section class="panel-bezel p-2.5">
        <div class="grid grid-cols-3 gap-1.5">
          <div class="digital-display p-1.5">
            <div class="text-[9px] uppercase tracking-wider text-slate-400">Thermal Power</div>
            <div class="flex items-baseline justify-between mt-0.5">
              <span id="val-power-pct" class="font-mono-tech text-base font-bold text-emerald-400">100.0%</span>
              <span id="val-power-mw" class="font-mono-tech text-[10px] text-slate-400">3411 MW</span>
            </div>
          </div>

          <div class="digital-display p-1.5">
            <div class="text-[9px] uppercase tracking-wider text-slate-400">Grid Output / Freq</div>
            <div class="flex items-baseline justify-between mt-0.5">
              <span id="val-elec-mw" class="font-mono-tech text-base font-bold text-cyan-400">1150 MWe</span>
              <span id="val-grid-hz" class="font-mono-tech text-[10px] text-emerald-400">60.00Hz</span>
            </div>
          </div>

          <div class="digital-display p-1.5">
            <div class="text-[9px] uppercase tracking-wider text-slate-400">Reactivity / Period</div>
            <div class="flex items-baseline justify-between mt-0.5">
              <span id="val-reactivity" class="font-mono-tech text-base font-bold text-slate-100">+0.0</span>
              <span id="val-period" class="font-mono-tech text-[10px] text-slate-400">∞ s</span>
            </div>
          </div>

          <div class="digital-display p-1.5">
            <div class="text-[9px] uppercase tracking-wider text-slate-400">RCS T-Avg / Clad</div>
            <div class="flex items-baseline justify-between mt-0.5">
              <span id="val-core-temp" class="font-mono-tech text-base font-bold text-amber-400">308.5°C</span>
              <span id="val-clad-temp" class="font-mono-tech text-[10px] text-orange-300">348°C</span>
            </div>
          </div>

          <div class="digital-display p-1.5">
            <div class="text-[9px] uppercase tracking-wider text-slate-400">PZR Press / Level</div>
            <div class="flex items-baseline justify-between mt-0.5">
              <span id="val-pressure" class="font-mono-tech text-base font-bold text-sky-400">155.1 b</span>
              <span id="val-pzr-level" class="font-mono-tech text-[10px] text-sky-300">58.0%</span>
            </div>
          </div>

          <div class="digital-display p-1.5">
            <div class="text-[9px] uppercase tracking-wider text-slate-400">SG Level / DNBR</div>
            <div class="flex items-baseline justify-between mt-0.5">
              <span id="val-sg-level" class="font-mono-tech text-base font-bold text-indigo-300">55.0%</span>
              <span id="val-dnbr" class="font-mono-tech text-[10px] text-emerald-400">2.15</span>
            </div>
          </div>
        </div>

        <div class="mt-1.5 pt-1.5 border-t border-slate-800 grid grid-cols-6 gap-1 text-center font-mono-tech text-[10px]">
          <div class="bg-slate-900/80 rounded p-1 border border-slate-800">
            <div class="text-[8px] text-slate-400">RODS</div>
            <div id="fb-rods" class="text-slate-200">+0</div>
          </div>
          <div class="bg-slate-900/80 rounded p-1 border border-slate-800">
            <div class="text-[8px] text-slate-400">DOPPLER</div>
            <div id="fb-temp" class="text-amber-300">+0</div>
          </div>
          <div class="bg-slate-900/80 rounded p-1 border border-slate-800">
            <div class="text-[8px] text-slate-400">BORON</div>
            <div id="fb-boron" class="text-sky-300">720ppm</div>
          </div>
          <div class="bg-slate-900/80 rounded p-1 border border-slate-800">
            <div class="text-[8px] text-slate-400">XE-135</div>
            <div id="fb-xenon" class="text-purple-300">-2650</div>
          </div>
          <div class="bg-slate-900/80 rounded p-1 border border-slate-800">
            <div class="text-[8px] text-slate-400">SM-149</div>
            <div id="fb-samarium" class="text-pink-300">-680</div>
          </div>
          <div class="bg-slate-900/80 rounded p-1 border border-slate-800">
            <div class="text-[8px] text-slate-400">CNTMT</div>
            <div id="val-cntmt-press" class="text-emerald-300">1.01b</div>
          </div>
        </div>
      </section>

      <!-- SUBSYSTEM CONTROL DESK TABS -->
      <section class="panel-bezel p-2.5 flex-1 flex flex-col">
        <div class="grid grid-cols-7 gap-1 mb-2">
          <button onclick="selectTab('rods')" id="tab-rods" class="subsys-tab active-tab cursor-pointer">RODS</button>
          <button onclick="selectTab('cvcs')" id="tab-cvcs" class="subsys-tab cursor-pointer">CVCS</button>
          <button onclick="selectTab('primary')" id="tab-primary" class="subsys-tab cursor-pointer">RCS/RCP</button>
          <button onclick="selectTab('pzr')" id="tab-pzr" class="subsys-tab cursor-pointer">PZR</button>
          <button onclick="selectTab('sg')" id="tab-sg" class="subsys-tab cursor-pointer">SG/AFW</button>
          <button onclick="selectTab('turbine')" id="tab-turbine" class="subsys-tab cursor-pointer">TURBINE</button>
          <button onclick="selectTab('eccs')" id="tab-eccs" class="subsys-tab cursor-pointer">ECCS</button>
        </div>

        <div id="panel-rods" class="subsys-panel space-y-2 flex-1">
          <div class="flex items-center justify-between bg-slate-900/70 p-2 rounded border border-slate-800">
            <div>
              <div class="text-xs font-bold text-slate-200">Rod Control Drive Mode</div>
              <div class="text-[10px] text-slate-400">Automatic T-Avg program vs Manual Bank stepping</div>
            </div>
            <div class="flex gap-1">
              <button id="btn-rod-auto" onclick="setRodMode('AUTO')" class="tactile-btn px-2.5 py-1 text-[11px] font-bold cursor-pointer">AUTO</button>
              <button id="btn-rod-man" onclick="setRodMode('MANUAL')" class="tactile-btn engaged-cyan px-2.5 py-1 text-[11px] font-bold cursor-pointer">MANUAL</button>
            </div>
          </div>

          <div class="bg-slate-900/60 p-2 rounded border border-slate-800">
            <div class="flex justify-between items-center mb-1">
              <span class="text-xs font-semibold text-slate-200">Shutdown Banks (SA &amp; SB)</span>
              <span id="lbl-sb-steps" class="font-mono-tech text-xs font-bold text-emerald-400">228 STEPS (WITHDRAWN)</span>
            </div>
            <input id="slider-sb-rods" type="range" min="0" max="228" step="1" value="228" class="control-slider" />
          </div>

          <div class="bg-slate-900/60 p-2 rounded border border-slate-800">
            <div class="flex justify-between items-center mb-1">
              <span class="text-xs font-semibold text-slate-200">Regulating Banks (A, B, C Overlap)</span>
              <span id="lbl-abc-steps" class="font-mono-tech text-xs font-bold text-sky-300">228 STEPS</span>
            </div>
            <input id="slider-abc-rods" type="range" min="0" max="228" step="1" value="228" class="control-slider" />
          </div>

          <div class="bg-slate-900/60 p-2 rounded border border-slate-800">
            <div class="flex justify-between items-center mb-1">
              <span class="text-xs font-semibold text-slate-200">Control Bank D (Fine Reactivity)</span>
              <span id="lbl-d-steps" class="font-mono-tech text-xs font-bold text-amber-300">195 STEPS (14.5% IN)</span>
            </div>
            <input id="slider-d-rods" type="range" min="0" max="228" step="1" value="195" class="control-slider" />
            <div class="grid grid-cols-4 gap-1.5 mt-2">
              <button onclick="stepBankD(-5)" class="tactile-btn py-1 text-[11px] font-mono-tech font-bold text-amber-300 cursor-pointer">-5 IN</button>
              <button onclick="stepBankD(-1)" class="tactile-btn py-1 text-[11px] font-mono-tech font-bold text-amber-200 cursor-pointer">-1 IN</button>
              <button onclick="stepBankD(1)" class="tactile-btn py-1 text-[11px] font-mono-tech font-bold text-sky-200 cursor-pointer">+1 OUT</button>
              <button onclick="stepBankD(5)" class="tactile-btn py-1 text-[11px] font-mono-tech font-bold text-sky-300 cursor-pointer">+5 OUT</button>
            </div>
          </div>
        </div>

        <div id="panel-cvcs" class="subsys-panel hidden space-y-2 flex-1">
          <div class="bg-slate-900/70 p-2 rounded border border-slate-800 flex justify-between items-center">
            <div>
              <div class="text-xs font-bold text-slate-200">RCS Soluble Boron Concentration</div>
              <div class="text-[10px] text-slate-400">Boric Acid Tank (7000 ppm) vs Primary Makeup (0 ppm)</div>
            </div>
            <span id="lbl-cvcs-boron" class="font-mono-tech text-base font-bold text-sky-300">720.0 ppm</span>
          </div>

          <div class="bg-slate-900/60 p-2 rounded border border-slate-800">
            <div class="flex justify-between items-center mb-1">
              <span class="text-xs font-semibold text-slate-200">CVCS Charging / Letdown Flow Rate</span>
              <span id="lbl-cvcs-flow" class="font-mono-tech text-xs font-bold text-emerald-300">75 gpm</span>
            </div>
            <input id="slider-cvcs-flow" type="range" min="0" max="120" step="5" value="75" class="control-slider" />
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div class="bg-slate-900/60 p-2 rounded border border-slate-800">
              <div class="flex justify-between items-center mb-1">
                <span class="text-[11px] font-bold text-amber-300">Boric Acid Valve</span>
                <span id="lbl-borate-valve" class="font-mono-tech text-xs font-bold text-amber-300">0%</span>
              </div>
              <input id="slider-borate-valve" type="range" min="0" max="100" step="5" value="0" class="control-slider" />
              <div class="text-[9px] text-slate-400 mt-1">Adds concentrated Boron (-ρ)</div>
            </div>

            <div class="bg-slate-900/60 p-2 rounded border border-slate-800">
              <div class="flex justify-between items-center mb-1">
                <span class="text-[11px] font-bold text-sky-300">Dilution Water Valve</span>
                <span id="lbl-dilute-valve" class="font-mono-tech text-xs font-bold text-sky-300">0%</span>
              </div>
              <input id="slider-dilute-valve" type="range" min="0" max="100" step="5" value="0" class="control-slider" />
              <div class="text-[9px] text-slate-400 mt-1">Dilutes Boron (+ρ shim)</div>
            </div>
          </div>

          <div class="flex justify-end">
            <button onclick="zeroCvcsValves()" class="tactile-btn px-3 py-1 text-[11px] font-mono-tech uppercase text-slate-200 cursor-pointer">
              CLOSE BORATE &amp; DILUTION VALVES (HOLD ppm)
            </button>
          </div>
        </div>

        <div id="panel-primary" class="subsys-panel hidden space-y-2 flex-1">
          <div class="grid grid-cols-2 gap-2">
            <button id="btn-rcp1" onclick="toggleRCP(1)" class="tactile-btn engaged-cyan p-2.5 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer">
              <span>RCP LOOP 1A BREAKER</span>
              <span id="status-rcp1" class="font-mono-tech text-[10px] text-sky-100 mt-0.5">CLOSED (100%)</span>
            </button>
            <button id="btn-rcp2" onclick="toggleRCP(2)" class="tactile-btn engaged-cyan p-2.5 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer">
              <span>RCP LOOP 1B BREAKER</span>
              <span id="status-rcp2" class="font-mono-tech text-[10px] text-sky-100 mt-0.5">CLOSED (100%)</span>
            </button>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <button id="btn-seal-inj" onclick="toggleSealInjection()" class="tactile-btn engaged-green p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer">
              <span>RCP #1 SEAL INJECTION</span>
              <span id="status-seal-inj" class="font-mono-tech text-[10px] text-emerald-100 mt-0.5">NORMAL (8 GPM/PUMP)</span>
            </button>
            <button id="btn-loop-iso" onclick="toggleLoopIsolation()" class="tactile-btn engaged-cyan p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer">
              <span>LOOP 1B ISOLATION VLV</span>
              <span id="status-loop-iso" class="font-mono-tech text-[10px] text-sky-100 mt-0.5">OPEN (ACTIVE)</span>
            </button>
          </div>

          <div class="digital-display p-2 grid grid-cols-3 gap-2 text-center font-mono-tech text-[11px]">
            <div>
              <div class="text-[9px] text-slate-400">HOT LEG T-HOT</div>
              <div id="val-thot" class="text-orange-400 font-bold">325.2 °C</div>
            </div>
            <div>
              <div class="text-[9px] text-slate-400">COLD LEG T-COLD</div>
              <div id="val-tcold" class="text-sky-400 font-bold">291.8 °C</div>
            </div>
            <div>
              <div class="text-[9px] text-slate-400">TOTAL RCS FLOW</div>
              <div id="val-rcs-flow" class="text-emerald-400 font-bold">100.0 %</div>
            </div>
          </div>
        </div>

        <div id="panel-pzr" class="subsys-panel hidden space-y-2 flex-1">
          <div class="bg-slate-900/60 p-2 rounded border border-slate-800">
            <div class="flex justify-between items-center mb-1">
              <span class="text-xs font-semibold text-slate-200">Proportional Immersion Heaters</span>
              <span id="lbl-pzr-prop" class="font-mono-tech text-xs font-bold text-amber-300">AUTO (340 kW)</span>
            </div>
            <input id="slider-pzr-prop" type="range" min="0" max="100" step="2" value="35" class="control-slider" />
          </div>

          <div class="grid grid-cols-2 gap-2">
            <button id="btn-pzr-backup" onclick="toggleBackupHeaters()" class="tactile-btn p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer">
              <span>BACKUP HEATER BANK</span>
              <span id="status-pzr-backup" class="font-mono-tech text-[10px] text-slate-400 mt-0.5">OFF (1400 kW STBY)</span>
            </button>
            <button id="btn-porv" onclick="cyclePorvMode()" class="tactile-btn engaged-cyan p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer">
              <span>PZR RELIEF PORV</span>
              <span id="status-porv" class="font-mono-tech text-[10px] text-sky-100 mt-0.5">AUTO (&gt;165.5 BAR)</span>
            </button>
          </div>

          <div class="bg-slate-900/60 p-2 rounded border border-slate-800">
            <div class="flex justify-between items-center mb-1">
              <div class="flex items-center gap-2">
                <span class="text-xs font-semibold text-slate-200">Cold-Leg Spray Valve</span>
                <button id="btn-spray-auto" onclick="toggleSprayAuto()" class="tactile-btn engaged-cyan px-1.5 py-0.5 text-[9px] font-mono-tech cursor-pointer">AUTO</button>
              </div>
              <span id="lbl-pzr-spray" class="font-mono-tech text-xs font-bold text-sky-300">0%</span>
            </div>
            <input id="slider-pzr-spray" type="range" min="0" max="100" step="2" value="0" class="control-slider" />
          </div>
        </div>

        <div id="panel-sg" class="subsys-panel hidden space-y-2 flex-1">
          <div class="bg-slate-900/60 p-2 rounded border border-slate-800">
            <div class="flex justify-between items-center mb-1">
              <span class="text-xs font-semibold text-slate-200">Main Feedwater Pump (MFP) Speed</span>
              <span id="lbl-mfp-speed" class="font-mono-tech text-xs font-bold text-indigo-300">100%</span>
            </div>
            <input id="slider-mfp-speed" type="range" min="0" max="115" step="1" value="100" class="control-slider" />
          </div>

          <div class="bg-slate-900/60 p-2 rounded border border-slate-800">
            <div class="flex justify-between items-center mb-1">
              <div class="flex items-center gap-2">
                <span class="text-xs font-semibold text-slate-200">FW Regulating Valve</span>
                <button id="btn-fw-auto" onclick="toggleFwAuto()" class="tactile-btn engaged-cyan px-1.5 py-0.5 text-[9px] font-mono-tech cursor-pointer">AUTO 3-ELEM</button>
              </div>
              <span id="lbl-fw-valve" class="font-mono-tech text-xs font-bold text-sky-300">100%</span>
            </div>
            <input id="slider-fw-valve" type="range" min="0" max="100" step="1" value="100" class="control-slider" />
          </div>

          <div class="grid grid-cols-2 gap-2">
            <button id="btn-afw" onclick="cycleAfwMode()" class="tactile-btn p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer">
              <span>AUX FEEDWATER (AFW)</span>
              <span id="status-afw" class="font-mono-tech text-[10px] text-slate-400 mt-0.5">STANDBY (AUTO)</span>
            </button>
            <button id="btn-msiv" onclick="toggleMsiv()" class="tactile-btn engaged-cyan p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer">
              <span>MAIN STEAM ISO (MSIV)</span>
              <span id="status-msiv" class="font-mono-tech text-[10px] text-sky-100 mt-0.5">OPEN (68.9 BAR)</span>
            </button>
          </div>
        </div>

        <div id="panel-turbine" class="subsys-panel hidden space-y-2 flex-1">
          <div class="grid grid-cols-2 gap-2">
            <div class="bg-slate-900/60 p-2 rounded border border-slate-800">
              <div class="flex justify-between items-center mb-1">
                <span class="text-[11px] font-bold text-slate-200">Turbine Governor</span>
                <span id="lbl-turb-gov" class="font-mono-tech text-xs font-bold text-emerald-300">100%</span>
              </div>
              <input id="slider-turb-gov" type="range" min="0" max="105" step="1" value="100" class="control-slider" />
            </div>

            <div class="bg-slate-900/60 p-2 rounded border border-slate-800">
              <div class="flex justify-between items-center mb-1">
                <span class="text-[11px] font-bold text-slate-200">Condenser Dump Vlv</span>
                <span id="lbl-steam-dump" class="font-mono-tech text-xs font-bold text-amber-300">0%</span>
              </div>
              <input id="slider-steam-dump" type="range" min="0" max="100" step="2" value="0" class="control-slider" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <button id="btn-gen-breaker" onclick="toggleGenBreaker()" class="tactile-btn engaged-green p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer">
              <span>MAIN GEN BREAKER</span>
              <span id="status-gen-breaker" class="font-mono-tech text-[10px] text-emerald-100 mt-0.5">SYNCED (52G CLOSED)</span>
            </button>
            <button id="btn-turb-trip" onclick="toggleTurbineTrip()" class="tactile-btn engaged-cyan p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer">
              <span>TURBINE STOP VALVES</span>
              <span id="status-turb-trip" class="font-mono-tech text-[10px] text-sky-100 mt-0.5">LATCHED (1800 RPM)</span>
            </button>
          </div>

          <div class="bg-slate-900/60 p-2 rounded border border-slate-800">
            <div class="flex justify-between items-center mb-1">
              <span class="text-xs font-semibold text-slate-200">Condenser Circulating Water Pumps</span>
              <span id="lbl-circ-water" class="font-mono-tech text-xs font-bold text-sky-300">100% (28.5 inHg VAC)</span>
            </div>
            <input id="slider-circ-water" type="range" min="0" max="100" step="5" value="100" class="control-slider" />
          </div>
        </div>

        <div id="panel-eccs" class="subsys-panel hidden space-y-2 flex-1">
          <div class="grid grid-cols-3 gap-1.5">
            <button id="btn-hpsi" onclick="toggleHpsi()" class="tactile-btn p-2 text-[11px] font-bold uppercase flex flex-col items-center justify-center cursor-pointer">
              <span>HPSI PUMPS</span>
              <span id="status-hpsi" class="font-mono-tech text-[9px] text-slate-400 mt-0.5">ARMED</span>
            </button>
            <button id="btn-accum" onclick="toggleAccumulators()" class="tactile-btn engaged-cyan p-2 text-[11px] font-bold uppercase flex flex-col items-center justify-center cursor-pointer">
              <span>N2 ACCUMULATORS</span>
              <span id="status-accum" class="font-mono-tech text-[9px] text-sky-100 mt-0.5">READY (45 BAR)</span>
            </button>
            <button id="btn-cntmt-spray" onclick="toggleCntmtSpray()" class="tactile-btn p-2 text-[11px] font-bold uppercase flex flex-col items-center justify-center cursor-pointer">
              <span>CNTMT SPRAY</span>
              <span id="status-cntmt-spray" class="font-mono-tech text-[9px] text-slate-400 mt-0.5">STANDBY</span>
            </button>
          </div>

          <div class="bg-slate-900/70 p-2 rounded border border-slate-800 text-[11px] text-slate-300 space-y-1">
            <div class="font-bold text-sky-400 uppercase text-[10px]">ECCS Emergency Operating Notes</div>
            <p class="text-[10px] text-slate-400 leading-relaxed">
              • <strong>HPSI Pumps</strong> inject 2400 ppm borated water when RCS pressure drops below 115 bar.<br>
              • <strong>Cold-Leg Accumulators</strong> passively dump borated water if RCS falls below 45 bar.<br>
              • <strong>Containment Spray</strong> condenses steam inside containment if pressure exceeds 1.35 bar.
            </p>
          </div>
        </div>
      </section>

      <!-- REACTOR PROTECTION SYSTEM (RPS) MODE KEYSWITCH & GUARDED MANUAL SCRAM -->
      <section class="panel-bezel p-2.5 flex flex-col gap-2">
        <div class="flex items-center justify-between bg-slate-950/90 px-2.5 py-1.5 rounded-lg border border-slate-800">
          <div>
            <div class="text-[11px] font-extrabold uppercase tracking-wider text-slate-200">
              Reactor Protection System (RPS)
            </div>
            <div id="rps-mode-desc" class="text-[10px] text-amber-400 font-medium">
              Auto-Trips Bypassed — Operator Must Manually SCRAM
            </div>
          </div>
          <button id="btn-rps-mode" onclick="toggleRpsMode()" class="tactile-btn engaged-amber px-2.5 py-1.5 text-[11px] font-mono-tech font-bold uppercase cursor-pointer">
            MANUAL ONLY
          </button>
        </div>

        <div class="grid grid-cols-12 gap-2 items-stretch">
          <div class="col-span-8 scram-guard-frame min-h-[60px] flex">
            <div id="scram-cover" onclick="openScramCover()" class="scram-cover" title="Click to flip open safety guard cover">
              <span class="text-[10px] font-mono-tech font-extrabold tracking-widest text-red-100 uppercase drop-shadow">
                ▲ FLIP GUARD COVER ▲
              </span>
              <span class="text-[9px] font-mono-tech text-red-200/90">
                ARM MANUAL SCRAM
              </span>
            </div>
            <button onclick="triggerManualScram()" class="scram-btn w-full py-2 px-3 text-sm sm:text-base uppercase cursor-pointer flex flex-col items-center justify-center leading-tight">
              <span>MANUAL SCRAM</span>
              <span class="text-[9px] font-mono-tech font-normal opacity-95">DROP ALL CONTROL &amp; SHUTDOWN RODS</span>
            </button>
          </div>

          <div class="col-span-4 flex flex-col gap-1">
            <button onclick="resetReactorTrip()" class="tactile-btn flex-1 p-1.5 text-xs font-bold uppercase tracking-wider flex flex-col items-center justify-center text-center cursor-pointer">
              <span>SCRAM RESET</span>
              <span class="text-[9px] font-mono-tech text-slate-400">RE-LATCH CRDM</span>
            </button>
            <button onclick="closeScramCover()" class="tactile-btn py-1 px-1.5 text-[9px] font-mono-tech uppercase text-slate-400 cursor-pointer">
              CLOSE GUARD
            </button>
          </div>
        </div>
      </section>

    </div>
  </main>
</div>

  <script>
    (function() {
      const RATED_THERMAL_MW = 3411.0;
      const RATED_ELECTRIC_MW = 1150.0;

      const BETA_GROUPS = [0.000215, 0.001424, 0.001274, 0.002568, 0.000748, 0.000273];
      const LAMBDA_GROUPS = [0.0124, 0.0305, 0.111, 0.301, 1.14, 3.01];
      const BETA_TOTAL = BETA_GROUPS.reduce((a, b) => a + b, 0);

      const LAMBDA_I135 = 2.87e-5;
      const LAMBDA_XE135 = 2.09e-5;
      const LAMBDA_PM149 = 3.63e-6;
      const SIGMA_XE_BURN = 2.6e-5;
      const SIGMA_SM_BURN = 4.2e-6;

      const sim = {
        time: 0,
        timeScale: 1,
        rpsMode: 'MANUAL_ONLY',
        scramCoverOpen: false,
        scramActive: false,
        tripReason: 'ALL INTERLOCKS NORMAL',
        neutronFlux: 1.0,
        precursors: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
        reactorPeriodSec: Infinity,
        reactivityPcm: 0.0,
        rodWorthPcm: 0.0,
        tempFeedbackPcm: 0.0,
        boronWorthPcm: 0.0,
        iodine135: 1.0,
        xenon135: 1.0,
        promethium149: 1.0,
        samarium149: 1.0,
        xenonWorthPcm: -2650.0,
        samariumWorthPcm: -680.0,
        rodMode: 'MANUAL',
        sbSteps: 228,
        abcSteps: 228,
        bankDSteps: 195,
        boronPpm: 720.0,
        cvcsFlowGpm: 75,
        borateValvePct: 0,
        diluteValvePct: 0,
        rcp1On: true,
        rcp2On: true,
        rcp1Speed: 1.0,
        rcp2Speed: 1.0,
        sealInjectionOn: true,
        loop1bIsoOpen: true,
        rcpFlowPct: 100.0,
        pzrWaterLevelPct: 58.0,
        pzrPropPct: 35,
        pzrBackupOn: false,
        pzrHeaterKw: 340.0,
        pzrSprayAuto: true,
        pzrSprayPct: 0.0,
        porvMode: 'AUTO',
        porvOpen: false,
        primaryPressureBar: 155.1,
        sgWaterLevelPct: 55.0,
        mfpSpeedPct: 100.0,
        fwAuto: true,
        fwValvePct: 100.0,
        afwMode: 'STANDBY',
        afwRunning: false,
        msivOpen: true,
        steamPressureBar: 68.9,
        turbineGovernorPct: 100.0,
        steamDumpPct: 0.0,
        genBreakerClosed: true,
        turbineTripped: false,
        turbineRpm: 1800.0,
        gridFreqHz: 60.00,
        electricMW: 1150.0,
        circWaterPct: 100.0,
        condenserVacInHg: 28.5,
        fuelCenterlineC: 1120.0,
        fuelAvgTempC: 675.0,
        claddingTempC: 348.0,
        coreAvgTempC: 308.5,
        hotLegTempC: 325.2,
        coldLegTempC: 291.8,
        dnbr: 2.15,
        containmentPressBar: 1.01,
        hpsiActive: false,
        accumulatorsReady: true,
        accumulatorsDumped: false,
        cntmtSprayOn: false,
        alarmAcked: false,
        anyAlarmActive: false,
        history: [],
        historyTimer: 0,
        turbineAngle: 0,
        particlesLoop1: [],
        particlesLoop2: [],
        particlesSecondary: [],
        pzrBubbles: [],
        sgBubbles: [],
        pulseHistory: new Array(90).fill(0),
        hitboxes: []
      };

      const logBox = document.getElementById('event-log-box');
      function logEvent(msg, level = 'INFO') {
        if (!logBox) return;
        const totalSec = Math.floor(sim.time);
        const hrs = String(Math.floor(totalSec / 3600)).padStart(2, '0');
        const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
        const secs = String(totalSec % 60).padStart(2, '0');
        const colorClass = level === 'CRIT' ? 'text-red-400 font-bold'
                         : level === 'WARN' ? 'text-amber-300'
                         : level === 'OK' ? 'text-emerald-400'
                         : 'text-slate-300';

        const entry = document.createElement('div');
        entry.className = 'leading-tight ' + colorClass;
        entry.textContent = '[' + hrs + ':' + mins + ':' + secs + '] ' + msg;
        logBox.prepend(entry);
        while (logBox.children.length > 45) {
          logBox.removeChild(logBox.lastChild);
        }
      }

      let audioCtx = null;
      let audioEnabled = false;
      let geigerEnabled = false;
      let turbineOsc = null;
      let turbineGain = null;
      let hornTimer = 0;
      let geigerTimer = 0;

      function ensureAudioCtx() {
        if (!audioCtx) {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          audioCtx = new AudioContext();
          turbineOsc = audioCtx.createOscillator();
          turbineGain = audioCtx.createGain();
          turbineOsc.type = 'triangle';
          turbineOsc.frequency.value = 60;
          turbineGain.gain.value = 0;
          turbineOsc.connect(turbineGain);
          turbineGain.connect(audioCtx.destination);
          turbineOsc.start();
        }
        if (audioCtx.state === 'suspended') audioCtx.resume();
      }

      window.toggleAudio = function() {
        audioEnabled = !audioEnabled;
        const icon = document.getElementById('audio-icon');
        const label = document.getElementById('audio-label');
        const btn = document.getElementById('audio-toggle-btn');

        if (audioEnabled) {
          ensureAudioCtx();
          icon.textContent = '🔊';
          label.textContent = 'AUDIO ON';
          btn.classList.add('engaged-cyan');
          playSwitchClick();
          logEvent('Control Room Audio Telemetry Enabled', 'INFO');
        } else {
          if (turbineGain) turbineGain.gain.value = 0;
          icon.textContent = '🔇';
          label.textContent = 'AUDIO OFF';
          btn.classList.remove('engaged-cyan');
        }
      };

      window.toggleGeigerTicks = function() {
        geigerEnabled = !geigerEnabled;
        const btn = document.getElementById('geiger-toggle-btn');
        if (geigerEnabled) {
          if (!audioEnabled) window.toggleAudio();
          btn.textContent = 'PULSE: ON';
          btn.classList.add('engaged-green');
        } else {
          btn.textContent = 'PULSE: OFF';
          btn.classList.remove('engaged-green');
        }
        playSwitchClick();
      };

      function playSwitchClick() {
        if (!audioEnabled || !audioCtx) return;
        try {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(1350, audioCtx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(260, audioCtx.currentTime + 0.022);
          gain.gain.setValueAtTime(0.025, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.025);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.028);
        } catch (e) {}
      }

      function playScramThud() {
        if (!audioEnabled || !audioCtx) return;
        try {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(140, audioCtx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(36, audioCtx.currentTime + 0.35);
          gain.gain.setValueAtTime(0.14, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.38);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.4);
        } catch (e) {}
      }

      function playGeigerClick() {
        if (!audioEnabled || !geigerEnabled || !audioCtx) return;
        try {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(2800, audioCtx.currentTime);
          gain.gain.setValueAtTime(0.012, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.006);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.008);
        } catch (e) {}
      }

      function playAlarmHorn(isCritical) {
        if (!audioEnabled || !audioCtx) return;
        try {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = isCritical ? 'sawtooth' : 'square';
          osc.frequency.setValueAtTime(isCritical ? 780 : 520, audioCtx.currentTime);
          if (isCritical) {
            osc.frequency.linearRampToValueAtTime(480, audioCtx.currentTime + 0.22);
          }
          gain.gain.setValueAtTime(0.045, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.24);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.25);
        } catch (e) {}
      }

      const SUBSYS_TABS = ['rods', 'cvcs', 'primary', 'pzr', 'sg', 'turbine', 'eccs'];
      window.selectTab = function(tabName) {
        SUBSYS_TABS.forEach((t) => {
          const tabEl = document.getElementById('tab-' + t);
          const panEl = document.getElementById('panel-' + t);
          if (tabEl) tabEl.classList.toggle('active-tab', t === tabName);
          if (panEl) panEl.classList.toggle('hidden', t !== tabName);
        });
        playSwitchClick();
      };

      window.toggleRpsMode = function() {
        sim.rpsMode = sim.rpsMode === 'MANUAL_ONLY' ? 'AUTO_AND_MANUAL' : 'MANUAL_ONLY';
        const btn = document.getElementById('btn-rps-mode');
        const badge = document.getElementById('rps-mode-header-badge');
        const desc = document.getElementById('rps-mode-desc');

        if (sim.rpsMode === 'MANUAL_ONLY') {
          btn.textContent = 'MANUAL ONLY';
          btn.className = 'tactile-btn engaged-amber px-2.5 py-1.5 text-[11px] font-mono-tech font-bold uppercase cursor-pointer';
          badge.textContent = 'RPS: MANUAL SCRAM ONLY';
          badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-amber-950/90 text-amber-300 border border-amber-600/80';
          desc.textContent = 'Auto-Trips Bypassed — Operator Must Manually SCRAM';
          desc.className = 'text-[10px] text-amber-400 font-medium';
          logEvent('RPS Keyswitch set to MANUAL SCRAM ONLY (Auto-Trips Bypassed)', 'WARN');
        } else {
          btn.textContent = 'AUTO + MANUAL';
          btn.className = 'tactile-btn engaged-cyan px-2.5 py-1.5 text-[11px] font-mono-tech font-bold uppercase cursor-pointer';
          badge.textContent = 'RPS: AUTO + MANUAL ARMED';
          badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-sky-950/90 text-sky-300 border border-sky-600/80';
          desc.textContent = 'Automatic RPS Protection Trips Armed + Manual SCRAM';
          desc.className = 'text-[10px] text-sky-400 font-medium';
          logEvent('RPS Keyswitch set to AUTO + MANUAL Protection', 'INFO');
        }
        playSwitchClick();
      };

      window.openScramCover = function() {
        sim.scramCoverOpen = true;
        document.getElementById('scram-cover').classList.add('flipped-open');
        playSwitchClick();
        logEvent('Manual SCRAM Guard Cover Flipped Open (ARMED)', 'WARN');
      };

      window.closeScramCover = function() {
        sim.scramCoverOpen = false;
        document.getElementById('scram-cover').classList.remove('flipped-open');
        playSwitchClick();
      };

      function executeScram(reason) {
        if (!sim.scramActive) {
          sim.scramActive = true;
          sim.tripReason = reason;
          sim.alarmAcked = false;
          sim.turbineTripped = true;
          sim.genBreakerClosed = false;
          playScramThud();
          logEvent('REACTOR TRIPPED: ' + reason, 'CRIT');
        }
      }

      window.triggerManualScram = function() {
        window.openScramCover();
        executeScram('MANUAL OPERATOR SCRAM EXECUTED');
      };

      window.resetReactorTrip = function() {
        if (sim.coreAvgTempC > 322 || sim.primaryPressureBar > 163 || sim.primaryPressureBar < 130 || sim.dnbr < 1.40 || sim.claddingTempC > 410) {
          sim.tripReason = 'RESET BLOCKED: UNSAFE CORE PARAMETERS';
          logEvent('SCRAM Reset Blocked: Core conditions outside safe latch window', 'WARN');
          playSwitchClick();
          return;
        }
        sim.scramActive = false;
        sim.tripReason = 'ALL INTERLOCKS NORMAL';
        sim.alarmAcked = false;
        logEvent('Reactor Protection System Reset & CRDM Clutches Re-Latched', 'OK');
        playSwitchClick();
      };

      window.setRodMode = function(mode) {
        sim.rodMode = mode;
        document.getElementById('btn-rod-auto').className = 'tactile-btn ' + (mode === 'AUTO' ? 'engaged-cyan' : '') + ' px-2.5 py-1 text-[11px] font-bold cursor-pointer';
        document.getElementById('btn-rod-man').className = 'tactile-btn ' + (mode === 'MANUAL' ? 'engaged-cyan' : '') + ' px-2.5 py-1 text-[11px] font-bold cursor-pointer';
        playSwitchClick();
        logEvent('Rod Drive Control switched to ' + mode, 'INFO');
      };

      document.getElementById('slider-sb-rods').addEventListener('input', (e) => {
        if (sim.scramActive) return;
        sim.sbSteps = parseInt(e.target.value, 10);
      });
      document.getElementById('slider-abc-rods').addEventListener('input', (e) => {
        if (sim.scramActive) return;
        sim.abcSteps = parseInt(e.target.value, 10);
      });
      document.getElementById('slider-d-rods').addEventListener('input', (e) => {
        if (sim.scramActive) return;
        window.setRodMode('MANUAL');
        sim.bankDSteps = parseInt(e.target.value, 10);
      });

      window.stepBankD = function(delta) {
        if (sim.scramActive) return;
        window.setRodMode('MANUAL');
        sim.bankDSteps = Math.max(0, Math.min(228, sim.bankDSteps + delta));
        playSwitchClick();
      };

      document.getElementById('slider-cvcs-flow').addEventListener('input', (e) => {
        sim.cvcsFlowGpm = parseInt(e.target.value, 10);
      });
      document.getElementById('slider-borate-valve').addEventListener('input', (e) => {
        sim.borateValvePct = parseInt(e.target.value, 10);
      });
      document.getElementById('slider-dilute-valve').addEventListener('input', (e) => {
        sim.diluteValvePct = parseInt(e.target.value, 10);
      });
      window.zeroCvcsValves = function() {
        sim.borateValvePct = 0;
        sim.diluteValvePct = 0;
        playSwitchClick();
        logEvent('CVCS Borate/Dilution Valves Closed (Holding ' + sim.boronPpm.toFixed(1) + ' ppm)', 'INFO');
      };

      window.toggleRCP = function(num) {
        if (num === 1) {
          sim.rcp1On = !sim.rcp1On;
          logEvent('RCP Loop 1A Breaker ' + (sim.rcp1On ? 'CLOSED (Starting)' : 'OPENED (Tripped)'), sim.rcp1On ? 'OK' : 'WARN');
        } else {
          sim.rcp2On = !sim.rcp2On;
          logEvent('RCP Loop 1B Breaker ' + (sim.rcp2On ? 'CLOSED (Starting)' : 'OPENED (Tripped)'), sim.rcp2On ? 'OK' : 'WARN');
        }
        playSwitchClick();
      };

      window.toggleSealInjection = function() {
        sim.sealInjectionOn = !sim.sealInjectionOn;
        playSwitchClick();
        logEvent('RCP #1 Seal Injection ' + (sim.sealInjectionOn ? 'RESTORED' : 'ISOLATED'), sim.sealInjectionOn ? 'OK' : 'WARN');
      };

      window.toggleLoopIsolation = function() {
        sim.loop1bIsoOpen = !sim.loop1bIsoOpen;
        playSwitchClick();
        logEvent('Loop 1B Isolation Valve ' + (sim.loop1bIsoOpen ? 'OPENED' : 'CLOSED'), 'WARN');
      };

      document.getElementById('slider-pzr-prop').addEventListener('input', (e) => {
        sim.pzrPropPct = parseInt(e.target.value, 10);
      });
      window.toggleBackupHeaters = function() {
        sim.pzrBackupOn = !sim.pzrBackupOn;
        playSwitchClick();
        logEvent('Pressurizer Backup Heater Bank ' + (sim.pzrBackupOn ? 'ENERGIZED (1400 kW)' : 'OFF'), 'INFO');
      };
      window.cyclePorvMode = function() {
        const modes = ['AUTO', 'OPEN', 'BLOCK'];
        sim.porvMode = modes[(modes.indexOf(sim.porvMode) + 1) % modes.length];
        playSwitchClick();
        logEvent('Pressurizer PORV Mode set to ' + sim.porvMode, sim.porvMode === 'OPEN' ? 'WARN' : 'INFO');
      };
      window.toggleSprayAuto = function() {
        sim.pzrSprayAuto = !sim.pzrSprayAuto;
        playSwitchClick();
      };
      document.getElementById('slider-pzr-spray').addEventListener('input', (e) => {
        sim.pzrSprayAuto = false;
        sim.pzrSprayPct = parseInt(e.target.value, 10);
      });

      document.getElementById('slider-mfp-speed').addEventListener('input', (e) => {
        sim.mfpSpeedPct = parseInt(e.target.value, 10);
      });
      window.toggleFwAuto = function() {
        sim.fwAuto = !sim.fwAuto;
        playSwitchClick();
      };
      document.getElementById('slider-fw-valve').addEventListener('input', (e) => {
        sim.fwAuto = false;
        sim.fwValvePct = parseInt(e.target.value, 10);
      });
      window.cycleAfwMode = function() {
        const modes = ['STANDBY', 'RUN', 'OFF'];
        sim.afwMode = modes[(modes.indexOf(sim.afwMode) + 1) % modes.length];
        playSwitchClick();
        logEvent('Auxiliary Feedwater Turbopump set to ' + sim.afwMode, 'INFO');
      };
      window.toggleMsiv = function() {
        sim.msivOpen = !sim.msivOpen;
        playSwitchClick();
        logEvent('Main Steam Isolation Valve (MSIV) ' + (sim.msivOpen ? 'OPENED' : 'CLOSED'), sim.msivOpen ? 'OK' : 'WARN');
      };

      document.getElementById('slider-turb-gov').addEventListener('input', (e) => {
        sim.turbineGovernorPct = parseInt(e.target.value, 10);
      });
      document.getElementById('slider-steam-dump').addEventListener('input', (e) => {
        sim.steamDumpPct = parseInt(e.target.value, 10);
      });
      window.toggleGenBreaker = function() {
        sim.genBreakerClosed = !sim.genBreakerClosed;
        playSwitchClick();
        logEvent('Main Generator Grid Breaker (52G) ' + (sim.genBreakerClosed ? 'CLOSED (Synced to Grid)' : 'OPENED (Load Rejection)'), sim.genBreakerClosed ? 'OK' : 'WARN');
      };
      window.toggleTurbineTrip = function() {
        sim.turbineTripped = !sim.turbineTripped;
        if (sim.turbineTripped) sim.genBreakerClosed = false;
        playSwitchClick();
        logEvent('Turbine Stop Valves ' + (sim.turbineTripped ? 'TRIPPED' : 'RE-LATCHED'), sim.turbineTripped ? 'WARN' : 'OK');
      };
      document.getElementById('slider-circ-water').addEventListener('input', (e) => {
        sim.circWaterPct = parseInt(e.target.value, 10);
      });

      window.toggleHpsi = function() {
        sim.hpsiActive = !sim.hpsiActive;
        playSwitchClick();
        logEvent('High-Pressure Safety Injection (HPSI) ' + (sim.hpsiActive ? 'INJECTING 2400 PPM BORON' : 'STOPPED'), sim.hpsiActive ? 'WARN' : 'INFO');
      };
      window.toggleAccumulators = function() {
        sim.accumulatorsReady = !sim.accumulatorsReady;
        playSwitchClick();
      };
      window.toggleCntmtSpray = function() {
        sim.cntmtSprayOn = !sim.cntmtSprayOn;
        playSwitchClick();
        logEvent('Containment Spray System ' + (sim.cntmtSprayOn ? 'RUNNING' : 'OFF'), 'INFO');
      };

      window.acknowledgeAlarms = function() {
        sim.alarmAcked = true;
        playSwitchClick();
      };
      window.resetAnnunciators = function() {
        sim.alarmAcked = true;
        playSwitchClick();
      };
      window.cycleTimeScale = function() {
        const scales = [1, 10, 60, 300];
        sim.timeScale = scales[(scales.indexOf(sim.timeScale) + 1) % scales.length];
        document.getElementById('btn-timewarp').textContent = 'SPEED: ' + sim.timeScale + 'x';
        playSwitchClick();
      };

      window.loadScenario = function(name) {
        sim.scramActive = false;
        sim.tripReason = 'ALL INTERLOCKS NORMAL';
        sim.alarmAcked = false;
        sim.hpsiActive = false;
        sim.cntmtSprayOn = false;
        sim.accumulatorsReady = true;
        sim.accumulatorsDumped = false;
        sim.porvMode = 'AUTO';
        sim.pzrSprayAuto = true;
        sim.pzrBackupOn = false;
        sim.fwAuto = true;
        sim.afwMode = 'STANDBY';
        sim.msivOpen = true;
        sim.turbineTripped = false;
        sim.genBreakerClosed = true;
        sim.steamDumpPct = 0;
        sim.circWaterPct = 100;
        sim.borateValvePct = 0;
        sim.diluteValvePct = 0;
        sim.sealInjectionOn = true;
        sim.loop1bIsoOpen = true;
        playSwitchClick();

        if (name === 'nominal') {
          sim.neutronFlux = 1.0;
          sim.precursors = [1, 1, 1, 1, 1, 1];
          sim.iodine135 = 1.0;
          sim.xenon135 = 1.0;
          sim.promethium149 = 1.0;
          sim.samarium149 = 1.0;
          sim.sbSteps = 228;
          sim.abcSteps = 228;
          sim.bankDSteps = 195;
          sim.boronPpm = 720.0;
          sim.rcp1On = true;
          sim.rcp2On = true;
          sim.rcp1Speed = 1.0;
          sim.rcp2Speed = 1.0;
          sim.mfpSpeedPct = 100;
          sim.fwValvePct = 100;
          sim.sgWaterLevelPct = 55.0;
          sim.turbineGovernorPct = 100;
          sim.fuelAvgTempC = 675.0;
          sim.claddingTempC = 348.0;
          sim.coreAvgTempC = 308.5;
          sim.hotLegTempC = 325.2;
          sim.coldLegTempC = 291.8;
          sim.primaryPressureBar = 155.1;
          sim.pzrWaterLevelPct = 58.0;
          sim.steamPressureBar = 68.9;
          sim.turbineRpm = 1800.0;
          sim.electricMW = 1150.0;
          sim.containmentPressBar = 1.01;
          logEvent('Loaded Scenario: 100% Full Power Steady-State', 'OK');
        } else if (name === 'startup') {
          sim.neutronFlux = 0.015;
          sim.precursors = [0.015, 0.015, 0.015, 0.015, 0.015, 0.015];
          sim.iodine135 = 0.04;
          sim.xenon135 = 0.04;
          sim.promethium149 = 0.15;
          sim.samarium149 = 0.15;
          sim.sbSteps = 228;
          sim.abcSteps = 185;
          sim.bankDSteps = 95;
          sim.boronPpm = 1190.0;
          sim.rcp1On = true;
          sim.rcp2On = true;
          sim.rcp1Speed = 1.0;
          sim.rcp2Speed = 1.0;
          sim.mfpSpeedPct = 25;
          sim.fwValvePct = 15;
          sim.sgWaterLevelPct = 52.0;
          sim.turbineGovernorPct = 10;
          sim.genBreakerClosed = false;
          sim.fuelAvgTempC = 292.0;
          sim.claddingTempC = 288.0;
          sim.coreAvgTempC = 285.0;
          sim.primaryPressureBar = 154.0;
          sim.pzrWaterLevelPct = 40.0;
          sim.steamPressureBar = 62.0;
          sim.turbineRpm = 420.0;
          sim.electricMW = 0.0;
          sim.containmentPressBar = 1.01;
          logEvent('Loaded Scenario: Hot Zero-Power / Cold Startup (Subcritical)', 'INFO');
        } else if (name === 'lossFeedwater') {
          window.loadScenario('nominal');
          sim.mfpSpeedPct = 0;
          sim.fwAuto = false;
          sim.fwValvePct = 0;
          sim.sgWaterLevelPct = 36.0;
          logEvent('SCENARIO: Total Loss of Main Feedwater Pumps!', 'CRIT');
        } else if (name === 'rcpSeizure') {
          window.loadScenario('nominal');
          sim.rcp2On = false;
          sim.rcp2Speed = 0.15;
          logEvent('SCENARIO: RCP Loop 1B Shaft Seizure at 100% Power!', 'CRIT');
        } else if (name === 'xenonPeak') {
          window.loadScenario('nominal');
          sim.neutronFlux = 0.14;
          sim.precursors = [0.14, 0.14, 0.14, 0.14, 0.14, 0.14];
          sim.iodine135 = 0.72;
          sim.xenon135 = 1.65;
          sim.bankDSteps = 212;
          sim.boronPpm = 485.0;
          sim.fuelAvgTempC = 345.0;
          sim.coreAvgTempC = 293.0;
          sim.turbineGovernorPct = 18;
          logEvent('SCENARIO: Post-Transient Xenon-135 Peak Poisoning', 'WARN');
        } else if (name === 'steamBreak') {
          window.loadScenario('nominal');
          sim.steamPressureBar = 44.0;
          sim.containmentPressBar = 1.42;
          sim.coreAvgTempC = 294.0;
          logEvent('SCENARIO: Main Steam Line Break Inside Containment!', 'CRIT');
        }
      };

      function stepPhysics(dt) {
        sim.time += dt;

        if (sim.scramActive) {
          sim.sbSteps = Math.max(0, sim.sbSteps - 115 * dt);
          sim.abcSteps = Math.max(0, sim.abcSteps - 115 * dt);
          sim.bankDSteps = Math.max(0, sim.bankDSteps - 115 * dt);
        } else if (sim.rodMode === 'AUTO' && !sim.scramActive) {
          const targetTavg = 286.0 + (sim.turbineGovernorPct / 100.0) * 22.5;
          const tErr = targetTavg - sim.coreAvgTempC;
          if (Math.abs(tErr) > 0.25) {
            sim.bankDSteps = Math.max(0, Math.min(228, sim.bankDSteps + Math.sign(tErr) * Math.min(2.5, Math.abs(tErr) * 0.4) * dt));
          }
        }

        const flowScale = sim.cvcsFlowGpm / 75.0;
        const borateRate = (sim.borateValvePct / 100.0) * flowScale * 3.8;
        const diluteRate = (sim.diluteValvePct / 100.0) * flowScale * 2.9;
        const hpsiBoronRate = sim.hpsiActive ? 14.0 : 0.0;
        const accumBoronRate = sim.accumulatorsDumped ? 25.0 : 0.0;

        sim.boronPpm = Math.max(0, Math.min(2200, sim.boronPpm + (borateRate - diluteRate + hpsiBoronRate + accumBoronRate) * dt));

        const targetRcp1 = sim.rcp1On ? 1.0 : 0.0;
        const targetRcp2 = (sim.rcp2On && sim.loop1bIsoOpen) ? 1.0 : 0.0;
        sim.rcp1Speed += (targetRcp1 - sim.rcp1Speed) * (sim.rcp1On ? 0.35 : 0.14) * dt;
        sim.rcp2Speed += (targetRcp2 - sim.rcp2Speed) * (sim.rcp2On ? 0.35 : 0.14) * dt;
        const forcedFlow = (sim.rcp1Speed * 50.0) + (sim.rcp2Speed * 50.0);
        sim.rcpFlowPct = Math.max(10.5, forcedFlow);

        const dI135Dt = LAMBDA_I135 * (sim.neutronFlux - sim.iodine135);
        const xeProdRate = LAMBDA_XE135 + SIGMA_XE_BURN;
        const dXe135Dt = xeProdRate * (0.94 * sim.iodine135 + 0.06 * sim.neutronFlux)
                         - (LAMBDA_XE135 + SIGMA_XE_BURN * sim.neutronFlux) * sim.xenon135;

        const dPm149Dt = LAMBDA_PM149 * (sim.neutronFlux - sim.promethium149);
        const dSm149Dt = SIGMA_SM_BURN * (sim.promethium149 - sim.neutronFlux * sim.samarium149);

        sim.iodine135 = Math.max(0.0, sim.iodine135 + dI135Dt * dt);
        sim.xenon135 = Math.max(0.0, sim.xenon135 + dXe135Dt * dt);
        sim.promethium149 = Math.max(0.0, sim.promethium149 + dPm149Dt * dt);
        sim.samarium149 = Math.max(0.0, sim.samarium149 + dSm149Dt * dt);

        sim.xenonWorthPcm = -2650.0 * sim.xenon135;
        sim.samariumWorthPcm = -680.0 * sim.samarium149;

        const dIns = 1.0 - (sim.bankDSteps / 228.0);
        const abcIns = 1.0 - (sim.abcSteps / 228.0);
        const sbIns = 1.0 - (sim.sbSteps / 228.0);

        const sCurve = (u) => (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI));
        const nomD = sCurve(1.0 - 195.0 / 228.0);
        sim.rodWorthPcm = -3400.0 * (sCurve(dIns) - nomD)
                          - 4200.0 * sCurve(abcIns)
                          - 3800.0 * sCurve(sbIns);

        sim.boronWorthPcm = -8.8 * (sim.boronPpm - 720.0);

        const dopplerFeedback = -2.5 * (sim.fuelAvgTempC - 675.0);
        const moderatorFeedback = -18.5 * (sim.coreAvgTempC - 308.5);
        sim.tempFeedbackPcm = dopplerFeedback + moderatorFeedback;

        const poisonDeltaPcm = (sim.xenonWorthPcm + 2650.0) + (sim.samariumWorthPcm + 680.0);
        sim.reactivityPcm = sim.rodWorthPcm + sim.boronWorthPcm + sim.tempFeedbackPcm + poisonDeltaPcm;

        const promptGenTime = 0.0008;
        const rho = sim.reactivityPcm * 1e-5;
        let delayedSource = 0.0;

        for (let g = 0; g < 6; g++) {
          delayedSource += LAMBDA_GROUPS[g] * sim.precursors[g];
          const dCgDt = (BETA_GROUPS[g] / promptGenTime) * sim.neutronFlux - LAMBDA_GROUPS[g] * sim.precursors[g];
          sim.precursors[g] = Math.max(0.0001, Math.min(3.0, sim.precursors[g] + dCgDt * dt));
        }

        const prevFlux = sim.neutronFlux;
        const dFluxDt = ((rho - BETA_TOTAL) / promptGenTime) * sim.neutronFlux + delayedSource;
        sim.neutronFlux = Math.max(0.0001, Math.min(2.6, sim.neutronFlux + dFluxDt * dt));

        const relRate = (sim.neutronFlux - prevFlux) / (Math.max(1e-6, prevFlux) * dt);
        sim.reactorPeriodSec = Math.abs(relRate) > 0.002 ? (1.0 / relRate) : Infinity;

        const effectiveThermalPower = Math.max(sim.neutronFlux, sim.scramActive ? 0.022 : 0.003);

        if (sim.afwMode === 'RUN' || (sim.afwMode === 'STANDBY' && (sim.sgWaterLevelPct < 24.0 || sim.scramActive))) {
          sim.afwRunning = true;
        } else {
          sim.afwRunning = false;
        }

        if (sim.fwAuto) {
          const lvlErr = 55.0 - sim.sgWaterLevelPct;
          const steamMatch = effectiveThermalPower * 100.0;
          sim.fwValvePct = Math.max(0, Math.min(100, steamMatch + lvlErr * 2.5));
        }

        const mainFwIn = (sim.mfpSpeedPct / 100.0) * (sim.fwValvePct / 100.0) * 1.15;
        const auxFwIn = sim.afwRunning ? 0.28 : 0.0;
        const steamBoilOff = effectiveThermalPower * 1.15;

        sim.sgWaterLevelPct = Math.max(0.0, Math.min(100.0, sim.sgWaterLevelPct + (mainFwIn + auxFwIn - steamBoilOff) * 1.4 * dt));

        if (sim.sgWaterLevelPct > 88.0 && !sim.turbineTripped) {
          sim.turbineTripped = true;
          sim.genBreakerClosed = false;
          logEvent('TURBINE TRIPPED: High Steam Generator Level (>88% Moisture Carryover)', 'WARN');
        }

        const flowFrac = sim.rcpFlowPct / 100.0;
        const fuelHeatGen = effectiveThermalPower * 380.0;
        const filmConductance = 0.92 * Math.pow(flowFrac, 0.72);
        sim.fuelAvgTempC += (fuelHeatGen - filmConductance * (sim.fuelAvgTempC - sim.coreAvgTempC)) * dt * 0.45;
        sim.fuelCenterlineC = sim.coreAvgTempC + (sim.fuelAvgTempC - sim.coreAvgTempC) * 2.15;
        sim.claddingTempC = sim.coreAvgTempC + (sim.fuelAvgTempC - sim.coreAvgTempC) * 0.11 + (sim.dnbr < 1.25 ? (1.25 - sim.dnbr) * 650.0 : 0);

        const sgTubeSubmergence = Math.min(1.0, Math.max(0.08, sim.sgWaterLevelPct / 35.0));
        const sgTransferCoeff = sgTubeSubmergence * Math.pow(flowFrac, 0.55) * 14.5;
        const secSaturationTemp = 258.0 + (sim.steamPressureBar - 68.9) * 0.48;
        const heatIntoCoolant = filmConductance * (sim.fuelAvgTempC - sim.coreAvgTempC);
        const heatOutToSG = sgTransferCoeff * Math.max(0, sim.coreAvgTempC - secSaturationTemp);
        const eccsCooling = sim.hpsiActive ? 10.5 * (sim.coreAvgTempC - 45.0) : 0.0;

        const prevCoreTemp = sim.coreAvgTempC;
        sim.coreAvgTempC = Math.max(38.0, sim.coreAvgTempC + (heatIntoCoolant - heatOutToSG - eccsCooling) * 0.032 * dt);

        const deltaT = Math.min(95.0, (effectiveThermalPower * 33.4) / flowFrac);
        sim.hotLegTempC = sim.coreAvgTempC + deltaT * 0.5;
        sim.coldLegTempC = Math.max(35.0, sim.coreAvgTempC - deltaT * 0.5);

        const pressureFactor = Math.max(0.45, sim.primaryPressureBar / 155.1);
        const tempMargin = Math.max(0.20, (345.0 - sim.hotLegTempC) / 19.8);
        sim.dnbr = Math.max(0.55, Math.min(4.5, 2.15 * (flowFrac / Math.max(0.25, effectiveThermalPower)) * pressureFactor * Math.sqrt(tempMargin)));

        const dTemp = sim.coreAvgTempC - prevCoreTemp;
        sim.pzrWaterLevelPct += dTemp * 1.15;
        if (sim.hpsiActive) sim.pzrWaterLevelPct += 0.45 * dt;
        if (sim.porvOpen) sim.pzrWaterLevelPct -= 0.40 * dt;
        const levelProgram = 25.0 + effectiveThermalPower * 33.0;
        sim.pzrWaterLevelPct += (levelProgram - sim.pzrWaterLevelPct) * 0.04 * dt;
        sim.pzrWaterLevelPct = Math.max(5.0, Math.min(98.0, sim.pzrWaterLevelPct));

        const propKw = (sim.pzrPropPct / 100.0) * 970.0;
        const backupKw = sim.pzrBackupOn ? 1400.0 : 0.0;
        sim.pzrHeaterKw = propKw + backupKw;

        if (sim.pzrSprayAuto) {
          const overPress = sim.primaryPressureBar - 155.8;
          sim.pzrSprayPct = overPress > 0 ? Math.min(100, overPress * 42.0) : 0.0;
        }

        if (sim.porvMode === 'OPEN') sim.porvOpen = true;
        else if (sim.porvMode === 'BLOCK') sim.porvOpen = false;
        else sim.porvOpen = sim.primaryPressureBar > 165.5;

        if (sim.accumulatorsReady && !sim.accumulatorsDumped && sim.primaryPressureBar < 45.0) {
          sim.accumulatorsDumped = true;
          logEvent('PASSIVE N2 ACCUMULATORS INJECTING INTO COLD LEGS (<45 BAR)', 'WARN');
        }

        const steamSpaceFrac = Math.max(0.05, (100.0 - sim.pzrWaterLevelPct) / 100.0);
        const stiffness = 0.42 / steamSpaceFrac;

        const surgePressRate = dTemp * 1.65 * stiffness;
        const heaterPressRate = ((sim.pzrHeaterKw - 340.0) / 1460.0) * 1.85 * stiffness * dt;
        const sprayPressRate = -(sim.pzrSprayPct / 100.0) * flowFrac * 3.4 * stiffness * dt;
        const eccsPressRate = sim.hpsiActive ? 2.2 * stiffness * dt : 0.0;
        const porvPressRate = sim.porvOpen ? -5.8 * stiffness * dt : 0.0;

        sim.primaryPressureBar = Math.max(
          15.0,
          sim.primaryPressureBar + surgePressRate + heaterPressRate + sprayPressRate + eccsPressRate + porvPressRate
        );

        const steamDemand = (sim.msivOpen && !sim.turbineTripped ? (sim.turbineGovernorPct / 100.0) : 0.0) + (sim.steamDumpPct / 100.0) * 0.65;
        const steamSupply = heatOutToSG / 705.0;
        const targetSteamPress = Math.max(12.0, 68.9 + (steamSupply - steamDemand) * 28.0);
        sim.steamPressureBar += (targetSteamPress - sim.steamPressureBar) * 0.75 * dt;

        sim.condenserVacInHg = 16.0 + (sim.circWaterPct / 100.0) * 12.5;
        const vacEfficiency = Math.max(0.45, sim.condenserVacInHg / 28.5);

        const effectiveTurbineSteam = (sim.msivOpen && !sim.turbineTripped)
          ? Math.min(1.15, (sim.steamPressureBar / 68.9) * (sim.turbineGovernorPct / 100.0))
          : 0.0;

        const targetRpm = effectiveTurbineSteam > 0.02
          ? Math.min(1890.0, 1800.0 * Math.pow(effectiveTurbineSteam, 0.32))
          : 0.0;
        sim.turbineRpm += (targetRpm - sim.turbineRpm) * 0.85 * dt;

        sim.gridFreqHz = sim.genBreakerClosed ? 60.00 + (effectiveTurbineSteam - 1.0) * 0.12 : (sim.turbineRpm / 30.0);
        const targetElecMW = (sim.genBreakerClosed && !sim.turbineTripped)
          ? Math.max(0, effectiveTurbineSteam * vacEfficiency * RATED_ELECTRIC_MW)
          : 0.0;
        sim.electricMW += (targetElecMW - sim.electricMW) * 1.4 * dt;

        if (sim.porvOpen) sim.containmentPressBar += 0.008 * dt;
        if (sim.cntmtSprayOn) sim.containmentPressBar = Math.max(1.01, sim.containmentPressBar - 0.035 * dt);
        else sim.containmentPressBar = Math.max(1.01, sim.containmentPressBar - 0.002 * dt);

        if (!sim.scramActive && sim.rpsMode === 'AUTO_AND_MANUAL') {
          if (sim.neutronFlux > 1.12) executeScram('RPS AUTO TRIP: HIGH NEUTRON FLUX > 112%');
          else if (sim.coreAvgTempC > 332.0) executeScram('RPS AUTO TRIP: OVER-TEMP DELTA-T');
          else if (sim.dnbr < 1.25) executeScram('RPS AUTO TRIP: LOW DNBR THERMAL MARGIN');
          else if (sim.primaryPressureBar > 168.0) executeScram('RPS AUTO TRIP: PZR HIGH PRESSURE');
          else if (sim.primaryPressureBar < 132.0) executeScram('RPS AUTO TRIP: PZR LOW PRESSURE');
          else if (sim.sgWaterLevelPct < 20.0) executeScram('RPS AUTO TRIP: SG LO-LO WATER LEVEL');
          else if (sim.rcpFlowPct < 65.0 && sim.neutronFlux > 0.35) executeScram('RPS AUTO TRIP: LOW RCS LOOP FLOW');
        }

        sim.historyTimer += dt;
        if (sim.historyTimer >= 0.25) {
          sim.historyTimer = 0;
          sim.history.push({
            powerPct: sim.neutronFlux * 100,
            coreTempC: sim.coreAvgTempC,
            pressureBar: sim.primaryPressureBar,
            sgLevelPct: sim.sgWaterLevelPct,
            reactivityPcm: sim.reactivityPcm
          });
          if (sim.history.length > 240) sim.history.shift();
        }
      }

      function updateUI() {
        const pwrPctEl = document.getElementById('val-power-pct');
        if (!pwrPctEl) return;

        const powerPct = sim.neutronFlux * 100;
        const powerMw = sim.neutronFlux * RATED_THERMAL_MW;

        pwrPctEl.textContent = powerPct.toFixed(1) + '%';
        document.getElementById('val-power-mw').textContent = Math.round(powerMw) + ' MW';
        document.getElementById('val-elec-mw').textContent = Math.round(sim.electricMW) + ' MWe';
        document.getElementById('val-grid-hz').textContent = sim.gridFreqHz.toFixed(2) + 'Hz';

        const rhoSign = sim.reactivityPcm >= 0 ? '+' : '';
        document.getElementById('val-reactivity').textContent = rhoSign + sim.reactivityPcm.toFixed(1);
        document.getElementById('val-period').textContent = (!isFinite(sim.reactorPeriodSec) || Math.abs(sim.reactorPeriodSec) > 999)
          ? '∞ s'
          : (sim.reactorPeriodSec > 0 ? '+' : '') + sim.reactorPeriodSec.toFixed(1) + ' s';

        document.getElementById('val-core-temp').textContent = sim.coreAvgTempC.toFixed(1) + '°C';
        const cladEl = document.getElementById('val-clad-temp');
        cladEl.textContent = Math.round(sim.claddingTempC) + '°C';
        cladEl.className = 'font-mono-tech text-[10px] ' + (sim.claddingTempC > 650 ? 'text-red-400 font-bold' : sim.claddingTempC > 410 ? 'text-amber-300' : 'text-orange-300');

        document.getElementById('val-pressure').textContent = sim.primaryPressureBar.toFixed(1) + ' b';
        document.getElementById('val-pzr-level').textContent = sim.pzrWaterLevelPct.toFixed(1) + '%';
        document.getElementById('val-sg-level').textContent = sim.sgWaterLevelPct.toFixed(1) + '%';

        const dnbrEl = document.getElementById('val-dnbr');
        dnbrEl.textContent = sim.dnbr.toFixed(2);
        dnbrEl.className = 'font-mono-tech text-[10px] ' + (sim.dnbr < 1.30 ? 'text-red-400 font-bold' : sim.dnbr < 1.65 ? 'text-amber-400' : 'text-emerald-400');

        document.getElementById('fb-rods').textContent = (sim.rodWorthPcm >= 0 ? '+' : '') + Math.round(sim.rodWorthPcm);
        document.getElementById('fb-temp').textContent = (sim.tempFeedbackPcm >= 0 ? '+' : '') + Math.round(sim.tempFeedbackPcm);
        document.getElementById('fb-boron').textContent = Math.round(sim.boronPpm) + 'ppm';
        document.getElementById('fb-xenon').textContent = '' + Math.round(sim.xenonWorthPcm);
        document.getElementById('fb-samarium').textContent = '' + Math.round(sim.samariumWorthPcm);
        document.getElementById('val-cntmt-press').textContent = sim.containmentPressBar.toFixed(2) + 'b';

        const cps = Math.max(120, sim.neutronFlux * 1.2e8);
        document.getElementById('lbl-cps').textContent = cps.toExponential(1) + ' cps';

        const totalSec = Math.floor(sim.time);
        const hrs = String(Math.floor(totalSec / 3600)).padStart(2, '0');
        const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
        const secs = String(totalSec % 60).padStart(2, '0');
        document.getElementById('sim-clock').textContent = 'T+ ' + hrs + ':' + mins + ':' + secs;

        const modeBadge = document.getElementById('reactor-mode-badge');
        const statusLed = document.getElementById('system-status-led');
        const tripBanner = document.getElementById('trip-reason-banner');
        if (sim.scramActive) {
          modeBadge.textContent = 'MODE 3: HOT STANDBY (SCRAM)';
          modeBadge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-600';
          statusLed.className = 'w-3.5 h-3.5 rounded-full bg-red-500 shadow-[0_0_12px_#ef4444]';
          tripBanner.className = 'font-mono-tech text-[11px] font-bold text-red-400';
        } else if (powerPct < 5) {
          modeBadge.textContent = 'MODE 2: STARTUP / CRITICAL';
          modeBadge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-700';
          statusLed.className = 'w-3.5 h-3.5 rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8]';
          tripBanner.className = 'font-mono-tech text-[11px] text-slate-400';
        } else {
          modeBadge.textContent = 'MODE 1: POWER OPERATION';
          modeBadge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-emerald-950/90 text-emerald-300 border border-emerald-700/70';
          statusLed.className = 'w-3.5 h-3.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]';
          tripBanner.className = 'font-mono-tech text-[11px] text-slate-400';
        }
        tripBanner.textContent = sim.tripReason;

        document.getElementById('slider-sb-rods').value = Math.round(sim.sbSteps);
        document.getElementById('lbl-sb-steps').textContent = Math.round(sim.sbSteps) + ' STEPS';
        document.getElementById('slider-abc-rods').value = Math.round(sim.abcSteps);
        document.getElementById('lbl-abc-steps').textContent = Math.round(sim.abcSteps) + ' STEPS';
        document.getElementById('slider-d-rods').value = Math.round(sim.bankDSteps);
        const dPctIn = ((228 - sim.bankDSteps) / 228) * 100;
        document.getElementById('lbl-d-steps').textContent = Math.round(sim.bankDSteps) + ' STEPS (' + dPctIn.toFixed(1) + '% IN)';

        document.getElementById('lbl-cvcs-boron').textContent = sim.boronPpm.toFixed(1) + ' ppm';
        document.getElementById('lbl-cvcs-flow').textContent = sim.cvcsFlowGpm + ' gpm';
        document.getElementById('slider-borate-valve').value = sim.borateValvePct;
        document.getElementById('lbl-borate-valve').textContent = sim.borateValvePct + '%';
        document.getElementById('slider-dilute-valve').value = sim.diluteValvePct;
        document.getElementById('lbl-dilute-valve').textContent = sim.diluteValvePct + '%';

        const btnRcp1 = document.getElementById('btn-rcp1');
        btnRcp1.className = 'tactile-btn ' + (sim.rcp1On ? 'engaged-cyan' : 'engaged-red') + ' p-2.5 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer';
        document.getElementById('status-rcp1').textContent = sim.rcp1On ? 'CLOSED (' + Math.round(sim.rcp1Speed * 100) + '%)' : 'TRIPPED (' + Math.round(sim.rcp1Speed * 100) + '%)';

        const btnRcp2 = document.getElementById('btn-rcp2');
        btnRcp2.className = 'tactile-btn ' + (sim.rcp2On ? 'engaged-cyan' : 'engaged-red') + ' p-2.5 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer';
        document.getElementById('status-rcp2').textContent = sim.rcp2On ? 'CLOSED (' + Math.round(sim.rcp2Speed * 100) + '%)' : 'TRIPPED (' + Math.round(sim.rcp2Speed * 100) + '%)';

        document.getElementById('btn-seal-inj').className = 'tactile-btn ' + (sim.sealInjectionOn ? 'engaged-green' : 'engaged-amber') + ' p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer';
        document.getElementById('status-seal-inj').textContent = sim.sealInjectionOn ? 'NORMAL (8 GPM/PUMP)' : 'ISOLATED (WARN)';

        document.getElementById('btn-loop-iso').className = 'tactile-btn ' + (sim.loop1bIsoOpen ? 'engaged-cyan' : 'engaged-amber') + ' p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer';
        document.getElementById('status-loop-iso').textContent = sim.loop1bIsoOpen ? 'OPEN (ACTIVE)' : 'CLOSED (ISOLATED)';

        document.getElementById('val-thot').textContent = sim.hotLegTempC.toFixed(1) + ' °C';
        document.getElementById('val-tcold').textContent = sim.coldLegTempC.toFixed(1) + ' °C';
        document.getElementById('val-rcs-flow').textContent = sim.rcpFlowPct.toFixed(1) + ' %';

        document.getElementById('slider-pzr-prop').value = sim.pzrPropPct;
        document.getElementById('lbl-pzr-prop').textContent = Math.round(sim.pzrHeaterKw) + ' kW TOTAL';
        document.getElementById('btn-pzr-backup').className = 'tactile-btn ' + (sim.pzrBackupOn ? 'engaged-amber' : '') + ' p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer';
        document.getElementById('status-pzr-backup').textContent = sim.pzrBackupOn ? 'ENERGIZED (1400 kW)' : 'OFF (1400 kW STBY)';

        document.getElementById('btn-porv').className = 'tactile-btn ' + (sim.porvOpen ? 'engaged-amber' : sim.porvMode === 'AUTO' ? 'engaged-cyan' : '') + ' p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer';
        document.getElementById('status-porv').textContent = sim.porvMode + ' (' + (sim.porvOpen ? 'OPEN' : 'SHUT') + ')';

        document.getElementById('btn-spray-auto').className = 'tactile-btn ' + (sim.pzrSprayAuto ? 'engaged-cyan' : '') + ' px-1.5 py-0.5 text-[9px] font-mono-tech cursor-pointer';
        document.getElementById('slider-pzr-spray').value = Math.round(sim.pzrSprayPct);
        document.getElementById('lbl-pzr-spray').textContent = Math.round(sim.pzrSprayPct) + '%';

        document.getElementById('slider-mfp-speed').value = sim.mfpSpeedPct;
        document.getElementById('lbl-mfp-speed').textContent = sim.mfpSpeedPct + '%';
        document.getElementById('btn-fw-auto').className = 'tactile-btn ' + (sim.fwAuto ? 'engaged-cyan' : '') + ' px-1.5 py-0.5 text-[9px] font-mono-tech cursor-pointer';
        document.getElementById('slider-fw-valve').value = Math.round(sim.fwValvePct);
        document.getElementById('lbl-fw-valve').textContent = Math.round(sim.fwValvePct) + '%';

        document.getElementById('btn-afw').className = 'tactile-btn ' + (sim.afwRunning ? 'engaged-cyan' : '') + ' p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer';
        document.getElementById('status-afw').textContent = sim.afwMode + ' (' + (sim.afwRunning ? 'RUNNING' : 'IDLE') + ')';

        document.getElementById('btn-msiv').className = 'tactile-btn ' + (sim.msivOpen ? 'engaged-cyan' : 'engaged-amber') + ' p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer';
        document.getElementById('status-msiv').textContent = sim.msivOpen ? 'OPEN (' + sim.steamPressureBar.toFixed(1) + ' BAR)' : 'CLOSED (ISOLATED)';

        document.getElementById('slider-turb-gov').value = sim.turbineGovernorPct;
        document.getElementById('lbl-turb-gov').textContent = sim.turbineGovernorPct + '%';
        document.getElementById('slider-steam-dump').value = sim.steamDumpPct;
        document.getElementById('lbl-steam-dump').textContent = sim.steamDumpPct + '%';

        document.getElementById('btn-gen-breaker').className = 'tactile-btn ' + (sim.genBreakerClosed ? 'engaged-green' : 'engaged-amber') + ' p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer';
        document.getElementById('status-gen-breaker').textContent = sim.genBreakerClosed ? 'SYNCED (52G CLOSED)' : 'OPEN (ISLANDED)';

        document.getElementById('btn-turb-trip').className = 'tactile-btn ' + (!sim.turbineTripped ? 'engaged-cyan' : 'engaged-red') + ' p-2 text-xs font-bold uppercase flex flex-col items-center justify-center cursor-pointer';
        document.getElementById('status-turb-trip').textContent = !sim.turbineTripped ? 'LATCHED (' + Math.round(sim.turbineRpm) + ' RPM)' : 'TRIPPED (' + Math.round(sim.turbineRpm) + ' RPM)';

        document.getElementById('slider-circ-water').value = sim.circWaterPct;
        document.getElementById('lbl-circ-water').textContent = sim.circWaterPct + '% (' + sim.condenserVacInHg.toFixed(1) + ' inHg)';

        document.getElementById('btn-hpsi').className = 'tactile-btn ' + (sim.hpsiActive ? 'engaged-cyan' : '') + ' p-2 text-[11px] font-bold uppercase flex flex-col items-center justify-center cursor-pointer';
        document.getElementById('status-hpsi').textContent = sim.hpsiActive ? 'INJECTING' : 'ARMED';

        document.getElementById('btn-accum').className = 'tactile-btn ' + (sim.accumulatorsReady ? 'engaged-cyan' : '') + ' p-2 text-[11px] font-bold uppercase flex flex-col items-center justify-center cursor-pointer';
        document.getElementById('status-accum').textContent = sim.accumulatorsDumped ? 'DISCHARGED' : sim.accumulatorsReady ? 'READY (45B)' : 'ISOLATED';

        document.getElementById('btn-cntmt-spray').className = 'tactile-btn ' + (sim.cntmtSprayOn ? 'engaged-cyan' : '') + ' p-2 text-[11px] font-bold uppercase flex flex-col items-center justify-center cursor-pointer';
        document.getElementById('status-cntmt-spray').textContent = sim.cntmtSprayOn ? 'RUNNING' : 'STANDBY';

        const setTile = (id, state) => {
          const el = document.getElementById(id);
          if (el) el.className = 'annunciator-tile ' + state;
        };

        const a1 = powerPct > 108 ? 'active-red' : powerPct > 103 ? 'active-amber' : '';
        const a2 = sim.dnbr < 1.30 ? 'active-red' : sim.dnbr < 1.50 ? 'active-amber' : '';
        const a3 = sim.primaryPressureBar > 164 ? 'active-red' : sim.primaryPressureBar > 160 ? 'active-amber' : '';
        const a4 = sim.primaryPressureBar < 135 ? 'active-red' : sim.primaryPressureBar < 144 ? 'active-amber' : '';
        const a5 = Math.abs(sim.pzrWaterLevelPct - (25 + sim.neutronFlux * 33)) > 14 ? 'active-amber' : '';
        const a6 = sim.sgWaterLevelPct < 22 ? 'active-red' : sim.sgWaterLevelPct < 32 ? 'active-amber' : '';
        const a7 = (!sim.rcp1On || !sim.rcp2On) ? 'active-amber' : '';
        const a8 = sim.turbineTripped ? 'active-amber' : '';

        const a9 = sim.claddingTempC > 650 ? 'active-red' : sim.claddingTempC > 410 ? 'active-amber' : '';
        const a10 = sim.claddingTempC > 1100 ? 'active-red' : '';
        const a11 = sim.xenon135 > 1.35 ? 'active-amber' : '';
        const a12 = sim.diluteValvePct > 0 ? 'active-cyan' : '';
        const a13 = sim.porvOpen ? 'active-amber' : '';
        const a14 = sim.containmentPressBar > 1.25 ? 'active-red' : sim.containmentPressBar > 1.12 ? 'active-amber' : '';
        const a15 = (isFinite(sim.reactorPeriodSec) && Math.abs(sim.reactorPeriodSec) < 15) ? 'active-amber' : '';
        const a16 = sim.scramActive ? 'active-red' : '';

        setTile('alm-hi-flux', a1);
        setTile('alm-low-dnbr', a2);
        setTile('alm-pzr-hi-p', a3);
        setTile('alm-pzr-lo-p', a4);
        setTile('alm-pzr-lvl', a5);
        setTile('alm-sg-lvl', a6);
        setTile('alm-rcp-trip', a7);
        setTile('alm-turb-trip', a8);
        setTile('alm-hi-clad', a9);
        setTile('alm-fuel-melt', a10);
        setTile('alm-xe-poison', a11);
        setTile('alm-boron-dil', a12);
        setTile('alm-porv-open', a13);
        setTile('alm-cntmt-p', a14);
        setTile('alm-fast-sur', a15);
        setTile('alm-scram', a16);

        sim.anyAlarmActive = Boolean(a1 || a2 || a3 || a4 || a5 || a6 || a7 || a8 || a9 || a10 || a14 || a15 || a16);

        if (audioEnabled && audioCtx && turbineGain && turbineOsc) {
          turbineOsc.frequency.setTargetAtTime(45 + (sim.turbineRpm / 1800) * 45, audioCtx.currentTime, 0.1);
          turbineGain.gain.setTargetAtTime(0.006 + (sim.turbineRpm / 1800) * 0.015, audioCtx.currentTime, 0.1);
        }
      }

      const reactorCanvas = document.getElementById('reactorCanvas');
      const rCtx = reactorCanvas.getContext('2d');
      const trendCanvas = document.getElementById('trendCanvas');
      const tCtx = trendCanvas.getContext('2d');
      const pulseCanvas = document.getElementById('pulseCanvas');
      const pCtx = pulseCanvas.getContext('2d');
      const tooltipEl = document.getElementById('pid-tooltip');

      function initParticles() {
        sim.particlesLoop1 = [];
        sim.particlesLoop2 = [];
        for (let i = 0; i < 28; i++) {
          sim.particlesLoop1.push({ t: i / 28 });
          sim.particlesLoop2.push({ t: (i + 0.5) / 28 });
        }
        sim.particlesSecondary = [];
        for (let i = 0; i < 36; i++) {
          sim.particlesSecondary.push({ t: i / 36 });
        }
        sim.pzrBubbles = [];
        for (let i = 0; i < 16; i++) {
          sim.pzrBubbles.push({ x: Math.random(), y: Math.random(), r: 1.2 + Math.random() * 1.8, speed: 0.25 + Math.random() * 0.4 });
        }
        sim.sgBubbles = [];
        for (let i = 0; i < 24; i++) {
          sim.sgBubbles.push({ x: Math.random(), y: Math.random(), r: 1.4 + Math.random() * 2.0, speed: 0.3 + Math.random() * 0.5 });
        }
      }
      initParticles();

      // Map mouse events to fixed 760x380 logical space
      reactorCanvas.addEventListener('mousemove', (e) => {
        const rect = reactorCanvas.getBoundingClientRect();
        const scaleX = reactorCanvas.width / rect.width;
        const scaleY = reactorCanvas.height / rect.height;
        const mx = (e.clientX - rect.left) * scaleX;
        const my = (e.clientY - rect.top) * scaleY;
        const hit = sim.hitboxes.find((b) => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h);
        if (hit) {
          tooltipEl.classList.remove('hidden');
          tooltipEl.style.left = Math.min(rect.width - 195, (e.clientX - rect.left) + 12) + 'px';
          tooltipEl.style.top = Math.max(8, (e.clientY - rect.top) - 38) + 'px';
          tooltipEl.innerHTML = '<div class="font-bold text-sky-400">' + hit.title + '</div><div class="text-[10px] text-slate-300">' + hit.info + '</div>';
        } else {
          tooltipEl.classList.add('hidden');
        }
      });
      reactorCanvas.addEventListener('mouseleave', () => tooltipEl.classList.add('hidden'));
      reactorCanvas.addEventListener('click', (e) => {
        const rect = reactorCanvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) * (reactorCanvas.width / rect.width);
        const my = (e.clientY - rect.top) * (reactorCanvas.height / rect.height);
        const hit = sim.hitboxes.find((b) => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h);
        if (hit && hit.tab) {
          window.selectTab(hit.tab);
        }
      });

      function tempToColor(tempC) {
        const ratio = Math.max(0, Math.min(1, (tempC - 275) / 65));
        const r = Math.round(56 + ratio * 195);
        const g = Math.round(189 - ratio * 120);
        const b = Math.round(248 - ratio * 215);
        return 'rgb(' + r + ', ' + g + ', ' + b + ')';
      }

      function drawRoundedRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, y, w, h, r);
        } else {
          ctx.rect(x, y, w, h);
        }
      }

      function samplePath(points, t) {
        let totalLen = 0;
        const segLens = [];
        for (let i = 0; i < points.length - 1; i++) {
          const dx = points[i + 1].x - points[i].x;
          const dy = points[i + 1].y - points[i].y;
          const len = Math.hypot(dx, dy);
          segLens.push(len);
          totalLen += len;
        }
        let targetDist = (t % 1) * totalLen;
        for (let i = 0; i < segLens.length; i++) {
          if (targetDist <= segLens[i]) {
            const frac = segLens[i] > 0 ? targetDist / segLens[i] : 0;
            return {
              x: points[i].x + (points[i + 1].x - points[i].x) * frac,
              y: points[i].y + (points[i + 1].y - points[i].y) * frac
            };
          }
          targetDist -= segLens[i];
        }
        return { x: points[0].x, y: points[0].y };
      }

      function renderSchematic(dt) {
        const w = reactorCanvas.width;
        const h = reactorCanvas.height;
        rCtx.setTransform(1, 0, 0, 1, 0, 0);
        rCtx.clearRect(0, 0, w, h);

        rCtx.strokeStyle = 'rgba(30, 41, 59, 0.45)';
        rCtx.lineWidth = 1;
        for (let gx = 0; gx < w; gx += 26) {
          rCtx.beginPath();
          rCtx.moveTo(gx, 0);
          rCtx.lineTo(gx, h);
          rCtx.stroke();
        }
        for (let gy = 0; gy < h; gy += 26) {
          rCtx.beginPath();
          rCtx.moveTo(0, gy);
          rCtx.lineTo(w, gy);
          rCtx.stroke();
        }

        const rpvX = w * 0.14;
        const rpvY = h * 0.55;
        const rpvW = 106;
        const rpvH = 198;

        const pzrX = w * 0.285;
        const pzrY = h * 0.23;
        const pzrW = 48;
        const pzrH = 100;

        const sgX = w * 0.44;
        const sgY = h * 0.45;
        const sgW = 96;
        const sgH = 205;

        const pump1X = w * 0.29;
        const pump1Y = rpvY + rpvH * 0.22;
        const pump2X = w * 0.29;
        const pump2Y = rpvY + rpvH * 0.42;

        const turbX = w * 0.72;
        const turbY = h * 0.27;
        const condX = w * 0.72;
        const condY = h * 0.74;
        const condW = 132;
        const condH = 60;

        sim.hitboxes = [
          { x: rpvX - rpvW / 2, y: rpvY - rpvH / 2, w: rpvW, h: rpvH, tab: 'rods', title: 'Reactor Pressure Vessel', info: 'Flux: ' + (sim.neutronFlux * 100).toFixed(1) + '% | Clad: ' + Math.round(sim.claddingTempC) + '°C (Click to control Rods)' },
          { x: pzrX - pzrW / 2, y: pzrY - pzrH / 2, w: pzrW, h: pzrH, tab: 'pzr', title: 'Two-Phase Pressurizer', info: 'Press: ' + sim.primaryPressureBar.toFixed(1) + ' bar | Lvl: ' + sim.pzrWaterLevelPct.toFixed(0) + '% (Click for Heaters/Spray)' },
          { x: pump1X - 20, y: pump1Y - 20, w: 40, h: 85, tab: 'primary', title: 'Reactor Coolant Pumps 1A/1B', info: 'Flow: ' + sim.rcpFlowPct.toFixed(0) + '% | ΔT: ' + (sim.hotLegTempC - sim.coldLegTempC).toFixed(1) + '°C (Click for RCP Breakers)' },
          { x: sgX - sgW / 2, y: sgY - sgH / 2, w: sgW, h: sgH, tab: 'sg', title: 'U-Tube Steam Generator', info: 'SG Level: ' + sim.sgWaterLevelPct.toFixed(1) + '% | Steam: ' + sim.steamPressureBar.toFixed(1) + ' bar (Click for FW/AFW)' },
          { x: turbX - 50, y: turbY - 40, w: 165, h: 85, tab: 'turbine', title: 'HP/LP Turbine-Generator', info: Math.round(sim.turbineRpm) + ' RPM | Output: ' + Math.round(sim.electricMW) + ' MWe (Click for Governor)' },
          { x: condX - condW / 2, y: condY - condH / 2, w: condW, h: condH, tab: 'turbine', title: 'Main Surface Condenser', info: 'Vacuum: ' + sim.condenserVacInHg.toFixed(1) + ' inHg | Circ Water: ' + sim.circWaterPct + '%' }
        ];

        rCtx.save();
        rCtx.strokeStyle = sim.containmentPressBar > 1.2 ? 'rgba(239, 68, 68, 0.75)' : 'rgba(100, 116, 139, 0.35)';
        rCtx.setLineDash([6, 5]);
        rCtx.lineWidth = 1.5;
        drawRoundedRect(rCtx, rpvX - rpvW * 0.72, h * 0.05, (sgX - rpvX) + sgW * 1.42, h * 0.90, 18);
        rCtx.stroke();
        rCtx.fillStyle = sim.containmentPressBar > 1.2 ? '#f87171' : 'rgba(148, 163, 184, 0.6)';
        rCtx.font = '600 10px "JetBrains Mono", monospace';
        rCtx.fillText('CONTAINMENT (' + sim.containmentPressBar.toFixed(2) + ' BAR)', rpvX - rpvW * 0.60, h * 0.09);
        rCtx.restore();

        const hotLegColor = tempToColor(sim.hotLegTempC);
        const coldLegColor = tempToColor(sim.coldLegTempC);

        const hotLegY = rpvY - rpvH * 0.14;
        const loop1Pts = [
          { x: rpvX + rpvW * 0.45, y: hotLegY },
          { x: sgX - sgW * 0.45, y: hotLegY },
          { x: sgX - sgW * 0.22, y: sgY - sgH * 0.12 },
          { x: sgX + sgW * 0.22, y: sgY - sgH * 0.12 },
          { x: sgX + sgW * 0.22, y: sgY + sgH * 0.44 },
          { x: sgX, y: pump1Y },
          { x: pump1X, y: pump1Y },
          { x: rpvX + rpvW * 0.45, y: pump1Y }
        ];
        const loop2Pts = [
          { x: rpvX + rpvW * 0.45, y: hotLegY },
          { x: sgX - sgW * 0.45, y: hotLegY },
          { x: sgX - sgW * 0.22, y: sgY - sgH * 0.12 },
          { x: sgX + sgW * 0.22, y: sgY - sgH * 0.12 },
          { x: sgX + sgW * 0.22, y: sgY + sgH * 0.44 },
          { x: sgX, y: pump2Y },
          { x: pump2X, y: pump2Y },
          { x: rpvX + rpvW * 0.45, y: pump2Y }
        ];

        rCtx.lineCap = 'round';
        rCtx.lineJoin = 'round';
        rCtx.strokeStyle = '#1e293b';
        rCtx.lineWidth = 12;
        rCtx.beginPath();
        rCtx.moveTo(loop1Pts[0].x, loop1Pts[0].y);
        rCtx.lineTo(loop1Pts[1].x, loop1Pts[1].y);
        rCtx.stroke();
        rCtx.strokeStyle = hotLegColor;
        rCtx.lineWidth = 6.5;
        rCtx.stroke();

        rCtx.strokeStyle = '#334155';
        rCtx.lineWidth = 7;
        rCtx.beginPath();
        rCtx.moveTo(pzrX, hotLegY);
        rCtx.lineTo(pzrX, pzrY + pzrH * 0.5);
        rCtx.stroke();
        rCtx.strokeStyle = hotLegColor;
        rCtx.lineWidth = 3.5;
        rCtx.stroke();

        rCtx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        rCtx.lineWidth = 2;
        rCtx.setLineDash([4, 3]);
        rCtx.beginPath();
        rCtx.moveTo(pump1X - 22, pump1Y);
        rCtx.lineTo(pump1X - 22, pzrY - pzrH * 0.5 - 5);
        rCtx.lineTo(pzrX - 7, pzrY - pzrH * 0.5 - 5);
        rCtx.lineTo(pzrX - 7, pzrY - pzrH * 0.45);
        rCtx.stroke();
        rCtx.setLineDash([]);

        [loop1Pts, loop2Pts].forEach((pts) => {
          rCtx.strokeStyle = '#1e293b';
          rCtx.lineWidth = 10;
          rCtx.beginPath();
          rCtx.moveTo(pts[4].x, pts[4].y);
          rCtx.lineTo(pts[5].x, pts[5].y);
          rCtx.lineTo(pts[7].x, pts[7].y);
          rCtx.stroke();
          rCtx.strokeStyle = coldLegColor;
          rCtx.lineWidth = 5.5;
          rCtx.stroke();
        });

        const secondaryLoopPts = [
          { x: sgX, y: sgY - sgH * 0.5 },
          { x: sgX, y: turbY },
          { x: turbX - 45, y: turbY },
          { x: turbX + 45, y: turbY },
          { x: condX + 35, y: condY - condH * 0.5 },
          { x: condX - 35, y: condY + condH * 0.5 },
          { x: sgX + sgW * 0.45, y: condY + condH * 0.5 },
          { x: sgX + sgW * 0.45, y: sgY + sgH * 0.22 }
        ];

        rCtx.strokeStyle = '#334155';
        rCtx.lineWidth = 10;
        rCtx.beginPath();
        rCtx.moveTo(secondaryLoopPts[0].x, secondaryLoopPts[0].y);
        rCtx.lineTo(secondaryLoopPts[1].x, secondaryLoopPts[1].y);
        rCtx.lineTo(secondaryLoopPts[2].x, secondaryLoopPts[2].y);
        rCtx.stroke();
        rCtx.strokeStyle = sim.msivOpen ? '#e2e8f0' : '#ef4444';
        rCtx.lineWidth = 4.5;
        rCtx.stroke();

        rCtx.strokeStyle = '#1e293b';
        rCtx.lineWidth = 9;
        rCtx.beginPath();
        rCtx.moveTo(secondaryLoopPts[3].x, secondaryLoopPts[3].y);
        rCtx.lineTo(secondaryLoopPts[4].x, secondaryLoopPts[4].y);
        rCtx.moveTo(secondaryLoopPts[5].x, secondaryLoopPts[5].y);
        rCtx.lineTo(secondaryLoopPts[6].x, secondaryLoopPts[6].y);
        rCtx.lineTo(secondaryLoopPts[7].x, secondaryLoopPts[7].y);
        rCtx.stroke();
        rCtx.strokeStyle = '#0284c7';
        rCtx.lineWidth = 3.5;
        rCtx.stroke();

        const p1Speed = Math.max(0.04, sim.rcp1Speed) * 0.42 * dt;
        sim.particlesLoop1.forEach((p) => {
          p.t = (p.t + p1Speed) % 1;
          const pt = samplePath(loop1Pts, p.t);
          rCtx.fillStyle = p.t < 0.45 ? '#fde047' : '#7dd3fc';
          rCtx.beginPath();
          rCtx.arc(pt.x, pt.y, 2.3, 0, Math.PI * 2);
          rCtx.fill();
        });

        const p2Speed = Math.max(0.04, sim.rcp2Speed) * 0.42 * dt;
        sim.particlesLoop2.forEach((p) => {
          p.t = (p.t + p2Speed) % 1;
          const pt = samplePath(loop2Pts, p.t);
          rCtx.fillStyle = p.t < 0.45 ? '#fde047' : '#38bdf8';
          rCtx.beginPath();
          rCtx.arc(pt.x, pt.y, 2.3, 0, Math.PI * 2);
          rCtx.fill();
        });

        const sSpeed = sim.msivOpen ? (sim.mfpSpeedPct / 100) * (sim.steamPressureBar / 68.9) * 0.35 * dt : 0.01 * dt;
        sim.particlesSecondary.forEach((p) => {
          p.t = (p.t + Math.max(0.015 * dt, sSpeed)) % 1;
          const pt = samplePath(secondaryLoopPts, p.t);
          rCtx.fillStyle = p.t < 0.5 ? '#ffffff' : '#38bdf8';
          rCtx.beginPath();
          rCtx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
          rCtx.fill();
        });

        rCtx.save();
        const rpvGrad = rCtx.createLinearGradient(rpvX - rpvW / 2, 0, rpvX + rpvW / 2, 0);
        rpvGrad.addColorStop(0, '#334155');
        rpvGrad.addColorStop(0.5, '#64748b');
        rpvGrad.addColorStop(1, '#1e293b');
        rCtx.fillStyle = rpvGrad;
        rCtx.strokeStyle = '#94a3b8';
        rCtx.lineWidth = 2;
        drawRoundedRect(rCtx, rpvX - rpvW / 2, rpvY - rpvH / 2, rpvW, rpvH, rpvW * 0.42);
        rCtx.fill();
        rCtx.stroke();

        const waterGrad = rCtx.createLinearGradient(0, rpvY - rpvH * 0.42, 0, rpvY + rpvH * 0.42);
        waterGrad.addColorStop(0, hotLegColor);
        waterGrad.addColorStop(1, coldLegColor);
        rCtx.fillStyle = waterGrad;
        drawRoundedRect(rCtx, rpvX - rpvW * 0.38, rpvY - rpvH * 0.42, rpvW * 0.76, rpvH * 0.84, rpvW * 0.32);
        rCtx.fill();

        const coreW = rpvW * 0.58;
        const coreH = rpvH * 0.38;
        const coreX = rpvX - coreW / 2;
        const coreY = rpvY + rpvH * 0.02;

        const fluxGlow = Math.min(1.0, 0.12 + Math.pow(sim.neutronFlux, 0.75) * 0.88);
        const isOverheat = sim.claddingTempC > 410 || sim.dnbr < 1.35;

        const cherenkovGrad = rCtx.createRadialGradient(rpvX, coreY + coreH * 0.5, 4, rpvX, coreY + coreH * 0.5, rpvW * 0.52);
        if (isOverheat) {
          cherenkovGrad.addColorStop(0, 'rgba(254, 240, 138, ' + (0.65 + fluxGlow * 0.35) + ')');
          cherenkovGrad.addColorStop(0.5, 'rgba(249, 115, 22, ' + (0.45 + fluxGlow * 0.4) + ')');
          cherenkovGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
        } else {
          cherenkovGrad.addColorStop(0, 'rgba(125, 211, 252, ' + (0.55 + fluxGlow * 0.42) + ')');
          cherenkovGrad.addColorStop(0.55, 'rgba(14, 165, 233, ' + (0.28 + fluxGlow * 0.45) + ')');
          cherenkovGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
        }
        rCtx.fillStyle = cherenkovGrad;
        rCtx.beginPath();
        rCtx.arc(rpvX, coreY + coreH * 0.5, rpvW * 0.52, 0, Math.PI * 2);
        rCtx.fill();

        for (let i = 0; i < 8; i++) {
          const fx = coreX + (coreW / 9) * (i + 1);
          rCtx.strokeStyle = isOverheat ? '#fef08a' : '#e0f2fe';
          rCtx.lineWidth = 2.3;
          rCtx.beginPath();
          rCtx.moveTo(fx, coreY + 3);
          rCtx.lineTo(fx, coreY + coreH - 3);
          rCtx.stroke();
        }

        const rodInsertionFrac = 1.0 - (sim.bankDSteps / 228.0);
        const rodTipY = coreY + 3 + rodInsertionFrac * (coreH * 0.90);
        const rodTopY = rodTipY - coreH * 0.95;

        rCtx.fillStyle = '#475569';
        rCtx.fillRect(rpvX - coreW * 0.38, rpvY - rpvH * 0.62, coreW * 0.76, rpvH * 0.14);

        for (let i = 0; i < 4; i++) {
          const rx = coreX + (coreW / 5) * (i + 1);
          rCtx.strokeStyle = sim.scramActive ? '#ef4444' : '#0f172a';
          rCtx.lineWidth = 3.2;
          rCtx.beginPath();
          rCtx.moveTo(rx, Math.max(rpvY - rpvH * 0.58, rodTopY));
          rCtx.lineTo(rx, rodTipY);
          rCtx.stroke();
        }

        rCtx.fillStyle = '#f8fafc';
        rCtx.font = '700 10px "Inter", sans-serif';
        rCtx.textAlign = 'center';
        rCtx.fillText('REACTOR VESSEL', rpvX, rpvY + rpvH * 0.57);
        rCtx.font = '600 9px "JetBrains Mono", monospace';
        rCtx.fillStyle = '#94a3b8';
        rCtx.fillText('BANK D: ' + Math.round(sim.bankDSteps) + ' ST', rpvX, rpvY + rpvH * 0.65);
        rCtx.restore();

        rCtx.save();
        rCtx.fillStyle = '#131b26';
        rCtx.strokeStyle = '#94a3b8';
        rCtx.lineWidth = 1.8;
        drawRoundedRect(rCtx, pzrX - pzrW / 2, pzrY - pzrH / 2, pzrW, pzrH, pzrW * 0.45);
        rCtx.fill();
        rCtx.stroke();

        drawRoundedRect(rCtx, pzrX - pzrW / 2 + 3, pzrY - pzrH / 2 + 3, pzrW - 6, pzrH - 6, pzrW * 0.4);
        rCtx.clip();

        const liqH = (pzrH - 6) * (sim.pzrWaterLevelPct / 100.0);
        const liqTopY = pzrY + pzrH / 2 - 3 - liqH;
        rCtx.fillStyle = hotLegColor;
        rCtx.fillRect(pzrX - pzrW / 2, liqTopY, pzrW, liqH);

        if (sim.pzrHeaterKw > 50) {
          rCtx.fillStyle = 'rgba(255, 255, 255, 0.55)';
          sim.pzrBubbles.forEach((b) => {
            b.y -= b.speed * (sim.pzrHeaterKw / 2000) * dt * 1.8;
            if (b.y < 0) b.y = 1;
            rCtx.beginPath();
            rCtx.arc(pzrX - pzrW * 0.3 + b.x * (pzrW * 0.6), liqTopY + b.y * liqH, b.r, 0, Math.PI * 2);
            rCtx.fill();
          });
        }

        const heaterGlow = Math.min(1.0, sim.pzrHeaterKw / 1800.0);
        rCtx.strokeStyle = heaterGlow > 0.05 ? 'rgba(251, 146, 60, ' + (0.35 + heaterGlow * 0.65) + ')' : '#475569';
        rCtx.lineWidth = 2.4;
        for (let hx = -9; hx <= 9; hx += 9) {
          rCtx.beginPath();
          rCtx.moveTo(pzrX + hx, pzrY + pzrH / 2 - 3);
          rCtx.lineTo(pzrX + hx, pzrY + pzrH / 2 - 16);
          rCtx.stroke();
        }

        if (sim.pzrSprayPct > 2) {
          const sprayGrad = rCtx.createLinearGradient(0, pzrY - pzrH / 2, 0, liqTopY);
          sprayGrad.addColorStop(0, 'rgba(125, 211, 252, ' + (0.25 + (sim.pzrSprayPct / 100) * 0.55) + ')');
          sprayGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
          rCtx.fillStyle = sprayGrad;
          rCtx.beginPath();
          rCtx.moveTo(pzrX - 4, pzrY - pzrH / 2 + 4);
          rCtx.lineTo(pzrX + 4, pzrY - pzrH / 2 + 4);
          rCtx.lineTo(pzrX + pzrW * 0.42, liqTopY);
          rCtx.lineTo(pzrX - pzrW * 0.42, liqTopY);
          rCtx.closePath();
          rCtx.fill();
        }
        rCtx.restore();

        if (sim.porvOpen) {
          rCtx.fillStyle = '#f59e0b';
          rCtx.beginPath();
          rCtx.arc(pzrX + 9, pzrY - pzrH / 2 - 6, 4.5, 0, Math.PI * 2);
          rCtx.fill();
        }

        rCtx.fillStyle = '#cbd5e1';
        rCtx.font = '700 9px "Inter", sans-serif';
        rCtx.textAlign = 'center';
        rCtx.fillText('PRESSURIZER', pzrX, pzrY - pzrH / 2 - 12);
        rCtx.font = '600 9px "JetBrains Mono", monospace';
        rCtx.fillStyle = '#38bdf8';
        rCtx.fillText(sim.pzrWaterLevelPct.toFixed(0) + '%', pzrX, pzrY + 3);

        const drawRcpPump = (px, py, speed, isOn, label) => {
          rCtx.save();
          rCtx.fillStyle = '#1e293b';
          rCtx.strokeStyle = !isOn ? '#ef4444' : '#38bdf8';
          rCtx.lineWidth = 2;
          rCtx.beginPath();
          rCtx.arc(px, py, 13, 0, Math.PI * 2);
          rCtx.fill();
          rCtx.stroke();

          rCtx.translate(px, py);
          rCtx.rotate(sim.time * speed * 15);
          rCtx.strokeStyle = '#e2e8f0';
          rCtx.lineWidth = 1.6;
          for (let b = 0; b < 4; b++) {
            rCtx.rotate(Math.PI / 2);
            rCtx.beginPath();
            rCtx.moveTo(0, 0);
            rCtx.lineTo(8, 0);
            rCtx.stroke();
          }
          rCtx.restore();

          rCtx.fillStyle = isOn ? '#cbd5e1' : '#f87171';
          rCtx.font = '700 9px "JetBrains Mono", monospace';
          rCtx.textAlign = 'center';
          rCtx.fillText(label, px, py + 21);
        };
        drawRcpPump(pump1X, pump1Y, sim.rcp1Speed, sim.rcp1On, 'RCP-1A');
        drawRcpPump(pump2X, pump2Y, sim.rcp2Speed, sim.rcp2On, 'RCP-1B');

        rCtx.save();
        rCtx.fillStyle = '#1e293b';
        rCtx.strokeStyle = sim.sgWaterLevelPct < 24 ? '#ef4444' : '#94a3b8';
        rCtx.lineWidth = 2;
        drawRoundedRect(rCtx, sgX - sgW / 2, sgY - sgH / 2, sgW, sgH, sgW * 0.35);
        rCtx.fill();
        rCtx.stroke();

        const sgWaterH = (sgH - 10) * (sim.sgWaterLevelPct / 100.0);
        const sgWaterTop = sgY + sgH / 2 - sgWaterH - 4;
        const sgWaterGrad = rCtx.createLinearGradient(0, sgWaterTop, 0, sgY + sgH / 2);
        sgWaterGrad.addColorStop(0, 'rgba(226, 232, 240, 0.38)');
        sgWaterGrad.addColorStop(1, 'rgba(2, 132, 199, 0.58)');
        rCtx.fillStyle = sgWaterGrad;
        drawRoundedRect(rCtx, sgX - sgW / 2 + 4, sgWaterTop, sgW - 8, sgWaterH, 10);
        rCtx.fill();

        if (sim.neutronFlux > 0.05 && sim.sgWaterLevelPct > 8) {
          rCtx.fillStyle = 'rgba(255, 255, 255, 0.45)';
          sim.sgBubbles.forEach((b) => {
            b.y -= b.speed * Math.min(1.2, sim.neutronFlux) * dt * 1.4;
            if (b.y < 0) b.y = 1;
            rCtx.beginPath();
            rCtx.arc(sgX - sgW * 0.34 + b.x * (sgW * 0.68), sgWaterTop + b.y * Math.max(4, sgWaterH - 6), b.r, 0, Math.PI * 2);
            rCtx.fill();
          });
        }

        rCtx.strokeStyle = hotLegColor;
        rCtx.lineWidth = 4;
        rCtx.beginPath();
        rCtx.moveTo(sgX - sgW * 0.22, sgY + sgH * 0.44);
        rCtx.lineTo(sgX - sgW * 0.22, sgY - sgH * 0.12);
        rCtx.arc(sgX, sgY - sgH * 0.12, sgW * 0.22, Math.PI, 0, false);
        rCtx.lineTo(sgX + sgW * 0.22, sgY + sgH * 0.44);
        rCtx.stroke();

        rCtx.fillStyle = '#f8fafc';
        rCtx.font = '700 10px "Inter", sans-serif';
        rCtx.textAlign = 'center';
        rCtx.fillText('STEAM GEN', sgX, sgY + sgH * 0.57);
        rCtx.font = '600 9px "JetBrains Mono", monospace';
        rCtx.fillStyle = '#cbd5e1';
        rCtx.fillText('LVL ' + sim.sgWaterLevelPct.toFixed(0) + '%', sgX, sgY - sgH * 0.26);
        rCtx.restore();

        rCtx.save();
        rCtx.fillStyle = '#334155';
        rCtx.strokeStyle = sim.turbineTripped ? '#ef4444' : '#94a3b8';
        rCtx.lineWidth = 2;
        rCtx.beginPath();
        rCtx.moveTo(turbX - 44, turbY - 20);
        rCtx.lineTo(turbX + 44, turbY - 34);
        rCtx.lineTo(turbX + 44, turbY + 34);
        rCtx.lineTo(turbX - 44, turbY + 20);
        rCtx.closePath();
        rCtx.fill();
        rCtx.stroke();

        sim.turbineAngle += (sim.turbineRpm / 1800) * 16 * dt;
        const bladeOffset = Math.sin(sim.turbineAngle) * 6;
        rCtx.strokeStyle = '#38bdf8';
        rCtx.lineWidth = 2.4;
        for (let stage = -22; stage <= 22; stage += 15) {
          rCtx.beginPath();
          rCtx.moveTo(turbX + stage, turbY - 15 + bladeOffset * 0.4);
          rCtx.lineTo(turbX + stage, turbY + 15 - bladeOffset * 0.4);
          rCtx.stroke();
        }

        const genX = turbX + 88;
        rCtx.strokeStyle = '#cbd5e1';
        rCtx.lineWidth = 4.5;
        rCtx.beginPath();
        rCtx.moveTo(turbX + 44, turbY);
        rCtx.lineTo(genX - 22, turbY);
        rCtx.stroke();

        rCtx.fillStyle = '#0f172a';
        rCtx.strokeStyle = sim.genBreakerClosed && sim.electricMW > 20 ? '#10b981' : '#64748b';
        rCtx.lineWidth = 2.2;
        drawRoundedRect(rCtx, genX - 22, turbY - 22, 44, 44, 8);
        rCtx.fill();
        rCtx.stroke();

        rCtx.fillStyle = sim.genBreakerClosed && sim.electricMW > 20 ? '#34d399' : '#64748b';
        rCtx.font = '700 10px "JetBrains Mono", monospace';
        rCtx.textAlign = 'center';
        rCtx.fillText('GEN', genX, turbY + 4);

        rCtx.fillStyle = '#f8fafc';
        rCtx.font = '700 10px "Inter", sans-serif';
        rCtx.fillText('HP/LP TURBINE-GEN', turbX + 20, turbY - 41);
        rCtx.font = '600 9px "JetBrains Mono", monospace';
        rCtx.fillStyle = '#34d399';
        rCtx.fillText(Math.round(sim.electricMW) + ' MWe', turbX + 20, turbY + 47);
        rCtx.restore();

        rCtx.save();
        rCtx.fillStyle = '#1e293b';
        rCtx.strokeStyle = '#64748b';
        rCtx.lineWidth = 2;
        drawRoundedRect(rCtx, condX - condW / 2, condY - condH / 2, condW, condH, 10);
        rCtx.fill();
        rCtx.stroke();

        rCtx.strokeStyle = '#0ea5e9';
        rCtx.lineWidth = 2.6;
        for (let row = -11; row <= 11; row += 11) {
          rCtx.beginPath();
          rCtx.moveTo(condX - condW * 0.42, condY + row);
          rCtx.lineTo(condX + condW * 0.42, condY + row);
          rCtx.stroke();
        }

        rCtx.fillStyle = '#cbd5e1';
        rCtx.font = '700 9px "Inter", sans-serif';
        rCtx.textAlign = 'center';
        rCtx.fillText('MAIN CONDENSER', condX, condY + condH / 2 + 14);
        rCtx.restore();
      }

      function renderStripChart() {
        const w = trendCanvas.width;
        const h = trendCanvas.height;
        tCtx.setTransform(1, 0, 0, 1, 0, 0);
        tCtx.clearRect(0, 0, w, h);

        tCtx.strokeStyle = 'rgba(30, 41, 59, 0.55)';
        tCtx.lineWidth = 1;
        for (let i = 1; i < 4; i++) {
          tCtx.beginPath();
          tCtx.moveTo(0, (h / 4) * i);
          tCtx.lineTo(w, (h / 4) * i);
          tCtx.stroke();
        }

        if (sim.history.length < 2) return;
        const drawTrace = (accessor, minVal, maxVal, color) => {
          tCtx.strokeStyle = color;
          tCtx.lineWidth = 1.8;
          tCtx.beginPath();
          sim.history.forEach((pt, idx) => {
            const x = (idx / 239) * w;
            const norm = Math.max(0, Math.min(1, (accessor(pt) - minVal) / (maxVal - minVal)));
            const y = h - 6 - norm * (h - 12);
            if (idx === 0) tCtx.moveTo(x, y);
            else tCtx.lineTo(x, y);
          });
          tCtx.stroke();
        };

        drawTrace((d) => d.powerPct, 0, 130, '#34d399');
        drawTrace((d) => d.coreTempC, 250, 355, '#fbbf24');
        drawTrace((d) => d.pressureBar, 115, 175, '#38bdf8');
        drawTrace((d) => d.sgLevelPct, 0, 100, '#67e8f9');
        drawTrace((d) => d.reactivityPcm, -1500, 1500, '#c084fc');
      }

      function renderPulseScope() {
        const w = pulseCanvas.width;
        const h = pulseCanvas.height;
        pCtx.setTransform(1, 0, 0, 1, 0, 0);
        pCtx.clearRect(0, 0, w, h);

        const pulseSpike = Math.random() < Math.min(0.95, 0.08 + sim.neutronFlux * 0.65)
          ? (0.25 + Math.random() * 0.7) * Math.min(1.0, 0.3 + sim.neutronFlux * 0.7)
          : 0.04;
        sim.pulseHistory.push(pulseSpike);
        sim.pulseHistory.shift();

        pCtx.strokeStyle = '#10b981';
        pCtx.lineWidth = 1.5;
        pCtx.beginPath();
        sim.pulseHistory.forEach((val, idx) => {
          const x = (idx / (sim.pulseHistory.length - 1)) * w;
          const y = h - 8 - val * (h - 28);
          if (idx === 0) pCtx.moveTo(x, y);
          else pCtx.lineTo(x, y);
        });
        pCtx.stroke();
      }

      let lastTimestamp = null;

      function mainLoop(timestamp) {
        if (!document.getElementById('reactorCanvas')) return;
        if (!lastTimestamp) lastTimestamp = timestamp;
        const rawDt = (timestamp - lastTimestamp) / 1000;
        lastTimestamp = timestamp;
        const dt = Math.min(rawDt, 0.05);

        if (sim.anyAlarmActive && !sim.alarmAcked) {
          hornTimer += dt;
          if (hornTimer >= 1.25) {
            hornTimer = 0;
            playAlarmHorn(sim.scramActive || sim.claddingTempC > 650 || sim.dnbr < 1.30);
          }
        } else {
          hornTimer = 0;
        }

        if (geigerEnabled) {
          geigerTimer += dt * (4 + sim.neutronFlux * 28);
          if (geigerTimer >= 1.0) {
            geigerTimer = 0;
            playGeigerClick();
          }
        }

        const scaledDt = dt * sim.timeScale;
        const subSteps = Math.min(60, Math.max(6, Math.ceil(scaledDt / 0.015)));
        const subDt = scaledDt / subSteps;
        for (let i = 0; i < subSteps; i++) {
          stepPhysics(subDt);
        }

        updateUI();
        renderSchematic(dt);
        renderStripChart();
        renderPulseScope();

        window.__pwrSimRafId = requestAnimationFrame(mainLoop);
      }

      for (let i = 0; i < 60; i++) {
        sim.history.push({
          powerPct: 100.0,
          coreTempC: 308.5,
          pressureBar: 155.1,
          sgLevelPct: 55.0,
          reactivityPcm: 0.0
        });
      }

      logEvent('Unit-1 Full-Scope Simulator Initialized (100% Rated Power)', 'OK');
      logEvent('RPS Mode: MANUAL SCRAM ONLY (Auto-Trips Bypassed)', 'WARN');
      window.__pwrSimRafId = requestAnimationFrame(mainLoop);
    })();
  </script>
</body>
</html>`;

  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlMarkup, 'text/html');

  if (!document.getElementById('pwr-sim-styles')) {
    doc.querySelectorAll('style').forEach((styleEl) => {
      const clonedStyle = document.createElement('style');
      clonedStyle.id = 'pwr-sim-styles';
      clonedStyle.textContent = styleEl.textContent;
      document.head.appendChild(clonedStyle);
    });
  }

  container.innerHTML = doc.body.innerHTML;

  doc.querySelectorAll('script').forEach((scriptEl) => {
    const runnableScript = document.createElement('script');
    runnableScript.textContent = scriptEl.textContent;
    document.body.appendChild(runnableScript);
  });
}

if (typeof window !== 'undefined') {
  window.PWRSimulator = {
    mount: mountPWRSimulator
  };
}