// Interactive Fluid Physics, Buoyancy & Hydraulics Pipe Lab
// File: edu Games/fluid_physics_lab.js
// Self-contained JavaScript module that renders and executes the complete Fluid Physics Lab

function mountFluidPhysicsLab(targetOrId = document.body) {
  const container =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId)
      : targetOrId || document.body;
  if (!container) return;

  if (window.__fluidLabRafId) {
    cancelAnimationFrame(window.__fluidLabRafId);
    window.__fluidLabRafId = null;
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
  <title>Fluid Physics &amp; Pipe Hydraulics Lab</title>
  <style>
    .fluid-lab-root {
      background-color: #0a0e14;
      color: #e2e8f0;
      font-family: 'Inter', sans-serif;
      border-radius: 12px;
      border: 1px solid #253040;
      overflow: hidden;
    }
    .fluid-lab-root * {
      box-sizing: border-box;
      user-select: none;
    }
    .fluid-lab-root .font-mono-tech {
      font-family: 'JetBrains Mono', monospace;
      font-variant-numeric: tabular-nums;
    }
    .fluid-lab-root .panel-bezel {
      background: linear-gradient(145deg, #141b25 0%, #0e131b 100%);
      border: 1px solid #283344;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 6px 18px rgba(0, 0, 0, 0.6);
      border-radius: 10px;
    }
    .fluid-lab-root .tool-btn {
      background: linear-gradient(180deg, #1e293b 0%, #131b26 100%);
      border: 1px solid #334155;
      color: #cbd5e1;
      border-radius: 7px;
      transition: all 0.12s ease;
    }
    .fluid-lab-root .tool-btn:hover {
      border-color: #64748b;
      color: #ffffff;
    }
    .fluid-lab-root .tool-btn.active-tool {
      background: linear-gradient(180deg, #0284c7 0%, #0369a1 100%);
      border-color: #7dd3fc;
      color: #ffffff;
      box-shadow: 0 0 12px rgba(56, 189, 248, 0.45);
    }
    .fluid-lab-root .tool-btn.active-amber {
      background: linear-gradient(180deg, #d97706 0%, #b45309 100%);
      border-color: #fcd34d;
      color: #ffffff;
      box-shadow: 0 0 12px rgba(245, 158, 11, 0.45);
    }
    .fluid-lab-root .tool-btn.active-emerald {
      background: linear-gradient(180deg, #059669 0%, #047857 100%);
      border-color: #6ee7b7;
      color: #ffffff;
      box-shadow: 0 0 12px rgba(16, 185, 129, 0.45);
    }
    .fluid-lab-root input[type="range"].lab-slider {
      -webkit-appearance: none;
      appearance: none;
      width: 100%;
      height: 7px;
      background: #080c11;
      border: 1px solid #2a3647;
      border-radius: 5px;
      outline: none;
    }
    .fluid-lab-root input[type="range"].lab-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 16px;
      height: 16px;
      border-radius: 4px;
      background: #38bdf8;
      border: 1px solid #bae6fd;
      cursor: pointer;
    }
  </style>
</head>
<body>
<div class="fluid-lab-root flex flex-col">

  <!-- TOP HEADER -->
  <header class="bg-[#0d121a] border-b border-[#253040] px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2">
    <div class="flex items-center gap-2.5">
      <div class="w-3 h-3 rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8]"></div>
      <h1 class="text-xs sm:text-sm font-extrabold tracking-wider uppercase text-slate-100">
        MULTI-PHASE FLUID DYNAMICS &amp; HYDRAULIC PIPE LAB
      </h1>
      <span id="lab-particle-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-700/70">
        PARTICLES: 0 • OBJECTS: 0
      </span>
    </div>

    <!-- Preset Experiments & Sim Controls -->
    <div class="flex flex-wrap items-center gap-1.5">
      <button onclick="loadFluidPreset('densityColumn')" class="tool-btn px-2 py-1 text-[11px] font-medium cursor-pointer">Density &amp; Buoyancy</button>
      <button onclick="loadFluidPreset('pipeLoop')" class="tool-btn px-2 py-1 text-[11px] font-medium cursor-pointer">Pumped Pipe Loop</button>
      <button onclick="loadFluidPreset('boiler')" class="tool-btn px-2 py-1 text-[11px] font-medium cursor-pointer">Steam Boiler</button>
      <button onclick="loadFluidPreset('uTube')" class="tool-btn px-2 py-1 text-[11px] font-medium cursor-pointer">U-Tube Manometer</button>
      <div class="h-4 w-[1px] bg-slate-700 mx-0.5"></div>
      <button id="btn-lab-pause" onclick="toggleLabPause()" class="tool-btn px-2.5 py-1 text-[11px] font-mono-tech font-bold text-amber-300 cursor-pointer">PAUSE</button>
      <button onclick="clearFluidsOnly()" class="tool-btn px-2 py-1 text-[11px] font-mono-tech text-sky-300 cursor-pointer">DRAIN FLUIDS</button>
      <button onclick="clearAllLab()" class="tool-btn px-2 py-1 text-[11px] font-mono-tech text-red-300 cursor-pointer">CLEAR ALL</button>
    </div>
  </header>

  <!-- WORKSPACE -->
  <div class="p-2.5 grid grid-cols-1 xl:grid-cols-12 gap-2.5">

    <!-- LEFT TOOL PALETTE (4 cols) -->
    <div class="xl:col-span-4 flex flex-col gap-2.5">

      <!-- 1. FLUIDS & GASES -->
      <section class="panel-bezel p-2.5">
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-sky-400">1. Unlimited Fluids &amp; Gases (Hold Click)</span>
          <span class="text-[10px] font-mono-tech text-slate-400">ρ = Density</span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 gap-1.5">
          <button id="tool-water" onclick="selectLabTool('water')" class="tool-btn active-tool p-2 text-left cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold">💧 Water</span>
              <span class="font-mono-tech text-[10px] opacity-85">ρ 1.00</span>
            </div>
            <div class="text-[9px] opacity-80 mt-0.5">Standard liquid, boils @ 100°C</div>
          </button>

          <button id="tool-oil" onclick="selectLabTool('oil')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-amber-300">🛢️ Light Oil</span>
              <span class="font-mono-tech text-[10px] text-amber-200">ρ 0.78</span>
            </div>
            <div class="text-[9px] text-slate-400 mt-0.5">Buoyant hydrocarbon, floats</div>
          </button>

          <button id="tool-mercury" onclick="selectLabTool('mercury')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-200">⚪ Mercury</span>
              <span class="font-mono-tech text-[10px] text-slate-300">ρ 13.5</span>
            </div>
            <div class="text-[9px] text-slate-400 mt-0.5">Ultra-heavy liquid metal</div>
          </button>

          <button id="tool-coolant" onclick="selectLabTool('coolant')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-emerald-300">🧪 Coolant</span>
              <span class="font-mono-tech text-[10px] text-emerald-200">ρ 1.12</span>
            </div>
            <div class="text-[9px] text-slate-400 mt-0.5">Dense thermal fluid</div>
          </button>

          <button id="tool-gas" onclick="selectLabTool('gas')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-purple-300">💨 Pressurized Gas</span>
              <span class="font-mono-tech text-[10px] text-purple-200">ρ -0.35</span>
            </div>
            <div class="text-[9px] text-slate-400 mt-0.5">Buoyant expanding gas</div>
          </button>

          <button id="tool-stir" onclick="selectLabTool('stir')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-cyan-300">🌀 Vortex / Push</span>
              <span class="font-mono-tech text-[10px] text-cyan-200">FORCE</span>
            </div>
            <div class="text-[9px] text-slate-400 mt-0.5">Drag to swirl &amp; push objects</div>
          </button>
        </div>

        <!-- Pour Flow Rate Slider -->
        <div class="mt-2 pt-2 border-t border-slate-800">
          <div class="flex justify-between text-[10px] mb-0.5">
            <span class="text-slate-300 font-semibold">Pour Stream Rate (Unlimited):</span>
            <span id="lbl-pour-rate" class="font-mono-tech text-sky-300">8 / frame</span>
          </div>
          <input id="slider-pour-rate" type="range" min="2" max="24" step="2" value="8" class="lab-slider" />
        </div>
      </section>

      <!-- 2. DROPPABLE OBJECTS (BUOYANCY & MASS) -->
      <section class="panel-bezel p-2.5">
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-400">2. Drop Objects Into Fluid (Click)</span>
          <span class="text-[10px] font-mono-tech text-slate-400">Buoyancy</span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 gap-1.5">
          <button id="tool-drop-wood" onclick="selectLabTool('drop-wood')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-amber-300">🪵 Wood Block</span>
              <span class="font-mono-tech text-[10px] text-amber-200">ρ 0.52</span>
            </div>
            <div class="text-[9px] text-slate-400 mt-0.5">Floats on water &amp; oil</div>
          </button>

          <button id="tool-drop-ice" onclick="selectLabTool('drop-ice')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-cyan-200">🧊 Ice Cube</span>
              <span class="font-mono-tech text-[10px] text-cyan-200">ρ 0.91</span>
            </div>
            <div class="text-[9px] text-slate-400 mt-0.5">Floats in water, melts in heat</div>
          </button>

          <button id="tool-drop-stone" onclick="selectLabTool('drop-stone')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-stone-300">🪨 Granite Rock</span>
              <span class="font-mono-tech text-[10px] text-stone-300">ρ 2.65</span>
            </div>
            <div class="text-[9px] text-slate-400 mt-0.5">Sinks in water, floats on Hg</div>
          </button>

          <button id="tool-drop-steel" onclick="selectLabTool('drop-steel')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-200">⚙️ Steel Ball</span>
              <span class="font-mono-tech text-[10px] text-slate-300">ρ 7.85</span>
            </div>
            <div class="text-[9px] text-slate-400 mt-0.5">Heavy sinker, floats on Hg</div>
          </button>

          <button id="tool-drop-balloon" onclick="selectLabTool('drop-balloon')" class="tool-btn p-2 text-left cursor-pointer col-span-2 sm:col-span-1 xl:col-span-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-rose-300">🎈 Helium Balloon</span>
              <span class="font-mono-tech text-[10px] text-rose-200">ρ -0.25</span>
            </div>
            <div class="text-[9px] text-slate-400 mt-0.5">Rises through air &amp; liquid, traps under pipes</div>
          </button>
        </div>
      </section>

      <!-- 3. PIPES, VALVES & THERMAL ITEMS -->
      <section class="panel-bezel p-2.5">
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-amber-400">3. Spawn Pipes, Pumps &amp; Items</span>
          <span class="text-[10px] font-mono-tech text-slate-400">Click / Drag</span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 gap-1.5">
          <button id="tool-pipe" onclick="selectLabTool('pipe')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold text-slate-100">🧱 Draw Pipe Wall</div>
            <div class="text-[9px] text-slate-400 mt-0.5">Drag to build pipes &amp; tanks</div>
          </button>

          <button id="tool-spigot" onclick="selectLabTool('spigot')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold text-sky-300">🚰 Auto Spigot</div>
            <div class="text-[9px] text-slate-400 mt-0.5">Continuous fluid emitter</div>
          </button>

          <button id="tool-pump" onclick="selectLabTool('pump')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold text-emerald-300">⚙️ Impeller Pump</div>
            <div class="text-[9px] text-slate-400 mt-0.5">Click placed pump to rotate</div>
          </button>

          <button id="tool-valve" onclick="selectLabTool('valve')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold text-amber-300">🚧 Gate Valve</div>
            <div class="text-[9px] text-slate-400 mt-0.5">Click placed valve to toggle</div>
          </button>

          <button id="tool-heater" onclick="selectLabTool('heater')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold text-orange-400">🔥 Heater Coil</div>
            <div class="text-[9px] text-slate-400 mt-0.5">Boils water &amp; melts ice</div>
          </button>

          <button id="tool-cooler" onclick="selectLabTool('cooler')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold text-cyan-300">❄️ Chiller Coil</div>
            <div class="text-[9px] text-slate-400 mt-0.5">Condenses steam to water</div>
          </button>

          <button id="tool-drain" onclick="selectLabTool('drain')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold text-rose-300">🕳️ Sink / Drain</div>
            <div class="text-[9px] text-slate-400 mt-0.5">Removes touching fluids</div>
          </button>

          <button id="tool-erase" onclick="selectLabTool('erase')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold text-red-300">🧹 Eraser</div>
            <div class="text-[9px] text-slate-400 mt-0.5">Remove walls, objects &amp; fluids</div>
          </button>
        </div>

        <!-- Spigot Fluid Type Selector -->
        <div class="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
          <span class="text-[10px] font-bold uppercase text-slate-400">Auto-Spigot Output:</span>
          <select id="spigot-fluid-select" class="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] font-mono-tech text-sky-300 outline-none">
            <option value="water">Water (ρ 1.00)</option>
            <option value="oil">Light Oil (ρ 0.78)</option>
            <option value="mercury">Mercury (ρ 13.5)</option>
            <option value="coolant">Coolant (ρ 1.12)</option>
            <option value="gas">Pressurized Gas (ρ -0.35)</option>
          </select>
        </div>
      </section>

      <!-- 4. ENVIRONMENT & PHYSICS PARAMETERS -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="text-[11px] font-bold uppercase tracking-wider text-sky-400">4. Physics &amp; Sensor Telemetry</div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span class="text-slate-300">Gravity Acceleration (g)</span>
            <span id="lbl-lab-gravity" class="font-mono-tech text-sky-300">9.81 m/s²</span>
          </div>
          <input id="slider-lab-gravity" type="range" min="-5" max="25" step="0.5" value="9.8" class="lab-slider" />
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span class="text-slate-300">Pump Pressure Boost</span>
            <span id="lbl-lab-pump" class="font-mono-tech text-emerald-300">100%</span>
          </div>
          <input id="slider-lab-pump" type="range" min="20" max="220" step="10" value="100" class="lab-slider" />
        </div>

        <!-- Live Cursor Sensor Box -->
        <div class="bg-[#06090d] border border-slate-800 rounded p-2 font-mono-tech text-[11px] grid grid-cols-2 gap-1.5">
          <div>
            <div class="text-[9px] text-slate-400">PROBE FLUID</div>
            <div id="probe-fluid" class="text-sky-300 font-bold">AIR / EMPTY</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">LOCAL PRESSURE</div>
            <div id="probe-press" class="text-amber-300 font-bold">101.3 kPa</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">FLOW VELOCITY</div>
            <div id="probe-vel" class="text-emerald-300 font-bold">0.00 m/s</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">TEMPERATURE</div>
            <div id="probe-temp" class="text-orange-300 font-bold">22.0 °C</div>
          </div>
        </div>
      </section>
    </div>

    <!-- RIGHT SIMULATION CANVAS (8 cols) -->
    <div class="xl:col-span-8 panel-bezel p-2 flex flex-col">
      <div class="flex flex-wrap items-center justify-between gap-2 px-1 pb-1.5 border-b border-slate-800">
        <div class="flex items-center gap-2">
          <span class="text-xs font-bold uppercase tracking-wider text-slate-200">Interactive Hydraulics Tank &amp; Pipe Sandbox</span>
          <span id="active-tool-banner" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-700/70">
            TOOL: SPAWN WATER (UNLIMITED)
          </span>
        </div>
        <div class="text-[10px] text-slate-400 font-mono-tech">
          Hold click to pour unlimited fluid • Click to drop buoyant/sinking objects
        </div>
      </div>

      <div class="relative w-full bg-[#05080d] rounded-lg mt-1.5 overflow-hidden border border-slate-800" style="aspect-ratio: 16 / 10;">
        <canvas id="fluidLabCanvas" width="800" height="500" class="w-full h-full block cursor-crosshair"></canvas>
      </div>
    </div>

  </div>
</div>

<script>
  (function() {
    const canvas = document.getElementById('fluidLabCanvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const GRID_SIZE = 16;
    const COLS = Math.ceil(W / GRID_SIZE);
    const ROWS = Math.ceil(H / GRID_SIZE);

    const FLUID_TYPES = {
      water: {
        name: 'WATER',
        density: 1.0,
        viscosity: 0.990,
        color: '#0ea5e9',
        highlight: '#7dd3fc',
        boilTemp: 100,
        isGas: false
      },
      oil: {
        name: 'LIGHT OIL',
        density: 0.76,
        viscosity: 0.972,
        color: '#d97706',
        highlight: '#fcd34d',
        boilTemp: 240,
        isGas: false
      },
      mercury: {
        name: 'MERCURY',
        density: 4.2,
        viscosity: 0.982,
        color: '#94a3b8',
        highlight: '#f1f5f9',
        boilTemp: 357,
        isGas: false
      },
      coolant: {
        name: 'COOLANT',
        density: 1.15,
        viscosity: 0.988,
        color: '#10b981',
        highlight: '#6ee7b7',
        boilTemp: 135,
        isGas: false
      },
      gas: {
        name: 'GAS / STEAM',
        density: -0.45,
        viscosity: 0.985,
        color: '#c084fc',
        highlight: '#f3e8ff',
        boilTemp: 999,
        isGas: true
      }
    };

    const BODY_TYPES = {
      'drop-wood': {
        kind: 'wood',
        label: 'WOOD',
        shape: 'box',
        radius: 17,
        density: 0.52,
        fill: '#b45309',
        stroke: '#fcd34d',
        textCol: '#fef3c7'
      },
      'drop-ice': {
        kind: 'ice',
        label: 'ICE',
        shape: 'box',
        radius: 15,
        density: 0.91,
        fill: 'rgba(103, 232, 249, 0.78)',
        stroke: '#cffafe',
        textCol: '#083344'
      },
      'drop-stone': {
        kind: 'stone',
        label: 'ROCK',
        shape: 'circle',
        radius: 16,
        density: 2.65,
        fill: '#57534e',
        stroke: '#a8a29e',
        textCol: '#f5f5f4'
      },
      'drop-steel': {
        kind: 'steel',
        label: 'STEEL',
        shape: 'circle',
        radius: 15,
        density: 3.65,
        fill: '#334155',
        stroke: '#cbd5e1',
        textCol: '#f8fafc'
      },
      'drop-balloon': {
        kind: 'balloon',
        label: 'He',
        shape: 'circle',
        radius: 16,
        density: -0.25,
        fill: '#e11d48',
        stroke: '#fda4af',
        textCol: '#ffffff'
      }
    };

    const state = {
      paused: false,
      activeTool: 'water',
      gravity: 9.8,
      pumpPower: 1.0,
      pourRate: 8,
      particles: [],
      bodies: [],
      walls: [],
      items: [],
      mouse: { x: W / 2, y: H / 2, down: false, prevX: W / 2, prevY: H / 2, dragStart: null },
      spatialGrid: new Array(COLS * ROWS)
    };

    for (let i = 0; i < state.spatialGrid.length; i++) {
      state.spatialGrid[i] = [];
    }

    const TOOL_LABELS = {
      water: 'SPAWN WATER (UNLIMITED)',
      oil: 'SPAWN LIGHT OIL (UNLIMITED)',
      mercury: 'SPAWN MERCURY (UNLIMITED)',
      coolant: 'SPAWN COOLANT (UNLIMITED)',
      gas: 'SPAWN GAS / STEAM (UNLIMITED)',
      stir: 'VORTEX FORCE',
      'drop-wood': 'DROP PINE WOOD BLOCK (ρ 0.52)',
      'drop-ice': 'DROP ICE CUBE (ρ 0.91)',
      'drop-stone': 'DROP GRANITE ROCK (ρ 2.65)',
      'drop-steel': 'DROP STEEL BALL (ρ 7.85)',
      'drop-balloon': 'DROP HELIUM BALLOON (ρ -0.25)',
      pipe: 'DRAW PIPE WALL (DRAG)',
      spigot: 'PLACE AUTO-SPIGOT',
      pump: 'PLACE IMPELLER PUMP',
      valve: 'PLACE GATE VALVE',
      heater: 'PLACE HEATER COIL',
      cooler: 'PLACE CHILLER COIL',
      drain: 'PLACE DRAIN',
      erase: 'ERASER'
    };

    window.selectLabTool = function(tool) {
      state.activeTool = tool;
      document.querySelectorAll('.fluid-lab-root .tool-btn').forEach((b) => {
        b.classList.remove('active-tool', 'active-amber', 'active-emerald');
      });
      const btn = document.getElementById('tool-' + tool);
      if (btn) {
        if (tool.startsWith('drop-')) {
          btn.classList.add('active-emerald');
        } else if (['pipe', 'spigot', 'pump', 'valve', 'heater', 'cooler', 'drain', 'erase'].includes(tool)) {
          btn.classList.add('active-amber');
        } else {
          btn.classList.add('active-tool');
        }
      }
      const banner = document.getElementById('active-tool-banner');
      if (banner) banner.textContent = 'TOOL: ' + (TOOL_LABELS[tool] || tool.toUpperCase());
    };

    window.toggleLabPause = function() {
      state.paused = !state.paused;
      const btn = document.getElementById('btn-lab-pause');
      btn.textContent = state.paused ? 'RESUME' : 'PAUSE';
      btn.classList.toggle('active-amber', state.paused);
    };

    window.clearFluidsOnly = function() {
      state.particles = [];
    };

    window.clearAllLab = function() {
      state.particles = [];
      state.bodies = [];
      state.walls = [];
      state.items = [];
    };

    document.getElementById('slider-lab-gravity').addEventListener('input', (e) => {
      state.gravity = parseFloat(e.target.value);
      document.getElementById('lbl-lab-gravity').textContent = state.gravity.toFixed(2) + ' m/s²';
    });

    document.getElementById('slider-lab-pump').addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      state.pumpPower = val / 100.0;
      document.getElementById('lbl-lab-pump').textContent = val + '%';
    });

    document.getElementById('slider-pour-rate').addEventListener('input', (e) => {
      state.pourRate = parseInt(e.target.value, 10);
      document.getElementById('lbl-pour-rate').textContent = state.pourRate + ' / frame';
    });

    function spawnParticle(type, x, y, vx = 0, vy = 0, temp = null) {
      state.particles.push({
        type,
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: vx + (Math.random() - 0.5) * 0.4,
        vy: vy + (Math.random() - 0.5) * 0.4,
        temp: temp !== null ? temp : (type === 'gas' ? 110 : 22),
        radius: 4.2
      });
    }

    function spawnRigidBody(toolId, x, y) {
      const def = BODY_TYPES[toolId];
      if (!def) return;
      state.bodies.push({
        kind: def.kind,
        label: def.label,
        shape: def.shape,
        x,
        y,
        vx: (Math.random() - 0.5) * 0.25,
        vy: 0.2,
        radius: def.radius,
        density: def.density,
        fill: def.fill,
        stroke: def.stroke,
        textCol: def.textCol,
        angle: (Math.random() - 0.5) * 0.15,
        omega: 0,
        hp: 100
      });
    }

    function addPipeSegment(x1, y1, x2, y2, radius = 8) {
      if (Math.hypot(x2 - x1, y2 - y1) < 4) return;
      state.walls.push({ x1, y1, x2, y2, radius });
    }

    window.loadFluidPreset = function(preset) {
      window.clearAllLab();

      if (preset === 'densityColumn') {
        addPipeSegment(220, 110, 220, 440, 9);
        addPipeSegment(220, 440, 580, 440, 9);
        addPipeSegment(580, 440, 580, 110, 9);

        for (let y = 370; y <= 425; y += 7) {
          for (let x = 240; x <= 560; x += 7) spawnParticle('mercury', x, y);
        }
        for (let y = 265; y <= 360; y += 7) {
          for (let x = 240; x <= 560; x += 7) spawnParticle('water', x, y);
        }
        for (let y = 180; y <= 255; y += 7) {
          for (let x = 240; x <= 560; x += 7) spawnParticle('oil', x, y);
        }

        spawnRigidBody('drop-wood', 320, 145);
        spawnRigidBody('drop-ice', 400, 145);
        spawnRigidBody('drop-stone', 480, 145);
      } else if (preset === 'pipeLoop') {
        addPipeSegment(150, 110, 650, 110, 8);
        addPipeSegment(650, 110, 650, 390, 8);
        addPipeSegment(650, 390, 150, 390, 8);
        addPipeSegment(150, 390, 150, 110, 8);

        addPipeSegment(225, 185, 575, 185, 8);
        addPipeSegment(575, 185, 575, 315, 8);
        addPipeSegment(575, 315, 225, 315, 8);
        addPipeSegment(225, 315, 225, 185, 8);

        state.items.push({ type: 'pump', x: 400, y: 352, dir: 0, open: true });
        state.items.push({ type: 'valve', x: 400, y: 148, dir: 0, open: true });

        for (let x = 170; x <= 630; x += 8) {
          for (let y = 126; y <= 170; y += 8) spawnParticle('coolant', x, y);
          for (let y = 330; y <= 375; y += 8) spawnParticle('coolant', x, y);
        }
        for (let y = 175; y <= 325; y += 8) {
          for (let x = 168; x <= 210; x += 8) spawnParticle('coolant', x, y);
          for (let x = 590; x <= 632; x += 8) spawnParticle('coolant', x, y);
        }
      } else if (preset === 'boiler') {
        addPipeSegment(260, 80, 540, 80, 9);
        addPipeSegment(540, 80, 540, 420, 9);
        addPipeSegment(540, 420, 260, 420, 9);
        addPipeSegment(260, 420, 260, 80, 9);

        state.items.push({ type: 'heater', x: 350, y: 392, dir: 0, open: true });
        state.items.push({ type: 'heater', x: 450, y: 392, dir: 0, open: true });
        state.items.push({ type: 'cooler', x: 350, y: 112, dir: 0, open: true });
        state.items.push({ type: 'cooler', x: 450, y: 112, dir: 0, open: true });

        for (let y = 270; y <= 375; y += 7) {
          for (let x = 280; x <= 520; x += 7) spawnParticle('water', x, y, 0, 0, 75);
        }
      } else if (preset === 'uTube') {
        addPipeSegment(220, 100, 220, 410, 8);
        addPipeSegment(220, 410, 580, 410, 8);
        addPipeSegment(580, 410, 580, 100, 8);
        addPipeSegment(290, 100, 290, 340, 8);
        addPipeSegment(290, 340, 510, 340, 8);
        addPipeSegment(510, 340, 510, 100, 8);

        for (let x = 235; x <= 565; x += 7) {
          for (let y = 355; y <= 395; y += 7) spawnParticle('mercury', x, y);
        }
        for (let x = 235; x <= 275; x += 7) {
          for (let y = 160; y <= 345; y += 7) spawnParticle('water', x, y);
        }
      }
    };

    function getCanvasCoords(e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) * (W / rect.width),
        y: (clientY - rect.top) * (H / rect.height)
      };
    }

    function handlePointerDown(e) {
      const pos = getCanvasCoords(e);
      state.mouse.down = true;
      state.mouse.x = pos.x;
      state.mouse.y = pos.y;
      state.mouse.prevX = pos.x;
      state.mouse.prevY = pos.y;

      for (let i = state.items.length - 1; i >= 0; i--) {
        const it = state.items[i];
        if (Math.hypot(pos.x - it.x, pos.y - it.y) < 22) {
          if (state.activeTool === 'erase') {
            state.items.splice(i, 1);
            return;
          }
          if (it.type === 'pump') {
            it.dir = (it.dir + 1) % 4;
            return;
          }
          if (it.type === 'valve') {
            it.open = !it.open;
            return;
          }
        }
      }

      const tool = state.activeTool;
      if (tool === 'pipe') {
        state.mouse.dragStart = { x: pos.x, y: pos.y };
      } else if (tool.startsWith('drop-')) {
        spawnRigidBody(tool, pos.x, pos.y);
      } else if (['spigot', 'pump', 'valve', 'heater', 'cooler', 'drain'].includes(tool)) {
        const fluidSel = document.getElementById('spigot-fluid-select').value;
        state.items.push({
          type: tool,
          x: pos.x,
          y: pos.y,
          dir: 0,
          open: true,
          fluidType: fluidSel
        });
      } else if (tool === 'erase') {
        eraseAt(pos.x, pos.y);
      }
    }

    function handlePointerMove(e) {
      const pos = getCanvasCoords(e);
      state.mouse.prevX = state.mouse.x;
      state.mouse.prevY = state.mouse.y;
      state.mouse.x = pos.x;
      state.mouse.y = pos.y;

      if (!state.mouse.down) return;
      const tool = state.activeTool;
      if (tool === 'erase') {
        eraseAt(pos.x, pos.y);
      } else if (tool === 'stir') {
        const fx = (pos.x - state.mouse.prevX) * 0.45;
        const fy = (pos.y - state.mouse.prevY) * 0.45;
        for (let i = 0; i < state.particles.length; i++) {
          const p = state.particles[i];
          const d = Math.hypot(p.x - pos.x, p.y - pos.y);
          if (d < 60) {
            const falloff = 1 - d / 60;
            p.vx += fx * falloff;
            p.vy += fy * falloff;
          }
        }
        for (let i = 0; i < state.bodies.length; i++) {
          const b = state.bodies[i];
          const d = Math.hypot(b.x - pos.x, b.y - pos.y);
          if (d < 70) {
            const falloff = 1 - d / 70;
            b.vx += fx * falloff * 0.5;
            b.vy += fy * falloff * 0.5;
            b.omega += (fx - fy) * 0.003;
          }
        }
      }
    }

    function handlePointerUp() {
      if (state.mouse.down && state.activeTool === 'pipe' && state.mouse.dragStart) {
        addPipeSegment(state.mouse.dragStart.x, state.mouse.dragStart.y, state.mouse.x, state.mouse.y, 8);
        state.mouse.dragStart = null;
      }
      state.mouse.down = false;
    }

    function eraseAt(x, y) {
      state.particles = state.particles.filter((p) => Math.hypot(p.x - x, p.y - y) > 24);
      state.bodies = state.bodies.filter((b) => Math.hypot(b.x - x, b.y - y) > b.radius + 14);
      state.items = state.items.filter((it) => Math.hypot(it.x - x, it.y - y) > 22);
      state.walls = state.walls.filter((w) => distToSegment(x, y, w.x1, w.y1, w.x2, w.y2) > 16);
    }

    canvas.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    function distToSegment(px, py, x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const lenSq = dx * dx + dy * dy;
      let t = lenSq === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / lenSq;
      t = Math.max(0, Math.min(1, t));
      const projX = x1 + t * dx;
      const projY = y1 + t * dy;
      return Math.hypot(px - projX, py - projY);
    }

    function resolveSegmentCollision(obj, x1, y1, x2, y2, thickness, restitution = 0.08) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const lenSq = dx * dx + dy * dy;
      let t = lenSq === 0 ? 0 : ((obj.x - x1) * dx + (obj.y - y1) * dy) / lenSq;
      t = Math.max(0, Math.min(1, t));
      const closestX = x1 + t * dx;
      const closestY = y1 + t * dy;
      const distX = obj.x - closestX;
      const distY = obj.y - closestY;
      const dist = Math.hypot(distX, distY);
      const minDist = obj.radius + thickness;

      if (dist < minDist && dist > 0.0001) {
        const nx = distX / dist;
        const ny = distY / dist;
        const overlap = minDist - dist;
        obj.x += nx * overlap;
        obj.y += ny * overlap;

        const vn = obj.vx * nx + obj.vy * ny;
        if (vn < 0) {
          obj.vx -= (1 + restitution) * vn * nx;
          obj.vy -= (1 + restitution) * vn * ny;
          obj.vx *= 0.92;
          obj.vy *= 0.92;
        }
      }
    }

    let spawnCounter = 0;

    function stepFluidPhysics() {
      // 1. Unlimited continuous fluid spawning when holding mouse down
      if (state.mouse.down && FLUID_TYPES[state.activeTool]) {
        const perSubStep = Math.max(1, Math.ceil(state.pourRate / 2));
        for (let s = 0; s < perSubStep; s++) {
          spawnParticle(state.activeTool, state.mouse.x, state.mouse.y, 0, 1.2);
        }
      }

      // 2. Process placed spigots
      spawnCounter++;
      for (let i = 0; i < state.items.length; i++) {
        const it = state.items[i];
        if (it.type === 'spigot' && spawnCounter % 2 === 0) {
          spawnParticle(it.fluidType || 'water', it.x, it.y + 10, 0, 1.5);
        }
      }

      // Clear spatial hash grid
      for (let i = 0; i < state.spatialGrid.length; i++) {
        state.spatialGrid[i].length = 0;
      }

      const gravStep = state.gravity * 0.022;

      // 3. Integrate fluid particles
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        const def = FLUID_TYPES[p.type] || FLUID_TYPES.water;

        if (def.isGas) {
          p.vy -= Math.abs(gravStep) * 0.55;
          p.vx += (Math.random() - 0.5) * 0.16;
        } else {
          p.vy += gravStep;
        }

        p.temp += (22.0 - p.temp) * 0.0006;

        let drained = false;
        for (let j = 0; j < state.items.length; j++) {
          const it = state.items[j];
          const d = Math.hypot(p.x - it.x, p.y - it.y);
          if (it.type === 'drain' && d < 18) {
            drained = true;
            break;
          } else if (it.type === 'pump' && d < 28) {
            const strength = 0.52 * state.pumpPower;
            if (it.dir === 0) p.vx += strength;
            else if (it.dir === 1) p.vy += strength;
            else if (it.dir === 2) p.vx -= strength;
            else if (it.dir === 3) p.vy -= strength;
          } else if (it.type === 'heater' && d < 32) {
            p.temp += 1.4;
            p.vy -= 0.08;
          } else if (it.type === 'cooler' && d < 32) {
            p.temp -= 1.5;
          }
        }

        if (drained) {
          state.particles.splice(i, 1);
          continue;
        }

        if (p.type === 'water' && p.temp >= 100) {
          p.type = 'gas';
          p.vy -= 1.2;
        } else if (p.type === 'gas' && p.temp < 88) {
          p.type = 'water';
          p.vy += 0.5;
        }

        p.vx *= def.viscosity;
        p.vy *= def.viscosity;

        const spd = Math.hypot(p.vx, p.vy);
        if (spd > 9.0) {
          p.vx = (p.vx / spd) * 9.0;
          p.vy = (p.vy / spd) * 9.0;
        }

        p.x += p.vx;
        p.y += p.vy;

        const margin = p.radius + 4;
        if (p.x < margin) { p.x = margin; p.vx *= -0.15; }
        if (p.x > W - margin) { p.x = W - margin; p.vx *= -0.15; }
        if (p.y < margin) { p.y = margin; p.vy *= -0.15; }
        if (p.y > H - margin) { p.y = H - margin; p.vy *= -0.1; p.vx *= 0.94; }

        for (let wIdx = 0; wIdx < state.walls.length; wIdx++) {
          const w = state.walls[wIdx];
          resolveSegmentCollision(p, w.x1, w.y1, w.x2, w.y2, w.radius, 0.1);
        }
        for (let j = 0; j < state.items.length; j++) {
          const it = state.items[j];
          if (it.type === 'valve' && !it.open) {
            resolveSegmentCollision(p, it.x, it.y - 24, it.x, it.y + 24, 7, 0.1);
          }
        }

        const col = Math.max(0, Math.min(COLS - 1, Math.floor(p.x / GRID_SIZE)));
        const row = Math.max(0, Math.min(ROWS - 1, Math.floor(p.y / GRID_SIZE)));
        state.spatialGrid[row * COLS + col].push(i);
      }

      // 4. Pairwise fluid-fluid pressure & density stratification
      const interactRadius = 11.5;
      for (let i = 0; i < state.particles.length; i++) {
        const p1 = state.particles[i];
        const d1 = FLUID_TYPES[p1.type] || FLUID_TYPES.water;
        const col = Math.max(0, Math.min(COLS - 1, Math.floor(p1.x / GRID_SIZE)));
        const row = Math.max(0, Math.min(ROWS - 1, Math.floor(p1.y / GRID_SIZE)));

        for (let r = Math.max(0, row - 1); r <= Math.min(ROWS - 1, row + 1); r++) {
          for (let c = Math.max(0, col - 1); c <= Math.min(COLS - 1, col + 1); c++) {
            const cell = state.spatialGrid[r * COLS + c];
            for (let k = 0; k < cell.length; k++) {
              const j = cell[k];
              if (j <= i) continue;
              const p2 = state.particles[j];
              const dx = p2.x - p1.x;
              const dy = p2.y - p1.y;
              const distSq = dx * dx + dy * dy;

              if (distSq < interactRadius * interactRadius && distSq > 0.0001) {
                const dist = Math.sqrt(distSq);
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = (interactRadius - dist) / interactRadius;

                const immiscibleBoost = (p1.type !== p2.type) ? 1.2 : 1.0;
                const push = overlap * 0.34 * immiscibleBoost;

                const d2 = FLUID_TYPES[p2.type] || FLUID_TYPES.water;
                const totalMass = Math.max(0.2, Math.abs(d1.density) + Math.abs(d2.density));
                const w1 = Math.abs(d2.density) / totalMass;
                const w2 = Math.abs(d1.density) / totalMass;

                p1.vx -= nx * push * w1;
                p1.vy -= ny * push * w1;
                p2.vx += nx * push * w2;
                p2.vy += ny * push * w2;

                const densityDiff = (d1.density - d2.density) * 0.018 * overlap;
                p1.vy += densityDiff;
                p2.vy -= densityDiff;

                const tempTransfer = (p2.temp - p1.temp) * 0.03;
                p1.temp += tempTransfer;
                p2.temp -= tempTransfer;
              }
            }
          }
        }
      }

      // 5. Rigid Body Physics & Smooth Fluid-Body Buoyancy Coupling (No Jumppad Bounce)
      for (let bIdx = state.bodies.length - 1; bIdx >= 0; bIdx--) {
        const b = state.bodies[bIdx];

        // Gravity or Helium lift
        if (b.density < 0) {
          b.vy -= Math.abs(gravStep) * 0.65;
        } else {
          b.vy += gravStep;
        }

        // Gather nearby fluid particles around rigid body using spatial grid
        let submergedDensitySum = 0;
        let fluidVxSum = 0;
        let fluidVySum = 0;
        let fluidTempSum = 0;
        let contactCount = 0;

        const minCol = Math.max(0, Math.floor((b.x - b.radius - 8) / GRID_SIZE));
        const maxCol = Math.min(COLS - 1, Math.floor((b.x + b.radius + 8) / GRID_SIZE));
        const minRow = Math.max(0, Math.floor((b.y - b.radius - 8) / GRID_SIZE));
        const maxRow = Math.min(ROWS - 1, Math.floor((b.y + b.radius + 8) / GRID_SIZE));

        for (let r = minRow; r <= maxRow; r++) {
          for (let c = minCol; c <= maxCol; c++) {
            const cell = state.spatialGrid[r * COLS + c];
            for (let k = 0; k < cell.length; k++) {
              const p = state.particles[cell[k]];
              const dx = p.x - b.x;
              const dy = p.y - b.y;
              const dist = Math.hypot(dx, dy);
              const minDist = b.radius + p.radius;

              if (dist < minDist && dist > 0.0001) {
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = minDist - dist;

                // Gently part fluid particles sideways around the object so water flows past
                // instead of acting like a compressed spring pad
                p.x += nx * overlap * 0.55;
                p.y += ny * overlap * 0.55;
                p.vx += nx * overlap * 0.06 + b.vx * 0.08;
                p.vy += ny * overlap * 0.04 + b.vy * 0.08;

                // Absorb impact momentum on splash entry
                b.vx *= 0.985;
                b.vy *= 0.975;

                const fDef = FLUID_TYPES[p.type] || FLUID_TYPES.water;
                if (!fDef.isGas) {
                  submergedDensitySum += fDef.density;
                  fluidVxSum += p.vx;
                  fluidVySum += p.vy;
                  fluidTempSum += p.temp;
                  contactCount++;
                }
              }
            }
          }
        }

        // Smooth Archimedes' Buoyancy & Quadratic Water Drag
        if (contactCount > 0 && b.density > 0) {
          const avgFluidDensity = submergedDensitySum / contactCount;
          // Strict cap at 1.0 (100% submerged) so compressed bottom particles never over-launch the object
          const submersionFraction = Math.min(1.0, contactCount / 16);
          const buoyancyRatio = avgFluidDensity / b.density;

          // Net upward buoyant force cancels gravity cleanly at equilibrium depth
          const buoyantAccel = gravStep * buoyancyRatio * submersionFraction;
          b.vy -= buoyantAccel;

          // Fluid flow entrainment & strong hydrodynamic drag (prevents bouncing/oscillation)
          const avgFluidVx = fluidVxSum / contactCount;
          const avgFluidVy = fluidVySum / contactCount;
          b.vx += (avgFluidVx - b.vx) * 0.08 * submersionFraction;
          b.vy += (avgFluidVy - b.vy) * 0.12 * submersionFraction;

          // Heavy viscous damping in liquid so entry splash kills downward speed smoothly
          const liquidDamp = 1.0 - (0.11 * submersionFraction);
          b.vx *= liquidDamp;
          b.vy *= liquidDamp;
          b.omega = b.omega * 0.88 + (avgFluidVx - b.vx) * 0.002;

          // Ice melting into liquid water if surrounded by warm fluid
          if (b.kind === 'ice') {
            const avgTemp = fluidTempSum / contactCount;
            if (avgTemp > 26) {
              b.hp -= (avgTemp - 24) * 0.012;
            }
          }
        } else {
          // Air drag
          b.vx *= 0.995;
          b.vy *= 0.995;
        }

        // Heater proximity melts ice cubes into water droplets
        for (let j = 0; j < state.items.length; j++) {
          const it = state.items[j];
          if (it.type === 'heater' && b.kind === 'ice' && Math.hypot(b.x - it.x, b.y - it.y) < 38) {
            b.hp -= 0.45;
          }
        }

        if (b.kind === 'ice' && b.hp <= 0) {
          for (let w = 0; w < 12; w++) {
            spawnParticle('water', b.x, b.y, b.vx * 0.3, b.vy * 0.3, 4);
          }
          state.bodies.splice(bIdx, 1);
          continue;
        }

        // Clamp max vertical rise speed so buoyant objects float up calmly
        if (b.vy < -3.2 && b.density > 0) {
          b.vy = -3.2;
        }

        // Integrate rigid body position & angle
        b.x += b.vx;
        b.y += b.vy;
        b.angle += b.omega;
        b.omega *= 0.92;

        // Tank boundary collisions (low restitution so objects settle rather than bounce)
        const margin = b.radius + 4;
        if (b.x < margin) { b.x = margin; b.vx *= -0.1; }
        if (b.x > W - margin) { b.x = W - margin; b.vx *= -0.1; }
        if (b.y < margin) { b.y = margin; b.vy *= -0.1; }
        if (b.y > H - margin) { b.y = H - margin; b.vy *= -0.05; b.vx *= 0.88; }

        // Pipe wall & closed gate valve collisions for rigid bodies
        for (let wIdx = 0; wIdx < state.walls.length; wIdx++) {
          const w = state.walls[wIdx];
          resolveSegmentCollision(b, w.x1, w.y1, w.x2, w.y2, w.radius, 0.08);
        }
        for (let j = 0; j < state.items.length; j++) {
          const it = state.items[j];
          if (it.type === 'valve' && !it.open) {
            resolveSegmentCollision(b, it.x, it.y - 24, it.x, it.y + 24, 7, 0.08);
          }
        }
      }

      // 6. Rigid body vs Rigid body collisions
      for (let i = 0; i < state.bodies.length; i++) {
        for (let j = i + 1; j < state.bodies.length; j++) {
          const b1 = state.bodies[i];
          const b2 = state.bodies[j];
          const dx = b2.x - b1.x;
          const dy = b2.y - b1.y;
          const dist = Math.hypot(dx, dy);
          const minDist = b1.radius + b2.radius;
          if (dist < minDist && dist > 0.0001) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;
            const m1 = Math.max(0.3, Math.abs(b1.density));
            const m2 = Math.max(0.3, Math.abs(b2.density));
            const totalM = m1 + m2;
            b1.x -= nx * overlap * (m2 / totalM);
            b1.y -= ny * overlap * (m2 / totalM);
            b2.x += nx * overlap * (m1 / totalM);
            b2.y += ny * overlap * (m1 / totalM);

            const rvx = b2.vx - b1.vx;
            const rvy = b2.vy - b1.vy;
            const velAlongNormal = rvx * nx + rvy * ny;
            if (velAlongNormal < 0) {
              const imp = -(1.1 * velAlongNormal) / (1 / m1 + 1 / m2);
              b1.vx -= (imp / m1) * nx;
              b1.vy -= (imp / m1) * ny;
              b2.vx += (imp / m2) * nx;
              b2.vy += (imp / m2) * ny;
            }
          }
        }
      }
    }

    function updateProbeTelemetry() {
      const badge = document.getElementById('lab-particle-badge');
      if (badge) badge.textContent = 'PARTICLES: ' + state.particles.length + ' • OBJECTS: ' + state.bodies.length;

      let nearby = [];
      for (let i = 0; i < state.particles.length; i++) {
        const p = state.particles[i];
        if (Math.hypot(p.x - state.mouse.x, p.y - state.mouse.y) < 26) {
          nearby.push(p);
        }
      }

      const fluidEl = document.getElementById('probe-fluid');
      const pressEl = document.getElementById('probe-press');
      const velEl = document.getElementById('probe-vel');
      const tempEl = document.getElementById('probe-temp');
      if (!fluidEl) return;

      if (nearby.length === 0) {
        fluidEl.textContent = 'AIR / EMPTY';
        pressEl.textContent = '101.3 kPa';
        velEl.textContent = '0.00 m/s';
        tempEl.textContent = '22.0 °C';
      } else {
        const sample = nearby[0];
        const def = FLUID_TYPES[sample.type] || FLUID_TYPES.water;
        let avgVel = 0;
        let avgTemp = 0;
        nearby.forEach((p) => {
          avgVel += Math.hypot(p.vx, p.vy);
          avgTemp += p.temp;
        });
        avgVel /= nearby.length;
        avgTemp /= nearby.length;

        const hydrostaticKpa = 101.3 + (nearby.length * Math.max(0.2, Math.abs(def.density)) * 1.45) + avgVel * 3.2;
        fluidEl.textContent = def.name;
        pressEl.textContent = hydrostaticKpa.toFixed(1) + ' kPa';
        velEl.textContent = (avgVel * 1.8).toFixed(2) + ' m/s';
        tempEl.textContent = avgTemp.toFixed(1) + ' °C';
      }
    }

    function renderLab(timeSec) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Subtle engineering grid
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.45)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Render fluid particles (auto-switches to fast batch fill when > 4500 particles)
      const highCountMode = state.particles.length > 4500;
      for (let i = 0; i < state.particles.length; i++) {
        const p = state.particles[i];
        const def = FLUID_TYPES[p.type] || FLUID_TYPES.water;
        ctx.fillStyle = def.color;
        if (highCountMode) {
          ctx.fillRect(p.x - 3.5, p.y - 3.5, 7, 7);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, def.isGas ? 5.2 : 4.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = def.highlight;
          ctx.beginPath();
          ctx.arc(p.x - 1.3, p.y - 1.3, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Render Droppable Rigid Bodies
      for (let i = 0; i < state.bodies.length; i++) {
        const b = state.bodies[i];
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);

        ctx.fillStyle = b.fill;
        ctx.strokeStyle = b.stroke;
        ctx.lineWidth = 2;

        if (b.shape === 'box') {
          const s = b.radius * 1.65;
          ctx.beginPath();
          ctx.roundRect(-s / 2, -s / 2, s, s, 4);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (b.kind === 'balloon') {
            ctx.strokeStyle = '#fda4af';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(0, b.radius);
            ctx.lineTo(0, b.radius + 12);
            ctx.stroke();
          }
        }

        ctx.fillStyle = b.textCol;
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label, 0, 0);
        ctx.restore();
      }

      // Render Pipe Walls
      ctx.lineCap = 'round';
      for (let i = 0; i < state.walls.length; i++) {
        const w = state.walls[i];
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = w.radius * 2;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.lineTo(w.x2, w.y2);
        ctx.stroke();

        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = w.radius * 0.7;
        ctx.beginPath();
        ctx.moveTo(w.x1, w.y1);
        ctx.lineTo(w.x2, w.y2);
        ctx.stroke();
      }

      // Ghost preview when dragging a new pipe wall
      if (state.mouse.down && state.activeTool === 'pipe' && state.mouse.dragStart) {
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(state.mouse.dragStart.x, state.mouse.dragStart.y);
        ctx.lineTo(state.mouse.x, state.mouse.y);
        ctx.stroke();
        ctx.restore();
      }

      // Render Placed Hydraulic & Thermal Items
      for (let i = 0; i < state.items.length; i++) {
        const it = state.items[i];
        ctx.save();
        ctx.translate(it.x, it.y);

        if (it.type === 'spigot') {
          const def = FLUID_TYPES[it.fluidType] || FLUID_TYPES.water;
          ctx.fillStyle = '#1e293b';
          ctx.strokeStyle = def.color;
          ctx.lineWidth = 2.5;
          ctx.fillRect(-12, -10, 24, 18);
          ctx.strokeRect(-12, -10, 24, 18);
          ctx.fillStyle = def.color;
          ctx.fillRect(-6, 8, 12, 6);
        } else if (it.type === 'pump') {
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.save();
          ctx.rotate(timeSec * 8 * state.pumpPower);
          ctx.strokeStyle = '#6ee7b7';
          ctx.lineWidth = 2;
          for (let b = 0; b < 4; b++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(11, 0);
            ctx.stroke();
          }
          ctx.restore();

          ctx.rotate((it.dir * Math.PI) / 2);
          ctx.fillStyle = '#34d399';
          ctx.beginPath();
          ctx.moveTo(15, 0);
          ctx.lineTo(8, -5);
          ctx.lineTo(8, 5);
          ctx.closePath();
          ctx.fill();
        } else if (it.type === 'valve') {
          ctx.strokeStyle = it.open ? '#10b981' : '#ef4444';
          ctx.fillStyle = it.open ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.75)';
          ctx.lineWidth = 2.5;
          ctx.fillRect(-6, -24, 12, 48);
          ctx.strokeRect(-6, -24, 12, 48);
        } else if (it.type === 'heater') {
          ctx.fillStyle = 'rgba(249, 115, 22, 0.22)';
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fdba74';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('HEAT', 0, 4);
        } else if (it.type === 'cooler') {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#bae6fd';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('COOL', 0, 4);
        } else if (it.type === 'drain') {
          ctx.fillStyle = '#090d16';
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Render Sensor Probe Reticle around Cursor
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(state.mouse.x, state.mouse.y, 18, 0, Math.PI * 2);
      ctx.stroke();
    }

    function loop(ts) {
      if (!document.getElementById('fluidLabCanvas')) return;
      if (!state.paused) {
        stepFluidPhysics();
        stepFluidPhysics();
      }
      updateProbeTelemetry();
      renderLab(ts / 1000);
      window.__fluidLabRafId = requestAnimationFrame(loop);
    }

    window.loadFluidPreset('densityColumn');
    window.__fluidLabRafId = requestAnimationFrame(loop);
  })();
</script>
</body>
</html>`;

  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlMarkup, 'text/html');

  if (!document.getElementById('fluid-lab-styles')) {
    doc.querySelectorAll('style').forEach((styleEl) => {
      const clonedStyle = document.createElement('style');
      clonedStyle.id = 'fluid-lab-styles';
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
  window.FluidPhysicsLab = {
    mount: mountFluidPhysicsLab
  };
}