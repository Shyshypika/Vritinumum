// Interactive Temperature, Thermodynamics & Heat Transfer Lab (Enhanced Edition)
// File: edu Games/temperature_lab.js

function mountTemperatureLab(targetOrId = document.body) {
  const container =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId)
      : targetOrId || document.body;
  if (!container) return;

  if (window.__tempLabRafId) {
    cancelAnimationFrame(window.__tempLabRafId);
    window.__tempLabRafId = null;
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
    gf.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap';
    document.head.appendChild(gf);
  }

  if (!document.getElementById('temp-lab-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'temp-lab-styles';
    styleEl.textContent = `
      .temp-lab-root {
        background-color: #090d16;
        color: #e2e8f0;
        font-family: 'Inter', sans-serif;
        border-radius: 12px;
        border: 1px solid #253040;
        overflow: hidden;
      }
      .temp-lab-root * {
        box-sizing: border-box;
        user-select: none;
      }
      .temp-lab-root .font-mono-tech {
        font-family: 'JetBrains Mono', monospace;
        font-variant-numeric: tabular-nums;
      }
      .temp-lab-root .panel-bezel {
        background: linear-gradient(145deg, #131b27 0%, #0d131c 100%);
        border: 1px solid #263244;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 6px 18px rgba(0, 0, 0, 0.55);
        border-radius: 10px;
      }
      .temp-lab-root .mode-btn {
        background: linear-gradient(180deg, #1e293b 0%, #131b26 100%);
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 8px;
        transition: all 0.14s ease;
      }
      .temp-lab-root .mode-btn:hover {
        border-color: #64748b;
        color: #ffffff;
      }
      .temp-lab-root .mode-btn.active-mode {
        background: linear-gradient(180deg, #ea580c 0%, #9a3412 100%);
        border-color: #fdba74;
        color: #ffffff;
        box-shadow: 0 0 14px rgba(249, 115, 22, 0.45);
      }
      .temp-lab-root .preset-btn {
        background: #162030;
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 6px;
        transition: all 0.12s ease;
      }
      .temp-lab-root .preset-btn:hover {
        border-color: #f97316;
        color: #ffffff;
      }
      .temp-lab-root input[type="range"].temp-slider {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 7px;
        background: #070b11;
        border: 1px solid #2a3647;
        border-radius: 5px;
        outline: none;
      }
      .temp-lab-root input[type="range"].temp-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 16px;
        height: 16px;
        border-radius: 4px;
        background: #fb923c;
        border: 1px solid #ffedd5;
        cursor: pointer;
      }
    `;
    document.head.appendChild(styleEl);
  }

  container.innerHTML = `
<div class="temp-lab-root flex flex-col">
  <!-- TOP BAR -->
  <header class="bg-[#0c111b] border-b border-[#253040] px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <div class="w-3 h-3 rounded-full bg-orange-400 shadow-[0_0_10px_#fb923c]"></div>
      <h1 class="text-xs sm:text-sm font-extrabold tracking-wider uppercase text-slate-100">
        THERMODYNAMICS, PHASE CHANGE &amp; HEAT TRANSFER LAB
      </h1>
      <span id="temp-phase-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-sky-950 text-sky-200 border border-sky-700/70">
        LIQUID PHASE
      </span>
      <span id="temp-score-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/70">
        LAB SCORE: 0 XP
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <button onclick="applyTempPreset('abszero')" class="preset-btn px-2 py-1 text-[11px] font-medium text-cyan-300 cursor-pointer">Cryogenic (10 K)</button>
      <button onclick="applyTempPreset('boil')" class="preset-btn px-2 py-1 text-[11px] font-medium text-amber-300 cursor-pointer">Boiling Plateau</button>
      <button onclick="applyTempPreset('plasma')" class="preset-btn px-2 py-1 text-[11px] font-medium text-rose-300 cursor-pointer">Superheated Gas</button>
      <button onclick="applyTempPreset('quench')" class="preset-btn px-2 py-1 text-[11px] font-medium text-emerald-300 cursor-pointer">Quench Drop</button>
      <div class="h-4 w-[1px] bg-slate-700 mx-0.5"></div>
      <button id="btn-temp-pause" onclick="toggleTempPause()" class="preset-btn px-2.5 py-1 text-[11px] font-mono-tech font-bold text-amber-300 cursor-pointer">PAUSE</button>
      <button onclick="resetTempState()" class="preset-btn px-2 py-1 text-[11px] font-mono-tech text-sky-300 cursor-pointer">RESET</button>
    </div>
  </header>

  <!-- CHALLENGE MISSION BANNER -->
  <div class="bg-[#111827] border-b border-slate-800 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2">
    <div class="flex items-center gap-2 text-xs">
      <span class="px-2 py-0.5 rounded bg-orange-500/20 border border-orange-500/40 text-orange-300 font-mono-tech text-[10px] font-bold">MISSION</span>
      <span id="temp-mission-text" class="text-slate-200 font-medium">Heat Water to its Boiling Plateau (373.15 K) and hold it mid-vaporization!</span>
    </div>
    <div class="flex items-center gap-2">
      <span id="temp-mission-status" class="font-mono-tech text-[11px] text-amber-300">In Progress...</span>
      <button onclick="nextTempMission()" class="preset-btn px-2.5 py-1 text-[11px] font-mono-tech text-orange-300 cursor-pointer">Next Mission →</button>
    </div>
  </div>

  <!-- MAIN WORKSPACE -->
  <div class="p-2.5 grid grid-cols-1 xl:grid-cols-12 gap-2.5">

    <!-- LEFT CONTROLS (4 cols) -->
    <div class="xl:col-span-4 flex flex-col gap-2.5">

      <!-- 1. EXPERIMENT MODE -->
      <section class="panel-bezel p-2.5">
        <div class="text-[11px] font-bold uppercase tracking-wider text-orange-400 mb-1.5">
          1. Select Thermodynamic Experiment
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          <button id="temp-mode-phase" onclick="setTempMode('phase')" class="mode-btn active-mode p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🧊 Phase Chamber</div>
            <div class="text-[9px] opacity-85 mt-0.5">Solid → Liquid → Gas</div>
          </button>

          <button id="temp-mode-conduction" onclick="setTempMode('conduction')" class="mode-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🔥 Thermal Bar</div>
            <div class="text-[9px] opacity-85 mt-0.5">Drag torch/ice on bar</div>
          </button>

          <button id="temp-mode-gas" onclick="setTempMode('gas')" class="mode-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🎈 Ideal Gas Piston</div>
            <div class="text-[9px] opacity-85 mt-0.5">PV = nRT &amp; speed trails</div>
          </button>

          <button id="temp-mode-calorimetry" onclick="setTempMode('calorimetry')" class="mode-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">⚖️ Calorimetry Mix</div>
            <div class="text-[9px] opacity-85 mt-0.5">Click canvas to drop block</div>
          </button>
        </div>
      </section>

      <!-- 2. SUBSTANCE & HEAT CONTROLS -->
      <section class="panel-bezel p-2.5 space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-sky-400">2. Thermal &amp; Material Controls</span>
          <select id="sel-temp-substance" class="bg-[#080c14] border border-slate-700 text-slate-200 text-[11px] rounded px-1.5 py-0.5 font-mono-tech">
            <option value="water">Water (H₂O)</option>
            <option value="nitrogen">Liquid Nitrogen (N₂)</option>
            <option value="neon">Neon (Ne)</option>
            <option value="ethanol">Ethanol (C₂H₅OH)</option>
            <option value="mercury">Mercury (Hg)</option>
            <option value="copper">Copper (Cu)</option>
          </select>
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span class="text-slate-300">Heater / Cryo-Cooler Power (Q̇)</span>
            <span id="lbl-temp-power" class="font-mono-tech text-orange-300">0 W (Hold)</span>
          </div>
          <input id="slider-temp-power" type="range" min="-2500" max="2500" step="50" value="0" class="temp-slider" />
          <div class="flex justify-between text-[9px] font-mono-tech text-slate-500 mt-0.5">
            <span>❄ -2500 W Cryo</span>
            <span>0 W</span>
            <span>+2500 W Torch 🔥</span>
          </div>
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span id="lbl-temp-p2-name" class="text-slate-300">Chamber Volume (V)</span>
            <span id="lbl-temp-p2-val" class="font-mono-tech text-sky-300">1.00 L</span>
          </div>
          <input id="slider-temp-p2" type="range" min="0.4" max="2.5" step="0.05" value="1.0" class="temp-slider" />
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span id="lbl-temp-p3-name" class="text-slate-300">Thermal Conductivity (k)</span>
            <span id="lbl-temp-p3-val" class="font-mono-tech text-emerald-300">0.50</span>
          </div>
          <input id="slider-temp-p3" type="range" min="0.05" max="1.0" step="0.05" value="0.50" class="temp-slider" />
        </div>

        <!-- Latent Heat Progress Bar -->
        <div class="pt-1 border-t border-slate-800">
          <div class="flex justify-between text-[10px] font-mono-tech mb-1">
            <span class="text-slate-400">LATENT HEAT TRANSITION</span>
            <span id="lbl-latent-pct" class="text-amber-300">Sensible Heating (0%)</span>
          </div>
          <div class="w-full h-2 bg-[#06090f] border border-slate-800 rounded overflow-hidden">
            <div id="bar-latent-fill" class="h-full bg-gradient-to-r from-cyan-400 to-amber-400 transition-all duration-100" style="width: 0%"></div>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-800">
          <button onclick="pulseHeat(-6000)" class="preset-btn py-1 text-[10px] font-mono-tech text-cyan-300 cursor-pointer">-6.0 kJ Pulse</button>
          <button onclick="setZeroPower()" class="preset-btn py-1 text-[10px] font-mono-tech text-slate-200 cursor-pointer">Insulate (0W)</button>
          <button onclick="pulseHeat(6000)" class="preset-btn py-1 text-[10px] font-mono-tech text-orange-300 cursor-pointer">+6.0 kJ Pulse</button>
        </div>
      </section>

      <!-- 3. LIVE TELEMETRY & UNIT CONVERTER -->
      <section class="panel-bezel p-2.5">
        <div class="text-[11px] font-bold uppercase tracking-wider text-emerald-400 mb-1.5">
          3. Multi-Scale Temperature &amp; Kinetic Telemetry
        </div>
        <div class="bg-[#06090f] border border-slate-800 rounded p-2 font-mono-tech text-[11px] grid grid-cols-3 gap-2 mb-2">
          <div>
            <div class="text-[9px] text-slate-400">KELVIN (K)</div>
            <div id="tel-temp-k" class="text-orange-300 font-bold">298.15 K</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">CELSIUS (°C)</div>
            <div id="tel-temp-c" class="text-sky-300 font-bold">25.00 °C</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">FAHRENHEIT (°F)</div>
            <div id="tel-temp-f" class="text-emerald-300 font-bold">77.00 °F</div>
          </div>
        </div>
        <div class="bg-[#06090f] border border-slate-800 rounded p-2 font-mono-tech text-[11px] grid grid-cols-2 gap-2">
          <div>
            <div class="text-[9px] text-slate-400">AVG KINETIC ENERGY</div>
            <div id="tel-temp-ke" class="text-violet-300 font-bold">6.17 zJ</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">MOLECULAR v_rms</div>
            <div id="tel-temp-vrms" class="text-amber-300 font-bold">642 m/s</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">CHAMBER PRESSURE</div>
            <div id="tel-temp-press" class="text-slate-100 font-bold">101.3 kPa</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">ENTHALPY ADDED (ΔQ)</div>
            <div id="tel-temp-q" class="text-rose-300 font-bold">0.0 kJ</div>
          </div>
        </div>
      </section>
    </div>

    <!-- RIGHT VISUALIZATION & HEATING CURVE (8 cols) -->
    <div class="xl:col-span-8 panel-bezel p-2 flex flex-col">
      <div class="flex flex-wrap items-center justify-between gap-2 px-1 pb-1.5 border-b border-slate-800">
        <span id="temp-canvas-subtitle" class="text-xs font-bold uppercase tracking-wider text-slate-200">Molecular Chamber, Heat Gradient &amp; Heating Curve T(t)</span>
        <div class="flex items-center gap-3 text-[10px] font-mono-tech">
          <span class="text-orange-300">■ Temperature T(t)</span>
          <span class="text-cyan-300">■ Melting Pt</span>
          <span class="text-rose-300">■ Boiling Pt</span>
        </div>
      </div>

      <div class="relative w-full bg-[#05080e] rounded-lg mt-1.5 overflow-hidden border border-slate-800" style="aspect-ratio: 16 / 10;">
        <canvas id="tempLabCanvas" width="820" height="512" class="w-full h-full block cursor-crosshair"></canvas>
      </div>
    </div>

  </div>
</div>
`;

  const canvas = document.getElementById('tempLabCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const SUBSTANCES = {
    water: { name: 'Water', meltK: 273.15, boilK: 373.15, cp: 4.18, latentMelt: 18, latentBoil: 45, molarMass: 0.018, color: '#38bdf8' },
    nitrogen: { name: 'Nitrogen', meltK: 63.15, boilK: 77.36, cp: 1.04, latentMelt: 7, latentBoil: 16, molarMass: 0.028, color: '#818cf8' },
    neon: { name: 'Neon', meltK: 24.56, boilK: 27.07, cp: 1.03, latentMelt: 6, latentBoil: 14, molarMass: 0.020, color: '#f472b6' },
    ethanol: { name: 'Ethanol', meltK: 159.0, boilK: 351.5, cp: 2.44, latentMelt: 12, latentBoil: 34, molarMass: 0.046, color: '#34d399' },
    mercury: { name: 'Mercury', meltK: 234.3, boilK: 629.9, cp: 0.14, latentMelt: 8, latentBoil: 24, molarMass: 0.2006, color: '#cbd5e1' },
    copper: { name: 'Copper', meltK: 1357.8, boilK: 2835.0, cp: 0.385, latentMelt: 22, latentBoil: 60, molarMass: 0.0635, color: '#fb923c' }
  };

  const MISSIONS = [
    {
      text: 'Heat Water to its Boiling Plateau (373.15 K) and hold it mid-vaporization!',
      check: (st) => st.substance === 'water' && Math.abs(st.tempK - 373.15) < 0.3 && st.latentBuffer > 5
    },
    {
      text: 'Freeze Ethanol into a Solid Lattice below 159.0 K using Cryo-Cooling!',
      check: (st) => st.substance === 'ethanol' && st.tempK < 158.5
    },
    {
      text: 'Switch to Ideal Gas Piston, heat above 500 K, and adjust Volume so Pressure stays under 180 kPa!',
      check: (st, press) => st.mode === 'gas' && st.tempK > 500 && press < 180
    },
    {
      text: 'In Calorimetry Mix, quench a hot block until Block & Bath reach equilibrium within 3.0 K!',
      check: (st) => st.mode === 'calorimetry' && Math.abs(st.blockTempK - st.bathTempK) < 3.0
    },
    {
      text: 'Cool Liquid Nitrogen below 60 K to form solid cryogenic nitrogen ice!',
      check: (st) => st.substance === 'nitrogen' && st.tempK < 60.0
    }
  ];

  const state = {
    mode: 'phase',
    substance: 'water',
    paused: false,
    tempK: 298.15,
    latentBuffer: 0,
    powerW: 0,
    volumeL: 1.0,
    conductivity: 0.5,
    totalHeatKJ: 0,
    history: [],
    maxHistory: 320,
    particles: [],
    bubbles: [],
    rodTemps: new Array(28).fill(298.15),
    blockTempK: 720.0,
    bathTempK: 285.0,
    blockDropY: 118,
    score: 0,
    missionIdx: 0,
    missionCompleted: false,
    mouseDown: false,
    mouseX: 0,
    mouseY: 0
  };

  // Initialize molecular particles
  for (let i = 0; i < 72; i++) {
    const col = i % 9;
    const row = Math.floor(i / 9);
    state.particles.push({
      homeX: 92 + col * 24,
      homeY: 48 + row * 19,
      x: 92 + col * 24,
      y: 48 + row * 19,
      prevX: 92 + col * 24,
      prevY: 48 + row * 19,
      vx: (Math.random() - 0.5) * 2.5,
      vy: (Math.random() - 0.5) * 2.5
    });
  }

  const powerSlider = document.getElementById('slider-temp-power');
  const p2Slider = document.getElementById('slider-temp-p2');
  const p3Slider = document.getElementById('slider-temp-p3');
  const subSelect = document.getElementById('sel-temp-substance');

  function updateLabels() {
    const pwrEl = document.getElementById('lbl-temp-power');
    if (state.powerW > 0) {
      pwrEl.textContent = `+${state.powerW} W (Heating)`;
      pwrEl.className = 'font-mono-tech text-orange-300';
    } else if (state.powerW < 0) {
      pwrEl.textContent = `${state.powerW} W (Cooling)`;
      pwrEl.className = 'font-mono-tech text-cyan-300';
    } else {
      pwrEl.textContent = '0 W (Insulated)';
      pwrEl.className = 'font-mono-tech text-slate-300';
    }

    document.getElementById('lbl-temp-p2-val').textContent = state.volumeL.toFixed(2) + ' L';
    document.getElementById('lbl-temp-p3-val').textContent = state.conductivity.toFixed(2);
  }

  powerSlider.addEventListener('input', (e) => { state.powerW = parseFloat(e.target.value); updateLabels(); });
  p2Slider.addEventListener('input', (e) => { state.volumeL = parseFloat(e.target.value); updateLabels(); });
  p3Slider.addEventListener('input', (e) => { state.conductivity = parseFloat(e.target.value); updateLabels(); });
  subSelect.addEventListener('change', (e) => {
    state.substance = e.target.value;
    state.latentBuffer = 0;
  });

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (cx - rect.left) * (W / rect.width),
      y: (cy - rect.top) * (H / rect.height)
    };
  }

  canvas.addEventListener('mousedown', (e) => {
    const pos = getCanvasPos(e);
    state.mouseDown = true;
    state.mouseX = pos.x;
    state.mouseY = pos.y;

    if (state.mode === 'calorimetry' && pos.y < 235) {
      state.blockTempK = 780.0;
      state.blockDropY = 48;
      for (let i = 0; i < 18; i++) {
        state.bubbles.push({
          x: 365 + Math.random() * 90,
          y: 165 + Math.random() * 35,
          vy: -1.2 - Math.random() * 1.8,
          r: 2 + Math.random() * 3.5,
          life: 1.0
        });
      }
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (!state.mouseDown) return;
    const pos = getCanvasPos(e);
    state.mouseX = pos.x;
    state.mouseY = pos.y;
  });

  window.addEventListener('mouseup', () => {
    state.mouseDown = false;
  });

  window.setTempMode = function(mode) {
    state.mode = mode;
    document.querySelectorAll('.temp-lab-root .mode-btn').forEach((b) => b.classList.remove('active-mode'));
    const btn = document.getElementById('temp-mode-' + mode);
    if (btn) btn.classList.add('active-mode');

    const subTitle = document.getElementById('temp-canvas-subtitle');
    if (subTitle) {
      if (mode === 'conduction') subTitle.textContent = '1D Thermal Bar (Drag mouse across bar to apply Torch!) & Heating Curve';
      else if (mode === 'calorimetry') subTitle.textContent = 'Calorimetry Bath (Click tank to drop a fresh 780 K Metal Block!)';
      else if (mode === 'gas') subTitle.textContent = 'Ideal Gas Piston (PV = nRT with Maxwell-Boltzmann Velocity Trails)';
      else subTitle.textContent = 'Molecular Chamber, Phase Transitions & Heating Curve T(t)';
    }
    window.resetTempState();
  };

  window.toggleTempPause = function() {
    state.paused = !state.paused;
    document.getElementById('btn-temp-pause').textContent = state.paused ? 'RESUME' : 'PAUSE';
  };

  window.setZeroPower = function() {
    state.powerW = 0;
    powerSlider.value = 0;
    updateLabels();
  };

  window.pulseHeat = function(joules) {
    applyThermalEnergy(joules / 1000);
  };

  window.nextTempMission = function() {
    state.missionIdx = (state.missionIdx + 1) % MISSIONS.length;
    state.missionCompleted = false;
    document.getElementById('temp-mission-text').textContent = MISSIONS[state.missionIdx].text;
    const statusEl = document.getElementById('temp-mission-status');
    statusEl.textContent = 'In Progress...';
    statusEl.className = 'font-mono-tech text-[11px] text-amber-300';
  };

  window.resetTempState = function() {
    state.tempK = 298.15;
    state.latentBuffer = 0;
    state.totalHeatKJ = 0;
    state.history = [];
    state.bubbles = [];
    state.blockTempK = 740.0;
    state.bathTempK = 285.0;
    state.blockDropY = 118;
    for (let i = 0; i < state.rodTemps.length; i++) {
      state.rodTemps[i] = 295.0;
    }
  };

  window.applyTempPreset = function(preset) {
    if (preset === 'abszero') {
      state.tempK = 10.0;
      state.latentBuffer = 0;
      state.powerW = 0;
    } else if (preset === 'boil') {
      const sub = SUBSTANCES[state.substance];
      state.tempK = sub.boilK;
      state.latentBuffer = sub.latentBoil * 0.45;
      state.powerW = 850;
    } else if (preset === 'plasma') {
      const sub = SUBSTANCES[state.substance];
      state.tempK = Math.max(540, sub.boilK + 180);
      state.latentBuffer = 0;
      state.powerW = 450;
    } else if (preset === 'quench') {
      window.setTempMode('calorimetry');
      state.blockTempK = 780.0;
      state.bathTempK = 280.0;
      state.blockDropY = 48;
      state.powerW = 0;
    }
    powerSlider.value = state.powerW;
    updateLabels();
  };

  function applyThermalEnergy(dQ_kJ) {
    const sub = SUBSTANCES[state.substance];
    state.totalHeatKJ += dQ_kJ;

    if (Math.abs(state.tempK - sub.meltK) < 0.25) {
      state.latentBuffer += dQ_kJ;
      if (state.latentBuffer >= sub.latentMelt) {
        state.tempK = sub.meltK + 0.3;
        state.latentBuffer = 0;
      } else if (state.latentBuffer <= -sub.latentMelt) {
        state.tempK = sub.meltK - 0.3;
        state.latentBuffer = 0;
      }
      return;
    }

    if (Math.abs(state.tempK - sub.boilK) < 0.25) {
      state.latentBuffer += dQ_kJ;
      if (state.latentBuffer >= sub.latentBoil) {
        state.tempK = sub.boilK + 0.3;
        state.latentBuffer = 0;
      } else if (state.latentBuffer <= -sub.latentBoil) {
        state.tempK = sub.boilK - 0.3;
        state.latentBuffer = 0;
      }
      return;
    }

    const prevT = state.tempK;
    const dT = (dQ_kJ * 12) / sub.cp;
    let nextT = prevT + dT;

    if ((prevT < sub.meltK && nextT >= sub.meltK) || (prevT > sub.meltK && nextT <= sub.meltK)) {
      nextT = sub.meltK;
      state.latentBuffer = 0;
    } else if ((prevT < sub.boilK && nextT >= sub.boilK) || (prevT > sub.boilK && nextT <= sub.boilK)) {
      nextT = sub.boilK;
      state.latentBuffer = 0;
    }

    state.tempK = Math.max(1.0, Math.min(3500.0, nextT));
  }

  function stepPhysics(dt) {
    const dQ_kJ = (state.powerW / 1000) * dt * 18;
    if (Math.abs(dQ_kJ) > 0.0001) {
      applyThermalEnergy(dQ_kJ);
    }

    if (state.mode === 'conduction') {
      const n = state.rodTemps.length;
      state.rodTemps[0] = Math.max(10, Math.min(1200, state.rodTemps[0] + (state.powerW * 0.035) * dt));
      if (state.powerW === 0) {
        state.rodTemps[0] += (640 - state.rodTemps[0]) * 0.45 * dt;
      }
      state.rodTemps[n - 1] += (280 - state.rodTemps[n - 1]) * 0.45 * dt;

      // Interactive torch when dragging on rod
      if (state.mouseDown && state.mouseY > 60 && state.mouseY < 175) {
        const startX = 75;
        const rodW = W - 150;
        const idx = Math.floor(((state.mouseX - startX) / rodW) * n);
        if (idx >= 0 && idx < n) {
          state.rodTemps[idx] = Math.min(1200, state.rodTemps[idx] + 450 * dt);
        }
      }

      const alpha = state.conductivity * 7.5 * dt;
      const next = [...state.rodTemps];
      for (let i = 1; i < n - 1; i++) {
        next[i] = state.rodTemps[i] + alpha * (state.rodTemps[i - 1] - 2 * state.rodTemps[i] + state.rodTemps[i + 1]);
      }
      state.rodTemps = next;
      state.tempK = state.rodTemps[Math.floor(n / 2)];
    } else if (state.mode === 'calorimetry') {
      if (state.blockDropY < 118) {
        state.blockDropY = Math.min(118, state.blockDropY + 140 * dt);
      }
      const kTransfer = state.conductivity * 1.5 * dt;
      const diff = state.blockTempK - state.bathTempK;
      state.blockTempK -= diff * kTransfer * 1.65;
      state.bathTempK += diff * kTransfer * 0.45;
      state.tempK = state.bathTempK;

      if (Math.abs(diff) > 40 && Math.random() < 0.35) {
        state.bubbles.push({
          x: 365 + Math.random() * 90,
          y: 185,
          vy: -1.0 - Math.random() * 1.5,
          r: 2 + Math.random() * 2.5,
          life: 1.0
        });
      }
    }

    // Update rising steam/boiling bubbles
    for (let i = state.bubbles.length - 1; i >= 0; i--) {
      const b = state.bubbles[i];
      b.y += b.vy;
      b.life -= 0.025;
      if (b.life <= 0) state.bubbles.splice(i, 1);
    }

    const sub = SUBSTANCES[state.substance];
    const isSolid = state.mode !== 'gas' && (state.tempK < sub.meltK || (Math.abs(state.tempK - sub.meltK) < 0.25 && state.latentBuffer < sub.latentMelt * 0.5));
    const isGas = state.mode === 'gas' || state.tempK > sub.boilK || (Math.abs(state.tempK - sub.boilK) < 0.25 && state.latentBuffer > sub.latentBoil * 0.5);

    const boxLeft = 65;
    const boxRight = 65 + 245 * Math.min(1.4, Math.max(0.55, state.volumeL));
    const boxTop = 26;
    const boxBottom = 212;
    const speedScale = Math.sqrt(state.tempK / 298.15) * 2.3;

    if (!isSolid && !isGas && (state.powerW > 200 || Math.abs(state.tempK - sub.boilK) < 0.5) && Math.random() < 0.3) {
      state.bubbles.push({
        x: boxLeft + 15 + Math.random() * (boxRight - boxLeft - 30),
        y: boxBottom - 10,
        vy: -1.2 - Math.random() * 1.4,
        r: 2.2 + Math.random() * 2.5,
        life: 1.0
      });
    }

    for (const p of state.particles) {
      p.prevX = p.x;
      p.prevY = p.y;

      if (isSolid) {
        const jitter = Math.min(4.8, speedScale * 1.45);
        p.x = p.homeX + (Math.random() - 0.5) * jitter;
        p.y = p.homeY + 18 + (Math.random() - 0.5) * jitter;
      } else if (!isGas) {
        p.vx += (Math.random() - 0.5) * 0.65 * speedScale;
        p.vy += (Math.random() - 0.5) * 0.55 * speedScale + 0.18;
        p.vx *= 0.92;
        p.vy *= 0.92;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < boxLeft + 8) { p.x = boxLeft + 8; p.vx *= -0.8; }
        if (p.x > boxRight - 8) { p.x = boxRight - 8; p.vx *= -0.8; }
        if (p.y < 118) { p.y = 118; p.vy *= -0.6; }
        if (p.y > boxBottom - 8) { p.y = boxBottom - 8; p.vy *= -0.8; }
      } else {
        const norm = Math.hypot(p.vx, p.vy) || 1;
        p.vx = (p.vx / norm) * speedScale * 1.95;
        p.vy = (p.vy / norm) * speedScale * 1.95;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < boxLeft + 8) { p.x = boxLeft + 8; p.vx = Math.abs(p.vx); }
        if (p.x > boxRight - 8) { p.x = boxRight - 8; p.vx = -Math.abs(p.vx); }
        if (p.y < boxTop + 8) { p.y = boxTop + 8; p.vy = Math.abs(p.vy); }
        if (p.y > boxBottom - 8) { p.y = boxBottom - 8; p.vy = -Math.abs(p.vy); }
      }
    }

    state.history.push(state.tempK);
    if (state.history.length > state.maxHistory) {
      state.history.shift();
    }
  }

  function updateTelemetry() {
    const sub = SUBSTANCES[state.substance];
    const T = state.tempK;
    const C = T - 273.15;
    const F = C * 1.8 + 32;

    const ke_zJ = 1.5 * 0.01380649 * T;
    const vRms = Math.sqrt((3 * 8.314 * T) / sub.molarMass);
    const pressureKPa = (0.041 * 8.314 * T) / Math.max(0.3, state.volumeL);

    document.getElementById('tel-temp-k').textContent = T.toFixed(2) + ' K';
    document.getElementById('tel-temp-c').textContent = C.toFixed(2) + ' °C';
    document.getElementById('tel-temp-f').textContent = F.toFixed(2) + ' °F';
    document.getElementById('tel-temp-ke').textContent = ke_zJ.toFixed(2) + ' zJ';
    document.getElementById('tel-temp-vrms').textContent = Math.round(vRms) + ' m/s';
    document.getElementById('tel-temp-press').textContent = pressureKPa.toFixed(1) + ' kPa';
    document.getElementById('tel-temp-q').textContent = state.totalHeatKJ.toFixed(1) + ' kJ';

    // Update Latent Heat Progress Gauge
    const latentPctEl = document.getElementById('lbl-latent-pct');
    const latentFillEl = document.getElementById('bar-latent-fill');
    if (Math.abs(T - sub.meltK) < 0.25) {
      const pct = Math.max(0, Math.min(100, Math.round((Math.abs(state.latentBuffer) / sub.latentMelt) * 100)));
      latentPctEl.textContent = `Fusion Plateau (${pct}%)`;
      latentFillEl.style.width = pct + '%';
    } else if (Math.abs(T - sub.boilK) < 0.25) {
      const pct = Math.max(0, Math.min(100, Math.round((Math.abs(state.latentBuffer) / sub.latentBoil) * 100)));
      latentPctEl.textContent = `Vaporization Plateau (${pct}%)`;
      latentFillEl.style.width = pct + '%';
    } else {
      latentPctEl.textContent = 'Sensible ΔT (0%)';
      latentFillEl.style.width = '0%';
    }

    // Check active mission
    const activeMission = MISSIONS[state.missionIdx];
    if (activeMission && !state.missionCompleted && activeMission.check(state, pressureKPa)) {
      state.missionCompleted = true;
      state.score += 100;
      document.getElementById('temp-score-badge').textContent = `LAB SCORE: ${state.score} XP`;
      const statusEl = document.getElementById('temp-mission-status');
      statusEl.textContent = '✓ PASSED (+100 XP)';
      statusEl.className = 'font-mono-tech text-[11px] text-emerald-300 font-bold';
    }

    const badge = document.getElementById('temp-phase-badge');
    if (badge) {
      if (state.mode === 'gas') {
        badge.textContent = 'IDEAL GAS PISTON (PV = nRT)';
        badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-violet-950 text-violet-200 border border-violet-700/70';
      } else if (Math.abs(T - sub.meltK) < 0.25) {
        badge.textContent = 'PHASE PLATEAU: MELTING / FREEZING';
        badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-200 border border-cyan-700/70';
      } else if (Math.abs(T - sub.boilK) < 0.25) {
        badge.textContent = 'PHASE PLATEAU: BOILING / CONDENSING';
        badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-200 border border-amber-700/70';
      } else if (T < sub.meltK) {
        badge.textContent = 'SOLID LATTICE PHASE';
        badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-indigo-950 text-indigo-200 border border-indigo-700/70';
      } else if (T < sub.boilK) {
        badge.textContent = 'LIQUID PHASE';
        badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-sky-950 text-sky-200 border border-sky-700/70';
      } else {
        badge.textContent = 'GASEOUS / VAPOR PHASE';
        badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-rose-950 text-rose-200 border border-rose-700/70';
      }
    }
  }

  function tempToColor(T) {
    const norm = Math.max(0, Math.min(1, (T - 120) / 580));
    const r = Math.round(40 + norm * 215);
    const g = Math.round(130 - Math.abs(norm - 0.5) * 90);
    const b = Math.round(245 - norm * 210);
    return `rgb(${r}, ${g}, ${b})`;
  }

  function renderChamber() {
    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, W, 236);

    const sub = SUBSTANCES[state.substance];

    if (state.mode === 'conduction') {
      const n = state.rodTemps.length;
      const startX = 75;
      const rodW = W - 150;
      const segW = rodW / n;

      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('1D THERMAL CONDUCTION ROD (DRAG MOUSE ON ROD FOR BLOWTORCH)', W * 0.5, 28);

      for (let i = 0; i < n; i++) {
        ctx.fillStyle = tempToColor(state.rodTemps[i]);
        ctx.fillRect(startX + i * segW, 88, segW + 1, 56);
      }
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.strokeRect(startX, 88, rodW, 56);

      if (state.mouseDown && state.mouseY > 60 && state.mouseY < 175) {
        ctx.fillStyle = 'rgba(251, 146, 60, 0.85)';
        ctx.beginPath();
        ctx.arc(state.mouseX, 82, 9, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#fb923c';
      ctx.fillText(`LEFT: ${state.rodTemps[0].toFixed(0)} K`, startX + 35, 72);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`RIGHT: ${state.rodTemps[n - 1].toFixed(0)} K`, startX + rodW - 35, 72);
      return;
    }

    if (state.mode === 'calorimetry') {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CALORIMETRY MIX: CLICK ANYWHERE TO DROP A FRESH 780 K METAL BLOCK', W * 0.5, 26);

      ctx.fillStyle = 'rgba(14, 165, 233, 0.25)';
      ctx.fillRect(210, 72, 400, 140);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(210, 52, 400, 160);

      // Submerged metal block
      ctx.fillStyle = tempToColor(state.blockTempK);
      ctx.fillRect(360, state.blockDropY, 100, 75);
      ctx.strokeStyle = '#e2e8f0';
      ctx.strokeRect(360, state.blockDropY, 100, 75);

      // Bubbles
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.75)';
      for (const b of state.bubbles) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillText(`BLOCK: ${state.blockTempK.toFixed(1)} K`, 410, state.blockDropY + 42);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText(`BATH: ${state.bathTempK.toFixed(1)} K`, 290, 96);
      return;
    }

    // Molecular Chamber + Thermometer
    const boxLeft = 65;
    const boxRight = 65 + 245 * Math.min(1.4, Math.max(0.55, state.volumeL));
    const boxTop = 26;
    const boxBottom = 212;

    ctx.fillStyle = '#05080f';
    ctx.fillRect(boxLeft, boxTop, boxRight - boxLeft, boxBottom - boxTop);

    // Velocity trails in Gas mode + particles
    for (const p of state.particles) {
      if (state.mode === 'gas' || state.tempK > sub.boilK) {
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      ctx.fillStyle = state.mode === 'gas' ? tempToColor(state.tempK) : sub.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boiling bubbles
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.65)';
    for (const b of state.bubbles) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Chamber walls & movable piston
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.strokeRect(boxLeft, boxTop, boxRight - boxLeft, boxBottom - boxTop);

    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(boxRight - 5, boxTop, 10, boxBottom - boxTop);
    ctx.fillStyle = '#475569';
    ctx.fillRect(boxRight + 5, (boxTop + boxBottom) * 0.5 - 8, 36, 16);

    if (state.powerW !== 0) {
      ctx.fillStyle = state.powerW > 0 ? 'rgba(249, 115, 22, 0.85)' : 'rgba(34, 211, 238, 0.85)';
      ctx.fillRect(boxLeft + 12, boxBottom + 5, boxRight - boxLeft - 24, 6);
    }

    // Live Visual Thermometer
    const thermX = W - 155;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`SUBSTANCE: ${sub.name.toUpperCase()}`, thermX - 125, 44);
    ctx.fillText(`MELT PT  : ${sub.meltK.toFixed(1)} K`, thermX - 125, 66);
    ctx.fillText(`BOIL PT  : ${sub.boilK.toFixed(1)} K`, thermX - 125, 86);
    ctx.fillText(`VOLUME   : ${state.volumeL.toFixed(2)} L`, thermX - 125, 106);

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(thermX + 60, 30, 18, 155, 9);
    ctx.fill();

    const fillRatio = Math.max(0.05, Math.min(1, state.tempK / Math.max(500, sub.boilK * 1.3)));
    const barH = fillRatio * 145;
    ctx.fillStyle = tempToColor(state.tempK);
    ctx.fillRect(thermX + 64, 180 - barH, 10, barH);
    ctx.beginPath();
    ctx.arc(thermX + 69, 192, 15, 0, Math.PI * 2);
    ctx.fill();
  }

  function renderHeatingCurve() {
    const topY = 242;
    const panelH = H - topY - 6;

    ctx.fillStyle = '#060a12';
    ctx.fillRect(6, topY, W - 12, panelH);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(6, topY, W - 12, panelH);

    const sub = SUBSTANCES[state.substance];
    const maxScaleK = Math.max(500, sub.boilK * 1.35, state.tempK * 1.15);

    const mapY = (k) => topY + panelH - 18 - (k / maxScaleK) * (panelH - 42);

    const yMelt = mapY(sub.meltK);
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(14, yMelt);
    ctx.lineTo(W - 14, yMelt);
    ctx.stroke();
    ctx.restore();

    const yBoil = mapY(sub.boilK);
    ctx.save();
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(14, yBoil);
    ctx.lineTo(W - 14, yBoil);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('HEATING CURVE: TEMPERATURE T(t) & PHASE PLATEAUS', 16, topY + 16);

    if (state.history.length > 1) {
      const stepX = (W - 32) / state.maxHistory;
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < state.history.length; i++) {
        const px = 16 + i * stepX;
        const py = mapY(state.history[i]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }

  function loop() {
    if (!document.getElementById('tempLabCanvas')) return;
    if (!state.paused) {
      stepPhysics(1 / 60);
    }
    updateTelemetry();
    ctx.clearRect(0, 0, W, H);
    renderChamber();
    renderHeatingCurve();
    window.__tempLabRafId = requestAnimationFrame(loop);
  }

  updateLabels();
  window.__tempLabRafId = requestAnimationFrame(loop);
}

window.TemperatureLab = {
  mount: mountTemperatureLab
};