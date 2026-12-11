// Interactive Harmonic, Coupled & Electronic Oscillator Simulator
// File: edu Games/oscillator_lab.js

function mountOscillatorLab(targetOrId = document.body) {
  const container =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId)
      : targetOrId || document.body;
  if (!container) return;

  if (window.__oscLabRafId) {
    cancelAnimationFrame(window.__oscLabRafId);
    window.__oscLabRafId = null;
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

  if (!document.getElementById('osc-lab-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'osc-lab-styles';
    styleEl.textContent = `
      .osc-lab-root {
        background-color: #090d16;
        color: #e2e8f0;
        font-family: 'Inter', sans-serif;
        border-radius: 12px;
        border: 1px solid #253040;
        overflow: hidden;
      }
      .osc-lab-root * {
        box-sizing: border-box;
        user-select: none;
      }
      .osc-lab-root .font-mono-tech {
        font-family: 'JetBrains Mono', monospace;
        font-variant-numeric: tabular-nums;
      }
      .osc-lab-root .panel-bezel {
        background: linear-gradient(145deg, #131b27 0%, #0d131c 100%);
        border: 1px solid #263244;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 6px 18px rgba(0, 0, 0, 0.55);
        border-radius: 10px;
      }
      .osc-lab-root .mode-btn {
        background: linear-gradient(180deg, #1e293b 0%, #131b26 100%);
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 8px;
        transition: all 0.14s ease;
      }
      .osc-lab-root .mode-btn:hover {
        border-color: #64748b;
        color: #ffffff;
      }
      .osc-lab-root .mode-btn.active-mode {
        background: linear-gradient(180deg, #7c3aed 0%, #5b21b6 100%);
        border-color: #c4b5fd;
        color: #ffffff;
        box-shadow: 0 0 14px rgba(139, 92, 246, 0.45);
      }
      .osc-lab-root .preset-btn {
        background: #162030;
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 6px;
        transition: all 0.12s ease;
      }
      .osc-lab-root .preset-btn:hover {
        border-color: #38bdf8;
        color: #ffffff;
      }
      .osc-lab-root input[type="range"].osc-slider {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 7px;
        background: #070b11;
        border: 1px solid #2a3647;
        border-radius: 5px;
        outline: none;
      }
      .osc-lab-root input[type="range"].osc-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 16px;
        height: 16px;
        border-radius: 4px;
        background: #a78bfa;
        border: 1px solid #ede9fe;
        cursor: pointer;
      }
    `;
    document.head.appendChild(styleEl);
  }

  container.innerHTML = `
<div class="osc-lab-root flex flex-col">
  <!-- TOP BAR -->
  <header class="bg-[#0c111b] border-b border-[#253040] px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
    <div class="flex items-center gap-2.5">
      <div class="w-3 h-3 rounded-full bg-violet-400 shadow-[0_0_10px_#a78bfa]"></div>
      <h1 class="text-xs sm:text-sm font-extrabold tracking-wider uppercase text-slate-100">
        HARMONIC, COUPLED &amp; ELECTRONIC OSCILLATOR LAB
      </h1>
      <span id="osc-regime-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-violet-950 text-violet-200 border border-violet-700/70">
        UNDERDAMPED (ζ = 0.04)
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <button onclick="applyOscPreset('resonance')" class="preset-btn px-2 py-1 text-[11px] font-medium cursor-pointer">Resonance Peak</button>
      <button onclick="applyOscPreset('critical')" class="preset-btn px-2 py-1 text-[11px] font-medium cursor-pointer">Critical Damping</button>
      <button onclick="applyOscPreset('beats')" class="preset-btn px-2 py-1 text-[11px] font-medium cursor-pointer">Coupled Beats</button>
      <button onclick="applyOscPreset('pluck')" class="preset-btn px-2 py-1 text-[11px] font-medium text-emerald-300 cursor-pointer">Impulse Pluck</button>
      <div class="h-4 w-[1px] bg-slate-700 mx-0.5"></div>
      <button id="btn-osc-pause" onclick="toggleOscPause()" class="preset-btn px-2.5 py-1 text-[11px] font-mono-tech font-bold text-amber-300 cursor-pointer">PAUSE</button>
      <button onclick="resetOscState()" class="preset-btn px-2 py-1 text-[11px] font-mono-tech text-sky-300 cursor-pointer">RESET</button>
    </div>
  </header>

  <!-- MAIN WORKSPACE -->
  <div class="p-2.5 grid grid-cols-1 xl:grid-cols-12 gap-2.5">

    <!-- LEFT CONTROLS (4 cols) -->
    <div class="xl:col-span-4 flex flex-col gap-2.5">

      <!-- 1. OSCILLATOR SYSTEM SELECTOR -->
      <section class="panel-bezel p-2.5">
        <div class="text-[11px] font-bold uppercase tracking-wider text-violet-400 mb-1.5">
          1. Select Oscillator System
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          <button id="osc-mode-spring" onclick="setOscMode('spring')" class="mode-btn active-mode p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🌀 Mass-Spring</div>
            <div class="text-[9px] opacity-85 mt-0.5">Driven &amp; damped SHO</div>
          </button>

          <button id="osc-mode-pendulum" onclick="setOscMode('pendulum')" class="mode-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🕰️ Pendulum</div>
            <div class="text-[9px] opacity-85 mt-0.5">Nonlinear θ(t) swing</div>
          </button>

          <button id="osc-mode-coupled" onclick="setOscMode('coupled')" class="mode-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🔗 Coupled Twin</div>
            <div class="text-[9px] opacity-85 mt-0.5">Normal modes &amp; beats</div>
          </button>

          <button id="osc-mode-rlc" onclick="setOscMode('rlc')" class="mode-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">⚡ RLC / Wave Synth</div>
            <div class="text-[9px] opacity-85 mt-0.5">LC tank &amp; signal shapes</div>
          </button>
        </div>
      </section>

      <!-- 2. TUNABLE PARAMETERS -->
      <section class="panel-bezel p-2.5 space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-sky-400">2. Physical &amp; Signal Controls</span>
          <span class="text-[10px] font-mono-tech text-slate-400">Drag mass on canvas!</span>
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span id="lbl-param-1-name" class="text-slate-300">Mass / Inductance (m)</span>
            <span id="lbl-param-1-val" class="font-mono-tech text-violet-300">1.50 kg</span>
          </div>
          <input id="slider-osc-p1" type="range" min="0.4" max="5.0" step="0.1" value="1.5" class="osc-slider" />
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span id="lbl-param-2-name" class="text-slate-300">Spring Constant (k)</span>
            <span id="lbl-param-2-val" class="font-mono-tech text-sky-300">24.0 N/m</span>
          </div>
          <input id="slider-osc-p2" type="range" min="4" max="80" step="1" value="24" class="osc-slider" />
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span id="lbl-param-3-name" class="text-slate-300">Damping Coefficient (c)</span>
            <span id="lbl-param-3-val" class="font-mono-tech text-amber-300">0.35 N·s/m</span>
          </div>
          <input id="slider-osc-p3" type="range" min="0" max="12" step="0.05" value="0.35" class="osc-slider" />
        </div>

        <div class="pt-1.5 border-t border-slate-800">
          <div class="flex justify-between text-[11px] mb-0.5">
            <span class="text-slate-300">External Driver Force (F₀)</span>
            <span id="lbl-osc-drive-amp" class="font-mono-tech text-emerald-300">0.0 N</span>
          </div>
          <input id="slider-osc-drive-amp" type="range" min="0" max="25" step="0.5" value="0" class="osc-slider" />
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span class="text-slate-300">Driver Frequency (f_drive)</span>
            <span id="lbl-osc-drive-freq" class="font-mono-tech text-emerald-300">0.64 Hz</span>
          </div>
          <input id="slider-osc-drive-freq" type="range" min="0.1" max="2.5" step="0.01" value="0.64" class="osc-slider" />
        </div>

        <div id="rlc-wave-bar" class="hidden pt-1.5 border-t border-slate-800">
          <div class="text-[10px] font-bold uppercase text-slate-400 mb-1">Synthesizer Waveform</div>
          <div class="grid grid-cols-4 gap-1">
            <button onclick="setOscWaveform('sine')" id="wave-sine" class="preset-btn py-1 text-[10px] font-mono-tech border-violet-400 text-violet-200 cursor-pointer">SINE</button>
            <button onclick="setOscWaveform('square')" id="wave-square" class="preset-btn py-1 text-[10px] font-mono-tech cursor-pointer">SQUARE</button>
            <button onclick="setOscWaveform('triangle')" id="wave-triangle" class="preset-btn py-1 text-[10px] font-mono-tech cursor-pointer">TRI</button>
            <button onclick="setOscWaveform('sawtooth')" id="wave-sawtooth" class="preset-btn py-1 text-[10px] font-mono-tech cursor-pointer">SAW</button>
          </div>
        </div>
      </section>

      <!-- 3. LIVE TELEMETRY READOUTS -->
      <section class="panel-bezel p-2.5">
        <div class="text-[11px] font-bold uppercase tracking-wider text-emerald-400 mb-1.5">
          3. Harmonic Telemetry &amp; Energy
        </div>
        <div class="bg-[#06090f] border border-slate-800 rounded p-2 font-mono-tech text-[11px] grid grid-cols-2 gap-2">
          <div>
            <div class="text-[9px] text-slate-400">NATURAL FREQ (f₀)</div>
            <div id="tel-osc-f0" class="text-violet-300 font-bold">0.637 Hz</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">PERIOD (T = 1/f₀)</div>
            <div id="tel-osc-period" class="text-sky-300 font-bold">1.571 s</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">ANGULAR VEL (ω₀)</div>
            <div id="tel-osc-omega" class="text-emerald-300 font-bold">4.00 rad/s</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">QUALITY FACTOR (Q)</div>
            <div id="tel-osc-q" class="text-amber-300 font-bold">17.1</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">DISPLACEMENT x(t)</div>
            <div id="tel-osc-x" class="text-slate-100 font-bold">+0.00 m</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">TOTAL ENERGY (E)</div>
            <div id="tel-osc-energy" class="text-rose-300 font-bold">0.00 J</div>
          </div>
        </div>
      </section>
    </div>

    <!-- RIGHT VISUALIZATION & OSCILLOSCOPE (8 cols) -->
    <div class="xl:col-span-8 panel-bezel p-2 flex flex-col">
      <div class="flex flex-wrap items-center justify-between gap-2 px-1 pb-1.5 border-b border-slate-800">
        <div class="flex items-center gap-2">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-200">Live Rig, Oscilloscope Trace &amp; Phase Portrait</span>
        </div>
        <div class="flex items-center gap-3 text-[10px] font-mono-tech">
          <span class="text-violet-300">■ Position x(t)</span>
          <span class="text-sky-300">■ Velocity v(t)</span>
          <span class="text-emerald-300">■ Driver</span>
        </div>
      </div>

      <div class="relative w-full bg-[#05080e] rounded-lg mt-1.5 overflow-hidden border border-slate-800" style="aspect-ratio: 16 / 10;">
        <canvas id="oscLabCanvas" width="820" height="512" class="w-full h-full block cursor-grab"></canvas>
      </div>
    </div>

  </div>
</div>
`;

  // Initialize simulation directly (no nested <script> string injection needed!)
  const canvas = document.getElementById('oscLabCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const state = {
    mode: 'spring',
    waveform: 'sine',
    paused: false,
    time: 0,
    p1: 1.5,
    p2: 24.0,
    p3: 0.35,
    driveAmp: 0.0,
    driveFreq: 0.64,
    x: 1.15,
    v: 0.0,
    x2: 0.0,
    v2: 0.0,
    history: [],
    maxHistory: 320,
    dragging: false
  };

  const p1Slider = document.getElementById('slider-osc-p1');
  const p2Slider = document.getElementById('slider-osc-p2');
  const p3Slider = document.getElementById('slider-osc-p3');
  const dAmpSlider = document.getElementById('slider-osc-drive-amp');
  const dFreqSlider = document.getElementById('slider-osc-drive-freq');

  function updateControlLabels() {
    const p1Name = document.getElementById('lbl-param-1-name');
    const p1Val = document.getElementById('lbl-param-1-val');
    const p2Name = document.getElementById('lbl-param-2-name');
    const p2Val = document.getElementById('lbl-param-2-val');
    const p3Name = document.getElementById('lbl-param-3-name');
    const p3Val = document.getElementById('lbl-param-3-val');

    if (state.mode === 'pendulum') {
      p1Name.textContent = 'Pendulum Length (L)';
      p1Val.textContent = state.p1.toFixed(2) + ' m';
      p2Name.textContent = 'Gravity Field (g)';
      p2Val.textContent = (state.p2 * 0.4).toFixed(2) + ' m/s²';
      p3Name.textContent = 'Air Drag Damping';
      p3Val.textContent = state.p3.toFixed(2);
    } else if (state.mode === 'rlc') {
      p1Name.textContent = 'Inductance (L)';
      p1Val.textContent = state.p1.toFixed(2) + ' H';
      p2Name.textContent = 'Inv. Capacitance (1/C)';
      p2Val.textContent = state.p2.toFixed(1) + ' F⁻¹';
      p3Name.textContent = 'Resistance (R)';
      p3Val.textContent = state.p3.toFixed(2) + ' Ω';
    } else {
      p1Name.textContent = 'Oscillator Mass (m)';
      p1Val.textContent = state.p1.toFixed(2) + ' kg';
      p2Name.textContent = 'Spring Constant (k)';
      p2Val.textContent = state.p2.toFixed(1) + ' N/m';
      p3Name.textContent = 'Damping Coeff (c)';
      p3Val.textContent = state.p3.toFixed(2) + ' N·s/m';
    }

    document.getElementById('lbl-osc-drive-amp').textContent = state.driveAmp.toFixed(1) + (state.mode === 'rlc' ? ' V' : ' N');
    document.getElementById('lbl-osc-drive-freq').textContent = state.driveFreq.toFixed(2) + ' Hz';
  }

  p1Slider.addEventListener('input', (e) => { state.p1 = parseFloat(e.target.value); updateControlLabels(); });
  p2Slider.addEventListener('input', (e) => { state.p2 = parseFloat(e.target.value); updateControlLabels(); });
  p3Slider.addEventListener('input', (e) => { state.p3 = parseFloat(e.target.value); updateControlLabels(); });
  dAmpSlider.addEventListener('input', (e) => { state.driveAmp = parseFloat(e.target.value); updateControlLabels(); });
  dFreqSlider.addEventListener('input', (e) => { state.driveFreq = parseFloat(e.target.value); updateControlLabels(); });

  window.setOscMode = function(mode) {
    state.mode = mode;
    document.querySelectorAll('.osc-lab-root .mode-btn').forEach((b) => b.classList.remove('active-mode'));
    const btn = document.getElementById('osc-mode-' + mode);
    if (btn) btn.classList.add('active-mode');

    const waveBar = document.getElementById('rlc-wave-bar');
    if (waveBar) waveBar.classList.toggle('hidden', mode !== 'rlc');

    window.resetOscState();
    updateControlLabels();
  };

  window.setOscWaveform = function(wf) {
    state.waveform = wf;
    ['sine', 'square', 'triangle', 'sawtooth'].forEach((w) => {
      const el = document.getElementById('wave-' + w);
      if (el) {
        el.classList.toggle('border-violet-400', w === wf);
        el.classList.toggle('text-violet-200', w === wf);
      }
    });
  };

  window.toggleOscPause = function() {
    state.paused = !state.paused;
    const btn = document.getElementById('btn-osc-pause');
    btn.textContent = state.paused ? 'RESUME' : 'PAUSE';
  };

  window.resetOscState = function() {
    state.time = 0;
    state.history = [];
    if (state.mode === 'coupled') {
      state.x = 1.1;
      state.v = 0;
      state.x2 = 0.0;
      state.v2 = 0;
    } else {
      state.x = 1.15;
      state.v = 0;
      state.x2 = 0;
      state.v2 = 0;
    }
  };

  window.applyOscPreset = function(preset) {
    if (preset === 'resonance') {
      window.setOscMode('spring');
      state.p1 = 1.5;
      state.p2 = 24.0;
      state.p3 = 0.25;
      const f0 = Math.sqrt(state.p2 / state.p1) / (2 * Math.PI);
      state.driveAmp = 8.5;
      state.driveFreq = parseFloat(f0.toFixed(2));
      state.x = 0.05;
      state.v = 0;
    } else if (preset === 'critical') {
      window.setOscMode('spring');
      state.p1 = 1.5;
      state.p2 = 24.0;
      state.p3 = parseFloat((2 * Math.sqrt(state.p1 * state.p2)).toFixed(2));
      state.driveAmp = 0;
      state.x = 1.35;
      state.v = 0;
    } else if (preset === 'beats') {
      window.setOscMode('coupled');
      state.p1 = 1.4;
      state.p2 = 28.0;
      state.p3 = 0.05;
      state.driveAmp = 0;
      state.x = 1.25;
      state.v = 0;
      state.x2 = 0.0;
      state.v2 = 0;
    } else if (preset === 'pluck') {
      state.x = 1.35;
      state.v = 1.2;
      if (state.mode === 'coupled') {
        state.x2 = -0.6;
        state.v2 = 0;
      }
    }

    p1Slider.value = state.p1;
    p2Slider.value = state.p2;
    p3Slider.value = Math.min(12, state.p3);
    dAmpSlider.value = state.driveAmp;
    dFreqSlider.value = state.driveFreq;
    updateControlLabels();
  };

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (cx - rect.left) * (W / rect.width),
      y: (cy - rect.top) * (H / rect.height)
    };
  }

  canvas.addEventListener('mousedown', (e) => {
    const pos = getPos(e);
    if (pos.y < 235) {
      state.dragging = true;
      canvas.style.cursor = 'grabbing';
      applyDragDisplacement(pos);
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (!state.dragging) return;
    applyDragDisplacement(getPos(e));
  });

  window.addEventListener('mouseup', () => {
    if (state.dragging) {
      state.dragging = false;
      canvas.style.cursor = 'grab';
    }
  });

  function applyDragDisplacement(pos) {
    state.v = 0;
    if (state.mode === 'pendulum') {
      const pivotX = W * 0.5;
      const pivotY = 38;
      const angle = Math.atan2(pos.x - pivotX, pos.y - pivotY);
      state.x = Math.max(-1.45, Math.min(1.45, angle));
    } else if (state.mode === 'coupled') {
      if (pos.x < W * 0.5) {
        state.x = Math.max(-1.4, Math.min(1.4, (pos.x - W * 0.34) / 95));
        state.v = 0;
      } else {
        state.x2 = Math.max(-1.4, Math.min(1.4, (pos.x - W * 0.66) / 95));
        state.v2 = 0;
      }
    } else {
      state.x = Math.max(-1.45, Math.min(1.45, (pos.x - W * 0.52) / 145));
    }
  }

  function evalDriverSignal(t) {
    if (state.driveAmp <= 0.001) return 0;
    const phase = (t * state.driveFreq) % 1;
    if (state.mode === 'rlc') {
      if (state.waveform === 'square') return state.driveAmp * (phase < 0.5 ? 1 : -1);
      if (state.waveform === 'triangle') return state.driveAmp * (4 * Math.abs(phase - 0.5) - 1);
      if (state.waveform === 'sawtooth') return state.driveAmp * (2 * phase - 1);
    }
    return state.driveAmp * Math.sin(2 * Math.PI * state.driveFreq * t);
  }

  function stepPhysics(dt) {
    if (state.dragging) return;

    const subSteps = 8;
    const h = dt / subSteps;

    for (let s = 0; s < subSteps; s++) {
      state.time += h;
      const Fdrive = evalDriverSignal(state.time);

      if (state.mode === 'pendulum') {
        const L = Math.max(0.35, state.p1);
        const g = Math.max(1.0, state.p2 * 0.4);
        const c = state.p3 * 0.25;
        const alpha = -(g / L) * Math.sin(state.x) - c * state.v + (Fdrive / (L * 8.0));
        state.v += alpha * h;
        state.x += state.v * h;
      } else if (state.mode === 'coupled') {
        const m = state.p1;
        const k = state.p2;
        const kCoupling = state.p2 * 0.32;
        const c = state.p3;

        const a1 = (-k * state.x - kCoupling * (state.x - state.x2) - c * state.v + Fdrive) / m;
        const a2 = (-k * state.x2 - kCoupling * (state.x2 - state.x) - c * state.v2) / m;

        state.v += a1 * h;
        state.v2 += a2 * h;
        state.x += state.v * h;
        state.x2 += state.v2 * h;
      } else {
        const m = state.p1;
        const k = state.p2;
        const c = state.p3;
        const a = (-k * state.x - c * state.v + Fdrive) / m;
        state.v += a * h;
        state.x += state.v * h;
      }
    }

    state.x = Math.max(-1.85, Math.min(1.85, state.x));
    state.x2 = Math.max(-1.85, Math.min(1.85, state.x2));

    state.history.push({
      t: state.time,
      x: state.x,
      x2: state.x2,
      v: state.v,
      drive: evalDriverSignal(state.time) / 14.0
    });
    if (state.history.length > state.maxHistory) {
      state.history.shift();
    }
  }

  function updateTelemetry() {
    let omega0 = 0;
    let zeta = 0;
    let energy = 0;

    if (state.mode === 'pendulum') {
      const L = Math.max(0.35, state.p1);
      const g = Math.max(1.0, state.p2 * 0.4);
      omega0 = Math.sqrt(g / L);
      zeta = (state.p3 * 0.25) / (2 * omega0);
      energy = 0.5 * L * L * state.v * state.v + g * L * (1 - Math.cos(state.x));
    } else {
      omega0 = Math.sqrt(state.p2 / state.p1);
      const cCrit = 2 * Math.sqrt(state.p1 * state.p2);
      zeta = state.p3 / cCrit;
      energy = 0.5 * state.p1 * state.v * state.v + 0.5 * state.p2 * state.x * state.x;
      if (state.mode === 'coupled') {
        energy += 0.5 * state.p1 * state.v2 * state.v2 + 0.5 * state.p2 * state.x2 * state.x2;
      }
    }

    const f0 = omega0 / (2 * Math.PI);
    const period = f0 > 0.001 ? 1 / f0 : 0;
    const qFactor = zeta > 0.005 ? (1 / (2 * zeta)).toFixed(1) : '∞';

    document.getElementById('tel-osc-f0').textContent = f0.toFixed(3) + ' Hz';
    document.getElementById('tel-osc-period').textContent = period.toFixed(3) + ' s';
    document.getElementById('tel-osc-omega').textContent = omega0.toFixed(2) + ' rad/s';
    document.getElementById('tel-osc-q').textContent = qFactor;
    document.getElementById('tel-osc-x').textContent =
      (state.x >= 0 ? '+' : '') + state.x.toFixed(2) + (state.mode === 'pendulum' ? ' rad' : state.mode === 'rlc' ? ' C' : ' m');
    document.getElementById('tel-osc-energy').textContent = energy.toFixed(2) + (state.mode === 'rlc' ? ' mJ' : ' J');

    const badge = document.getElementById('osc-regime-badge');
    if (badge) {
      if (zeta < 0.005) {
        badge.textContent = 'UNDAMPED HARMONIC (ζ = 0.00)';
        badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/70';
      } else if (zeta < 0.98) {
        badge.textContent = `UNDERDAMPED (ζ = ${zeta.toFixed(2)})`;
        badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-violet-950 text-violet-200 border border-violet-700/70';
      } else if (zeta <= 1.04) {
        badge.textContent = `CRITICALLY DAMPED (ζ = ${zeta.toFixed(2)})`;
        badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-sky-950 text-sky-200 border border-sky-700/70';
      } else {
        badge.textContent = `OVERDAMPED (ζ = ${zeta.toFixed(2)})`;
        badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-200 border border-amber-700/70';
      }
    }
  }

  function drawCoilSpring(x1, y1, x2, y2, coils = 14, width = 14, color = '#94a3b8') {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 10) return;
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;

    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const lead = 14;
    ctx.lineTo(x1 + ux * lead, y1 + uy * lead);

    const span = len - lead * 2;
    for (let i = 0; i <= coils; i++) {
      const t = i / coils;
      const along = lead + t * span;
      const offset = i === 0 || i === coils ? 0 : (i % 2 === 0 ? width : -width);
      ctx.lineTo(x1 + ux * along + nx * offset, y1 + uy * along + ny * offset);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function renderMechanicalRig() {
    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, W, 232);

    ctx.strokeStyle = 'rgba(30, 41, 59, 0.45)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, 232);
      ctx.stroke();
    }

    if (state.mode === 'pendulum') {
      const pivotX = W * 0.5;
      const pivotY = 32;
      const rodLen = 95 + state.p1 * 18;
      const bobX = pivotX + Math.sin(state.x) * rodLen;
      const bobY = pivotY + Math.cos(state.x) * rodLen;

      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(pivotX, pivotY + rodLen + 25);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#334155';
      ctx.fillRect(pivotX - 36, pivotY - 8, 72, 10);

      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(bobX, bobY);
      ctx.stroke();

      ctx.fillStyle = '#8b5cf6';
      ctx.strokeStyle = '#ddd6fe';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bobX, bobY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('θ', bobX, bobY + 3);
    } else if (state.mode === 'coupled') {
      const yMid = 122;
      const leftAnchor = 70;
      const rightAnchor = W - 70;
      const eq1 = W * 0.35;
      const eq2 = W * 0.65;
      const m1X = eq1 + state.x * 75;
      const m2X = eq2 + state.x2 * 75;

      ctx.fillStyle = '#334155';
      ctx.fillRect(leftAnchor - 12, yMid - 42, 12, 84);
      ctx.fillRect(rightAnchor, yMid - 42, 12, 84);

      drawCoilSpring(leftAnchor, yMid, m1X - 22, yMid, 12, 11, '#38bdf8');
      drawCoilSpring(m1X + 22, yMid, m2X - 22, yMid, 10, 9, '#f59e0b');
      drawCoilSpring(m2X + 22, yMid, rightAnchor, yMid, 12, 11, '#38bdf8');

      ctx.fillStyle = '#7c3aed';
      ctx.strokeStyle = '#ddd6fe';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(m1X - 22, yMid - 22, 44, 44, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('M1', m1X, yMid + 4);

      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = '#bae6fd';
      ctx.beginPath();
      ctx.roundRect(m2X - 22, yMid - 22, 44, 44, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillText('M2', m2X, yMid + 4);
    } else if (state.mode === 'rlc') {
      const cx = W * 0.5;
      const cy = 118;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 210, cy - 62, 420, 124);

      drawCoilSpring(cx - 75, cy - 62, cx + 75, cy - 62, 10, 12, '#a78bfa');
      ctx.fillStyle = '#c4b5fd';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`L = ${state.p1.toFixed(1)}H`, cx, cy - 82);

      ctx.fillStyle = '#080c14';
      ctx.fillRect(cx + 190, cy - 16, 40, 32);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx + 192, cy - 12);
      ctx.lineTo(cx + 228, cy - 12);
      ctx.moveTo(cx + 192, cy + 12);
      ctx.lineTo(cx + 228, cy + 12);
      ctx.stroke();

      const qNorm = Math.max(-1, Math.min(1, state.x / 1.3));
      ctx.fillStyle = qNorm >= 0 ? 'rgba(56, 189, 248, 0.7)' : 'rgba(244, 63, 94, 0.7)';
      ctx.fillRect(cx + 196, cy - 8, 28, 16);

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx - 210, cy, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText('~AC', cx - 210, cy + 4);

      const dotX = cx + state.v * 22;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(Math.max(cx - 180, Math.min(cx + 180, dotX)), cy - 62, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const wallX = 95;
      const eqX = W * 0.54;
      const yMid = 118;
      const massX = eqX + state.x * 145;

      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(eqX, 34);
      ctx.lineTo(eqX, 202);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#64748b';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('x = 0 (EQUILIBRIUM)', eqX, 26);

      ctx.fillStyle = '#334155';
      ctx.fillRect(wallX - 16, yMid - 55, 16, 110);
      ctx.fillRect(wallX - 16, yMid + 34, W - wallX - 40, 6);

      drawCoilSpring(wallX, yMid, massX - 28, yMid, 16, 15, '#a78bfa');

      const blockSize = 46 + state.p1 * 3.5;
      ctx.fillStyle = '#6d28d9';
      ctx.strokeStyle = '#ddd6fe';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(massX - blockSize / 2, yMid + 34 - blockSize, blockSize, blockSize, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${state.p1.toFixed(1)}kg`, massX, yMid + 38 - blockSize / 2);
    }
  }

  function renderOscilloscopeAndPhase() {
    const topY = 236;
    const scopeW = W * 0.64;
    const phaseX = scopeW + 8;
    const phaseW = W - phaseX - 4;
    const panelH = H - topY - 4;

    ctx.fillStyle = '#060a12';
    ctx.fillRect(4, topY, scopeW - 8, panelH);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(4, topY, scopeW - 8, panelH);

    const midY = topY + panelH * 0.5;
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(4, midY);
    ctx.lineTo(scopeW - 4, midY);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('OSCILLOSCOPE: x(t) & v(t)', 12, topY + 15);

    if (state.history.length > 1) {
      const stepX = (scopeW - 24) / state.maxHistory;

      if (state.driveAmp > 0.05) {
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < state.history.length; i++) {
          const px = 12 + i * stepX;
          const py = midY - state.history[i].drive * (panelH * 0.35);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < state.history.length; i++) {
        const px = 12 + i * stepX;
        const py = midY - (state.history[i].v / 6.0) * (panelH * 0.38);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      if (state.mode === 'coupled') {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < state.history.length; i++) {
          const px = 12 + i * stepX;
          const py = midY - (state.history[i].x2 / 1.6) * (panelH * 0.4);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < state.history.length; i++) {
        const px = 12 + i * stepX;
        const py = midY - (state.history[i].x / 1.6) * (panelH * 0.4);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    ctx.fillStyle = '#060a12';
    ctx.fillRect(phaseX, topY, phaseW, panelH);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(phaseX, topY, phaseW, panelH);

    const pCx = phaseX + phaseW * 0.5;
    const pCy = topY + panelH * 0.5;

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
    ctx.beginPath();
    ctx.moveTo(phaseX, pCy);
    ctx.lineTo(phaseX + phaseW, pCy);
    ctx.moveTo(pCx, topY);
    ctx.lineTo(pCx, topY + panelH);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('PHASE SPACE (x vs v)', phaseX + 10, topY + 15);

    if (state.history.length > 1) {
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.75)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < state.history.length; i++) {
        const pt = state.history[i];
        const sx = pCx + (pt.x / 1.65) * (phaseW * 0.42);
        const sy = pCy - (pt.v / 6.5) * (panelH * 0.42);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      const last = state.history[state.history.length - 1];
      const lx = pCx + (last.x / 1.65) * (phaseW * 0.42);
      const ly = pCy - (last.v / 6.5) * (panelH * 0.42);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop() {
    if (!document.getElementById('oscLabCanvas')) return;
    if (!state.paused) {
      stepPhysics(1 / 60);
    }
    updateTelemetry();
    ctx.clearRect(0, 0, W, H);
    renderMechanicalRig();
    renderOscilloscopeAndPhase();
    window.__oscLabRafId = requestAnimationFrame(loop);
  }

  updateControlLabels();
  window.__oscLabRafId = requestAnimationFrame(loop);
}

window.OscillatorLab = {
  mount: mountOscillatorLab
};