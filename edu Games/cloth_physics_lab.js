// Interactive Verlet Cloth, Tearing & Thermal Combustion Simulator
// File: edu Games/cloth_physics_lab.js

function mountClothPhysicsLab(targetOrId = document.body) {
  const container =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId)
      : targetOrId || document.body;
  if (!container) return;

  if (window.__clothLabRafId) {
    cancelAnimationFrame(window.__clothLabRafId);
    window.__clothLabRafId = null;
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

  if (!document.getElementById('cloth-lab-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'cloth-lab-styles';
    styleEl.textContent = `
      .cloth-lab-root {
        background-color: #090d16;
        color: #e2e8f0;
        font-family: 'Inter', sans-serif;
        border-radius: 12px;
        border: 1px solid #253040;
        overflow: hidden;
      }
      .cloth-lab-root * {
        box-sizing: border-box;
        user-select: none;
      }
      .cloth-lab-root .font-mono-tech {
        font-family: 'JetBrains Mono', monospace;
        font-variant-numeric: tabular-nums;
      }
      .cloth-lab-root .panel-bezel {
        background: linear-gradient(145deg, #131b27 0%, #0d131c 100%);
        border: 1px solid #263244;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 6px 18px rgba(0, 0, 0, 0.55);
        border-radius: 10px;
      }
      .cloth-lab-root .tool-btn {
        background: linear-gradient(180deg, #1e293b 0%, #131b26 100%);
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 8px;
        transition: all 0.14s ease;
      }
      .cloth-lab-root .tool-btn:hover {
        border-color: #64748b;
        color: #ffffff;
      }
      .cloth-lab-root .tool-btn.active-tool {
        background: linear-gradient(180deg, #e11d48 0%, #9f1239 100%);
        border-color: #fda4af;
        color: #ffffff;
        box-shadow: 0 0 14px rgba(244, 63, 94, 0.45);
      }
      .cloth-lab-root .preset-btn {
        background: #162030;
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 6px;
        transition: all 0.12s ease;
      }
      .cloth-lab-root .preset-btn:hover {
        border-color: #fb7185;
        color: #ffffff;
      }
      .cloth-lab-root input[type="range"].cloth-slider {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 7px;
        background: #070b11;
        border: 1px solid #2a3647;
        border-radius: 5px;
        outline: none;
      }
      .cloth-lab-root input[type="range"].cloth-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 16px;
        height: 16px;
        border-radius: 4px;
        background: #fb7185;
        border: 1px solid #ffe4e6;
        cursor: pointer;
      }
    `;
    document.head.appendChild(styleEl);
  }

  container.innerHTML = `
<div class="cloth-lab-root flex flex-col">
  <!-- TOP BAR -->
  <header class="bg-[#0c111b] border-b border-[#253040] px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <div class="w-3 h-3 rounded-full bg-rose-400 shadow-[0_0_10px_#fb7185]"></div>
      <h1 class="text-xs sm:text-sm font-extrabold tracking-wider uppercase text-slate-100">
        VERLET CLOTH, TENSILE TEARING &amp; COMBUSTION LAB
      </h1>
      <span id="cloth-status-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-rose-950 text-rose-200 border border-rose-700/70">
        INTACT MESH
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <button onclick="applyClothPreset('curtain')" class="preset-btn px-2 py-1 text-[11px] font-medium cursor-pointer">Curtain</button>
      <button onclick="applyClothPreset('hammock')" class="preset-btn px-2 py-1 text-[11px] font-medium cursor-pointer">Bridge / Hammock</button>
      <button onclick="applyClothPreset('flag')" class="preset-btn px-2 py-1 text-[11px] font-medium text-sky-300 cursor-pointer">Windy Flag</button>
      <button onclick="dropClothSheet()" class="preset-btn px-2 py-1 text-[11px] font-medium text-amber-300 cursor-pointer">Release Pins</button>
      <div class="h-4 w-[1px] bg-slate-700 mx-0.5"></div>
      <button id="btn-cloth-pause" onclick="toggleClothPause()" class="preset-btn px-2.5 py-1 text-[11px] font-mono-tech font-bold text-amber-300 cursor-pointer">PAUSE</button>
      <button onclick="resetClothMesh()" class="preset-btn px-2 py-1 text-[11px] font-mono-tech text-sky-300 cursor-pointer">RESET</button>
    </div>
  </header>

  <!-- MAIN WORKSPACE -->
  <div class="p-2.5 grid grid-cols-1 xl:grid-cols-12 gap-2.5">

    <!-- LEFT CONTROLS (4 cols) -->
    <div class="xl:col-span-4 flex flex-col gap-2.5">

      <!-- 1. INTERACTIVE TOOL SELECTOR -->
      <section class="panel-bezel p-2.5">
        <div class="text-[11px] font-bold uppercase tracking-wider text-rose-400 mb-1.5">
          1. Select Canvas Interaction Tool
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          <button id="cloth-tool-drag" onclick="setClothTool('drag')" class="tool-btn active-tool p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">✋ Drag &amp; Pull</div>
            <div class="text-[9px] opacity-85 mt-0.5">Stretch &amp; fling fabric</div>
          </button>

          <button id="cloth-tool-torch" onclick="setClothTool('torch')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🔥 Plasma Torch</div>
            <div class="text-[9px] opacity-85 mt-0.5">Ignite &amp; spread fire</div>
          </button>

          <button id="cloth-tool-cut" onclick="setClothTool('cut')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">✂️ Slice / Tear</div>
            <div class="text-[9px] opacity-85 mt-0.5">Sever tensile fibers</div>
          </button>

          <button id="cloth-tool-water" onclick="setClothTool('water')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">💧 Water Spray</div>
            <div class="text-[9px] opacity-85 mt-0.5">Extinguish &amp; soak cloth</div>
          </button>
        </div>
        <div class="mt-1.5">
          <button id="cloth-tool-pin" onclick="setClothTool('pin')" class="tool-btn w-full py-1.5 px-2 text-left cursor-pointer flex items-center justify-between">
            <span class="text-xs font-bold">📌 Toggle Anchor Pin</span>
            <span class="text-[9px] opacity-80">Click any node to lock/unlock</span>
          </button>
        </div>
      </section>

      <!-- 2. MATERIAL & ENVIRONMENT PARAMETERS -->
      <section class="panel-bezel p-2.5 space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-sky-400">2. Material &amp; Forces</span>
          <select id="sel-cloth-material" class="bg-[#080c14] border border-slate-700 text-slate-200 text-[11px] rounded px-1.5 py-0.5 font-mono-tech">
            <option value="cotton">Woven Cotton</option>
            <option value="silk">Light Silk</option>
            <option value="denim">Heavy Denim</option>
            <option value="kevlar">Aramid / Kevlar</option>
          </select>
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span class="text-slate-300">Wind Tunnel Crossflow</span>
            <span id="lbl-cloth-wind" class="font-mono-tech text-sky-300">0.0 m/s</span>
          </div>
          <input id="slider-cloth-wind" type="range" min="-18" max="18" step="0.5" value="0" class="cloth-slider" />
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span class="text-slate-300">Gravity Acceleration (g)</span>
            <span id="lbl-cloth-grav" class="font-mono-tech text-violet-300">9.8 m/s²</span>
          </div>
          <input id="slider-cloth-grav" type="range" min="0" max="24" step="0.5" value="9.8" class="cloth-slider" />
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span class="text-slate-300">Tensile Tear Threshold</span>
            <span id="lbl-cloth-tear" class="font-mono-tech text-amber-300">3.4x Stretch</span>
          </div>
          <input id="slider-cloth-tear" type="range" min="1.6" max="6.5" step="0.1" value="3.4" class="cloth-slider" />
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span class="text-slate-300">Brush / Tool Radius</span>
            <span id="lbl-cloth-radius" class="font-mono-tech text-rose-300">28 px</span>
          </div>
          <input id="slider-cloth-radius" type="range" min="12" max="60" step="2" value="28" class="cloth-slider" />
        </div>

        <div class="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-800">
          <button onclick="igniteBottomEdge()" class="preset-btn py-1 text-[10px] font-mono-tech text-orange-300 cursor-pointer">🔥 Ignite Bottom Hem</button>
          <button onclick="douseAllWater()" class="preset-btn py-1 text-[10px] font-mono-tech text-cyan-300 cursor-pointer">💦 Douse Entire Mesh</button>
        </div>
      </section>

      <!-- 3. LIVE STRUCTURAL & THERMAL TELEMETRY -->
      <section class="panel-bezel p-2.5">
        <div class="text-[11px] font-bold uppercase tracking-wider text-emerald-400 mb-1.5">
          3. Structural &amp; Combustion Telemetry
        </div>
        <div class="bg-[#06090f] border border-slate-800 rounded p-2 font-mono-tech text-[11px] grid grid-cols-2 gap-2">
          <div>
            <div class="text-[9px] text-slate-400">INTACT FIBERS</div>
            <div id="tel-cloth-links" class="text-emerald-300 font-bold">100%</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">BURNING NODES</div>
            <div id="tel-cloth-fire" class="text-orange-300 font-bold">0</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">PEAK FABRIC TEMP</div>
            <div id="tel-cloth-temp" class="text-rose-300 font-bold">295 K</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">AVG MOISTURE</div>
            <div id="tel-cloth-wet" class="text-sky-300 font-bold">0%</div>
          </div>
        </div>
      </section>
    </div>

    <!-- RIGHT INTERACTIVE CANVAS (8 cols) -->
    <div class="xl:col-span-8 panel-bezel p-2 flex flex-col">
      <div class="flex flex-wrap items-center justify-between gap-2 px-1 pb-1.5 border-b border-slate-800">
        <span id="cloth-canvas-hint" class="text-xs font-bold uppercase tracking-wider text-slate-200">
          Active Tool: Drag &amp; Pull — Click &amp; drag on the cloth mesh
        </span>
        <div class="flex items-center gap-3 text-[10px] font-mono-tech">
          <span class="text-slate-300">■ Fabric</span>
          <span class="text-sky-400">■ Wet</span>
          <span class="text-orange-400">■ Burning</span>
          <span class="text-amber-300">● Anchor Pin</span>
        </div>
      </div>

      <div class="relative w-full bg-[#05080e] rounded-lg mt-1.5 overflow-hidden border border-slate-800" style="aspect-ratio: 16 / 10;">
        <canvas id="clothLabCanvas" width="820" height="512" class="w-full h-full block cursor-crosshair"></canvas>
      </div>
    </div>

  </div>
</div>
`;

  const canvas = document.getElementById('clothLabCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const MATERIALS = {
    cotton: { name: 'Cotton', color: [226, 232, 240], damping: 0.988, mass: 1.0, burnRate: 0.36, spreadChance: 0.14, igniteTemp: 480 },
    silk:   { name: 'Silk',   color: [244, 114, 182], damping: 0.982, mass: 0.65, burnRate: 0.58, spreadChance: 0.22, igniteTemp: 430 },
    denim:  { name: 'Denim',  color: [59, 130, 246],  damping: 0.991, mass: 1.55, burnRate: 0.20, spreadChance: 0.08, igniteTemp: 540 },
    kevlar: { name: 'Kevlar', color: [234, 179, 8],   damping: 0.992, mass: 1.35, burnRate: 0.04, spreadChance: 0.01, igniteTemp: 820 }
  };

  const COLS = 34;
  const ROWS = 20;
  const SPACING = 16;

  const state = {
    tool: 'drag',
    material: 'cotton',
    preset: 'curtain',
    paused: false,
    wind: 0,
    gravity: 9.8,
    tearRatio: 3.4,
    brushRadius: 28,
    points: [],
    links: [],
    initialLinkCount: 0,
    embers: [],
    droplets: [],
    mouse: { x: -200, y: -200, prevX: -200, prevY: -200, down: false, draggedPoint: null },
    time: 0
  };

  function buildMesh() {
    state.points = [];
    state.links = [];
    state.embers = [];
    state.droplets = [];

    const startX = (W - (COLS - 1) * SPACING) * 0.5;
    const startY = 44;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = startX + c * SPACING;
        const y = startY + r * SPACING;
        let pinned = false;

        if (state.preset === 'curtain') {
          pinned = r === 0 && (c % 4 === 0 || c === COLS - 1);
        } else if (state.preset === 'hammock') {
          pinned = r === 0 && (c === 0 || c === COLS - 1);
        } else if (state.preset === 'flag') {
          pinned = c === 0 && (r % 3 === 0 || r === ROWS - 1);
        }

        state.points.push({
          x,
          y,
          oldX: x,
          oldY: y,
          pinned,
          temp: 295,
          onFire: false,
          char: 0,      // 0 = fresh, 1 = ash/destroyed
          wetness: 0    // 0 = dry, 1 = soaked
        });
      }
    }

    const idx = (r, c) => r * COLS + c;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (c < COLS - 1) {
          state.links.push({ p1: idx(r, c), p2: idx(r, c + 1), len: SPACING, active: true });
        }
        if (r < ROWS - 1) {
          state.links.push({ p1: idx(r, c), p2: idx(r + 1, c), len: SPACING, active: true });
        }
      }
    }
    state.initialLinkCount = state.links.length;
  }

  // UI Control Bindings
  const windSlider = document.getElementById('slider-cloth-wind');
  const gravSlider = document.getElementById('slider-cloth-grav');
  const tearSlider = document.getElementById('slider-cloth-tear');
  const radSlider = document.getElementById('slider-cloth-radius');
  const matSelect = document.getElementById('sel-cloth-material');

  windSlider.addEventListener('input', (e) => {
    state.wind = parseFloat(e.target.value);
    document.getElementById('lbl-cloth-wind').textContent = state.wind.toFixed(1) + ' m/s';
  });
  gravSlider.addEventListener('input', (e) => {
    state.gravity = parseFloat(e.target.value);
    document.getElementById('lbl-cloth-grav').textContent = state.gravity.toFixed(1) + ' m/s²';
  });
  tearSlider.addEventListener('input', (e) => {
    state.tearRatio = parseFloat(e.target.value);
    document.getElementById('lbl-cloth-tear').textContent = state.tearRatio.toFixed(1) + 'x Stretch';
  });
  radSlider.addEventListener('input', (e) => {
    state.brushRadius = parseFloat(e.target.value);
    document.getElementById('lbl-cloth-radius').textContent = state.brushRadius + ' px';
  });
  matSelect.addEventListener('change', (e) => {
    state.material = e.target.value;
  });

  window.setClothTool = function(tool) {
    state.tool = tool;
    document.querySelectorAll('.cloth-lab-root .tool-btn').forEach((b) => b.classList.remove('active-tool'));
    const btn = document.getElementById('cloth-tool-' + tool);
    if (btn) btn.classList.add('active-tool');

    const hints = {
      drag: 'Active Tool: Drag & Pull — Grab and stretch fabric nodes',
      torch: 'Active Tool: Plasma Torch — Hold click to heat & ignite cloth fibers',
      cut: 'Active Tool: Slice / Tear — Swipe across links to cut fabric apart',
      water: 'Active Tool: Water Spray — Cool hot fibers & extinguish flames',
      pin: 'Active Tool: Toggle Anchor Pin — Click any node to pin or release it'
    };
    document.getElementById('cloth-canvas-hint').textContent = hints[tool] || '';
  };

  window.applyClothPreset = function(preset) {
    state.preset = preset;
    if (preset === 'flag') {
      state.wind = 11.5;
      windSlider.value = 11.5;
      document.getElementById('lbl-cloth-wind').textContent = '11.5 m/s';
    }
    buildMesh();
  };

  window.dropClothSheet = function() {
    for (const p of state.points) p.pinned = false;
  };

  window.toggleClothPause = function() {
    state.paused = !state.paused;
    document.getElementById('btn-cloth-pause').textContent = state.paused ? 'RESUME' : 'PAUSE';
  };

  window.resetClothMesh = function() {
    buildMesh();
  };

  window.igniteBottomEdge = function() {
    for (let c = 2; c < COLS - 2; c += 2) {
      const p = state.points[(ROWS - 1) * COLS + c];
      if (p) {
        p.wetness = 0;
        p.temp = 720;
        p.onFire = true;
      }
    }
  };

  window.douseAllWater = function() {
    for (const p of state.points) {
      p.onFire = false;
      p.temp = 292;
      p.wetness = 0.9;
    }
  };

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (cx - rect.left) * (W / rect.width),
      y: (cy - rect.top) * (H / rect.height)
    };
  }

  function findClosestPoint(x, y, maxDist) {
    let best = null;
    let bestD = maxDist;
    for (const p of state.points) {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  canvas.addEventListener('mousedown', (e) => {
    const pos = getCanvasPos(e);
    state.mouse.down = true;
    state.mouse.x = pos.x;
    state.mouse.y = pos.y;
    state.mouse.prevX = pos.x;
    state.mouse.prevY = pos.y;

    if (state.tool === 'drag') {
      state.mouse.draggedPoint = findClosestPoint(pos.x, pos.y, state.brushRadius + 12);
    } else if (state.tool === 'pin') {
      const pt = findClosestPoint(pos.x, pos.y, 24);
      if (pt) {
        pt.pinned = !pt.pinned;
        pt.oldX = pt.x;
        pt.oldY = pt.y;
      }
    }
  });

  window.addEventListener('mousemove', (e) => {
    const pos = getCanvasPos(e);
    state.mouse.prevX = state.mouse.x;
    state.mouse.prevY = state.mouse.y;
    state.mouse.x = pos.x;
    state.mouse.y = pos.y;
  });

  window.addEventListener('mouseup', () => {
    state.mouse.down = false;
    state.mouse.draggedPoint = null;
  });

  function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
    const ccw = (p1x, p1y, p2x, p2y, p3x, p3y) => (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
    return ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) &&
           ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy);
  }

  function applyBrushTools(dt) {
    if (!state.mouse.down) return;
    const mx = state.mouse.x;
    const my = state.mouse.y;
    const r = state.brushRadius;
    const mat = MATERIALS[state.material];

    if (state.tool === 'drag' && state.mouse.draggedPoint) {
      const dp = state.mouse.draggedPoint;
      dp.x = mx;
      dp.y = my;
      dp.oldX = mx - (mx - state.mouse.prevX) * 0.4;
      dp.oldY = my - (my - state.mouse.prevY) * 0.4;
    } else if (state.tool === 'cut') {
      for (const link of state.links) {
        if (!link.active) continue;
        const p1 = state.points[link.p1];
        const p2 = state.points[link.p2];
        const midX = (p1.x + p2.x) * 0.5;
        const midY = (p1.y + p2.y) * 0.5;
        if (
          Math.hypot(midX - mx, midY - my) < r * 0.7 ||
          segmentsIntersect(state.mouse.prevX, state.mouse.prevY, mx, my, p1.x, p1.y, p2.x, p2.y)
        ) {
          link.active = false;
        }
      }
    } else if (state.tool === 'torch') {
      for (const p of state.points) {
        const d = Math.hypot(p.x - mx, p.y - my);
        if (d < r) {
          const factor = 1 - d / r;
          if (p.wetness > 0) {
            p.wetness = Math.max(0, p.wetness - 2.4 * dt * factor);
          } else {
            p.temp += 950 * dt * factor;
            if (p.temp >= mat.igniteTemp && p.char < 0.95) {
              p.onFire = true;
            }
          }
        }
      }
      for (let i = 0; i < 3; i++) {
        state.embers.push({
          x: mx + (Math.random() - 0.5) * r * 0.6,
          y: my + (Math.random() - 0.5) * r * 0.6,
          vx: (Math.random() - 0.5) * 1.4,
          vy: -1.5 - Math.random() * 2.2,
          life: 1.0,
          size: 2 + Math.random() * 2.5
        });
      }
    } else if (state.tool === 'water') {
      for (const p of state.points) {
        const d = Math.hypot(p.x - mx, p.y - my);
        if (d < r * 1.2) {
          p.onFire = false;
          p.temp = Math.max(288, p.temp - 800 * dt);
          p.wetness = Math.min(1.0, p.wetness + 2.2 * dt);
        }
      }
      for (let i = 0; i < 4; i++) {
        state.droplets.push({
          x: mx + (Math.random() - 0.5) * r * 0.8,
          y: my + (Math.random() - 0.5) * r * 0.8,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 1.5 + Math.random() * 2.5,
          life: 1.0
        });
      }
    }
  }

  function stepPhysics(dt) {
    state.time += dt;
    const mat = MATERIALS[state.material];
    applyBrushTools(dt);

    // 1. Verlet Integration + Wind + Thermal Combustion
    const gust = state.wind * (0.85 + 0.35 * Math.sin(state.time * 3.1));

    for (const p of state.points) {
      if (!p.pinned && p !== state.mouse.draggedPoint) {
        const vx = (p.x - p.oldX) * mat.damping;
        const vy = (p.y - p.oldY) * mat.damping;
        p.oldX = p.x;
        p.oldY = p.y;

        const wetMassFactor = 1 + p.wetness * 0.55;
        const gravStep = (state.gravity * 0.042) * wetMassFactor;
        const windStep = (gust * 0.025) / (mat.mass * wetMassFactor);
        const updraft = p.onFire ? -0.14 : 0;

        p.x += vx + windStep;
        p.y += vy + gravStep + updraft;

        // Floor & wall collisions
        if (p.y > H - 10) {
          p.y = H - 10;
          p.oldX = p.x - vx * 0.6;
        }
        if (p.x < 10) p.x = 10;
        if (p.x > W - 10) p.x = W - 10;
      }

      // Evaporation & Combustion
      if (p.wetness > 0 && !p.onFire) {
        p.wetness = Math.max(0, p.wetness - 0.015 * dt);
      }

      if (p.onFire) {
        p.temp = Math.min(1150, p.temp + 220 * dt);
        p.char += mat.burnRate * dt;

        if (Math.random() < 0.28) {
          state.embers.push({
            x: p.x + (Math.random() - 0.5) * 6,
            y: p.y - 3,
            vx: gust * 0.08 + (Math.random() - 0.5) * 0.9,
            vy: -1.4 - Math.random() * 2.0,
            life: 1.0,
            size: 2.2 + Math.random() * 2.6
          });
        }

        if (p.char >= 1.0) {
          p.char = 1.0;
          p.onFire = false;
        }
      } else if (p.temp > 295) {
        p.temp = Math.max(295, p.temp - 45 * dt);
      }
    }

    // 2. Constraint Relaxation & Fire Propagation
    const iterations = 5;
    for (let iter = 0; iter < iterations; iter++) {
      for (const link of state.links) {
        if (!link.active) continue;
        const p1 = state.points[link.p1];
        const p2 = state.points[link.p2];

        // Snap burned-through fibers
        if (p1.char >= 0.96 || p2.char >= 0.96) {
          link.active = false;
          continue;
        }

        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dist = Math.hypot(dx, dy) || 0.001;

        // Weakened tear threshold when charred
        const charWeakness = 1 - Math.max(p1.char, p2.char) * 0.65;
        if (dist > link.len * state.tearRatio * charWeakness) {
          link.active = false;
          continue;
        }

        const diff = (link.len - dist) / dist;
        const offsetX = dx * diff * 0.5;
        const offsetY = dy * diff * 0.5;

        if (!p1.pinned && p1 !== state.mouse.draggedPoint) {
          p1.x -= offsetX;
          p1.y -= offsetY;
        }
        if (!p2.pinned && p2 !== state.mouse.draggedPoint) {
          p2.x += offsetX;
          p2.y += offsetY;
        }

        // Propagate fire across intact links on first iteration
        if (iter === 0) {
          if (p1.onFire && !p2.onFire && p2.char < 0.9 && Math.random() < mat.spreadChance * dt * 12) {
            if (p2.wetness > 0) p2.wetness = Math.max(0, p2.wetness - 0.15);
            else p2.onFire = true;
          }
          if (p2.onFire && !p1.onFire && p1.char < 0.9 && Math.random() < mat.spreadChance * dt * 12) {
            if (p1.wetness > 0) p1.wetness = Math.max(0, p1.wetness - 0.15);
            else p1.onFire = true;
          }
        }
      }
    }

    // 3. Update Embers & Water Droplets
    for (let i = state.embers.length - 1; i >= 0; i--) {
      const em = state.embers[i];
      em.x += em.vx;
      em.y += em.vy;
      em.life -= 0.032;
      if (em.life <= 0) state.embers.splice(i, 1);
    }

    for (let i = state.droplets.length - 1; i >= 0; i--) {
      const dr = state.droplets[i];
      dr.x += dr.vx;
      dr.y += dr.vy;
      dr.life -= 0.04;
      if (dr.life <= 0) state.droplets.splice(i, 1);
    }
  }

  function updateTelemetry() {
    let activeLinks = 0;
    for (const l of state.links) if (l.active) activeLinks++;

    let burningCount = 0;
    let peakTemp = 295;
    let totalWet = 0;

    for (const p of state.points) {
      if (p.onFire) burningCount++;
      if (p.temp > peakTemp) peakTemp = p.temp;
      totalWet += p.wetness;
    }

    const intactPct = Math.round((activeLinks / Math.max(1, state.initialLinkCount)) * 100);
    const avgWetPct = Math.round((totalWet / state.points.length) * 100);

    document.getElementById('tel-cloth-links').textContent = intactPct + '%';
    document.getElementById('tel-cloth-fire').textContent = burningCount;
    document.getElementById('tel-cloth-temp').textContent = Math.round(peakTemp) + ' K';
    document.getElementById('tel-cloth-wet').textContent = avgWetPct + '%';

    const badge = document.getElementById('cloth-status-badge');
    if (badge) {
      if (burningCount > 0) {
        badge.textContent = `COMBUSTION ACTIVE (${burningCount} NODES)`;
        badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-orange-950 text-orange-200 border border-orange-600';
      } else if (intactPct < 85) {
        badge.textContent = `TORN / DAMAGED (${intactPct}% INTACT)`;
        badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-200 border border-amber-700/70';
      } else {
        badge.textContent = 'INTACT MESH';
        badge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-rose-950 text-rose-200 border border-rose-700/70';
      }
    }
  }

  function render() {
    ctx.fillStyle = '#060a12';
    ctx.fillRect(0, 0, W, H);

    // Subtle background engineering grid
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, H);
      ctx.stroke();
    }
    for (let gy = 0; gy < H; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(W, gy);
      ctx.stroke();
    }

    const mat = MATERIALS[state.material];
    const [baseR, baseG, baseB] = mat.color;

    // Draw Cloth Links
    ctx.lineWidth = 2.0;
    for (const link of state.links) {
      if (!link.active) continue;
      const p1 = state.points[link.p1];
      const p2 = state.points[link.p2];

      const avgChar = (p1.char + p2.char) * 0.5;
      const avgWet = (p1.wetness + p2.wetness) * 0.5;
      const isBurning = p1.onFire || p2.onFire;

      if (isBurning) {
        ctx.strokeStyle = '#fb923c';
      } else {
        const shade = 1 - avgChar * 0.82;
        const wetTint = 1 - avgWet * 0.42;
        const r = Math.round(baseR * shade * wetTint);
        const g = Math.round(baseG * shade * wetTint);
        const b = Math.round(Math.min(255, baseB * shade + avgWet * 55));
        ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
      }

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    // Draw Anchor Pins & Glowing Fire Nodes
    for (const p of state.points) {
      if (p.pinned) {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.onFire) {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw Rising Embers & Flame Glow
    for (const em of state.embers) {
      ctx.fillStyle = em.life > 0.5 ? `rgba(251, 191, 36, ${em.life})` : `rgba(239, 68, 68, ${em.life})`;
      ctx.beginPath();
      ctx.arc(em.x, em.y, em.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Water Spray Droplets
    ctx.fillStyle = 'rgba(56, 189, 248, 0.8)';
    for (const dr of state.droplets) {
      ctx.beginPath();
      ctx.arc(dr.x, dr.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Tool Cursor Ring
    if (state.mouse.x > 0 && state.mouse.y > 0) {
      const ringColors = {
        drag: 'rgba(244, 63, 94, 0.65)',
        torch: 'rgba(249, 115, 22, 0.85)',
        cut: 'rgba(250, 204, 21, 0.85)',
        water: 'rgba(56, 189, 248, 0.85)',
        pin: 'rgba(251, 191, 36, 0.85)'
      };
      ctx.strokeStyle = ringColors[state.tool] || '#fff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(state.mouse.x, state.mouse.y, state.tool === 'pin' ? 12 : state.brushRadius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function loop() {
    if (!document.getElementById('clothLabCanvas')) return;
    if (!state.paused) {
      stepPhysics(1 / 60);
    }
    updateTelemetry();
    render();
    window.__clothLabRafId = requestAnimationFrame(loop);
  }

  buildMesh();
  window.__clothLabRafId = requestAnimationFrame(loop);
}

window.ClothPhysicsLab = {
  mount: mountClothPhysicsLab
};