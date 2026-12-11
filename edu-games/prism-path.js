// Interactive Optics, Snell's Law Dispersion & RGB Laser Puzzle Lab
// File: edu Games/prism-path.js

function mountPrismPath(targetOrId = document.body) {
  const container =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId)
      : targetOrId || document.body;
  if (!container) return;

  if (window.__prismPathRafId) {
    cancelAnimationFrame(window.__prismPathRafId);
    window.__prismPathRafId = null;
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

  if (!document.getElementById('prism-lab-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'prism-lab-styles';
    styleEl.textContent = `
      .prism-root {
        background-color: #070b14;
        color: #f1f5f9;
        font-family: 'Inter', sans-serif;
        border-radius: 12px;
        border: 1px solid #263142;
        overflow: hidden;
      }
      .prism-root * {
        box-sizing: border-box;
        user-select: none;
      }
      .prism-root .font-mono-tech {
        font-family: 'JetBrains Mono', monospace;
        font-variant-numeric: tabular-nums;
      }
      .prism-root .panel-bezel {
        background: linear-gradient(145deg, #111827 0%, #0b101b 100%);
        border: 1px solid #263246;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 6px 18px rgba(0, 0, 0, 0.55);
        border-radius: 10px;
      }
      .prism-root .ctrl-btn {
        background: #152033;
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 7px;
        transition: all 0.12s ease;
      }
      .prism-root .ctrl-btn:hover:not(:disabled) {
        border-color: #38bdf8;
        color: #ffffff;
      }
      .prism-root .ctrl-btn.active {
        background: #2563eb;
        border-color: #93c5fd;
        color: #ffffff;
        font-weight: 800;
      }
      .prism-root input[type="range"] {
        accent-color: #38bdf8;
        cursor: pointer;
      }
    `;
    document.head.appendChild(styleEl);
  }

  container.innerHTML = `
<div class="prism-root flex flex-col">
  <!-- TOP HUD -->
  <header class="bg-[#0b101b] border-b border-slate-800 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <div class="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]"></div>
      <h1 class="text-xs sm:text-sm font-black tracking-wider uppercase text-slate-100">
        PRISM PATH — SNELL’S LAW, DISPERSION &amp; RGB OPTICS LAB
      </h1>
      <span id="pp-level-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-700/70 font-bold">
        LEVEL 1/5 • FIRST REFLECTION
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <button onclick="ppLoadLevel(0)" data-pplvl="0" class="ctrl-btn active px-2 py-1 text-[10px] font-mono-tech cursor-pointer">Lvl 1</button>
      <button onclick="ppLoadLevel(1)" data-pplvl="1" class="ctrl-btn px-2 py-1 text-[10px] font-mono-tech cursor-pointer">Lvl 2</button>
      <button onclick="ppLoadLevel(2)" data-pplvl="2" class="ctrl-btn px-2 py-1 text-[10px] font-mono-tech cursor-pointer">Lvl 3</button>
      <button onclick="ppLoadLevel(3)" data-pplvl="3" class="ctrl-btn px-2 py-1 text-[10px] font-mono-tech cursor-pointer">Lvl 4</button>
      <button onclick="ppLoadLevel(4)" data-pplvl="4" class="ctrl-btn px-2 py-1 text-[10px] font-mono-tech cursor-pointer">Lvl 5</button>
      <button onclick="ppLoadLevel(5)" data-pplvl="5" class="ctrl-btn px-2.5 py-1 text-[10px] font-mono-tech text-amber-300 font-bold cursor-pointer">🛠️ Sandbox</button>
      <button onclick="ppResetLevel()" class="ctrl-btn px-2.5 py-1 text-[10px] font-mono-tech text-emerald-300 cursor-pointer">🔄 Reset</button>
    </div>
  </header>

  <!-- MAIN WORKSPACE -->
  <div class="p-2.5 grid grid-cols-1 xl:grid-cols-12 gap-2.5">

    <!-- LEFT CONTROLS COLUMN (4 COLS) -->
    <div class="xl:col-span-4 flex flex-col gap-2.5">

      <!-- 1. REFRACTIVE INDEX MATERIAL SELECTOR -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-sky-400">1. Prism Refractive Material</span>
          <span id="pp-ior-badge" class="font-mono-tech text-[10px] text-cyan-300 font-bold">n = 1.66 (Flint Glass)</span>
        </div>

        <select id="pp-mat-select" class="w-full bg-[#070b12] border border-slate-700 text-slate-100 text-xs rounded px-2.5 py-1.5 font-mono-tech">
          <option value="water">💧 Distilled Water — n = 1.33 • Low Dispersion</option>
          <option value="crown">🪟 Crown Glass — n = 1.52 • Standard Prism</option>
          <option value="flint" selected>🔮 Heavy Flint Glass — n = 1.66 • Wide Rainbow</option>
          <option value="sapphire">🔷 Synthetic Sapphire — n = 1.77 • High Bend</option>
          <option value="diamond">💎 Optical Diamond — n = 2.42 • Extreme TIR</option>
        </select>

        <!-- Selected Optic Rotation Slider -->
        <div class="text-[11px] font-mono-tech pt-1">
          <div class="flex justify-between text-slate-300">
            <span>Selected Optic Angle</span>
            <span id="pp-angle-val" class="text-amber-300 font-bold">0°</span>
          </div>
          <input id="pp-angle-slider" type="range" min="-180" max="180" step="1" value="0" class="w-full" />
        </div>
      </section>

      <!-- 2. SANDBOX SPAWNER & OPTIC TOOLS -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">2. Optical Bench Tools</span>
          <span class="font-mono-tech text-[10px] text-slate-400">Drag body • Drag ring to spin</span>
        </div>

        <div class="grid grid-cols-3 gap-1.5 text-[10px] font-mono-tech">
          <button onclick="ppSpawnItem('prism')" class="ctrl-btn py-1.5 px-1 text-center text-cyan-300 cursor-pointer">+🔺 Prism</button>
          <button onclick="ppSpawnItem('mirror')" class="ctrl-btn py-1.5 px-1 text-center text-slate-200 cursor-pointer">+🪞 Mirror</button>
          <button onclick="ppSpawnItem('block')" class="ctrl-btn py-1.5 px-1 text-center text-sky-300 cursor-pointer">+🟦 Glass Slab</button>
          <button onclick="ppSpawnItem('filter_r')" class="ctrl-btn py-1.5 px-1 text-center text-rose-300 cursor-pointer">+🟥 Red Filter</button>
          <button onclick="ppSpawnItem('filter_g')" class="ctrl-btn py-1.5 px-1 text-center text-emerald-300 cursor-pointer">+🟩 Green Filter</button>
          <button onclick="ppSpawnItem('filter_b')" class="ctrl-btn py-1.5 px-1 text-center text-blue-300 cursor-pointer">+🟦 Blue Filter</button>
        </div>

        <div class="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-800 text-[10px] font-mono-tech">
          <button onclick="ppCycleLaserColor()" class="ctrl-btn py-1 text-amber-300 font-bold cursor-pointer">🔦 Laser Color</button>
          <button onclick="ppDeleteSelected()" class="ctrl-btn py-1 text-rose-300 cursor-pointer">🗑️ Remove Sel.</button>
          <button onclick="ppClearBench()" class="ctrl-btn py-1 text-slate-400 cursor-pointer">🧹 Clear All</button>
        </div>
      </section>

      <!-- 3. RGB COLOR MIXING GUIDE & MISSION STATUS -->
      <section class="panel-bezel p-2.5 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">3. Additive RGB Sensor Guide</span>
          <span id="pp-sensor-count" class="font-mono-tech text-[10px] text-emerald-300 font-bold">0 / 1 Lit</span>
        </div>
        <div class="grid grid-cols-3 gap-1 text-[10px] font-mono-tech text-center bg-[#060a12] p-1.5 rounded border border-slate-800">
          <div class="text-yellow-300">R + G = YELLOW</div>
          <div class="text-cyan-300">G + B = CYAN</div>
          <div class="text-fuchsia-300">R + B = MAGENTA</div>
        </div>
        <div id="pp-victory-banner" class="hidden bg-emerald-950/90 border border-emerald-500 rounded-lg p-2 text-center">
          <div class="text-xs font-black text-emerald-300">🎉 ALL TARGET SENSORS LOCKED!</div>
          <button onclick="ppNextLevel()" class="mt-1 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-mono-tech text-[11px] font-bold cursor-pointer">
            Next Optical Puzzle ▶
          </button>
        </div>
      </section>
    </div>

    <!-- RIGHT OPTICAL BENCH CANVAS & TELEMETRY (8 COLS) -->
    <div class="xl:col-span-8 flex flex-col gap-2.5">
      <div class="panel-bezel p-2 flex flex-col">

        <!-- Live Snell's Law Telemetry Bar -->
        <div class="bg-[#060911] border border-slate-800 rounded-lg p-2 mb-1.5 grid grid-cols-4 gap-2 font-mono-tech text-center">
          <div>
            <div class="text-[9px] text-slate-400">INCIDENT ANGLE θ₁</div>
            <div id="pp-hud-theta1" class="text-xs font-bold text-amber-300">--°</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">REFRACTED θ₂</div>
            <div id="pp-hud-theta2" class="text-xs font-bold text-cyan-300">--°</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">DISPERSION Δn</div>
            <div id="pp-hud-disp" class="text-xs font-bold text-purple-300">0.042</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">OPTICAL EVENT</div>
            <div id="pp-hud-event" class="text-[11px] font-bold text-emerald-300 truncate">Refraction</div>
          </div>
        </div>

        <!-- Optical Canvas -->
        <div class="relative w-full bg-[#03050a] rounded-lg overflow-hidden border border-slate-800" style="aspect-ratio: 16 / 10;">
          <canvas id="prismCanvas" width="840" height="525" class="w-full h-full block cursor-grab"></canvas>
        </div>

        <!-- Live Equation & Hint Bar -->
        <div class="mt-2 bg-[#080d17] border border-slate-800 rounded-lg p-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
            <span class="font-mono-tech text-[10px] font-bold text-sky-400">📐 SNELL’S LAW &amp; CHROMATIC DISPERSION ENGINE</span>
            <span class="font-mono-tech text-[10px] text-emerald-300">
              n₁·sin(θ₁) = n₂(λ)·sin(θ₂) • θ_crit = arcsin(n₂/n₁)
            </span>
          </div>
          <p id="pp-edu-note" class="text-[11px] text-slate-300 m-0 leading-snug">
            Drag the optical pieces on the dark table and spin their outer rotation handle to steer the beam into the target sensor!
          </p>
        </div>
      </div>
    </div>

  </div>
</div>
`;

  const canvas = document.getElementById('prismCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // Refractive index + Cauchy dispersion spread (Blue bends more than Red)
  const MATERIALS = {
    water:    { name: 'Water',          baseN: 1.333, dispersion: 0.012, fill: 'rgba(56, 189, 248, 0.16)', stroke: '#38bdf8' },
    crown:    { name: 'Crown Glass',    baseN: 1.520, dispersion: 0.024, fill: 'rgba(148, 163, 184, 0.18)', stroke: '#94a3b8' },
    flint:    { name: 'Flint Glass',    baseN: 1.660, dispersion: 0.048, fill: 'rgba(34, 211, 238, 0.18)', stroke: '#22d3ee' },
    sapphire: { name: 'Sapphire',       baseN: 1.770, dispersion: 0.036, fill: 'rgba(99, 102, 241, 0.20)', stroke: '#818cf8' },
    diamond:  { name: 'Diamond',        baseN: 2.417, dispersion: 0.075, fill: 'rgba(244, 114, 182, 0.18)', stroke: '#f472b6' }
  };

  // RGB Color Lookup
  const COLOR_MAP = {
    '100': { name: 'RED',     hex: '#ff3b5c' },
    '010': { name: 'GREEN',   hex: '#22c55e' },
    '001': { name: 'BLUE',    hex: '#3b82f6' },
    '110': { name: 'YELLOW',  hex: '#facc15' },
    '011': { name: 'CYAN',    hex: '#22d3ee' },
    '101': { name: 'MAGENTA', hex: '#e879f9' },
    '111': { name: 'WHITE',   hex: '#ffffff' }
  };

  const state = {
    levelIndex: 0,
    materialKey: 'flint',
    lasers: [],
    optics: [],
    walls: [],
    sensors: [],
    segments: [],
    selectedId: null,
    dragMode: null, // 'move' | 'rotate'
    dragOffset: { x: 0, y: 0 },
    telemetry: { theta1: null, theta2: null, event: 'Direct Beam' },
    allLit: false
  };

  // Helper to construct polygon vertices for optical components
  function getOpticVertices(obj) {
    const cos = Math.cos(obj.angle);
    const sin = Math.sin(obj.angle);
    const rot = (lx, ly) => ({
      x: obj.x + lx * cos - ly * sin,
      y: obj.y + lx * sin + ly * cos
    });

    if (obj.kind === 'prism') {
      const r = obj.size || 62;
      return [
        rot(0, -r),
        rot(r * 0.866, r * 0.5),
        rot(-r * 0.866, r * 0.5)
      ];
    }
    if (obj.kind === 'mirror') {
      const hw = 54;
      const hh = 5;
      return [rot(-hw, -hh), rot(hw, -hh), rot(hw, hh), rot(-hw, hh)];
    }
    if (obj.kind === 'block') {
      const hw = 48;
      const hh = 26;
      return [rot(-hw, -hh), rot(hw, -hh), rot(hw, hh), rot(-hw, hh)];
    }
    if (obj.kind.startsWith('filter_')) {
      const hw = 44;
      const hh = 4;
      return [rot(-hw, -hh), rot(hw, -hh), rot(hw, hh), rot(-hw, hh)];
    }
    return [];
  }

  function pointInPolygon(px, py, verts) {
    let inside = false;
    for (let i = 0, j = verts.length - 1; i < verts.length; j = i++) {
      const xi = verts[i].x, yi = verts[i].y;
      const xj = verts[j].x, yj = verts[j].y;
      const intersect = (yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  // Ray vs Line Segment intersection
  function intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2) {
    const vx = x2 - x1;
    const vy = y2 - y1;
    const denom = dx * vy - dy * vx;
    if (Math.abs(denom) < 1e-8) return null;

    const t = ((x1 - ox) * vy - (y1 - oy) * vx) / denom;
    const u = ((x1 - ox) * dy - (y1 - oy) * dx) / denom;
    if (t > 0.6 && u >= 0 && u <= 1) {
      let nx = -vy;
      let ny = vx;
      const nLen = Math.hypot(nx, ny) || 1;
      nx /= nLen;
      ny /= nLen;
      return { t, x: ox + dx * t, y: oy + dy * t, nx, ny };
    }
    return null;
  }

  // Ray vs Circle (Sensor) intersection
  function intersectRayCircle(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const t = (-b - Math.sqrt(disc)) / 2;
    return t > 0.6 ? t : null;
  }

  // Recursive Raytracer with Snell's Law, Chromatic Dispersion, Reflection & RGB Filters
  function traceRay(ox, oy, dx, dy, channel, depth) {
    if (depth > 14) return;

    let closest = { t: 1400, type: 'none' };

    // 1. Check canvas borders
    const borders = [
      [0, 0, W, 0],
      [W, 0, W, H],
      [W, H, 0, H],
      [0, H, 0, 0]
    ];
    for (const [x1, y1, x2, y2] of borders) {
      const hit = intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2);
      if (hit && hit.t < closest.t) {
        closest = { ...hit, type: 'wall' };
      }
    }

    // 2. Check opaque blocker walls
    for (const w of state.walls) {
      const edges = [
        [w.x, w.y, w.x + w.w, w.y],
        [w.x + w.w, w.y, w.x + w.w, w.y + w.h],
        [w.x + w.w, w.y + w.h, w.x, w.y + w.h],
        [w.x, w.y + w.h, w.x, w.y]
      ];
      for (const [x1, y1, x2, y2] of edges) {
        const hit = intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2);
        if (hit && hit.t < closest.t) {
          closest = { ...hit, type: 'wall' };
        }
      }
    }

    // 3. Check Target Sensors
    for (const s of state.sensors) {
      const tHit = intersectRayCircle(ox, oy, dx, dy, s.x, s.y, s.r);
      if (tHit !== null && tHit < closest.t) {
        closest = {
          t: tHit,
          x: ox + dx * tHit,
          y: oy + dy * tHit,
          type: 'sensor',
          sensor: s
        };
      }
    }

    // 4. Check Optical Elements (Prisms, Mirrors, Blocks, Filters)
    for (const opt of state.optics) {
      const verts = getOpticVertices(opt);
      for (let i = 0; i < verts.length; i++) {
        const p1 = verts[i];
        const p2 = verts[(i + 1) % verts.length];
        const hit = intersectRaySegment(ox, oy, dx, dy, p1.x, p1.y, p2.x, p2.y);
        if (hit && hit.t < closest.t) {
          closest = { ...hit, type: 'optic', optic: opt };
        }
      }
    }

    // Record drawn segment
    state.segments.push({
      x1: ox,
      y1: oy,
      x2: closest.x,
      y2: closest.y,
      channel
    });

    if (closest.type === 'sensor') {
      closest.sensor.hit[channel] = true;
      return;
    }

    if (closest.type === 'optic') {
      const opt = closest.optic;
      let nx = closest.nx;
      let ny = closest.ny;
      // Ensure normal faces against incoming ray
      const dot = dx * nx + dy * ny;
      const entering = dot < 0;
      if (!entering) {
        nx = -nx;
        ny = -ny;
      }

      const cosI = Math.min(1, Math.max(-1, -(dx * nx + dy * ny)));
      const theta1Deg = (Math.acos(cosI) * 180) / Math.PI;

      if (opt.kind === 'mirror') {
        const rx = dx + 2 * cosI * nx;
        const ry = dy + 2 * cosI * ny;
        state.telemetry = { theta1: theta1Deg, theta2: theta1Deg, event: 'Specular Reflection' };
        traceRay(closest.x + rx * 0.8, closest.y + ry * 0.8, rx, ry, channel, depth + 1);
        return;
      }

      if (opt.kind.startsWith('filter_')) {
        const allowed = opt.kind.split('_')[1]; // 'r' | 'g' | 'b'
        if (channel === allowed) {
          traceRay(closest.x + dx * 1.2, closest.y + dy * 1.2, dx, dy, channel, depth + 1);
        }
        return;
      }

      // Refractive medium (Prism or Glass Slab) with wavelength-dependent refractive index
      const mat = MATERIALS[state.materialKey] || MATERIALS.flint;
      const dispOffset = channel === 'r' ? -mat.dispersion : channel === 'b' ? mat.dispersion : 0;
      const mediumN = mat.baseN + dispOffset;

      // Determine whether ray is currently inside the polygon
      const probeX = ox + dx * 0.3;
      const probeY = oy + dy * 0.3;
      const inside = pointInPolygon(probeX, probeY, getOpticVertices(opt));

      const n1 = inside ? mediumN : 1.0;
      const n2 = inside ? 1.0 : mediumN;
      const eta = n1 / n2;
      const sinT2 = eta * eta * (1 - cosI * cosI);

      if (sinT2 > 1.0) {
        // Total Internal Reflection (TIR)!
        const rx = dx + 2 * cosI * nx;
        const ry = dy + 2 * cosI * ny;
        state.telemetry = { theta1: theta1Deg, theta2: null, event: 'Total Internal Reflection!' };
        traceRay(closest.x + rx * 0.8, closest.y + ry * 0.8, rx, ry, channel, depth + 1);
      } else {
        const cosT = Math.sqrt(1 - sinT2);
        const tx = eta * dx + (eta * cosI - cosT) * nx;
        const ty = eta * dy + (eta * cosI - cosT) * ny;
        const len = Math.hypot(tx, ty) || 1;
        const rtx = tx / len;
        const rty = ty / len;
        const theta2Deg = (Math.acos(Math.min(1, cosT)) * 180) / Math.PI;
        state.telemetry = {
          theta1: theta1Deg,
          theta2: theta2Deg,
          event: `Snell Refraction (n=${mediumN.toFixed(2)})`
        };
        traceRay(closest.x + rtx * 0.8, closest.y + rty * 0.8, rtx, rty, channel, depth + 1);
      }
    }
  }

  function recomputeOptics() {
    state.segments = [];
    for (const s of state.sensors) {
      s.hit = { r: false, g: false, b: false };
    }

    for (const laser of state.lasers) {
      const dx = Math.cos(laser.angle);
      const dy = Math.sin(laser.angle);
      if (laser.rgb.r) traceRay(laser.x + dx * 22, laser.y + dy * 22, dx, dy, 'r', 0);
      if (laser.rgb.g) traceRay(laser.x + dx * 22, laser.y + dy * 22, dx, dy, 'g', 0);
      if (laser.rgb.b) traceRay(laser.x + dx * 22, laser.y + dy * 22, dx, dy, 'b', 0);
    }

    // Check sensors
    let litCount = 0;
    for (const s of state.sensors) {
      const matched =
        s.hit.r === s.req.r &&
        s.hit.g === s.req.g &&
        s.hit.b === s.req.b;
      s.locked = matched;
      if (matched) litCount++;
    }

    document.getElementById('pp-sensor-count').textContent =
      state.sensors.length > 0 ? `${litCount} / ${state.sensors.length} Lit` : 'Sandbox Mode';

    const victoryEl = document.getElementById('pp-victory-banner');
    if (state.sensors.length > 0 && litCount === state.sensors.length) {
      victoryEl.classList.remove('hidden');
    } else {
      victoryEl.classList.add('hidden');
    }

    // Update Telemetry HUD
    document.getElementById('pp-hud-theta1').textContent =
      state.telemetry.theta1 !== null ? `${state.telemetry.theta1.toFixed(1)}°` : '--°';
    document.getElementById('pp-hud-theta2').textContent =
      state.telemetry.theta2 !== null ? `${state.telemetry.theta2.toFixed(1)}°` : 'TIR';
    document.getElementById('pp-hud-event').textContent = state.telemetry.event;
  }

  const LEVELS = [
    {
      name: 'LEVEL 1/5 • FIRST REFLECTION',
      note: 'Drag the Mirror into the white laser beam and rotate its outer ring so the reflected ray hits the White target sensor!',
      material: 'crown',
      build() {
        state.lasers = [{ id: 1, x: 95, y: 260, angle: 0, rgb: { r: true, g: true, b: true } }];
        state.optics = [{ id: 10, kind: 'mirror', x: 340, y: 150, angle: 0.65 }];
        state.walls = [{ x: 420, y: 225, w: 28, h: 170 }];
        state.sensors = [{ x: 680, y: 110, r: 22, req: { r: true, g: true, b: true }, hit: {}, locked: false }];
      }
    },
    {
      name: 'LEVEL 2/5 • RAINBOW DISPERSION',
      note: 'Place the Flint Glass Prism in the white beam to split Red (650 nm) and Blue (450 nm) rays into separate sensors!',
      material: 'flint',
      build() {
        state.lasers = [{ id: 1, x: 90, y: 240, angle: 0, rgb: { r: true, g: true, b: true } }];
        state.optics = [{ id: 10, kind: 'prism', x: 310, y: 340, angle: 0.15, size: 66 }];
        state.walls = [];
        state.sensors = [
          { x: 720, y: 270, r: 20, req: { r: true, g: false, b: false }, hit: {}, locked: false },
          { x: 710, y: 340, r: 20, req: { r: false, g: false, b: true }, hit: {}, locked: false }
        ];
      }
    },
    {
      name: 'LEVEL 3/5 • RGB COLOR SYNTHESIS',
      note: 'Filter out Red using the Green & Blue filters—or bounce separated rays together—to illuminate the CYAN (Green + Blue) sensor!',
      material: 'flint',
      build() {
        state.lasers = [
          { id: 1, x: 95, y: 170, angle: 0, rgb: { r: true, g: true, b: true } },
          { id: 2, x: 95, y: 360, angle: 0, rgb: { r: true, g: true, b: true } }
        ];
        state.optics = [
          { id: 10, kind: 'filter_g', x: 260, y: 170, angle: Math.PI / 2 },
          { id: 11, kind: 'filter_b', x: 260, y: 360, angle: Math.PI / 2 },
          { id: 12, kind: 'mirror', x: 450, y: 170, angle: 0.55 },
          { id: 13, kind: 'mirror', x: 450, y: 360, angle: -0.55 }
        ];
        state.walls = [];
        state.sensors = [
          { x: 690, y: 265, r: 24, req: { r: false, g: true, b: true }, hit: {}, locked: false }
        ];
      }
    },
    {
      name: 'LEVEL 4/5 • DIAMOND TIR MAZE',
      note: 'Diamond has n = 2.42, trapping light via Total Internal Reflection! Route the cyan laser around the steel barriers.',
      material: 'diamond',
      build() {
        state.lasers = [{ id: 1, x: 85, y: 110, angle: 0, rgb: { r: false, g: true, b: true } }];
        state.optics = [
          { id: 10, kind: 'mirror', x: 350, y: 110, angle: 0.78 },
          { id: 11, kind: 'prism', x: 350, y: 390, angle: -0.4, size: 64 },
          { id: 12, kind: 'mirror', x: 610, y: 390, angle: -0.78 }
        ];
        state.walls = [
          { x: 460, y: 60, w: 30, h: 250 },
          { x: 180, y: 210, w: 230, h: 26 }
        ];
        state.sensors = [
          { x: 740, y: 150, r: 22, req: { r: false, g: true, b: true }, hit: {}, locked: false }
        ];
      }
    },
    {
      name: 'LEVEL 5/5 • TRIPLE SPECTRUM LOCK',
      note: 'Master challenge: Split the beam with a prism and use mirrors to lock Red, Green, and Blue sensors simultaneously!',
      material: 'flint',
      build() {
        state.lasers = [{ id: 1, x: 85, y: 260, angle: 0, rgb: { r: true, g: true, b: true } }];
        state.optics = [
          { id: 10, kind: 'prism', x: 280, y: 260, angle: 0.12, size: 68 },
          { id: 11, kind: 'mirror', x: 520, y: 150, angle: 0.4 },
          { id: 12, kind: 'mirror', x: 520, y: 380, angle: -0.4 }
        ];
        state.walls = [];
        state.sensors = [
          { x: 740, y: 120, r: 20, req: { r: true, g: false, b: false }, hit: {}, locked: false },
          { x: 740, y: 265, r: 20, req: { r: false, g: true, b: false }, hit: {}, locked: false },
          { x: 740, y: 410, r: 20, req: { r: false, g: false, b: true }, hit: {}, locked: false }
        ];
      }
    },
    {
      name: 'FREE OPTICS SANDBOX',
      note: 'Spawn unlimited Prisms, Mirrors, Glass Slabs, and RGB Filters, or switch prism refractive index from Water (1.33) to Diamond (2.42)!',
      material: 'flint',
      build() {
        state.lasers = [{ id: 1, x: 95, y: 260, angle: 0, rgb: { r: true, g: true, b: true } }];
        state.optics = [
          { id: 10, kind: 'prism', x: 320, y: 260, angle: 0.08, size: 68 },
          { id: 11, kind: 'mirror', x: 580, y: 340, angle: -0.52 }
        ];
        state.walls = [];
        state.sensors = [];
      }
    }
  ];

  window.ppLoadLevel = function(idx) {
    state.levelIndex = idx;
    const lvl = LEVELS[idx];
    state.materialKey = lvl.material;
    document.getElementById('pp-mat-select').value = lvl.material;
    lvl.build();
    state.selectedId = state.optics[0] ? state.optics[0].id : null;

    document.getElementById('pp-level-badge').textContent = lvl.name;
    document.getElementById('pp-edu-note').textContent = lvl.note;
    document.querySelectorAll('[data-pplvl]').forEach((b) => {
      b.classList.toggle('active', Number(b.getAttribute('data-pplvl')) === idx);
    });

    syncMaterialHUD();
    syncSelectedAngleSlider();
    recomputeOptics();
  };

  window.ppResetLevel = function() {
    ppLoadLevel(state.levelIndex);
  };

  window.ppNextLevel = function() {
    ppLoadLevel((state.levelIndex + 1) % LEVELS.length);
  };

  function syncMaterialHUD() {
    const mat = MATERIALS[state.materialKey] || MATERIALS.flint;
    document.getElementById('pp-ior-badge').textContent = `n = ${mat.baseN.toFixed(2)} (${mat.name})`;
    document.getElementById('pp-hud-disp').textContent = (mat.dispersion * 2).toFixed(3);
  }

  document.getElementById('pp-mat-select').addEventListener('change', (e) => {
    state.materialKey = e.target.value;
    syncMaterialHUD();
    recomputeOptics();
  });

  function getSelectedOptic() {
    return state.optics.find((o) => o.id === state.selectedId) || state.lasers.find((l) => l.id === state.selectedId);
  }

  function syncSelectedAngleSlider() {
    const sel = getSelectedOptic();
    const deg = sel ? Math.round((sel.angle * 180) / Math.PI) : 0;
    document.getElementById('pp-angle-slider').value = deg;
    document.getElementById('pp-angle-val').textContent = `${deg}°`;
  }

  document.getElementById('pp-angle-slider').addEventListener('input', (e) => {
    const deg = Number(e.target.value);
    document.getElementById('pp-angle-val').textContent = `${deg}°`;
    const sel = getSelectedOptic();
    if (sel) {
      sel.angle = (deg * Math.PI) / 180;
      recomputeOptics();
    }
  });

  window.ppSpawnItem = function(kind) {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    const item = {
      id,
      kind,
      x: 360 + (Math.random() - 0.5) * 140,
      y: 250 + (Math.random() - 0.5) * 120,
      angle: 0,
      size: 64
    };
    state.optics.push(item);
    state.selectedId = id;
    syncSelectedAngleSlider();
    recomputeOptics();
  };

  window.ppCycleLaserColor = function() {
    const presets = [
      { r: true, g: true, b: true },
      { r: true, g: false, b: false },
      { r: false, g: true, b: false },
      { r: false, g: false, b: true },
      { r: false, g: true, b: true },
      { r: true, g: false, b: true }
    ];
    for (const l of state.lasers) {
      const idx = presets.findIndex((p) => p.r === l.rgb.r && p.g === l.rgb.g && p.b === l.rgb.b);
      l.rgb = { ...presets[(idx + 1) % presets.length] };
    }
    recomputeOptics();
  };

  window.ppDeleteSelected = function() {
    state.optics = state.optics.filter((o) => o.id !== state.selectedId);
    state.selectedId = state.optics[0] ? state.optics[0].id : null;
    syncSelectedAngleSlider();
    recomputeOptics();
  };

  window.ppClearBench = function() {
    state.optics = [];
    state.selectedId = null;
    recomputeOptics();
  };

  // Mouse Drag & Rotate Interaction
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (W / rect.width);
    const my = (e.clientY - rect.top) * (H / rect.height);

    // 1. Check rotation ring of currently selected object first
    const sel = getSelectedOptic();
    if (sel) {
      const distRing = Math.hypot(mx - sel.x, my - sel.y);
      if (distRing >= 44 && distRing <= 68) {
        state.dragMode = 'rotate';
        return;
      }
    }

    // 2. Check clicking on an optic or laser emitter
    const allItems = [...state.optics, ...state.lasers];
    for (let i = allItems.length - 1; i >= 0; i--) {
      const item = allItems[i];
      if (Math.hypot(mx - item.x, my - item.y) <= 44) {
        state.selectedId = item.id;
        state.dragMode = 'move';
        state.dragOffset = { x: mx - item.x, y: my - item.y };
        syncSelectedAngleSlider();
        return;
      }
    }
  });

  canvas.addEventListener('mousemove', (e) => {
    if (!state.dragMode) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (W / rect.width);
    const my = (e.clientY - rect.top) * (H / rect.height);
    const sel = getSelectedOptic();
    if (!sel) return;

    if (state.dragMode === 'move') {
      sel.x = Math.max(40, Math.min(W - 40, mx - state.dragOffset.x));
      sel.y = Math.max(40, Math.min(H - 40, my - state.dragOffset.y));
    } else if (state.dragMode === 'rotate') {
      sel.angle = Math.atan2(my - sel.y, mx - sel.x);
      syncSelectedAngleSlider();
    }
    recomputeOptics();
  });

  canvas.addEventListener('mouseup', () => {
    state.dragMode = null;
  });

  function renderCanvas() {
    ctx.fillStyle = '#03050a';
    ctx.fillRect(0, 0, W, H);

    // Optical Table Grid
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Blocker Walls
    for (const w of state.walls) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    }

    // Target RGB Sensors
    for (const s of state.sensors) {
      const key = `${s.req.r ? 1 : 0}${s.req.g ? 1 : 0}${s.req.b ? 1 : 0}`;
      const info = COLOR_MAP[key] || COLOR_MAP['111'];

      if (s.locked) {
        const glow = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, s.r * 2.4);
        glow.addColorStop(0, info.hex);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = s.locked ? info.hex : '#0f172a';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = info.hex;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = s.locked ? '#04070d' : info.hex;
      ctx.font = '800 8.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(info.name, s.x, s.y + 3);
      ctx.textAlign = 'left';
    }

    // Additive Laser Rays (using lighter blend mode so R+G=Yellow, R+G+B=White naturally!)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const seg of state.segments) {
      const col =
        seg.channel === 'r'
          ? 'rgba(255, 55, 85, 0.92)'
          : seg.channel === 'g'
          ? 'rgba(40, 235, 115, 0.92)'
          : 'rgba(55, 145, 255, 0.95)';

      ctx.strokeStyle = col;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
    }
    ctx.restore();

    // Optical Components (Prisms, Mirrors, Slabs, Filters)
    const mat = MATERIALS[state.materialKey] || MATERIALS.flint;
    for (const opt of state.optics) {
      const verts = getOpticVertices(opt);
      if (verts.length === 0) continue;

      ctx.beginPath();
      ctx.moveTo(verts[0].x, verts[0].y);
      for (let i = 1; i < verts.length; i++) ctx.lineTo(verts[i].x, verts[i].y);
      ctx.closePath();

      if (opt.kind === 'prism' || opt.kind === 'block') {
        ctx.fillStyle = mat.fill;
        ctx.fill();
        ctx.strokeStyle = mat.stroke;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else if (opt.kind === 'mirror') {
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (opt.kind.startsWith('filter_')) {
        const c = opt.kind.split('_')[1];
        ctx.fillStyle = c === 'r' ? '#f43f5e' : c === 'g' ? '#22c55e' : '#3b82f6';
        ctx.fill();
      }
    }

    // Laser Emitters
    for (const l of state.lasers) {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.angle);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-20, -13, 40, 26);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(-20, -13, 40, 26);

      const key = `${l.rgb.r ? 1 : 0}${l.rgb.g ? 1 : 0}${l.rgb.b ? 1 : 0}`;
      ctx.fillStyle = (COLOR_MAP[key] || COLOR_MAP['111']).hex;
      ctx.fillRect(14, -6, 8, 12);
      ctx.restore();
    }

    // Selection & Rotation Ring Handle
    const sel = getSelectedOptic();
    if (sel) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(sel.x, sel.y, 56, 0, Math.PI * 2);
      ctx.stroke();

      const hx = sel.x + Math.cos(sel.angle) * 56;
      const hy = sel.y + Math.sin(sel.angle) * 56;
      ctx.setLineDash([]);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(hx, hy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function loop() {
    if (!document.getElementById('prismCanvas')) return;
    renderCanvas();
    window.__prismPathRafId = requestAnimationFrame(loop);
  }

  ppLoadLevel(0);
  window.__prismPathRafId = requestAnimationFrame(loop);
}

window.PrismPath = {
  mount: mountPrismPath
};