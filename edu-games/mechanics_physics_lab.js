// Interactive Physics Sandbox, 10 Materials, Paged 120-Machine Hangar & Planetary Gravity Lab
// File: edu Games/mechanics_physics_lab.js

function mountMechanicsPhysicsLab(targetOrId = document.body) {
  const container =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId)
      : targetOrId || document.body;
  if (!container) return;

  if (window.__mechLabRafId) {
    cancelAnimationFrame(window.__mechLabRafId);
    window.__mechLabRafId = null;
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

  if (!document.getElementById('mech-lab-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'mech-lab-styles';
    styleEl.textContent = `
      .mech-root {
        background-color: #070b14;
        color: #f1f5f9;
        font-family: 'Inter', sans-serif;
        border-radius: 12px;
        border: 1px solid #263142;
        overflow: hidden;
      }
      .mech-root * {
        box-sizing: border-box;
        user-select: none;
      }
      .mech-root .font-mono-tech {
        font-family: 'JetBrains Mono', monospace;
        font-variant-numeric: tabular-nums;
      }
      .mech-root .panel-bezel {
        background: linear-gradient(145deg, #111827 0%, #0b101b 100%);
        border: 1px solid #263246;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 6px 18px rgba(0, 0, 0, 0.55);
        border-radius: 10px;
      }
      .mech-root .ctrl-btn {
        background: #152033;
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 7px;
        transition: all 0.12s ease;
      }
      .mech-root .ctrl-btn:hover:not(:disabled) {
        border-color: #38bdf8;
        color: #ffffff;
      }
      .mech-root .ctrl-btn.active {
        background: #2563eb;
        border-color: #93c5fd;
        color: #ffffff;
        font-weight: 800;
      }
      .mech-root .ctrl-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
    `;
    document.head.appendChild(styleEl);
  }

  container.innerHTML = `
<div class="mech-root flex flex-col">
  <!-- TOP HUD -->
  <header class="bg-[#0b101b] border-b border-slate-800 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <div class="w-3 h-3 rounded-full bg-sky-400 shadow-[0_0_12px_#38bdf8]"></div>
      <h1 class="text-xs sm:text-sm font-black tracking-wider uppercase text-slate-100">
        PHYSICS, ORBITS, 10 MATERIALS &amp; 120-MACHINE LAB
      </h1>
      <span id="mech-planet-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-700/70 font-bold">
        🌌 ZERO-G ORBIT • g = 0.00 m/s²
      </span>
      <span id="mech-stress-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/70 font-bold">
        PEAK STRESS: 0 MPa
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <button id="mech-play-btn" onclick="mechTogglePause()" class="ctrl-btn active px-2.5 py-1 text-[11px] font-mono-tech cursor-pointer">⏸ Live</button>
      <button id="mech-slow-btn" onclick="mechToggleSlowMo()" class="ctrl-btn px-2.5 py-1 text-[11px] font-mono-tech text-amber-300 cursor-pointer">🐢 Slow-Mo (0.25x)</button>
      <button id="mech-trails-btn" onclick="mechToggleTrails()" class="ctrl-btn active px-2.5 py-1 text-[11px] font-mono-tech text-cyan-300 cursor-pointer">✨ Trails: ON</button>
      <button id="mech-thruster-btn" onclick="mechToggleThrusters()" class="ctrl-btn active px-2.5 py-1 text-[11px] font-mono-tech text-orange-300 cursor-pointer">🔥 Thrusters: ON</button>
      <button onclick="mechReloadBlueprint()" class="ctrl-btn px-2.5 py-1 text-[11px] font-mono-tech text-emerald-300 cursor-pointer">🔄 Reset</button>
    </div>
  </header>

  <!-- MAIN WORKSPACE -->
  <div class="p-2.5 grid grid-cols-1 xl:grid-cols-12 gap-2.5">

    <!-- LEFT COLUMN: PLANETS, MATERIALS & PAGED 120-MACHINE HANGAR (5 cols) -->
    <div class="xl:col-span-5 flex flex-col gap-2.5">

      <!-- 1. PLANETARY GRAVITY -->
      <section class="panel-bezel p-2.5 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-sky-400">1. Planetary Gravity Field</span>
          <span id="mech-atm-label" class="font-mono-tech text-[10px] text-slate-400">Vacuum (0.00 atm)</span>
        </div>
        <div class="grid grid-cols-3 gap-1.5">
          <button onclick="mechSetPlanet('earth')" data-planet="earth" class="ctrl-btn py-1 text-[10px] font-mono-tech cursor-pointer">🌍 Earth (9.81)</button>
          <button onclick="mechSetPlanet('moon')" data-planet="moon" class="ctrl-btn py-1 text-[10px] font-mono-tech cursor-pointer">🌑 Moon (1.62)</button>
          <button onclick="mechSetPlanet('mars')" data-planet="mars" class="ctrl-btn py-1 text-[10px] font-mono-tech cursor-pointer">🔴 Mars (3.72)</button>
          <button onclick="mechSetPlanet('jupiter')" data-planet="jupiter" class="ctrl-btn py-1 text-[10px] font-mono-tech text-amber-300 cursor-pointer">🟠 Jupiter (24.8)</button>
          <button onclick="mechSetPlanet('neutron')" data-planet="neutron" class="ctrl-btn py-1 text-[10px] font-mono-tech text-rose-300 cursor-pointer">💫 Neutron (65.0)</button>
          <button onclick="mechSetPlanet('zerog')" data-planet="zerog" class="ctrl-btn active py-1 text-[10px] font-mono-tech text-cyan-300 cursor-pointer">🌌 Zero-G Orbit</button>
        </div>
      </section>

      <!-- 2. ENGINEERING MATERIAL SELECTOR (10 MATERIALS) -->
      <section class="panel-bezel p-2.5 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">2. Structural Material (10 Types)</span>
          <button onclick="mechApplyMaterialToAll()" class="px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-mono-tech text-[10px] font-bold cursor-pointer">
            Convert Entire Machine
          </button>
        </div>
        <select id="mech-mat-select" class="w-full bg-[#070b12] border border-slate-700 text-slate-100 text-xs rounded px-2.5 py-1.5 font-mono-tech">
          <option value="steel">🔩 Structural Steel — Yield: 420 MPa • Stiff (0.95)</option>
          <option value="balsa">🪵 Balsa Wood — Yield: 35 MPa • Ultra-Light &amp; Fragile</option>
          <option value="glass">🪟 Tempered Glass — Yield: 50 MPa • Brittle Shatter</option>
          <option value="concrete">🧱 Reinforced Concrete — Yield: 140 MPa • Heavy Mass</option>
          <option value="aluminum">✈️ Aerospace Aluminum 6061 — Yield: 275 MPa • Light</option>
          <option value="titanium">🚀 Grade-5 Titanium — Yield: 880 MPa • High Strength</option>
          <option value="carbon">🏎️ Carbon Fiber Composite — Yield: 1,400 MPa • Rigid</option>
          <option value="bungee">🪢 Elastic Bungee Cord — Yield: 310 MPa • High Stretch</option>
          <option value="kevlar">🦺 Kevlar Aramid Cable — Yield: 1,800 MPa • Flexible</option>
          <option value="graphene">⚛️ Graphene Nanotube — Yield: 2,800 MPa • Near-Unbreakable</option>
        </select>
      </section>

      <!-- 3. PAGED 120-MACHINE HANGAR (ORBITS, PENDULUMS, BRIDGES, ROVERS) -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="flex items-center justify-between gap-1">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">3. Machine Pages (120 Rigs)</span>
          <div class="flex items-center gap-1 font-mono-tech text-[10px]">
            <button id="mech-prev-page" onclick="mechChangePage(-1)" class="ctrl-btn px-2 py-0.5 cursor-pointer">◀ Prev</button>
            <span id="mech-page-indicator" class="text-amber-300 font-bold px-1">Page 1/10</span>
            <button id="mech-next-page" onclick="mechChangePage(1)" class="ctrl-btn px-2 py-0.5 cursor-pointer">Next ▶</button>
          </div>
        </div>

        <!-- Quick Jump Page Buttons by Machine Family -->
        <div class="grid grid-cols-4 gap-1">
          <button onclick="mechJumpPage(0)" data-pgfam="orbit" class="ctrl-btn active py-1 text-[10px] font-mono-tech cursor-pointer">🪐 Orbits (P1-3)</button>
          <button onclick="mechJumpPage(3)" data-pgfam="pendulum" class="ctrl-btn py-1 text-[10px] font-mono-tech cursor-pointer">🕰️ Pendulums (P4-6)</button>
          <button onclick="mechJumpPage(6)" data-pgfam="bridge" class="ctrl-btn py-1 text-[10px] font-mono-tech cursor-pointer">🌉 Bridges (P7-8)</button>
          <button onclick="mechJumpPage(8)" data-pgfam="rover" class="ctrl-btn py-1 text-[10px] font-mono-tech cursor-pointer">🚜 Rovers (P9-10)</button>
        </div>

        <div id="mech-bp-list" class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[195px] overflow-y-auto pr-1"></div>
      </section>

      <!-- 4. INTERACTIVE SANDBOX TOOLS -->
      <section class="panel-bezel p-2.5 space-y-1.5">
        <div class="grid grid-cols-4 gap-1.5">
          <button onclick="mechSetTool('moon')" data-mtool="moon" class="ctrl-btn active py-1 text-[10px] font-mono-tech text-cyan-300 cursor-pointer">🌙 Spawn Moon</button>
          <button onclick="mechSetTool('grab')" data-mtool="grab" class="ctrl-btn py-1 text-[10px] font-mono-tech cursor-pointer">🖐️ Grab</button>
          <button onclick="mechSetTool('planet')" data-mtool="planet" class="ctrl-btn py-1 text-[10px] font-mono-tech text-sky-300 cursor-pointer">🪐 Add Planet</button>
          <button onclick="mechSetTool('beam')" data-mtool="beam" class="ctrl-btn py-1 text-[10px] font-mono-tech cursor-pointer">🔩 Strut</button>
          <button onclick="mechSetTool('boulder')" data-mtool="boulder" class="ctrl-btn py-1 text-[10px] font-mono-tech text-amber-300 cursor-pointer">☄️ 10t Mass</button>
          <button onclick="mechSetTool('blast')" data-mtool="blast" class="ctrl-btn py-1 text-[10px] font-mono-tech text-rose-300 cursor-pointer">💥 Blast</button>
          <button onclick="mechSetTool('cut')" data-mtool="cut" class="ctrl-btn py-1 text-[10px] font-mono-tech text-slate-300 cursor-pointer">✂️ Cut</button>
          <button onclick="mechSpawnPresetMoon()" class="ctrl-btn py-1 text-[10px] font-mono-tech text-emerald-300 font-bold cursor-pointer">+1 Orbit Moon</button>
        </div>
        <div class="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-800">
          <button onclick="mechStressQuake()" class="ctrl-btn py-1 text-[10px] font-mono-tech text-amber-300 font-bold cursor-pointer">🌋 8.5 Quake</button>
          <button onclick="mechStressWind()" class="ctrl-btn py-1 text-[10px] font-mono-tech text-cyan-300 font-bold cursor-pointer">🌪️ Mach-2 Gust</button>
          <button onclick="mechClearArena()" class="ctrl-btn py-1 text-[10px] font-mono-tech text-rose-300 font-bold cursor-pointer">🗑️ Clear Arena</button>
        </div>
      </section>
    </div>

    <!-- RIGHT COLUMN: LIVE PHYSICS CANVAS & TELEMETRY HUD (7 cols) -->
    <div class="xl:col-span-7 flex flex-col gap-2.5">
      <div class="panel-bezel p-2 flex flex-col">

        <!-- Live Telemetry Strip -->
        <div class="bg-[#060911] border border-slate-800 rounded-lg p-2 mb-1.5 grid grid-cols-4 gap-2 font-mono-tech text-center">
          <div>
            <div class="text-[9px] text-slate-400">ACTIVE MACHINE</div>
            <div id="mech-hud-name" class="text-[11px] font-bold text-amber-300 truncate">Twin-Moon Planet Orbit #1</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">INTACT BEAMS</div>
            <div id="mech-hud-beams" class="text-xs font-bold text-emerald-300">Orbital</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">KINETIC ENERGY</div>
            <div id="mech-hud-ke" class="text-xs font-bold text-cyan-300">0.0 kJ</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">BODIES / PLANETS</div>
            <div id="mech-hud-bodies" class="text-[11px] font-bold text-purple-300 truncate">2 Moons • 1 Planet</div>
          </div>
        </div>

        <!-- Physics Simulation Canvas -->
        <div class="relative w-full bg-[#05080f] rounded-lg overflow-hidden border border-slate-800" style="aspect-ratio: 16 / 10;">
          <canvas id="mechPhysicsCanvas" width="820" height="512" class="w-full h-full block cursor-crosshair"></canvas>
        </div>

        <!-- Live Physics Formula & Insight Bar -->
        <div class="mt-2 bg-[#080d17] border border-slate-800 rounded-lg p-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
            <span class="font-mono-tech text-[10px] font-bold text-sky-400">📐 LIVE MECHANICS, MATERIAL YIELD &amp; ORBITAL ENGINE</span>
            <span id="mech-eq-readout" class="font-mono-tech text-[10px] text-emerald-300">
              v_circ = √(GM/r) • T = 2π√(L/g) • σ = F/A
            </span>
          </div>
          <p id="mech-edu-note" class="text-[11px] text-slate-300 m-0 leading-snug">
            Two moons circle the main planet at v = √(GM/r)! Use "🖐️ Grab" to pick up and swing rovers, pendulums, or moons without breaking them.
          </p>
        </div>
      </div>
    </div>

  </div>
</div>
`;

  const canvas = document.getElementById('mechPhysicsCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const FLOOR_Y = H - 36;
  const SUB_STEPS = 4;

  const PLANETS = {
    earth:   { name: 'EARTH',        g: 9.81,  drag: 0.997, sky: '#05080f', ground: '#1e293b', accent: '#38bdf8', icon: '🌍' },
    moon:    { name: 'MOON',         g: 1.62,  drag: 1.000, sky: '#04060b', ground: '#334155', accent: '#cbd5e1', icon: '🌑' },
    mars:    { name: 'MARS',         g: 3.72,  drag: 0.999, sky: '#0f0706', ground: '#7c2d12', accent: '#fb923c', icon: '🔴' },
    jupiter: { name: 'JUPITER',      g: 24.79, drag: 0.992, sky: '#120a05', ground: '#9a3412', accent: '#fbbf24', icon: '🟠' },
    neutron: { name: 'NEUTRON STAR', g: 65.00, drag: 0.996, sky: '#090514', ground: '#4c1d95', accent: '#f43f5e', icon: '💫' },
    zerog:   { name: 'ZERO-G ORBIT', g: 0.00,  drag: 1.000, sky: '#03050a', ground: '#0f172a', accent: '#22d3ee', icon: '🌌' }
  };

  const MATERIALS = {
    steel:    { name: 'Structural Steel',  yieldMPa: 420,  maxStrain: 0.34, stiffness: 0.95, density: 1.2, color: '#38bdf8' },
    balsa:    { name: 'Balsa Wood',        yieldMPa: 35,   maxStrain: 0.12, stiffness: 0.72, density: 0.4, color: '#d97706' },
    glass:    { name: 'Tempered Glass',    yieldMPa: 50,   maxStrain: 0.07, stiffness: 0.99, density: 1.0, color: '#67e8f9' },
    concrete: { name: 'Concrete',          yieldMPa: 140,  maxStrain: 0.16, stiffness: 0.97, density: 2.2, color: '#94a3b8' },
    aluminum: { name: 'Aluminum 6061',     yieldMPa: 275,  maxStrain: 0.28, stiffness: 0.88, density: 0.7, color: '#e2e8f0' },
    titanium: { name: 'Grade-5 Titanium',  yieldMPa: 880,  maxStrain: 0.48, stiffness: 0.94, density: 0.9, color: '#c084fc' },
    carbon:   { name: 'Carbon Fiber',      yieldMPa: 1400, maxStrain: 0.62, stiffness: 0.98, density: 0.5, color: '#f43f5e' },
    bungee:   { name: 'Elastic Bungee',    yieldMPa: 310,  maxStrain: 1.65, stiffness: 0.14, density: 0.6, color: '#facc15' },
    kevlar:   { name: 'Kevlar Cable',      yieldMPa: 1800, maxStrain: 0.80, stiffness: 0.82, density: 0.5, color: '#fbbf24' },
    graphene: { name: 'Graphene Composite',yieldMPa: 2800, maxStrain: 1.10, stiffness: 0.99, density: 0.4, color: '#34d399' }
  };

  const state = {
    planet: 'zerog',
    materialKey: 'steel',
    running: true,
    slowMo: false,
    timeScale: 1.0,
    settleFrames: 0,
    showTrails: true,
    thrustersOn: true,
    tool: 'moon',
    currentPage: 0,
    activeBpIndex: 0,
    nodes: [],
    beams: [],
    wells: [],
    boulders: [],
    particles: [],
    shockwaves: [],
    peakStressMPa: 0,
    dragNode: null,
    buildStartNode: null,
    moonSpawnStart: null,
    mouseX: 0,
    mouseY: 0,
    mouseDown: false,
    shake: 0
  };

  function addNode(x, y, pinned = false, mass = 1.0, radius = 6, thruster = null, trace = false, isMoon = false, color = null) {
    const n = {
      x,
      y,
      oldx: x,
      oldy: y,
      pinned,
      mass,
      radius,
      thruster,
      trace,
      isMoon,
      color,
      trail: [],
      dead: false
    };
    state.nodes.push(n);
    return n;
  }

  function addBeam(n1, n2, customMatKey = null) {
    const mat = MATERIALS[customMatKey || state.materialKey] || MATERIALS.steel;
    const dx = n2.x - n1.x;
    const dy = n2.y - n1.y;
    const len = Math.hypot(dx, dy);
    if (len < 2) return null;
    const b = {
      n1,
      n2,
      len,
      matKey: customMatKey || state.materialKey,
      maxStrain: mat.maxStrain,
      stiffness: mat.stiffness,
      yieldMPa: mat.yieldMPa,
      baseColor: mat.color,
      stressRatio: 0,
      broken: false
    };
    state.beams.push(b);
    return b;
  }

  function addGravityWell(x, y, mass = 36000, radius = 30, color = '#38bdf8', label = 'Main Planet') {
    state.wells.push({ x, y, mass, radius, color, label });
  }

  function spawnOrbitingMoon(x, y, customVx = null, customVy = null, radius = 8, color = '#facc15', clockwise = false) {
    let vx = 0;
    let vy = 0;

    if (customVx !== null && customVy !== null) {
      vx = customVx;
      vy = customVy;
    } else if (state.wells.length > 0) {
      let nearest = state.wells[0];
      let bestDist = Infinity;
      for (const w of state.wells) {
        const d = Math.hypot(x - w.x, y - w.y);
        if (d < bestDist) {
          bestDist = d;
          nearest = w;
        }
      }
      const dx = x - nearest.x;
      const dy = y - nearest.y;
      const r = Math.max(nearest.radius + 20, Math.hypot(dx, dy));
      const vCirc = Math.sqrt(nearest.mass / r);
      const dir = clockwise ? 1 : -1;
      vx = (dy / r) * vCirc * dir;
      vy = (-dx / r) * vCirc * dir;
    } else {
      vx = 5.0;
      vy = 0;
    }

    const moon = addNode(x, y, false, 1.0, radius, null, true, true, color);
    const stepScale = state.timeScale / SUB_STEPS;
    moon.oldx = x - vx * stepScale;
    moon.oldy = y - vy * stepScale;
    return moon;
  }

  function triggerExplosion(x, y, color = '#fb923c', count = 36) {
    state.shake = Math.min(18, state.shake + 11);
    state.shockwaves.push({ x, y, r: 8, maxR: 95, color, life: 1.0 });
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1.5 + Math.random() * 6.5;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        r: 2.2 + Math.random() * 3.5,
        color: i % 3 === 0 ? '#fef08a' : color,
        life: 1.0
      });
    }
  }

  function spawnParticles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1.5 + Math.random() * 4.5;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        r: 2 + Math.random() * 2.5,
        color,
        life: 1.0
      });
    }
  }

  // Build 120 Machines Organized into 10 Pages (12 per Page)
  const BLUEPRINTS = [];

  // PAGES 1-3 (36 Machines): Twin-Moon Orbits, Multi-Moon Systems & Binary Stars
  for (let i = 0; i < 36; i++) {
    const mode = i % 3;
    const eccFactor = 0.94 + (i % 5) * 0.025;
    const names = [
      'Twin-Moon Planet Orbit', 'Retrograde Collision Orbit', 'Three-Moon Gas Giant',
      'Kepler Inner & Outer Moons', 'Binary Star Circumbinary', 'Trojan Co-Orbital Moons'
    ];
    BLUEPRINTS.push({
      id: BLUEPRINTS.length + 1,
      family: 'orbit',
      name: `${names[i % names.length]} #${i + 1}`,
      planet: 'zerog',
      note: 'Two moons circle the main planet at v = √(GM/r)! Click anywhere with "🌙 Spawn Moon" to add moons, or drag a moon into a crossing path to collide!',
      build() {
        if (mode === 0) {
          const GM = 38000;
          addGravityWell(W * 0.5, H * 0.5, GM, 32, '#38bdf8', 'Main Planet');

          const r1 = 110;
          const v1 = Math.sqrt(GM / r1) * eccFactor;
          spawnOrbitingMoon(W * 0.5, H * 0.5 - r1, -v1, 0, 7, '#facc15');

          const r2 = 175;
          const v2 = Math.sqrt(GM / r2);
          spawnOrbitingMoon(W * 0.5, H * 0.5 + r2, v2, 0, 9, '#a78bfa');
        } else if (mode === 1) {
          const GM = 40000;
          addGravityWell(W * 0.5, H * 0.5, GM, 32, '#f59e0b', 'Main Planet');

          const r = 135;
          const v = Math.sqrt(GM / r);
          spawnOrbitingMoon(W * 0.5, H * 0.5 - r, -v, 0, 8, '#38bdf8');
          spawnOrbitingMoon(W * 0.5, H * 0.5 + r, -v, 0, 8, '#fb7185');
        } else {
          const GM = 46000;
          addGravityWell(W * 0.5, H * 0.5, GM, 35, '#818cf8', 'Super-Planet');
          const moonColors = ['#facc15', '#34d399', '#38bdf8', '#f472b6'];
          [85, 125, 165, 205].forEach((rad, idx) => {
            const v = Math.sqrt(GM / rad);
            const ang = (idx * Math.PI) / 2;
            const mx = W * 0.5 + Math.cos(ang) * rad;
            const my = H * 0.5 + Math.sin(ang) * rad;
            spawnOrbitingMoon(mx, my, -Math.sin(ang) * v, Math.cos(ang) * v, 6 + (idx % 3), moonColors[idx]);
          });
        }
      }
    });
  }

  // PAGES 4-6 (36 Machines): Interactive Pendulums
  for (let i = 0; i < 36; i++) {
    const segments = 1 + (i % 4);
    const isWaveArray = i >= 12 && i < 24;
    const isCradle = i >= 24;
    const title = isCradle
      ? `Newton’s Cradle #${i - 23} (${3 + (i % 4)} Balls)`
      : isWaveArray
      ? `Coupled Wave Pendulum #${i - 11}`
      : `${segments === 1 ? 'Simple' : segments === 2 ? 'Double' : `${segments}-Stage`} Pendulum #${i + 1}`;

    BLUEPRINTS.push({
      id: BLUEPRINTS.length + 1,
      family: 'pendulum',
      name: title,
      planet: i % 6 === 5 ? 'moon' : 'earth',
      note: 'Grab any bob with "🖐️ Grab" and swing it smoothly without snapping the rods!',
      build() {
        if (isCradle) {
          const count = 3 + (i % 4);
          const spacing = 28;
          const startX = W * 0.5 - ((count - 1) * spacing) / 2;
          const len = 185;
          const liftAngle = 0.52;
          for (let k = 0; k < count; k++) {
            const ax = startX + k * spacing;
            const ay = 95;
            const top = addNode(ax, ay, true, 1.0, 5);
            const bx = k === 0 ? ax - Math.sin(liftAngle) * len : ax;
            const by = k === 0 ? ay + Math.cos(liftAngle) * len : ay + len;
            const bob = addNode(bx, by, false, 2.5, 13, null, k === 0);
            addBeam(top, bob);
          }
        } else if (isWaveArray) {
          const count = 5 + (i % 4);
          const spacing = 55;
          const startX = W * 0.5 - ((count - 1) * spacing) / 2;
          const startAngle = 0.44;
          for (let k = 0; k < count; k++) {
            const ax = startX + k * spacing;
            const ay = 85;
            const top = addNode(ax, ay, true, 1.0, 5);
            const len = 155 + k * 22;
            const bob = addNode(
              ax + Math.sin(startAngle) * len,
              ay + Math.cos(startAngle) * len,
              false,
              2.0,
              11,
              null,
              true
            );
            addBeam(top, bob);
          }
        } else {
          const anchor = addNode(W * 0.5, 85, true, 2.0, 7);
          let prev = anchor;
          const segLen = segments === 1 ? 195 : Math.max(64, Math.floor(235 / segments));
          const startAngle = 0.50;
          for (let s = 1; s <= segments; s++) {
            const ang = startAngle * (1 - (s - 1) * 0.12);
            const bx = prev.x + Math.sin(ang) * segLen;
            const by = prev.y + Math.cos(ang) * segLen;
            const bob = addNode(
              bx,
              by,
              false,
              s === segments ? 2.8 : 1.3,
              s === segments ? 14 : 7,
              null,
              s === segments
            );
            addBeam(prev, bob);
            prev = bob;
          }
        }
      }
    });
  }

  // PAGES 7-8 (24 Machines): Bridges & Skyscrapers
  for (let i = 0; i < 24; i++) {
    const bays = 4 + (i % 5);
    const height = 54 + (i % 4) * 16;
    const names = [
      'Warren Truss Bridge', 'Pratt Rail Viaduct', 'Howe Timber Span', 'Cantilever Sky-Bridge',
      'Arch Rib Aqueduct', 'Seismic Base-Isolated Frame'
    ];
    BLUEPRINTS.push({
      id: BLUEPRINTS.length + 1,
      family: 'bridge',
      name: `${names[i % names.length]} Mk-${Math.floor(i / 6) + 1}`,
      planet: i % 4 === 3 ? 'jupiter' : 'earth',
      note: 'Switch materials above (e.g., Balsa Wood vs. Carbon Fiber) and click "Convert Entire Machine", then drop a 10t mass to test fracture limits!',
      build() {
        const startX = 160;
        const spanW = 500;
        const dx = spanW / bays;
        const botY = 335;
        const topY = botY - height;
        const botNodes = [];
        const topNodes = [];

        for (let b = 0; b <= bays; b++) {
          const isEnd = b === 0 || b === bays;
          botNodes.push(addNode(startX + b * dx, botY, isEnd, 1.3, 6));
          if (b < bays) topNodes.push(addNode(startX + (b + 0.5) * dx, topY, false, 1.1, 6));
        }
        for (let b = 0; b < bays; b++) {
          addBeam(botNodes[b], botNodes[b + 1]);
          addBeam(botNodes[b], topNodes[b]);
          addBeam(topNodes[b], botNodes[b + 1]);
          if (b < bays - 1) addBeam(topNodes[b], topNodes[b + 1]);
        }
      }
    });
  }

  // PAGES 9-10 (24 Machines): Rovers & Thruster Vehicles
  for (let i = 0; i < 24; i++) {
    const thrustPower = 0.25 + (i % 6) * 0.11;
    const wheelSize = 14 + (i % 4) * 4;
    const names = [
      'Curiosity Rocker-Bogie', 'Rocket-Assisted Sled', 'Lunar Hopper Lander',
      'Twin-Thruster Dragster', 'Articulated Mars Rover', 'Ion-Drive Skimmer'
    ];
    BLUEPRINTS.push({
      id: BLUEPRINTS.length + 1,
      family: 'rover',
      name: `${names[i % names.length]} v${(i % 8) + 1}.0`,
      planet: i % 3 === 0 ? 'mars' : i % 3 === 1 ? 'moon' : 'earth',
      note: 'Pick up the rover with "🖐️ Grab" to carry or toss it around without snapping its chassis, or toggle Thrusters ON/OFF!',
      build() {
        const cx = 175;
        const cy = FLOOR_Y - 56;
        const c1 = addNode(cx - 46, cy, false, 1.4, 6);
        const c2 = addNode(cx + 46, cy, false, 1.4, 6);
        const top = addNode(cx, cy - 34, false, 1.0, 6, { fx: thrustPower, fy: -thrustPower * 0.14 }, true);
        const w1 = addNode(cx - 42, FLOOR_Y - wheelSize, false, 1.6, wheelSize);
        const w2 = addNode(cx + 42, FLOOR_Y - wheelSize, false, 1.6, wheelSize);

        addBeam(c1, c2);
        addBeam(c1, top);
        addBeam(c2, top);
        addBeam(c1, w1);
        addBeam(c2, w2);
        addBeam(c1, w2);
        addBeam(c2, w1);
      }
    });
  }

  function loadBlueprint(idx) {
    state.activeBpIndex = idx;
    state.currentPage = Math.floor(idx / 12);
    const bp = BLUEPRINTS[idx];
    state.nodes = [];
    state.beams = [];
    state.wells = [];
    state.boulders = [];
    state.particles = [];
    state.shockwaves = [];
    state.peakStressMPa = 0;
    state.settleFrames = 20;

    if (bp.planet && PLANETS[bp.planet]) {
      mechSetPlanet(bp.planet, false);
    }
    bp.build();

    document.getElementById('mech-hud-name').textContent = bp.name;
    document.getElementById('mech-edu-note').textContent = bp.note;
    renderBlueprintPage();
  }

  function renderBlueprintPage() {
    const pageSize = 12;
    const totalPages = Math.ceil(BLUEPRINTS.length / pageSize);
    const start = state.currentPage * pageSize;
    const pageItems = BLUEPRINTS.slice(start, start + pageSize);

    document.getElementById('mech-page-indicator').textContent = `Page ${state.currentPage + 1}/${totalPages}`;
    document.getElementById('mech-prev-page').disabled = state.currentPage === 0;
    document.getElementById('mech-next-page').disabled = state.currentPage >= totalPages - 1;

    const activeFam = pageItems[0] ? pageItems[0].family : 'orbit';
    document.querySelectorAll('[data-pgfam]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-pgfam') === activeFam);
    });

    const list = document.getElementById('mech-bp-list');
    list.innerHTML = pageItems
      .map((bp) => {
        const isSelected = bp.id - 1 === state.activeBpIndex;
        return `
          <button data-bpidx="${bp.id - 1}" class="ctrl-btn ${isSelected ? 'active' : ''} p-1.5 text-left cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="font-mono-tech text-[9px] text-amber-300">#${bp.id} • ${bp.family.toUpperCase()}</span>
              <span class="font-mono-tech text-[9px] uppercase text-slate-300">${bp.planet}</span>
            </div>
            <div class="text-[11px] font-bold truncate">${bp.name}</div>
          </button>
        `;
      })
      .join('');

    list.querySelectorAll('[data-bpidx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        loadBlueprint(parseInt(btn.getAttribute('data-bpidx'), 10));
      });
    });
  }

  window.mechChangePage = function(delta) {
    const totalPages = Math.ceil(BLUEPRINTS.length / 12);
    state.currentPage = Math.max(0, Math.min(totalPages - 1, state.currentPage + delta));
    renderBlueprintPage();
  };

  window.mechJumpPage = function(pageIndex) {
    state.currentPage = pageIndex;
    loadBlueprint(pageIndex * 12);
    if (pageIndex > 0) mechSetTool('grab');
    else mechSetTool('moon');
  };

  window.mechSpawnPresetMoon = function() {
    if (state.wells.length === 0) {
      mechSetPlanet('zerog', false);
      addGravityWell(W * 0.5, H * 0.5, 38000, 32, '#38bdf8', 'Main Planet');
    }
    const w = state.wells[0];
    const r = 85 + Math.random() * 140;
    const ang = Math.random() * Math.PI * 2;
    const colors = ['#facc15', '#38bdf8', '#34d399', '#f472b6', '#c084fc'];
    const col = colors[state.nodes.length % colors.length];
    spawnOrbitingMoon(w.x + Math.cos(ang) * r, w.y + Math.sin(ang) * r, null, null, 8, col);
    spawnParticles(w.x + Math.cos(ang) * r, w.y + Math.sin(ang) * r, col, 14);
  };

  window.mechApplyMaterialToAll = function() {
    const mat = MATERIALS[state.materialKey] || MATERIALS.steel;
    state.settleFrames = 15;
    for (const b of state.beams) {
      b.matKey = state.materialKey;
      b.maxStrain = mat.maxStrain;
      b.stiffness = mat.stiffness;
      b.yieldMPa = mat.yieldMPa;
      b.baseColor = mat.color;
    }
    spawnParticles(W * 0.5, H * 0.45, mat.color, 22);
    document.getElementById('mech-edu-note').textContent = `Converted entire structure to ${mat.name} (Yield Limit: ${mat.yieldMPa} MPa, Stiffness: ${Math.round(mat.stiffness * 100)}%).`;
  };

  document.getElementById('mech-mat-select').addEventListener('change', (e) => {
    state.materialKey = e.target.value;
  });

  window.mechSetPlanet = function(pKey, updateNote = true) {
    state.planet = pKey;
    state.settleFrames = 20;
    const p = PLANETS[pKey];
    document.querySelectorAll('[data-planet]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-planet') === pKey);
    });
    document.getElementById('mech-planet-badge').textContent = `${p.icon} ${p.name} • g = ${p.g.toFixed(2)} m/s²`;
    document.getElementById('mech-atm-label').textContent =
      p.drag === 1 ? 'Vacuum (0.00 atm)' : `Drag: ${((1 - p.drag) * 250).toFixed(2)} atm`;
    if (updateNote) {
      document.getElementById('mech-edu-note').textContent = `Switched gravity field to ${p.name} (g = ${p.g} m/s²).`;
    }
  };

  window.mechSetTool = function(tool) {
    state.tool = tool;
    state.buildStartNode = null;
    state.moonSpawnStart = null;
    document.querySelectorAll('[data-mtool]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-mtool') === tool);
    });
  };

  window.mechTogglePause = function() {
    state.running = !state.running;
    const btn = document.getElementById('mech-play-btn');
    btn.textContent = state.running ? '⏸ Live' : '▶ Paused';
    btn.classList.toggle('active', state.running);
  };

  window.mechToggleSlowMo = function() {
    const oldScale = state.timeScale;
    state.slowMo = !state.slowMo;
    const newScale = state.slowMo ? 0.25 : 1.0;
    state.timeScale = newScale;

    const ratio = newScale / oldScale;
    for (const n of state.nodes) {
      if (n.pinned) continue;
      const vx = n.x - n.oldx;
      const vy = n.y - n.oldy;
      n.oldx = n.x - vx * ratio;
      n.oldy = n.y - vy * ratio;
    }
    for (const b of state.boulders) {
      const vx = b.x - b.oldx;
      const vy = b.y - b.oldy;
      b.oldx = b.x - vx * ratio;
      b.oldy = b.y - vy * ratio;
    }

    document.getElementById('mech-slow-btn').classList.toggle('active', state.slowMo);
  };

  window.mechToggleTrails = function() {
    state.showTrails = !state.showTrails;
    const btn = document.getElementById('mech-trails-btn');
    btn.textContent = state.showTrails ? '✨ Trails: ON' : '✨ Trails: OFF';
    btn.classList.toggle('active', state.showTrails);
    if (!state.showTrails) state.nodes.forEach((n) => (n.trail = []));
  };

  window.mechToggleThrusters = function() {
    state.thrustersOn = !state.thrustersOn;
    const btn = document.getElementById('mech-thruster-btn');
    btn.textContent = state.thrustersOn ? '🔥 Thrusters: ON' : '🔥 Thrusters: OFF';
    btn.classList.toggle('active', state.thrustersOn);
  };

  window.mechReloadBlueprint = function() {
    loadBlueprint(state.activeBpIndex);
  };

  window.mechClearArena = function() {
    state.nodes = [];
    state.beams = [];
    state.wells = [];
    state.boulders = [];
  };

  window.mechStressQuake = function() {
    state.shake = 16;
    state.settleFrames = 0;
    state.nodes.forEach((n) => {
      if (!n.pinned) {
        n.oldx += (Math.random() - 0.5) * 10 * state.timeScale;
        n.oldy += (Math.random() - 0.5) * 8 * state.timeScale;
      }
    });
    spawnParticles(W * 0.5, FLOOR_Y, '#f59e0b', 28);
  };

  window.mechStressWind = function() {
    state.settleFrames = 0;
    state.nodes.forEach((n) => {
      if (!n.pinned) n.oldx -= (5 + Math.random() * 3) * state.timeScale;
    });
    spawnParticles(120, H * 0.45, '#38bdf8', 24);
  };

  function findNearestNode(x, y, maxDist = 36) {
    let best = null;
    let bestD = maxDist;
    for (const n of state.nodes) {
      const d = Math.hypot(n.x - x, n.y - y);
      if (d < bestD) {
        bestD = d;
        best = n;
      }
    }
    return best;
  }

  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (W / rect.width);
    const my = (e.clientY - rect.top) * (H / rect.height);
    state.mouseX = mx;
    state.mouseY = my;
    state.mouseDown = true;

    if (state.tool === 'grab') {
      state.dragNode = findNearestNode(mx, my, 40);
    } else if (state.tool === 'moon') {
      state.moonSpawnStart = { x: mx, y: my };
    } else if (state.tool === 'beam') {
      const existing = findNearestNode(mx, my, 22);
      state.buildStartNode = existing || addNode(mx, my, e.shiftKey, 1.2, 6);
    } else if (state.tool === 'planet') {
      const colors = ['#38bdf8', '#f59e0b', '#ec4899', '#a855f7', '#22c55e'];
      const col = colors[state.wells.length % colors.length];
      addGravityWell(mx, my, 38000, 30, col, `Planet ${state.wells.length + 1}`);
      spawnParticles(mx, my, col, 20);
    } else if (state.tool === 'boulder') {
      state.settleFrames = 0;
      state.boulders.push({ x: mx, y: my, oldx: mx, oldy: my - 4 * state.timeScale, r: 22 });
    } else if (state.tool === 'blast') {
      state.settleFrames = 0;
      triggerExplosion(mx, my, '#fb7185', 38);
      state.nodes.forEach((n) => {
        if (n.pinned) return;
        const dx = n.x - mx;
        const dy = n.y - my;
        const dist = Math.max(18, Math.hypot(dx, dy));
        if (dist < 190) {
          const push = (((1 - dist / 190) * 14) / SUB_STEPS) * state.timeScale;
          n.oldx -= (dx / dist) * push;
          n.oldy -= (dy / dist) * push;
        }
      });
    } else if (state.tool === 'cut') {
      for (const b of state.beams) {
        if (b.broken) continue;
        const midX = (b.n1.x + b.n2.x) * 0.5;
        const midY = (b.n1.y + b.n2.y) * 0.5;
        if (Math.hypot(midX - mx, midY - my) < 24) {
          b.broken = true;
          spawnParticles(midX, midY, '#ef4444', 12);
          break;
        }
      }
    }
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = (e.clientX - rect.left) * (W / rect.width);
    state.mouseY = (e.clientY - rect.top) * (H / rect.height);
  });

  canvas.addEventListener('mouseup', (e) => {
    if (state.dragNode) {
      // Give a brief landing buffer so releasing a grabbed rover/bridge doesn't shatter it on touch-down
      state.settleFrames = 15;
    }
    if (state.tool === 'moon' && state.moonSpawnStart) {
      const dx = state.mouseX - state.moonSpawnStart.x;
      const dy = state.mouseY - state.moonSpawnStart.y;
      const dragDist = Math.hypot(dx, dy);
      const colors = ['#facc15', '#38bdf8', '#34d399', '#f472b6', '#c084fc'];
      const col = colors[state.nodes.length % colors.length];

      if (dragDist < 10) {
        spawnOrbitingMoon(state.moonSpawnStart.x, state.moonSpawnStart.y, null, null, 8, col);
      } else {
        spawnOrbitingMoon(state.moonSpawnStart.x, state.moonSpawnStart.y, dx * 0.14, dy * 0.14, 8, col);
      }
      spawnParticles(state.moonSpawnStart.x, state.moonSpawnStart.y, col, 14);
      state.moonSpawnStart = null;
    } else if (state.tool === 'beam' && state.buildStartNode) {
      const target = findNearestNode(state.mouseX, state.mouseY, 22) || addNode(state.mouseX, state.mouseY, e.shiftKey, 1.2, 6);
      if (target !== state.buildStartNode) addBeam(state.buildStartNode, target);
      state.buildStartNode = null;
    }
    state.dragNode = null;
    state.mouseDown = false;
  });

  function stepPhysics() {
    const pCfg = PLANETS[state.planet];
    const dtScale = state.timeScale / SUB_STEPS;
    const gravStep = pCfg.g * 0.042 * dtScale * dtScale;
    const subDrag = Math.pow(pCfg.drag, state.timeScale / SUB_STEPS);
    if (state.settleFrames > 0) state.settleFrames--;

    let maxStress = 0;

    for (let step = 0; step < SUB_STEPS; step++) {
      for (const n of state.nodes) {
        if (n.pinned || n.dead) continue;
        if (n === state.dragNode && state.mouseDown) {
          // Smooth spring-drag toward cursor so connected beams don't snap from sudden teleportation
          const prevX = n.x;
          const prevY = n.y;
          n.x += (state.mouseX - n.x) * 0.35;
          n.y += (state.mouseY - n.y) * 0.35;
          n.oldx = prevX;
          n.oldy = prevY;
          continue;
        }

        let vx = (n.x - n.oldx) * subDrag;
        let vy = (n.y - n.oldy) * subDrag + gravStep;

        for (const w of state.wells) {
          const dx = w.x - n.x;
          const dy = w.y - n.y;
          const dist = Math.hypot(dx, dy);
          const minR = w.radius + n.radius;
          if (dist < minR && dist > 0.001) {
            if (n.isMoon) {
              triggerExplosion(n.x, n.y, n.color || '#fb923c', 42);
              n.dead = true;
              break;
            }
            const nx = dx / dist;
            const ny = dy / dist;
            n.x = w.x - nx * minR;
            n.y = w.y - ny * minR;
            const vn = vx * nx + vy * ny;
            if (vn > 0) {
              vx -= 1.6 * vn * nx;
              vy -= 1.6 * vn * ny;
            }
          } else {
            const safeR = Math.max(minR * 1.35, dist);
            const r2 = safeR * safeR;
            const accel = (w.mass / r2) * dtScale * dtScale;
            vx += (dx / dist) * accel;
            vy += (dy / dist) * accel;
          }
        }

        if (n.dead) continue;

        if (n.thruster && state.thrustersOn) {
          vx += n.thruster.fx * dtScale * dtScale;
          vy += n.thruster.fy * dtScale * dtScale;
          if (step === 0 && Math.random() < 0.45 * state.timeScale) {
            state.particles.push({
              x: n.x - 6,
              y: n.y,
              vx: (-2.5 - Math.random() * 2) * state.timeScale,
              vy: (Math.random() - 0.5) * 1.2 * state.timeScale,
              r: 3.5,
              color: '#f97316',
              life: 0.7
            });
          }
        }

        n.oldx = n.x;
        n.oldy = n.y;
        n.x += vx;
        n.y += vy;

        if (state.planet !== 'zerog') {
          if (n.y + n.radius > FLOOR_Y) {
            n.y = FLOOR_Y - n.radius;
            n.oldy = n.y + vy * 0.35;
            n.oldx = n.x - vx * 0.985;
          }
          if (n.x < n.radius + 8) { n.x = n.radius + 8; n.oldx = n.x + vx * 0.5; }
          if (n.x > W - n.radius - 8) { n.x = W - n.radius - 8; n.oldx = n.x + vx * 0.5; }
          if (n.y < n.radius + 8) { n.y = n.radius + 8; n.oldy = n.y + vy * 0.5; }
        }
      }

      // Structural Constraints solved INSIDE each sub-step
      for (let iter = 0; iter < 4; iter++) {
        for (const b of state.beams) {
          if (b.broken) continue;
          const dx = b.n2.x - b.n1.x;
          const dy = b.n2.y - b.n1.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const strain = Math.abs(dist - b.len) / b.len;
          const ratio = strain / b.maxStrain;
          b.stressRatio = ratio;
          const currentMPa = ratio * b.yieldMPa;
          if (currentMPa > maxStress) maxStress = currentMPa;

          const isGrabbedBeam =
            state.mouseDown &&
            state.dragNode &&
            (b.n1 === state.dragNode || b.n2 === state.dragNode);

          // Protect beams while actively grabbing or settling so dragging never snaps your machine
          if (ratio > 1.0 && state.settleFrames === 0 && !isGrabbedBeam) {
            b.broken = true;
            spawnParticles((b.n1.x + b.n2.x) * 0.5, (b.n1.y + b.n2.y) * 0.5, b.baseColor, 14);
            continue;
          }

          const diff = ((b.len - dist) / dist) * b.stiffness * 0.5;
          const offX = dx * diff;
          const offY = dy * diff;
          const lock1 = b.n1.pinned || (state.mouseDown && b.n1 === state.dragNode);
          const lock2 = b.n2.pinned || (state.mouseDown && b.n2 === state.dragNode);

          if (!lock1 && !lock2) {
            b.n1.x -= offX; b.n1.y -= offY;
            b.n2.x += offX; b.n2.y += offY;
          } else if (!lock1 && lock2) {
            b.n1.x -= offX * 2; b.n1.y -= offY * 2;
          } else if (lock1 && !lock2) {
            b.n2.x += offX * 2; b.n2.y += offY * 2;
          }
        }
      }

      // Moon-to-Moon Collisions -> Explosion
      for (let i = 0; i < state.nodes.length; i++) {
        const a = state.nodes[i];
        if (!a.isMoon || a.dead) continue;
        for (let j = i + 1; j < state.nodes.length; j++) {
          const b = state.nodes[j];
          if (!b.isMoon || b.dead) continue;
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < a.radius + b.radius) {
            const mx = (a.x + b.x) * 0.5;
            const my = (a.y + b.y) * 0.5;
            triggerExplosion(mx, my, '#f97316', 48);
            a.dead = true;
            b.dead = true;
            document.getElementById('mech-edu-note').textContent = '💥 ORBITAL COLLISION! Two moons collided at hypervelocity and disintegrated into debris!';
          }
        }
      }
    }

    state.nodes = state.nodes.filter((n) => !n.dead);

    if (state.showTrails) {
      for (const n of state.nodes) {
        if (!n.trace) continue;
        const last = n.trail[n.trail.length - 1];
        if (!last || Math.hypot(n.x - last.x, n.y - last.y) > 2.5) {
          n.trail.push({ x: n.x, y: n.y });
          if (n.trail.length > 160) n.trail.shift();
        }
      }
    }

    // Step 10t Stress Boulders
    const fullGrav = pCfg.g * 0.042 * state.timeScale * state.timeScale;
    for (const b of state.boulders) {
      let vx = (b.x - b.oldx) * 0.998;
      let vy = (b.y - b.oldy) * 0.998 + fullGrav;
      b.oldx = b.x;
      b.oldy = b.y;
      b.x += vx;
      b.y += vy;

      if (state.planet !== 'zerog' && b.y + b.r > FLOOR_Y) {
        b.y = FLOOR_Y - b.r;
        b.oldy = b.y + vy * 0.3;
      }

      for (const n of state.nodes) {
        const dx = n.x - b.x;
        const dy = n.y - b.y;
        const dist = Math.hypot(dx, dy);
        const minD = b.r + n.radius;
        if (dist > 0 && dist < minD) {
          const overlap = minD - dist;
          if (!n.pinned) {
            n.x += (dx / dist) * overlap * 0.85;
            n.y += (dy / dist) * overlap * 0.85;
          }
          b.x -= (dx / dist) * overlap * 0.15;
          b.y -= (dy / dist) * overlap * 0.15;
        }
      }
    }

    state.peakStressMPa = Math.min(2999, Math.round(maxStress));

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * state.timeScale;
      p.y += p.vy * state.timeScale;
      p.life -= 0.025 * state.timeScale;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.r += 3.2 * state.timeScale;
      sw.life -= 0.035 * state.timeScale;
      if (sw.life <= 0) state.shockwaves.splice(i, 1);
    }

    if (state.shake > 0) state.shake *= 0.84;

    const intact = state.beams.filter((b) => !b.broken).length;
    const total = state.beams.length;
    const pct = total > 0 ? Math.round((intact / total) * 100) : 100;
    document.getElementById('mech-hud-beams').textContent = total > 0 ? `${pct}% (${intact}/${total})` : 'Orbital';

    const moonCount = state.nodes.filter((n) => n.isMoon).length;
    document.getElementById('mech-hud-bodies').textContent = `${moonCount} Moon${moonCount === 1 ? '' : 's'} • ${state.wells.length} Planet${state.wells.length === 1 ? '' : 's'}`;

    let totalKE = 0;
    for (const n of state.nodes) {
      const vx = ((n.x - n.oldx) * SUB_STEPS) / state.timeScale;
      const vy = ((n.y - n.oldy) * SUB_STEPS) / state.timeScale;
      totalKE += 0.5 * n.mass * (vx * vx + vy * vy) * 12;
    }
    document.getElementById('mech-hud-ke').textContent = `${totalKE.toFixed(1)} kJ`;

    document.getElementById('mech-stress-badge').textContent = `PEAK STRESS: ${state.peakStressMPa} MPa`;
  }

  function renderCanvas() {
    const pCfg = PLANETS[state.planet];
    ctx.fillStyle = pCfg.sky;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    if (state.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }

    // Engineering Grid
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.22)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    if (state.planet !== 'zerog') {
      ctx.fillStyle = pCfg.ground;
      ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
      ctx.strokeStyle = pCfg.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, FLOOR_Y);
      ctx.lineTo(W, FLOOR_Y);
      ctx.stroke();
    }

    // Orbital & Pendulum Motion Trails
    if (state.showTrails) {
      for (const n of state.nodes) {
        if (n.trail.length < 2) continue;
        ctx.strokeStyle = n.color ? `${n.color}77` : 'rgba(56, 189, 248, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(n.trail[0].x, n.trail[0].y);
        for (let t = 1; t < n.trail.length; t++) {
          ctx.lineTo(n.trail[t].x, n.trail[t].y);
        }
        ctx.stroke();
      }
    }

    // Planets / Gravity Wells
    for (const w of state.wells) {
      const grad = ctx.createRadialGradient(w.x, w.y, w.radius * 0.3, w.x, w.y, w.radius * 3.4);
      grad.addColorStop(0, w.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius * 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = w.color;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(w.label, w.x, w.y + w.radius + 14);
    }

    // Explosion Shockwaves
    for (const sw of state.shockwaves) {
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = Math.max(0, sw.life);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1.0;

    // Moon Launch Velocity Aim Preview Line
    if (state.tool === 'moon' && state.moonSpawnStart) {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(state.moonSpawnStart.x, state.moonSpawnStart.y);
      ctx.lineTo(state.mouseX, state.mouseY);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(state.moonSpawnStart.x, state.moonSpawnStart.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Beams
    for (const b of state.beams) {
      if (b.broken) continue;
      const r = Math.min(1, b.stressRatio);
      const col = r > 0.78 ? '#ef4444' : r > 0.48 ? '#f59e0b' : b.baseColor;
      ctx.strokeStyle = col;
      ctx.lineWidth = r > 0.78 ? 4.5 : 3.2;
      ctx.beginPath();
      ctx.moveTo(b.n1.x, b.n1.y);
      ctx.lineTo(b.n2.x, b.n2.y);
      ctx.stroke();
    }

    if (state.tool === 'beam' && state.buildStartNode) {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(state.buildStartNode.x, state.buildStartNode.y);
      ctx.lineTo(state.mouseX, state.mouseY);
      ctx.stroke();
      ctx.restore();
    }

    // Grab Tether Indicator
    if (state.dragNode && state.mouseDown) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(state.dragNode.x, state.dragNode.y);
      ctx.lineTo(state.mouseX, state.mouseY);
      ctx.stroke();
      ctx.restore();
    }

    // Nodes / Moons / Joints
    for (const n of state.nodes) {
      ctx.fillStyle = n.color || (n.pinned ? '#f43f5e' : n.thruster ? '#f97316' : '#e2e8f0');
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // 10-Ton Stress Boulders
    for (const b of state.boulders) {
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('10t', b.x, b.y + 3);
    }

    for (const p of state.particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;
    ctx.restore();
  }

  function loop() {
    if (!document.getElementById('mechPhysicsCanvas')) return;
    if (state.running) stepPhysics();
    renderCanvas();
    window.__mechLabRafId = requestAnimationFrame(loop);
  }

  loadBlueprint(0);
  window.__mechLabRafId = requestAnimationFrame(loop);
}

window.MechanicsPhysicsLab = {
  mount: mountMechanicsPhysicsLab
};