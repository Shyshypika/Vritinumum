// Interactive Arc Welding, Ultrasonic NDT Inspection & Metallurgy Lab (v2.0)
// File: edu Games/welding_lab.js

function mountWeldingLab(targetOrId = document.body) {
  const container =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId)
      : targetOrId || document.body;
  if (!container) return;

  if (window.__weldingLabRafId) {
    cancelAnimationFrame(window.__weldingLabRafId);
    window.__weldingLabRafId = null;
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

  if (!document.getElementById('weld-lab-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'weld-lab-styles';
    styleEl.textContent = `
      .weld-root {
        background-color: #070b14;
        color: #f1f5f9;
        font-family: 'Inter', sans-serif;
        border-radius: 12px;
        border: 1px solid #263142;
        overflow: hidden;
      }
      .weld-root * {
        box-sizing: border-box;
        user-select: none;
      }
      .weld-root .font-mono-tech {
        font-family: 'JetBrains Mono', monospace;
        font-variant-numeric: tabular-nums;
      }
      .weld-root .panel-bezel {
        background: linear-gradient(145deg, #111827 0%, #0b101b 100%);
        border: 1px solid #263246;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 6px 18px rgba(0, 0, 0, 0.55);
        border-radius: 10px;
      }
      .weld-root .ctrl-btn {
        background: #152033;
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 7px;
        transition: all 0.12s ease;
      }
      .weld-root .ctrl-btn:hover:not(:disabled) {
        border-color: #38bdf8;
        color: #ffffff;
      }
      .weld-root .ctrl-btn.active {
        background: #ea580c;
        border-color: #fdba74;
        color: #ffffff;
        font-weight: 800;
      }
      .weld-root input[type="range"] {
        accent-color: #f97316;
        cursor: pointer;
      }
    `;
    document.head.appendChild(styleEl);
  }

  container.innerHTML = `
<div class="weld-root flex flex-col">
  <!-- TOP HUD -->
  <header class="bg-[#0b101b] border-b border-slate-800 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <div class="w-3 h-3 rounded-full bg-orange-400 shadow-[0_0_12px_#fb923c]"></div>
      <h1 class="text-xs sm:text-sm font-black tracking-wider uppercase text-slate-100">
        ARC WELDING, ULTRASONIC NDT &amp; METALLURGY LAB v2
      </h1>
      <span id="wl-grade-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-700/70 font-bold">
        READY • HOLD CLICK ON SEAM TO WELD
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <button id="wl-audio-btn" onclick="wlToggleAudio()" class="ctrl-btn active px-2 py-1 text-[10px] font-mono-tech text-amber-300 cursor-pointer">🔊 Audio: ON</button>
      <button onclick="wlChipSlag()" class="ctrl-btn px-2 py-1 text-[10px] font-mono-tech text-amber-200 cursor-pointer">⛏️ Chip Slag</button>
      <button onclick="wlGrindClean()" class="ctrl-btn px-2 py-1 text-[10px] font-mono-tech text-sky-300 cursor-pointer">✨ Grind</button>
      <button onclick="wlRunUltrasonic()" class="ctrl-btn px-2 py-1 text-[10px] font-mono-tech text-cyan-300 font-bold cursor-pointer">📡 NDT Scan</button>
      <button onclick="wlRunStressTest()" class="ctrl-btn px-2.5 py-1 text-[10px] font-mono-tech text-emerald-300 font-bold cursor-pointer">🔨 Bend &amp; Pull</button>
      <button onclick="wlResetPlate()" class="ctrl-btn px-2 py-1 text-[10px] font-mono-tech text-rose-300 cursor-pointer">🔄 Reset</button>
    </div>
  </header>

  <!-- MAIN WORKSPACE -->
  <div class="p-2.5 grid grid-cols-1 xl:grid-cols-12 gap-2.5">

    <!-- LEFT CONTROLS COLUMN (4 COLS) -->
    <div class="xl:col-span-4 flex flex-col gap-2">

      <!-- 1. AWS CERTIFICATION JOBS -->
      <section class="panel-bezel p-2 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-purple-400">1. AWS Certification Shop Jobs</span>
          <span id="wl-job-status" class="font-mono-tech text-[10px] text-amber-300 font-bold">JOB 1/5</span>
        </div>
        <div class="grid grid-cols-5 gap-1 text-[9.5px] font-mono-tech">
          <button onclick="wlSelectJob(0)" data-wljob="0" class="ctrl-btn active py-1 cursor-pointer">J1</button>
          <button onclick="wlSelectJob(1)" data-wljob="1" class="ctrl-btn py-1 cursor-pointer">J2</button>
          <button onclick="wlSelectJob(2)" data-wljob="2" class="ctrl-btn py-1 cursor-pointer">J3</button>
          <button onclick="wlSelectJob(3)" data-wljob="3" class="ctrl-btn py-1 cursor-pointer">J4</button>
          <button onclick="wlSelectJob(4)" data-wljob="4" class="ctrl-btn py-1 cursor-pointer">J5</button>
        </div>
        <p id="wl-job-desc" class="text-[10.5px] text-slate-300 m-0 leading-snug bg-[#060a12] border border-slate-800 rounded p-1.5">
          <strong>Job 1 (Structural Steel):</strong> Weld ≥ 75% of the Mild Steel seam and pass the Hydraulic Pull Test (≥ 320 MPa).
        </p>
      </section>

      <!-- 2. WELDING PROCESS & JOINT TYPE -->
      <section class="panel-bezel p-2 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-orange-400">2. Welder Rig &amp; Joint Geometry</span>
          <span id="wl-proc-badge" class="font-mono-tech text-[10px] text-amber-300 font-bold">MIG (GMAW)</span>
        </div>

        <div class="grid grid-cols-4 gap-1 text-[10px] font-mono-tech">
          <button onclick="wlSetProcess('MIG')" data-wlproc="MIG" class="ctrl-btn active py-1 cursor-pointer">MIG</button>
          <button onclick="wlSetProcess('TIG')" data-wlproc="TIG" class="ctrl-btn py-1 cursor-pointer">TIG</button>
          <button onclick="wlSetProcess('STICK')" data-wlproc="STICK" class="ctrl-btn py-1 cursor-pointer">Stick</button>
          <button onclick="wlSetProcess('LASER')" data-wlproc="LASER" class="ctrl-btn py-1 cursor-pointer">Laser</button>
        </div>

        <div class="grid grid-cols-3 gap-1 pt-1 border-t border-slate-800 text-[10px] font-mono-tech">
          <button onclick="wlSetJoint('butt')" data-wljoint="butt" class="ctrl-btn active py-1 cursor-pointer">Butt Joint</button>
          <button onclick="wlSetJoint('lap')" data-wljoint="lap" class="ctrl-btn py-1 cursor-pointer">Lap Joint</button>
          <button onclick="wlSetJoint('tjoint')" data-wljoint="tjoint" class="ctrl-btn py-1 cursor-pointer">T-Fillet</button>
        </div>
      </section>

      <!-- 3. BASE ALLOY & SHIELDING GAS -->
      <section class="panel-bezel p-2 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-sky-400">3. Base Alloy &amp; Shielding Gas</span>
          <span id="wl-melt-lbl" class="font-mono-tech text-[10px] text-sky-300">Melt: 1,538°C</span>
        </div>

        <select id="wl-metal-select" class="w-full bg-[#070b12] border border-slate-700 text-slate-100 text-xs rounded px-2 py-1.5 font-mono-tech">
          <option value="mild_steel" selected>🔩 A36 Mild Steel — 1,538°C • 400 MPa</option>
          <option value="stainless">✨ 304 Stainless Steel — 1,450°C • 515 MPa</option>
          <option value="aluminum">✈️ 6061 Aluminum — 660°C • High Heat Sink</option>
          <option value="titanium">🚀 Grade-5 Titanium — 1,668°C • 950 MPa</option>
        </select>

        <div class="grid grid-cols-3 gap-1 text-[10px] font-mono-tech">
          <button onclick="wlSetGas('c25')" data-wlgas="c25" class="ctrl-btn active py-1 cursor-pointer">75% Ar / CO₂</button>
          <button onclick="wlSetGas('argon')" data-wlgas="argon" class="ctrl-btn py-1 cursor-pointer">100% Argon</button>
          <button onclick="wlSetGas('none')" data-wlgas="none" class="ctrl-btn py-1 text-rose-300 cursor-pointer">No Gas (Flux)</button>
        </div>
      </section>

      <!-- 4. AMPERAGE, WIRE SPEED & THICKNESS -->
      <section class="panel-bezel p-2 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">4. Power Supply Parameters</span>
          <span id="wl-heat-input" class="font-mono-tech text-[10px] text-amber-300">1.45 kJ/mm</span>
        </div>

        <div class="space-y-1 text-[10.5px] font-mono-tech">
          <div>
            <div class="flex justify-between text-slate-300">
              <span>Arc Current (Amps)</span>
              <span id="wl-amps-val" class="text-orange-300 font-bold">165 A</span>
            </div>
            <input id="wl-amps" type="range" min="40" max="340" step="5" value="165" class="w-full" />
          </div>

          <div>
            <div class="flex justify-between text-slate-300">
              <span>Arc Voltage (Volts)</span>
              <span id="wl-volts-val" class="text-sky-300 font-bold">21.5 V</span>
            </div>
            <input id="wl-volts" type="range" min="12" max="38" step="0.5" value="21.5" class="w-full" />
          </div>

          <div>
            <div class="flex justify-between text-slate-300">
              <span>Filler Wire Feed</span>
              <span id="wl-wire-val" class="text-emerald-300 font-bold">7.5 m/min</span>
            </div>
            <input id="wl-wire" type="range" min="1" max="16" step="0.5" value="7.5" class="w-full" />
          </div>

          <div>
            <div class="flex justify-between text-slate-300">
              <span>Plate Thickness</span>
              <span id="wl-thick-val" class="text-purple-300 font-bold">6.0 mm</span>
            </div>
            <input id="wl-thick" type="range" min="2" max="16" step="1" value="6" class="w-full" />
          </div>
        </div>
      </section>
    </div>

    <!-- RIGHT WORKBENCH CANVAS & TELEMETRY (8 COLS) -->
    <div class="xl:col-span-8 flex flex-col gap-2">
      <div class="panel-bezel p-2 flex flex-col">

        <!-- Live Metallurgy & Inspection Strip -->
        <div class="bg-[#060911] border border-slate-800 rounded-lg p-2 mb-1.5 grid grid-cols-5 gap-2 font-mono-tech text-center">
          <div>
            <div class="text-[8.5px] text-slate-400">POOL TEMP</div>
            <div id="wl-hud-temp" class="text-xs font-bold text-orange-300">25 °C</div>
          </div>
          <div>
            <div class="text-[8.5px] text-slate-400">SEAM COV.</div>
            <div id="wl-hud-cov" class="text-xs font-bold text-sky-300">0%</div>
          </div>
          <div>
            <div class="text-[8.5px] text-slate-400">FUSION DEPTH</div>
            <div id="wl-hud-pen" class="text-xs font-bold text-emerald-300">Optimal</div>
          </div>
          <div>
            <div class="text-[8.5px] text-slate-400">NDT DEFECTS</div>
            <div id="wl-hud-ndt" class="text-xs font-bold text-cyan-300">Unscanned</div>
          </div>
          <div>
            <div class="text-[8.5px] text-slate-400">TENSILE YIELD</div>
            <div id="wl-hud-mpa" class="text-xs font-bold text-purple-300">-- MPa</div>
          </div>
        </div>

        <!-- Interactive Welding Table Canvas -->
        <div class="relative w-full bg-[#04060b] rounded-lg overflow-hidden border border-slate-800" style="aspect-ratio: 16 / 10;">
          <canvas id="weldingCanvas" width="840" height="525" class="w-full h-full block cursor-crosshair"></canvas>
        </div>

        <!-- Metallurgy Guide Bar -->
        <div class="mt-2 bg-[#080d17] border border-slate-800 rounded-lg p-2">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-0.5">
            <span class="font-mono-tech text-[10px] font-bold text-orange-400">🔥 METALLURGY, SLAG &amp; NDT INSPECTION LOG</span>
            <span class="font-mono-tech text-[9.5px] text-emerald-300">
              Stick leaves Slag (⛏️ Chip it!) • Run 📡 NDT Scan to inspect internal voids
            </span>
          </div>
          <p id="wl-edu-note" class="text-[11px] text-slate-300 m-0 leading-snug">
            Hold click and drag steadily along the joint seam to weld! Run Ultrasonic NDT Scan to check internal fusion, then Bend &amp; Pull Test to certify.
          </p>
        </div>
      </div>
    </div>

  </div>
</div>
`;

  const canvas = document.getElementById('weldingCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const METALS = {
    mild_steel: {
      name: 'A36 Mild Steel',
      meltC: 1538,
      baseMpa: 400,
      cond: 1.0,
      plateTop: '#334155',
      plateBot: '#1e293b',
      idealGas: ['c25', 'argon'],
      note: 'Mild Steel welds cleanly with 75% Ar / 25% CO₂ gas at ~25–30 A per mm of thickness.'
    },
    stainless: {
      name: '304 Stainless',
      meltC: 1450,
      baseMpa: 515,
      cond: 0.72,
      plateTop: '#475569',
      plateBot: '#334155',
      idealGas: ['argon'],
      note: 'Stainless retains heat longer; use 100% Argon and steady travel speed to avoid chromium carbide sensitization.'
    },
    aluminum: {
      name: '6061 Aluminum',
      meltC: 660,
      baseMpa: 310,
      cond: 2.35,
      plateTop: '#64748b',
      plateBot: '#475569',
      idealGas: ['argon'],
      note: 'Aluminum conducts heat 3x faster than steel! High amperage + 100% Argon is required to break through the oxide layer.'
    },
    titanium: {
      name: 'Grade-5 Titanium',
      meltC: 1668,
      baseMpa: 950,
      cond: 0.55,
      plateTop: '#52525b',
      plateBot: '#3f3f46',
      idealGas: ['argon'],
      note: 'Titanium requires 100% Argon shielding! Any oxygen contact turns the bead chalky white and brittle.'
    }
  };

  const JOBS = [
    {
      desc: '<strong>Job 1 (Structural Steel):</strong> Weld ≥ 75% of the Mild Steel seam and pass the Hydraulic Pull Test (≥ 320 MPa).',
      setup() {
        wlSetProcess('MIG');
        document.getElementById('wl-metal-select').value = 'mild_steel';
        state.metalKey = 'mild_steel';
        wlSetGas('c25');
        wlResetPlate();
      },
      check(res) {
        return res && res.passed && state.metalKey === 'mild_steel' && res.achievedMpa >= 320;
      }
    },
    {
      desc: '<strong>Job 2 (Aerospace Titanium):</strong> Switch to <strong>TIG</strong> + <strong>Grade-5 Titanium</strong> + <strong>100% Argon</strong> and certify at ≥ 760 MPa with 0% oxidation!',
      setup() {
        wlSetProcess('TIG');
        document.getElementById('wl-metal-select').value = 'titanium';
        state.metalKey = 'titanium';
        wlSetGas('argon');
        wlResetPlate();
      },
      check(res) {
        return res && res.passed && state.metalKey === 'titanium' && res.achievedMpa >= 760;
      }
    },
    {
      desc: '<strong>Job 3 (Stick Field Repair &amp; Slag Chipping):</strong> Weld with <strong>Stick (SMAW)</strong>, click <strong>⛏️ Chip Slag</strong> to remove flux, and pass at ≥ 310 MPa!',
      setup() {
        wlSetProcess('STICK');
        document.getElementById('wl-metal-select').value = 'mild_steel';
        state.metalKey = 'mild_steel';
        wlSetGas('none');
        wlResetPlate();
      },
      check(res) {
        const remainingSlag = state.cells.filter((c) => c.hasSlag).length;
        return res && res.passed && state.process === 'STICK' && remainingSlag === 0;
      }
    },
    {
      desc: '<strong>Job 4 (6061 Aluminum Heat Sink):</strong> Switch to <strong>6061 Aluminum</strong>, boost current ≥ 220 A to overcome rapid heat conduction, and pass ≥ 245 MPa!',
      setup() {
        wlSetProcess('TIG');
        document.getElementById('wl-metal-select').value = 'aluminum';
        state.metalKey = 'aluminum';
        wlSetGas('argon');
        wlResetPlate();
      },
      check(res) {
        return res && res.passed && state.metalKey === 'aluminum' && res.achievedMpa >= 245;
      }
    },
    {
      desc: '<strong>Job 5 (Precision Laser + Flush Grind):</strong> Weld with <strong>Laser</strong>, smooth the crown with <strong>✨ Grind</strong>, and certify at ≥ 420 MPa on 304 Stainless!',
      setup() {
        wlSetProcess('LASER');
        document.getElementById('wl-metal-select').value = 'stainless';
        state.metalKey = 'stainless';
        wlResetPlate();
      },
      check(res) {
        const groundCount = state.cells.filter((c) => c.groundSmooth).length;
        return res && res.passed && state.process === 'LASER' && groundCount > 40;
      }
    }
  ];

  const SEAM_START_X = 100;
  const SEAM_END_X = 740;
  const SEAM_Y = 225;
  const NUM_CELLS = 128;

  const state = {
    jobIdx: 0,
    completedJobs: new Set(),
    audioOn: true,
    audioCtx: null,
    lastAudioTime: 0,
    process: 'MIG',
    joint: 'butt',
    metalKey: 'mild_steel',
    gas: 'c25',
    amps: 165,
    volts: 21.5,
    wireSpeed: 7.5,
    thicknessMm: 6,
    isWelding: false,
    torchX: 220,
    torchY: SEAM_Y,
    prevTorchX: 220,
    time: 0,
    cells: [],
    sparks: [],
    stressResult: null,
    bendAngle: 0,
    ndtScanX: null,
    ndtScore: null
  };

  function playShopSound(freq, duration = 0.05, type = 'sawtooth', vol = 0.03) {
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

  window.wlToggleAudio = function() {
    state.audioOn = !state.audioOn;
    const btn = document.getElementById('wl-audio-btn');
    btn.textContent = state.audioOn ? '🔊 Audio: ON' : '🔇 Audio: OFF';
    btn.classList.toggle('active', state.audioOn);
  };

  function initCells() {
    state.cells = [];
    for (let i = 0; i < NUM_CELLS; i++) {
      state.cells.push({
        x: SEAM_START_X + i * 5,
        deposited: 0,
        tempC: 25,
        penetration: 0,
        porosity: 0,
        oxidized: false,
        hasSlag: false,
        groundSmooth: false
      });
    }
    state.stressResult = null;
    state.bendAngle = 0;
    state.ndtScanX = null;
    state.ndtScore = null;
  }

  window.wlSelectJob = function(idx) {
    state.jobIdx = idx;
    document.querySelectorAll('[data-wljob]').forEach((b) => {
      b.classList.toggle('active', Number(b.getAttribute('data-wljob')) === idx);
    });
    const j = JOBS[idx];
    document.getElementById('wl-job-desc').innerHTML = j.desc;
    j.setup();
    updateJobStatusUI();
  };

  function updateJobStatusUI() {
    const done = state.completedJobs.has(state.jobIdx);
    const el = document.getElementById('wl-job-status');
    el.textContent = done
      ? `✅ JOB ${state.jobIdx + 1} CERTIFIED (${state.completedJobs.size}/5)`
      : `JOB ${state.jobIdx + 1}/5 (${state.completedJobs.size} DONE)`;
    el.className = `font-mono-tech text-[10px] font-bold ${done ? 'text-emerald-300' : 'text-amber-300'}`;
  }

  window.wlSetProcess = function(proc) {
    state.process = proc;
    document.querySelectorAll('[data-wlproc]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-wlproc') === proc);
    });
    document.getElementById('wl-proc-badge').textContent =
      proc === 'MIG' ? 'MIG (GMAW)' : proc === 'TIG' ? 'TIG (GTAW)' : proc === 'STICK' ? 'STICK (SMAW)' : 'LASER BEAM';
  };

  window.wlSetJoint = function(joint) {
    state.joint = joint;
    document.querySelectorAll('[data-wljoint]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-wljoint') === joint);
    });
  };

  window.wlSetGas = function(gas) {
    state.gas = gas;
    document.querySelectorAll('[data-wlgas]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-wlgas') === gas);
    });
  };

  document.getElementById('wl-metal-select').addEventListener('change', (e) => {
    state.metalKey = e.target.value;
    const m = METALS[state.metalKey];
    document.getElementById('wl-melt-lbl').textContent = `Melt: ${m.meltC.toLocaleString()}°C`;
    document.getElementById('wl-edu-note').textContent = m.note;
  });

  function syncSliders() {
    state.amps = Number(document.getElementById('wl-amps').value);
    state.volts = Number(document.getElementById('wl-volts').value);
    state.wireSpeed = Number(document.getElementById('wl-wire').value);
    state.thicknessMm = Number(document.getElementById('wl-thick').value);

    document.getElementById('wl-amps-val').textContent = `${state.amps} A`;
    document.getElementById('wl-volts-val').textContent = `${state.volts.toFixed(1)} V`;
    document.getElementById('wl-wire-val').textContent = `${state.wireSpeed.toFixed(1)} m/min`;
    document.getElementById('wl-thick-val').textContent = `${state.thicknessMm.toFixed(1)} mm`;

    const kjPerMm = ((state.amps * state.volts * 0.8) / 1000 / 4.2).toFixed(2);
    document.getElementById('wl-heat-input').textContent = `${kjPerMm} kJ/mm`;
  }

  ['wl-amps', 'wl-volts', 'wl-wire', 'wl-thick'].forEach((id) => {
    document.getElementById(id).addEventListener('input', syncSliders);
  });

  window.wlChipSlag = function() {
    let chipped = 0;
    for (const c of state.cells) {
      if (c.hasSlag) {
        c.hasSlag = false;
        chipped++;
        state.sparks.push({
          x: c.x,
          y: SEAM_Y,
          vx: (Math.random() - 0.5) * 140,
          vy: -60 - Math.random() * 110,
          life: 0.35
        });
      }
    }
    playShopSound(920, 0.08, 'square', 0.04);
    document.getElementById('wl-edu-note').textContent =
      chipped > 0
        ? `Chipping hammer & wire brush removed ${chipped} segments of flux slag, exposing clean metallic ripples underneath!`
        : 'No flux slag crust present on the seam.';
  };

  window.wlGrindClean = function() {
    for (const c of state.cells) {
      if (c.deposited > 0.2) {
        c.hasSlag = false;
        c.groundSmooth = true;
        c.deposited = Math.min(0.85, c.deposited);
      }
    }
    playShopSound(420, 0.22, 'sawtooth', 0.045);
    document.getElementById('wl-edu-note').textContent =
      'Flap-disc angle grinder dressed the weld crown flush for ultrasonic inspection!';
  };

  window.wlRunUltrasonic = function() {
    state.ndtScanX = SEAM_START_X;
    let flaws = 0;
    let welded = 0;
    for (const c of state.cells) {
      if (c.deposited >= 0.35) {
        welded++;
        if (c.porosity > 0.25 || c.penetration < 0.55 || c.penetration > 1.2 || c.hasSlag) {
          flaws++;
        }
      }
    }
    if (welded === 0) {
      document.getElementById('wl-edu-note').textContent = 'Deposit a weld bead first before sweeping the Ultrasonic NDT transducer.';
      return;
    }
    const flawPct = Math.round((flaws / welded) * 100);
    state.ndtScore = flawPct;
    const ndtEl = document.getElementById('wl-hud-ndt');
    if (flawPct <= 8) {
      ndtEl.textContent = `CLEAN (${flawPct}%)`;
      ndtEl.className = 'text-xs font-bold text-emerald-300';
      document.getElementById('wl-edu-note').textContent =
        `Ultrasonic Phased-Array NDT Scan passed! Only ${flawPct}% minor acoustic reflections detected.`;
    } else {
      ndtEl.textContent = `⚠️ ${flawPct}% VOIDS`;
      ndtEl.className = 'text-xs font-bold text-rose-400';
      document.getElementById('wl-edu-note').textContent =
        `Ultrasonic NDT detected ${flawPct}% internal defects (porosity, slag inclusions, or shallow fusion)!`;
    }
    playShopSound(1480, 0.12, 'sine', 0.04);
  };

  window.wlResetPlate = function() {
    initCells();
    document.getElementById('wl-hud-mpa').textContent = '-- MPa';
    document.getElementById('wl-hud-ndt').textContent = 'Unscanned';
    document.getElementById('wl-hud-ndt').className = 'text-xs font-bold text-cyan-300';
    document.getElementById('wl-grade-badge').textContent = 'READY • HOLD CLICK ON SEAM TO WELD';
    document.getElementById('wl-grade-badge').className =
      'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-700/70 font-bold';
  };

  window.wlRunStressTest = function() {
    const metal = METALS[state.metalKey];
    let weldedCount = 0;
    let totalPen = 0;
    let totalPorosity = 0;
    let burnThroughs = 0;
    let slagCount = 0;

    for (const c of state.cells) {
      if (c.deposited >= 0.35) {
        weldedCount++;
        totalPen += Math.min(1.0, c.penetration);
        totalPorosity += c.porosity;
        if (c.penetration > 1.25) burnThroughs++;
        if (c.hasSlag) slagCount++;
      }
    }

    const coverage = weldedCount / NUM_CELLS;
    if (coverage < 0.15) {
      document.getElementById('wl-edu-note').textContent =
        'Weld at least 20% of the seam before running the hydraulic tensile & bend test!';
      return;
    }

    const avgPen = totalPen / Math.max(1, weldedCount);
    const avgPor = totalPorosity / Math.max(1, weldedCount);

    let qualityFactor = coverage * (0.45 + 0.55 * avgPen) * (1 - avgPor * 0.65);
    qualityFactor -= (burnThroughs / NUM_CELLS) * 0.6;
    qualityFactor -= (slagCount / NUM_CELLS) * 0.25;
    qualityFactor = Math.max(0.08, Math.min(1.08, qualityFactor));

    const achievedMpa = Math.round(metal.baseMpa * qualityFactor);
    const passed = qualityFactor >= 0.78;

    state.stressResult = {
      passed,
      achievedMpa,
      coverage: Math.round(coverage * 100),
      avgPor: Math.round(avgPor * 100),
      burnThroughs
    };
    state.bendAngle = passed ? 0.22 : 0.45;

    document.getElementById('wl-hud-mpa').textContent = `${achievedMpa} MPa`;
    const badge = document.getElementById('wl-grade-badge');
    if (passed) {
      badge.textContent = `✅ AWS D1.1 PASS • ${achievedMpa} MPa`;
      badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/70 font-bold';
      document.getElementById('wl-edu-note').textContent =
        `Passed! Joint held ${achievedMpa} MPa (${Math.round(qualityFactor * 100)}% of base ${metal.name} yield strength).`;
      playShopSound(880, 0.16, 'triangle', 0.05);
    } else {
      badge.textContent = `❌ JOINT FRACTURED AT ${achievedMpa} MPa`;
      badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-700/70 font-bold';
      document.getElementById('wl-edu-note').textContent =
        `Joint fractured at ${achievedMpa} MPa! Coverage: ${Math.round(coverage * 100)}%, Porosity: ${Math.round(avgPor * 100)}%, Unchipped Slag: ${slagCount}.`;
      playShopSound(160, 0.2, 'sawtooth', 0.05);
    }

    const job = JOBS[state.jobIdx];
    if (job && job.check(state.stressResult)) {
      state.completedJobs.add(state.jobIdx);
      updateJobStatusUI();
    }
  };

  // Pointer Events
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.torchX = (e.clientX - rect.left) * (W / rect.width);
    state.torchY = (e.clientY - rect.top) * (H / rect.height);
    state.prevTorchX = state.torchX;
    state.isWelding = true;
    state.stressResult = null;
    state.bendAngle = 0;
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.torchX = (e.clientX - rect.left) * (W / rect.width);
    state.torchY = (e.clientY - rect.top) * (H / rect.height);
  });

  window.addEventListener('mouseup', () => {
    state.isWelding = false;
  });

  function stepSimulation(dt) {
    state.time += dt;
    const metal = METALS[state.metalKey];
    const powerWatts = state.amps * state.volts;
    state.prevTorchX = state.torchX;

    if (state.ndtScanX !== null) {
      state.ndtScanX += dt * 380;
      if (state.ndtScanX > SEAM_END_X) state.ndtScanX = null;
    }

    if (state.isWelding && Math.abs(state.torchY - SEAM_Y) < 42) {
      if (state.time - state.lastAudioTime > 0.06) {
        state.lastAudioTime = state.time;
        playShopSound(state.process === 'TIG' ? 240 : 120 + Math.random() * 50, 0.065, 'sawtooth', 0.025);
      }

      const hasValidGas =
        state.process === 'STICK' ||
        state.process === 'LASER' ||
        metal.idealGas.includes(state.gas);

      const idealWatts = state.thicknessMm * 480 * Math.sqrt(metal.cond);
      const heatRatio = powerWatts / idealWatts;

      for (const c of state.cells) {
        const dist = Math.abs(c.x - state.torchX);
        const radius = state.process === 'LASER' ? 8 : 16;
        if (dist <= radius) {
          const falloff = 1 - dist / radius;
          const fillRate =
            state.process === 'TIG' || state.process === 'LASER'
              ? 1.85
              : 0.7 + (state.wireSpeed / 16) * 2.2;

          c.deposited = Math.min(1.0, c.deposited + dt * fillRate * falloff * 2.4);
          c.tempC = Math.min(3400, c.tempC + dt * 6200 * falloff * heatRatio);
          c.penetration = Math.min(1.45, c.penetration + dt * 1.45 * heatRatio * falloff);
          c.groundSmooth = false;

          if (state.process === 'STICK') c.hasSlag = true;

          if (!hasValidGas) {
            c.porosity = Math.min(1.0, c.porosity + dt * 1.9 * falloff);
            if (state.metalKey === 'titanium') c.oxidized = true;
          }
        }
      }

      const sparkCount = state.process === 'STICK' ? 7 : state.process === 'MIG' ? 5 : 2;
      for (let i = 0; i < sparkCount; i++) {
        const ang = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
        const spd = 90 + Math.random() * 260;
        state.sparks.push({
          x: state.torchX + (Math.random() - 0.5) * 6,
          y: SEAM_Y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.35 + Math.random() * 0.45
        });
      }
    }

    let maxPoolTemp = 25;
    let weldedCells = 0;
    let avgPen = 0;

    for (const c of state.cells) {
      if (c.tempC > 25) {
        c.tempC = Math.max(25, c.tempC - dt * 360 * metal.cond);
      }
      if (c.tempC > maxPoolTemp) maxPoolTemp = c.tempC;
      if (c.deposited >= 0.35) {
        weldedCells++;
        avgPen += c.penetration;
      }
    }

    document.getElementById('wl-hud-temp').textContent = `${Math.round(maxPoolTemp).toLocaleString()} °C`;
    document.getElementById('wl-hud-cov').textContent = `${Math.round((weldedCells / NUM_CELLS) * 100)}%`;

    if (weldedCells > 0) {
      const p = avgPen / weldedCells;
      const penEl = document.getElementById('wl-hud-pen');
      if (p > 1.2) {
        penEl.textContent = 'Burn-Through!';
        penEl.className = 'text-xs font-bold text-rose-400';
      } else if (p < 0.55) {
        penEl.textContent = 'Shallow (Cold)';
        penEl.className = 'text-xs font-bold text-amber-300';
      } else {
        penEl.textContent = 'Full Fusion';
        penEl.className = 'text-xs font-bold text-emerald-300';
      }
    }

    for (let i = state.sparks.length - 1; i >= 0; i--) {
      const s = state.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 420 * dt;
      s.life -= dt;
      if (s.life <= 0) state.sparks.splice(i, 1);
    }
  }

  function renderCanvas() {
    ctx.fillStyle = '#04060b';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(30, 41, 59, 0.32)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 35) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 35) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    const metal = METALS[state.metalKey];

    // 1. TOP VIEW: WORKPIECE PLATES & WELD BEAD
    ctx.save();
    if (state.bendAngle > 0) {
      ctx.translate(W * 0.5, SEAM_Y);
      ctx.rotate(Math.sin(state.time * 18) * 0.015);
      ctx.translate(-W * 0.5, -SEAM_Y);
    }

    ctx.fillStyle = metal.plateTop;
    ctx.fillRect(85, 86, 670, 134);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.strokeRect(85, 86, 670, 134);

    const lowerY = state.joint === 'lap' ? 221 : 229;
    ctx.fillStyle = metal.plateBot;
    ctx.fillRect(85, lowerY, 670, 134);
    ctx.strokeStyle = '#475569';
    ctx.strokeRect(85, lowerY, 670, 134);

    // Copper Ground Clamp
    ctx.fillStyle = '#d97706';
    ctx.fillRect(718, 344, 44, 22);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '800 8px "JetBrains Mono", monospace';
    ctx.fillText('GND', 731, 358);

    // Joint Root Gap
    ctx.strokeStyle = '#020408';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(SEAM_START_X, SEAM_Y);
    ctx.lineTo(SEAM_END_X, SEAM_Y);
    ctx.stroke();

    // Heat-Affected Zone & Solidified Bead
    for (let i = 0; i < state.cells.length; i++) {
      const c = state.cells[i];
      if (c.deposited <= 0.05 && c.tempC < 120) continue;

      if (c.deposited > 0.2) {
        const hazGrad = ctx.createLinearGradient(0, SEAM_Y - 26, 0, SEAM_Y + 26);
        hazGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        hazGrad.addColorStop(0.28, 'rgba(139, 92, 246, 0.22)');
        hazGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.3)');
        hazGrad.addColorStop(0.72, 'rgba(139, 92, 246, 0.22)');
        hazGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = hazGrad;
        ctx.fillRect(c.x - 2, SEAM_Y - 26, 6, 52);
      }

      if (c.penetration > 1.25) {
        ctx.fillStyle = '#020408';
        ctx.beginPath(); ctx.arc(c.x, SEAM_Y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#f97316'; ctx.lineWidth = 1.5; ctx.stroke();
        continue;
      }

      if (c.deposited > 0.08) {
        const radius = 5 + c.deposited * 5.5;
        let beadColor = c.oxidized ? '#e2e8f0' : c.groundSmooth ? '#cbd5e1' : '#94a3b8';
        if (c.tempC > 1200) beadColor = '#fef08a';
        else if (c.tempC > 750) beadColor = '#fb923c';
        else if (c.tempC > 380) beadColor = '#dc2626';
        else if (c.hasSlag) beadColor = '#27272a'; // Dark flux slag crust

        ctx.fillStyle = beadColor;
        ctx.beginPath(); ctx.arc(c.x, SEAM_Y, radius, 0, Math.PI * 2); ctx.fill();

        if (!c.groundSmooth && !c.hasSlag) {
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(c.x, SEAM_Y, radius, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();
        }

        if (c.porosity > 0.35 && i % 2 === 0) {
          ctx.fillStyle = '#090d16';
          ctx.beginPath();
          ctx.arc(c.x, SEAM_Y + ((i % 3) - 1) * 3, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Active Ultrasonic NDT Laser Sweep Beam
    if (state.ndtScanX !== null) {
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(state.ndtScanX, SEAM_Y - 36);
      ctx.lineTo(state.ndtScanX, SEAM_Y + 36);
      ctx.stroke();
    }
    ctx.restore();

    // 2. BOTTOM LEFT: CROSS-SECTION FUSION X-RAY VIEW
    const xRayY = 386;
    const xRayH = 126;
    ctx.fillStyle = '#070c17';
    ctx.fillRect(85, xRayY, 440, xRayH);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(85, xRayY, 440, xRayH);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 9px "JetBrains Mono", monospace';
    ctx.fillText(`FUSION X-RAY (${state.thicknessMm} mm PLATE)`, 96, xRayY + 16);

    const plateTopY = xRayY + 36;
    const plateH = Math.min(64, 24 + state.thicknessMm * 2.4);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(96, plateTopY, 418, plateH);

    for (let i = 0; i < state.cells.length; i++) {
      const c = state.cells[i];
      if (c.deposited <= 0.1) continue;
      const sx = 96 + (i / NUM_CELLS) * 418;
      const penDepth = Math.min(plateH + 10, c.penetration * plateH * 0.85);
      ctx.fillStyle = c.penetration > 1.25 ? '#ef4444' : c.porosity > 0.4 || c.hasSlag ? '#f59e0b' : '#38bdf8';
      ctx.fillRect(sx, plateTopY - 3, 4, penDepth);
    }

    // 3. BOTTOM RIGHT: ULTRASONIC NDT A-SCAN OSCILLOSCOPE
    const ndtX = 532;
    const ndtW = 223;
    ctx.fillStyle = '#050c12';
    ctx.fillRect(ndtX, xRayY, ndtW, xRayH);
    ctx.strokeStyle = '#0891b2';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ndtX, xRayY, ndtW, xRayH);

    ctx.fillStyle = '#67e8f9';
    ctx.font = '800 9px "JetBrains Mono", monospace';
    ctx.fillText('ULTRASONIC A-SCAN', ndtX + 10, xRayY + 16);

    const baseLineY = xRayY + xRayH - 22;
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < NUM_CELLS; i++) {
      const c = state.cells[i];
      const px = ndtX + 10 + (i / NUM_CELLS) * (ndtW - 20);
      let echo = Math.random() * 4;
      if (c.deposited >= 0.35) {
        if (c.porosity > 0.25 || c.hasSlag || c.penetration > 1.2) echo = 54 + Math.random() * 14;
        else if (c.penetration < 0.55) echo = 34 + Math.random() * 10;
        else echo = 8 + Math.random() * 4;
      }
      const py = baseLineY - echo;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // 4. WELDING TORCH & PLASMA ARC
    if (state.isWelding) {
      if (state.gas !== 'none') {
        const gasGrad = ctx.createRadialGradient(state.torchX, state.torchY, 4, state.torchX, state.torchY, 34);
        gasGrad.addColorStop(0, state.gas === 'argon' ? 'rgba(168, 85, 247, 0.35)' : 'rgba(56, 189, 248, 0.3)');
        gasGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gasGrad;
        ctx.beginPath(); ctx.arc(state.torchX, state.torchY, 34, 0, Math.PI * 2); ctx.fill();
      }

      const arcGrad = ctx.createRadialGradient(state.torchX, state.torchY, 1, state.torchX, state.torchY, 22);
      arcGrad.addColorStop(0, '#ffffff');
      arcGrad.addColorStop(0.35, state.process === 'LASER' ? '#f43f5e' : '#38bdf8');
      arcGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = arcGrad;
      ctx.beginPath(); ctx.arc(state.torchX, state.torchY, 22, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = '#fde047';
    for (const s of state.sparks) {
      ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
    }

    ctx.save();
    ctx.translate(state.torchX, state.torchY);
    ctx.rotate(-0.45);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(-7, -48, 14, 34);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-4, -14, 8, 10);
    ctx.restore();
  }

  let lastTs = performance.now();
  function loop(now) {
    if (!document.getElementById('weldingCanvas')) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    stepSimulation(dt);
    renderCanvas();
    window.__weldingLabRafId = requestAnimationFrame(loop);
  }

  initCells();
  syncSliders();
  updateJobStatusUI();
  window.__weldingLabRafId = requestAnimationFrame(loop);
}

window.WeldingLab = {
  mount: mountWeldingLab
};