// Interactive Semiconductor Shaping, Dynamic Gold Pin Bonding & Custom Hardware Architect
// File: edu Games/silicon_foundry.js

function mountSiliconFoundry(targetOrId = document.body) {
  const container =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId)
      : targetOrId || document.body;
  if (!container) return;

  if (window.__siliconFoundryRafId) {
    cancelAnimationFrame(window.__siliconFoundryRafId);
    window.__siliconFoundryRafId = null;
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

  if (!document.getElementById('silicon-foundry-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'silicon-foundry-styles';
    styleEl.textContent = `
      .sf-root {
        background-color: #090d16;
        color: #e2e8f0;
        font-family: 'Inter', sans-serif;
        border-radius: 12px;
        border: 1px solid #253040;
        overflow: hidden;
      }
      .sf-root * {
        box-sizing: border-box;
        user-select: none;
      }
      .sf-root .font-mono-tech {
        font-family: 'JetBrains Mono', monospace;
        font-variant-numeric: tabular-nums;
      }
      .sf-root .panel-bezel {
        background: linear-gradient(145deg, #131b27 0%, #0d131c 100%);
        border: 1px solid #263244;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 6px 18px rgba(0, 0, 0, 0.55);
        border-radius: 10px;
      }
      .sf-root .part-btn {
        background: linear-gradient(180deg, #1e293b 0%, #131b26 100%);
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 8px;
        transition: all 0.14s ease;
      }
      .sf-root .part-btn:hover {
        border-color: #64748b;
        color: #ffffff;
      }
      .sf-root .part-btn.active-part {
        background: linear-gradient(180deg, #d97706 0%, #92400e 100%);
        border-color: #fcd34d;
        color: #ffffff;
        box-shadow: 0 0 14px rgba(245, 158, 11, 0.45);
      }
      .sf-root .tool-btn {
        background: #162030;
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 7px;
        transition: all 0.12s ease;
      }
      .sf-root .tool-btn:hover {
        border-color: #fbbf24;
        color: #ffffff;
      }
      .sf-root .tool-btn.active-tool {
        background: linear-gradient(180deg, #0284c7 0%, #0369a1 100%);
        border-color: #7dd3fc;
        color: #ffffff;
        box-shadow: 0 0 12px rgba(56, 189, 248, 0.35);
      }
      .sf-root input[type="range"].sf-slider {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 7px;
        background: #070b11;
        border: 1px solid #2a3647;
        border-radius: 5px;
        outline: none;
      }
      .sf-root input[type="range"].sf-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 16px;
        height: 16px;
        border-radius: 4px;
        background: #fbbf24;
        border: 1px solid #fef3c7;
        cursor: pointer;
      }
    `;
    document.head.appendChild(styleEl);
  }

  container.innerHTML = `
<div class="sf-root flex flex-col">
  <!-- TOP HEADER -->
  <header class="bg-[#0c111b] border-b border-[#253040] px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <div class="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_10px_#fbbf24]"></div>
      <h1 class="text-xs sm:text-sm font-extrabold tracking-wider uppercase text-slate-100">
        SILICON FOUNDRY &amp; CUSTOM HARDWARE ARCHITECT
      </h1>
      <span id="sf-stage-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-200 border border-amber-700/70">
        CPU PROCESSOR DIE
      </span>
      <span id="sf-post-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-rose-950 text-rose-200 border border-rose-700/70">
        POST: NO GOLD PINS
      </span>
      <span id="sf-xp-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/70">
        0 XP • APPRENTICE
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <button onclick="sfAutoFillPins()" class="tool-btn px-2 py-1 text-[11px] font-mono-tech text-amber-300 cursor-pointer">⚡ Auto-Pin</button>
      <button id="sf-xray-btn" onclick="sfToggleXray()" class="tool-btn px-2 py-1 text-[11px] font-mono-tech text-cyan-300 cursor-pointer">🌡️ Thermal View</button>
      <button id="sf-stress-btn" onclick="sfToggleStressTest()" class="tool-btn px-2.5 py-1 text-[11px] font-mono-tech font-bold text-emerald-300 cursor-pointer">▶ Stress Test</button>
      <button onclick="sfClearBoard()" class="tool-btn px-2 py-1 text-[11px] font-mono-tech text-rose-300 cursor-pointer">CLEAR</button>
      <button onclick="sfResetBoard()" class="tool-btn px-2 py-1 text-[11px] font-mono-tech text-sky-300 cursor-pointer">RESET</button>
    </div>
  </header>

  <!-- CONTRACT / MISSION BAR -->
  <div class="bg-[#111827] border-b border-slate-800 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2">
    <div class="flex items-center gap-2 text-xs">
      <span class="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono-tech text-[10px] font-bold">CONTRACT</span>
      <span id="sf-contract-text" class="text-slate-200 font-medium">Loading contract...</span>
    </div>
    <div class="flex items-center gap-2">
      <span id="sf-contract-status" class="font-mono-tech text-[11px] text-amber-300">In Progress...</span>
      <button onclick="sfNextContract()" class="tool-btn px-2.5 py-1 text-[11px] font-mono-tech text-sky-300 cursor-pointer">Next Contract →</button>
    </div>
  </div>

  <!-- MAIN WORKSPACE -->
  <div class="p-2.5 grid grid-cols-1 xl:grid-cols-12 gap-2.5">

    <!-- LEFT COLUMN: PART TYPE, FABRICATION TOOLS & STATS (5 cols) -->
    <div class="xl:col-span-5 flex flex-col gap-2.5">

      <!-- 1. SELECT HARDWARE COMPONENT -->
      <section class="panel-bezel p-2.5">
        <div class="text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-1.5">
          1. Select Component Architecture
        </div>
        <div class="grid grid-cols-4 gap-1.5">
          <button id="sf-part-cpu" onclick="sfSetPartType('cpu')" class="part-btn active-part p-2 text-center cursor-pointer">
            <div class="text-xs font-extrabold">🧠 CPU</div>
            <div class="text-[9px] opacity-85">360° Edge Pins</div>
          </button>
          <button id="sf-part-ram" onclick="sfSetPartType('ram')" class="part-btn p-2 text-center cursor-pointer">
            <div class="text-xs font-extrabold">📏 RAM</div>
            <div class="text-[9px] opacity-85">DIMM Contacts</div>
          </button>
          <button id="sf-part-ssd" onclick="sfSetPartType('ssd')" class="part-btn p-2 text-center cursor-pointer">
            <div class="text-xs font-extrabold">💾 SSD</div>
            <div class="text-[9px] opacity-85">M.2 Edge Pins</div>
          </button>
          <button id="sf-part-gpu" onclick="sfSetPartType('gpu')" class="part-btn p-2 text-center cursor-pointer">
            <div class="text-xs font-extrabold">🎮 GPU</div>
            <div class="text-[9px] opacity-85">PCIe Fingers</div>
          </button>
        </div>
      </section>

      <!-- 2. METAL SHAPING & PIN BONDING TOOLS -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-sky-400">2. Metal Shaping &amp; Pin Bonding</span>
          <select id="sf-metal-alloy" class="bg-[#080c14] border border-slate-700 text-slate-200 text-[11px] rounded px-1.5 py-0.5 font-mono-tech">
            <option value="copper">Nickel-Plated Copper (High Cooling)</option>
            <option value="emerald">Emerald FR-4 PCB (Standard)</option>
            <option value="gold">24K Gold-Alloy (Max Conductivity)</option>
            <option value="stealth">Brushed Titanium (Rigid)</option>
            <option value="cobalt">Cobalt High-Speed PCB</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-1.5">
          <button id="sf-tool-shape" onclick="sfSetTool('shape')" class="tool-btn active-tool p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🔨 Shape Metal / PCB</div>
            <div class="text-[9px] opacity-85">Sculpt chassis &amp; heatspreader</div>
          </button>
          <button id="sf-tool-pin" onclick="sfSetTool('pin')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">📌 Attach Gold Pins</div>
            <div class="text-[9px] opacity-85">Power &amp; data I/O contacts</div>
          </button>
          <button id="sf-tool-die" onclick="sfSetTool('die')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🔲 Place Silicon Die</div>
            <div class="text-[9px] opacity-85">Required for compute/storage!</div>
          </button>
          <button id="sf-tool-trace" onclick="sfSetTool('trace')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">⚡ Etch Copper Trace</div>
            <div class="text-[9px] opacity-85">Lowers resistance &amp; V-droop</div>
          </button>
        </div>

        <div class="flex items-center justify-between pt-1 border-t border-slate-800 text-[11px]">
          <span class="text-slate-400">Quick Chassis Cut:</span>
          <div class="flex gap-1">
            <button onclick="sfApplyChassisShape('standard')" class="tool-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">Standard</button>
            <button onclick="sfApplyChassisShape('notched')" class="tool-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">Keyed Notch</button>
            <button onclick="sfApplyChassisShape('finned')" class="tool-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">Cooling Fins</button>
            <button onclick="sfApplyChassisShape('xwing')" class="tool-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">X-Cut</button>
          </div>
        </div>
      </section>

      <!-- 3. MODIFY HARDWARE STATS -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-400">3. Electrical &amp; Silicon Stats</span>
          <span id="sf-die-cap-badge" class="font-mono-tech text-[10px] text-sky-300">Silicon Cap: 32 Cores</span>
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span id="sf-lbl-s1-name" class="text-slate-300">Boost Clock Frequency</span>
            <span id="sf-lbl-s1-val" class="font-mono-tech text-amber-300">4.80 GHz</span>
          </div>
          <input id="sf-slider-s1" type="range" min="1.0" max="7.5" step="0.1" value="4.8" class="sf-slider" />
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span id="sf-lbl-s2-name" class="text-slate-300">Core / Module Count</span>
            <span id="sf-lbl-s2-val" class="font-mono-tech text-sky-300">12 Cores</span>
          </div>
          <input id="sf-slider-s2" type="range" min="2" max="64" step="2" value="12" class="sf-slider" />
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span id="sf-lbl-s3-name" class="text-slate-300">L3 Cache / Capacity</span>
            <span id="sf-lbl-s3-val" class="font-mono-tech text-violet-300">32 MB</span>
          </div>
          <input id="sf-slider-s3" type="range" min="4" max="256" step="4" value="32" class="sf-slider" />
        </div>

        <div>
          <div class="flex justify-between text-[11px] mb-0.5">
            <span class="text-slate-300">Core Voltage (V_core)</span>
            <span id="sf-lbl-volt" class="font-mono-tech text-rose-300">1.25 V</span>
          </div>
          <input id="sf-slider-volt" type="range" min="0.80" max="1.65" step="0.05" value="1.25" class="sf-slider" />
        </div>
      </section>

      <!-- 4. NAME & SAVE CUSTOM PART -->
      <section class="panel-bezel p-2.5">
        <div class="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1.5">
          4. Name &amp; Save Custom Hardware Design
        </div>
        <div class="flex gap-1.5">
          <input id="sf-part-name" type="text" placeholder="e.g. Vritin-X99 Gold Edition" class="flex-1 bg-[#06090f] border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-100 font-mono-tech focus:outline-none focus:border-amber-400" />
          <button onclick="sfSaveDesign()" class="px-3 py-1.5 rounded bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-extrabold text-xs cursor-pointer hover:brightness-110">
            💾 SAVE PART
          </button>
        </div>
      </section>
    </div>

    <!-- RIGHT COLUMN: INTERACTIVE FABRICATION TABLE, EDU INSPECTOR & VAULT (7 cols) -->
    <div class="xl:col-span-7 flex flex-col gap-2.5">
      <div class="panel-bezel p-2 flex flex-col">
        <div class="flex flex-wrap items-center justify-between gap-2 px-1 pb-1.5 border-b border-slate-800">
          <span id="sf-canvas-hint" class="text-xs font-bold uppercase tracking-wider text-slate-200">
            Tool: Shape Metal — Sculpt cells and watch Gold Pins move in &amp; out automatically!
          </span>
          <div class="flex items-center gap-3 text-[10px] font-mono-tech">
            <span class="text-slate-300">■ Metal/PCB</span>
            <span class="text-sky-400">■ Silicon Die</span>
            <span class="text-amber-400">▮ Gold Pin</span>
          </div>
        </div>

        <div class="relative w-full bg-[#05080e] rounded-lg mt-1.5 overflow-hidden border border-slate-800" style="aspect-ratio: 16 / 9;">
          <canvas id="sfCanvas" width="800" height="450" class="w-full h-full block cursor-crosshair"></canvas>
        </div>

        <!-- LIVE TELEMETRY BAR -->
        <div class="grid grid-cols-2 sm:grid-cols-6 gap-2 mt-2 bg-[#06090f] border border-slate-800 rounded p-2 font-mono-tech text-[11px]">
          <div>
            <div class="text-[9px] text-slate-400">GOLD PINS</div>
            <div id="sf-tel-pins" class="text-amber-300 font-bold">0 / 0</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">ACTIVE DIES</div>
            <div id="sf-tel-dies" class="text-sky-300 font-bold">0 / 0</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">DYNAMIC TDP</div>
            <div id="sf-tel-tdp" class="text-rose-300 font-bold">0 W</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">DIE TEMP</div>
            <div id="sf-tel-temp" class="text-orange-300 font-bold">26 °C</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">STABILITY</div>
            <div id="sf-tel-stab" class="text-emerald-300 font-bold">0%</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">BENCHMARK</div>
            <div id="sf-tel-score" class="text-violet-300 font-bold">0 PTS</div>
          </div>
        </div>

        <!-- EDUCATIONAL ENGINEERING DIAGNOSTICS PANEL -->
        <div id="sf-edu-box" class="mt-2 bg-[#080d17] border border-slate-800 rounded-lg p-2.5 text-xs flex flex-col gap-1">
          <div class="flex items-center justify-between">
            <span id="sf-edu-title" class="font-mono-tech text-[11px] font-bold text-rose-400">
              ⚠ POST DIAGNOSTIC: ERR_NO_GOLD_PINS — Attach Gold Pins so power &amp; data can reach the die!
            </span>
            <span class="font-mono-tech text-[10px] text-slate-400">P = C · V² · f</span>
          </div>
          <p id="sf-edu-detail" class="text-[11px] text-slate-300 leading-relaxed m-0">
            In real computer hardware, gold-plated pins (LGA/PGA/PCIe/DIMM) resist corrosion and carry clock signals, data buses, and V_core power from the motherboard into the silicon die. Without pins, the chip cannot boot.
          </p>
        </div>
      </div>

      <!-- SAVED HARDWARE INVENTORY -->
      <section class="panel-bezel p-2.5">
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-amber-400">
            5. Saved Hardware Vault (Click any saved part to load &amp; modify)
          </span>
          <span id="sf-saved-count" class="font-mono-tech text-[10px] text-slate-400">0 Saved Parts</span>
        </div>
        <div id="sf-saved-list" class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1"></div>
      </section>
    </div>

  </div>
</div>
`;

  const canvas = document.getElementById('sfCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const STORAGE_KEY = 'vritinmum_silicon_foundry_saves_v3';

  const GRID_COLS = 22;
  const GRID_ROWS = 12;
  const CELL_SIZE = 28;
  const GRID_OX = (W - GRID_COLS * CELL_SIZE) * 0.5;
  const GRID_OY = 46;

  const ALLOYS = {
    copper:  { name: 'Nickel-Copper', fill: '#64748b', edge: '#cbd5e1', thermalBonus: 1.32, condBonus: 1.05 },
    emerald: { name: 'Emerald PCB',   fill: '#065f46', edge: '#34d399', thermalBonus: 1.02, condBonus: 1.00 },
    gold:    { name: '24K Gold-Alloy',fill: '#b45309', edge: '#fcd34d', thermalBonus: 1.40, condBonus: 1.22 },
    stealth: { name: 'Titanium',      fill: '#1e293b', edge: '#94a3b8', thermalBonus: 1.12, condBonus: 0.96 },
    cobalt:  { name: 'Cobalt PCB',    fill: '#1e3a8a', edge: '#60a5fa', thermalBonus: 1.08, condBonus: 1.12 }
  };

  const PART_SPECS = {
    cpu: {
      label: 'CPU PROCESSOR DIE',
      s1Name: 'Boost Clock Frequency', s1Min: 1.5, s1Max: 7.2, s1Step: 0.1, s1Default: 4.8, s1Unit: ' GHz',
      s2Name: 'CPU Core Count',        s2Min: 2,   s2Max: 64,  s2Step: 2,   s2Default: 12,  s2Unit: ' Cores',
      s3Name: 'L3 Smart Cache',        s3Min: 4,   s3Max: 256, s3Step: 4,   s3Default: 32,  s3Unit: ' MB',
      capPerDie: 8
    },
    ram: {
      label: 'DDR5 MEMORY MODULE',
      s1Name: 'Memory Transfer Rate',  s1Min: 2400, s1Max: 9600, s1Step: 200, s1Default: 6400, s1Unit: ' MT/s',
      s2Name: 'DRAM Bank Chips',       s2Min: 4,    s2Max: 32,   s2Step: 2,   s2Default: 16,   s2Unit: ' Chips',
      s3Name: 'Module Capacity',       s3Min: 8,    s3Max: 128,  s3Step: 8,   s3Default: 32,   s3Unit: ' GB',
      capPerDie: 4
    },
    ssd: {
      label: 'NVMe SOLID STATE DRIVE',
      s1Name: 'Seq. Read Bandwidth',   s1Min: 1500, s1Max: 14500, s1Step: 250, s1Default: 7400, s1Unit: ' MB/s',
      s2Name: '3D NAND Flash Packages',s2Min: 2,    s2Max: 16,    s2Step: 2,   s2Default: 8,    s2Unit: ' Dies',
      s3Name: 'Storage Capacity',      s3Min: 256,  s3Max: 8192,  s3Step: 256, s3Default: 2048, s3Unit: ' GB',
      capPerDie: 2
    },
    gpu: {
      label: 'GRAPHICS PROCESSOR (GPU)',
      s1Name: 'Shader Boost Clock',    s1Min: 1200, s1Max: 3400, s1Step: 50, s1Default: 2650, s1Unit: ' MHz',
      s2Name: 'Compute / Ray Units',   s2Min: 16,   s2Max: 160,  s2Step: 8,  s2Default: 80,   s2Unit: ' SMs',
      s3Name: 'GDDR7 VRAM Pool',       s3Min: 4,    s3Max: 48,   s3Step: 4,  s3Default: 16,   s3Unit: ' GB',
      capPerDie: 20
    }
  };

  const CONTRACTS = [
    {
      text: 'Build a 16+ Core CPU over 5.2 GHz with at least 28 Gold Pins attached & ≥85% Stability!',
      check: (st, m) => m.canBoot && st.partType === 'cpu' && m.effectiveS2 >= 16 && st.s1 >= 5.2 && m.attachedPins >= 28 && m.stability >= 85
    },
    {
      text: 'Fabricate an Overclocked DDR5 RAM Stick (≥7600 MT/s) with at least 24 Gold Edge Pins!',
      check: (st, m) => m.canBoot && st.partType === 'ram' && st.s1 >= 7600 && m.attachedPins >= 24 && m.stability >= 80
    },
    {
      text: 'Construct a Gen5 NVMe SSD (≥11,000 MB/s) with 8+ Active NAND Dies and full edge pins!',
      check: (st, m) => m.canBoot && st.partType === 'ssd' && st.s1 >= 11000 && m.connectedDies >= 8 && m.attachedPins >= m.totalPins && m.totalPins > 0
    },
    {
      text: 'Architect a Flagship GPU (≥2900 MHz, ≥24 GB VRAM) scoring over 12,000 Benchmark PTS!',
      check: (st, m) => m.canBoot && st.partType === 'gpu' && st.s1 >= 2900 && st.s3 >= 24 && m.score >= 12000
    }
  ];

  const state = {
    partType: 'cpu',
    tool: 'shape',
    alloy: 'copper',
    s1: 4.8,
    s2: 12,
    s3: 32,
    voltage: 1.25,
    grid: [],
    pinMap: new Map(),
    mouseDown: false,
    paintValue: 1,
    stressTesting: false,
    xrayThermal: false,
    thermalTrip: false,
    dieTempC: 26,
    pulses: [],
    sparks: [],
    xp: 0,
    contractIdx: 0,
    contractDone: false,
    savedParts: []
  };

  try {
    state.savedParts = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    state.savedParts = [];
  }

  function rebuildDynamicPins(autoAttachNew = false) {
    const nextMap = new Map();

    const addPin = (r, c, side, targetX, targetY) => {
      const key = `${r},${c},${side}`;
      const existing = state.pinMap.get(key);
      if (existing) {
        existing.targetX = targetX;
        existing.targetY = targetY;
        nextMap.set(key, existing);
      } else {
        const insetX = side === 'L' ? targetX + 10 : side === 'R' ? targetX - 10 : targetX;
        const insetY = side === 'T' ? targetY + 10 : side === 'B' ? targetY - 10 : targetY;
        nextMap.set(key, {
          key,
          r,
          c,
          side,
          x: insetX,
          y: insetY,
          targetX,
          targetY,
          attached: autoAttachNew,
          extend: autoAttachNew ? 1 : 0
        });
      }
    };

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (state.grid[r][c] === 0) continue;

        const cellLeft = GRID_OX + c * CELL_SIZE;
        const cellTop = GRID_OY + r * CELL_SIZE;
        const emptyTop = r === 0 || state.grid[r - 1][c] === 0;
        const emptyBot = r === GRID_ROWS - 1 || state.grid[r + 1][c] === 0;
        const emptyLeft = c === 0 || state.grid[r][c - 1] === 0;
        const emptyRight = c === GRID_COLS - 1 || state.grid[r][c + 1] === 0;

        if (state.partType === 'cpu') {
          if (emptyTop) addPin(r, c, 'T', cellLeft + CELL_SIZE * 0.5, cellTop - 8);
          if (emptyBot) addPin(r, c, 'B', cellLeft + CELL_SIZE * 0.5, cellTop + CELL_SIZE + 8);
          if (emptyLeft) addPin(r, c, 'L', cellLeft - 8, cellTop + CELL_SIZE * 0.5);
          if (emptyRight) addPin(r, c, 'R', cellLeft + CELL_SIZE + 8, cellTop + CELL_SIZE * 0.5);
        } else if (state.partType === 'ram') {
          if (emptyBot && c !== 11) {
            addPin(r, c, 'B1', cellLeft + CELL_SIZE * 0.28, cellTop + CELL_SIZE + 8);
            addPin(r, c, 'B2', cellLeft + CELL_SIZE * 0.72, cellTop + CELL_SIZE + 8);
          }
        } else if (state.partType === 'ssd') {
          if (emptyLeft && r !== 6) {
            addPin(r, c, 'L1', cellLeft - 8, cellTop + CELL_SIZE * 0.30);
            addPin(r, c, 'L2', cellLeft - 8, cellTop + CELL_SIZE * 0.72);
          }
        } else if (state.partType === 'gpu') {
          if (emptyBot && c !== 6) {
            addPin(r, c, 'B1', cellLeft + CELL_SIZE * 0.28, cellTop + CELL_SIZE + 8);
            addPin(r, c, 'B2', cellLeft + CELL_SIZE * 0.72, cellTop + CELL_SIZE + 8);
          }
        }
      }
    }

    state.pinMap = nextMap;
  }

  function initGridAndPins(shapePreset = 'standard') {
    state.grid = Array.from({ length: GRID_ROWS }, () => new Array(GRID_COLS).fill(0));
    state.pinMap.clear();
    state.pulses = [];
    state.thermalTrip = false;

    if (state.partType === 'cpu') {
      const c0 = 6, c1 = 15, r0 = 2, r1 = 9;
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          if (shapePreset === 'notched' && (r === r0 || r === r1) && (c === 9 || c === 12)) continue;
          if (shapePreset === 'finned' && (c === c0 || c === c1) && r % 2 === 1) continue;
          if (shapePreset === 'xwing' && (r === r0 || r === r1) && (c === c0 || c === c1)) continue;
          state.grid[r][c] = 1;
        }
      }
      for (let r = 4; r <= 7; r++) {
        for (let c = 9; c <= 12; c++) {
          state.grid[r][c] = 2;
        }
      }
    } else if (state.partType === 'ram') {
      for (let r = 3; r <= 7; r++) {
        for (let c = 2; c <= 19; c++) {
          if (shapePreset === 'finned' && r === 3 && c % 2 === 0) continue;
          if (shapePreset === 'notched' && r === 7 && (c === 6 || c === 15)) continue;
          if (shapePreset === 'xwing' && r === 3 && (c < 4 || c > 17)) continue;
          state.grid[r][c] = 1;
        }
      }
      for (let c = 4; c <= 17; c += 3) {
        state.grid[5][c] = 2;
        state.grid[6][c] = 2;
      }
    } else if (state.partType === 'ssd') {
      for (let r = 3; r <= 7; r++) {
        for (let c = 4; c <= 18; c++) {
          if (shapePreset === 'finned' && (r === 3 || r === 7) && c % 2 === 1) continue;
          if (shapePreset === 'notched' && c === 18 && r === 5) continue;
          if (shapePreset === 'xwing' && c > 15 && (r === 3 || r === 7)) continue;
          state.grid[r][c] = 1;
        }
      }
      state.grid[4][6] = 2;
      state.grid[5][6] = 2;
      for (let c = 9; c <= 16; c += 3) {
        state.grid[4][c] = 2;
        state.grid[5][c] = 2;
        state.grid[6][c] = 2;
      }
    } else if (state.partType === 'gpu') {
      for (let r = 2; r <= 9; r++) {
        for (let c = 3; c <= 18; c++) {
          if (shapePreset === 'finned' && r === 2 && c % 2 === 1) continue;
          if (shapePreset === 'notched' && r === 9 && (c === 9 || c === 13)) continue;
          if (shapePreset === 'xwing' && r === 2 && (c < 5 || c > 16)) continue;
          state.grid[r][c] = 1;
        }
      }
      for (let r = 4; r <= 7; r++) {
        for (let c = 9; c <= 12; c++) {
          state.grid[r][c] = 2;
        }
      }
      state.grid[4][7] = 2; state.grid[6][7] = 2;
      state.grid[4][14] = 2; state.grid[6][14] = 2;
    }

    rebuildDynamicPins(false);
  }

  const s1Slider = document.getElementById('sf-slider-s1');
  const s2Slider = document.getElementById('sf-slider-s2');
  const s3Slider = document.getElementById('sf-slider-s3');
  const voltSlider = document.getElementById('sf-slider-volt');
  const alloySelect = document.getElementById('sf-metal-alloy');

  function syncStatSlidersToPart() {
    const spec = PART_SPECS[state.partType];
    document.getElementById('sf-stage-badge').textContent = spec.label;

    document.getElementById('sf-lbl-s1-name').textContent = spec.s1Name;
    s1Slider.min = spec.s1Min; s1Slider.max = spec.s1Max; s1Slider.step = spec.s1Step; s1Slider.value = spec.s1Default;
    state.s1 = spec.s1Default;

    document.getElementById('sf-lbl-s2-name').textContent = spec.s2Name;
    s2Slider.min = spec.s2Min; s2Slider.max = spec.s2Max; s2Slider.step = spec.s2Step; s2Slider.value = spec.s2Default;
    state.s2 = spec.s2Default;

    document.getElementById('sf-lbl-s3-name').textContent = spec.s3Name;
    s3Slider.min = spec.s3Min; s3Slider.max = spec.s3Max; s3Slider.step = spec.s3Step; s3Slider.value = spec.s3Default;
    state.s3 = spec.s3Default;

    updateStatLabels();
  }

  function updateStatLabels() {
    const spec = PART_SPECS[state.partType];
    document.getElementById('sf-lbl-s1-val').textContent = (spec.s1Step < 1 ? state.s1.toFixed(2) : state.s1) + spec.s1Unit;
    document.getElementById('sf-lbl-s2-val').textContent = state.s2 + spec.s2Unit;
    document.getElementById('sf-lbl-s3-val').textContent = state.s3 + spec.s3Unit;
    document.getElementById('sf-lbl-volt').textContent = state.voltage.toFixed(2) + ' V';
  }

  function updateContractBanner() {
    document.getElementById('sf-contract-text').textContent = CONTRACTS[state.contractIdx].text;
    const statusEl = document.getElementById('sf-contract-status');
    if (state.contractDone) {
      statusEl.textContent = '✓ COMPLETE (+150 XP)';
      statusEl.className = 'font-mono-tech text-[11px] text-emerald-300 font-bold';
    } else {
      statusEl.textContent = 'In Progress...';
      statusEl.className = 'font-mono-tech text-[11px] text-amber-300';
    }
  }

  s1Slider.addEventListener('input', (e) => { state.s1 = parseFloat(e.target.value); updateStatLabels(); });
  s2Slider.addEventListener('input', (e) => { state.s2 = parseFloat(e.target.value); updateStatLabels(); });
  s3Slider.addEventListener('input', (e) => { state.s3 = parseFloat(e.target.value); updateStatLabels(); });
  voltSlider.addEventListener('input', (e) => { state.voltage = parseFloat(e.target.value); updateStatLabels(); });
  alloySelect.addEventListener('change', (e) => { state.alloy = e.target.value; });

  window.sfSetPartType = function(type) {
    state.partType = type;
    document.querySelectorAll('.sf-root .part-btn').forEach((b) => b.classList.remove('active-part'));
    const btn = document.getElementById('sf-part-' + type);
    if (btn) btn.classList.add('active-part');
    syncStatSlidersToPart();
    initGridAndPins('standard');
  };

  window.sfSetTool = function(tool) {
    state.tool = tool;
    document.querySelectorAll('.sf-root .tool-btn').forEach((b) => b.classList.remove('active-tool'));
    const btn = document.getElementById('sf-tool-' + tool);
    if (btn) btn.classList.add('active-tool');

    const hints = {
      shape: 'Tool: Shape Metal — Sculpt cells and watch Gold Pins move in & out automatically!',
      pin:   'Tool: Attach Gold Pins — Click or sweep along outer edge sockets to bond gold pins!',
      die:   'Tool: Place Silicon Die — Click substrate cells to mount compute/storage dies!',
      trace: 'Tool: Etch Copper Trace — Route high-speed bus traces for live signal pulses'
    };
    document.getElementById('sf-canvas-hint').textContent = hints[tool] || '';
  };

  window.sfApplyChassisShape = function(shape) {
    initGridAndPins(shape);
    spawnSparks(W * 0.5, H * 0.5, '#38bdf8', 18);
  };

  window.sfAutoFillPins = function() {
    for (const pin of state.pinMap.values()) {
      pin.attached = true;
      spawnSparks(pin.targetX, pin.targetY, '#fbbf24', 2);
    }
  };

  window.sfClearBoard = function() {
    state.grid = Array.from({ length: GRID_ROWS }, () => new Array(GRID_COLS).fill(0));
    state.pinMap.clear();
    state.pulses = [];
    state.stressTesting = false;
    state.thermalTrip = false;
    state.dieTempC = 25;
    document.getElementById('sf-stress-btn').textContent = '▶ Stress Test';
  };

  window.sfResetBoard = function() {
    state.stressTesting = false;
    state.thermalTrip = false;
    state.dieTempC = 26;
    document.getElementById('sf-stress-btn').textContent = '▶ Stress Test';
    initGridAndPins('standard');
  };

  window.sfToggleXray = function() {
    state.xrayThermal = !state.xrayThermal;
    const btn = document.getElementById('sf-xray-btn');
    btn.classList.toggle('active-tool', state.xrayThermal);
  };

  window.sfToggleStressTest = function() {
    const metrics = computeMetrics();
    if (!metrics.canBoot) {
      spawnSparks(W * 0.5, H * 0.5, '#f43f5e', 16);
      return;
    }
    state.thermalTrip = false;
    state.stressTesting = !state.stressTesting;
    const btn = document.getElementById('sf-stress-btn');
    btn.textContent = state.stressTesting ? '⏹ Stop Stress Test' : '▶ Stress Test';
  };

  window.sfNextContract = function() {
    state.contractIdx = (state.contractIdx + 1) % CONTRACTS.length;
    state.contractDone = false;
    updateContractBanner();
  };

  function spawnSparks(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1 + Math.random() * 3.2;
      state.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.8,
        life: 1.0,
        color
      });
    }
  }

  // BFS continuity check: finds which silicon dies are connected to at least 1 attached gold pin!
  function getConnectedDieCells() {
    const visited = Array.from({ length: GRID_ROWS }, () => new Array(GRID_COLS).fill(false));
    const queue = [];

    for (const pin of state.pinMap.values()) {
      if (pin.attached && state.grid[pin.r] && state.grid[pin.r][pin.c] !== 0 && !visited[pin.r][pin.c]) {
        visited[pin.r][pin.c] = true;
        queue.push([pin.r, pin.c]);
      }
    }

    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (queue.length > 0) {
      const [r, c] = queue.shift();
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < GRID_ROWS && nc >= 0 && nc < GRID_COLS && !visited[nr][nc] && state.grid[nr][nc] !== 0) {
          visited[nr][nc] = true;
          queue.push([nr, nc]);
        }
      }
    }

    const connectedSet = new Set();
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (state.grid[r][c] === 2 && visited[r][c]) {
          connectedSet.add(`${r},${c}`);
        }
      }
    }
    return connectedSet;
  }

  function computeMetrics() {
    let metalCells = 0;
    let totalDieCells = 0;
    let traceCells = 0;
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (state.grid[r][c] === 1) metalCells++;
        else if (state.grid[r][c] === 2) totalDieCells++;
        else if (state.grid[r][c] === 3) traceCells++;
      }
    }

    const totalSubstrate = metalCells + totalDieCells + traceCells;
    let attachedPins = 0;
    const totalPins = state.pinMap.size;
    for (const pin of state.pinMap.values()) {
      if (pin.attached) attachedPins++;
    }

    const connectedSet = getConnectedDieCells();
    const connectedDies = connectedSet.size;
    const spec = PART_SPECS[state.partType];

    // Strict POST (Power-On Self-Test) checks
    let postError = null;
    let eduTitle = '';
    let eduDetail = '';

    if (totalSubstrate === 0) {
      postError = 'ERR_NO_SUBSTRATE';
      eduTitle = '⚠ POST HALT (0x01): ERR_NO_SUBSTRATE — Empty Fabrication Bed';
      eduDetail = 'There is no PCB substrate or metal heatspreader on the table. Select "Shape Metal / PCB" to build a physical package first.';
    } else if (totalDieCells === 0) {
      postError = 'ERR_NO_SILICON_DIE';
      eduTitle = '⚠ POST HALT (0x02): ERR_NO_SILICON_DIE — No Semiconductor Logic Installed';
      eduDetail = 'A bare metal lid or empty PCB has no transistors! Switch to "Place Silicon Die" and mount silicon cores, DRAM banks, or NAND flash chips.';
    } else if (attachedPins === 0) {
      postError = 'ERR_NO_GOLD_PINS';
      eduTitle = '⚠ POST HALT (0x03): ERR_NO_GOLD_PINS — Open Power & I/O Bus';
      eduDetail = 'Gold-plated contacts deliver V_core power and high-speed data lines from the motherboard socket. Use "Attach Gold Pins" or click "Auto-Pin".';
    } else if (connectedDies === 0) {
      postError = 'ERR_ISOLATED_DIE';
      eduTitle = '⚠ POST HALT (0x04): ERR_ISOLATED_DIE — Silicon Die Disconnected from Pins';
      eduDetail = 'Your silicon die is on an isolated island with no conductive substrate or copper traces reaching your attached gold pins!';
    } else if (state.thermalTrip) {
      postError = 'ERR_THERMTRIP_115C';
      eduTitle = '🔥 EMERGENCY SHUTDOWN: THERMTRIP (>115 °C) — Thermal Runaway!';
      eduDetail = 'Heat generation (P = C·V²·f) exceeded your heatspreader’s cooling capacity! Add more metal mass, lower Core Voltage, or switch to Nickel-Copper / Gold alloy.';
    }

    const canBoot = postError === null;

    if (!canBoot) {
      return {
        canBoot: false,
        postError,
        eduTitle,
        eduDetail,
        attachedPins,
        totalPins,
        totalDieCells,
        connectedDies,
        connectedSet,
        traceCells,
        metalCells,
        maxSupportedS2: connectedDies * spec.capPerDie,
        effectiveS2: 0,
        tdpW: 0,
        stability: 0,
        score: 0,
        throttled: false
      };
    }

    const pinRatio = totalPins > 0 ? attachedPins / totalPins : 1;
    const alloyInfo = ALLOYS[state.alloy];

    // Physical silicon die area caps how many active cores/chips can actually operate
    const maxSupportedS2 = Math.max(spec.s2Min, connectedDies * spec.capPerDie);
    const effectiveS2 = Math.min(state.s2, maxSupportedS2);
    const dieBottlenecked = state.s2 > maxSupportedS2;

    const normS1 = state.s1 / spec.s1Default;
    const normS2 = effectiveS2 / spec.s2Default;
    const normS3 = state.s3 / spec.s3Default;

    // Realistic dynamic switching power: P ~ C * V^2 * f
    const heatsinkArea = Math.max(4, metalCells + traceCells * 1.4);
    const rawTdp = (18 + normS1 * 36 + normS2 * 30 + connectedDies * 3) * (state.voltage * state.voltage);
    const tdpW = Math.max(5, Math.round(rawTdp / (alloyInfo.thermalBonus * Math.sqrt(heatsinkArea / 36))));

    // Stability physics: high clock needs sufficient V_core, while copper traces reduce V-droop
    const reqVolt = 0.84 + normS1 * 0.34;
    const vdroopRelief = Math.min(0.14, traceCells * 0.015);
    const effectiveVolt = state.voltage + vdroopRelief;
    const voltPenalty = effectiveVolt < reqVolt ? (reqVolt - effectiveVolt) * 145 : 0;
    const pinStarvePenalty = pinRatio < 0.35 ? (0.35 - pinRatio) * 110 : 0;
    const thermalPenalty = state.dieTempC > 85 ? (state.dieTempC - 85) * 1.4 : 0;

    const stability = Math.max(5, Math.min(100, Math.round(100 - voltPenalty - pinStarvePenalty - thermalPenalty)));
    const throttled = state.dieTempC >= 95;
    const throttleMult = throttled ? Math.max(0.45, 1 - (state.dieTempC - 95) * 0.025) : 1.0;

    const rawScore =
      (normS1 * 3400 + normS2 * 3000 + normS3 * 1500 + connectedDies * 260 + traceCells * 115) *
      (0.25 + 0.75 * pinRatio) *
      alloyInfo.condBonus *
      (stability / 100) *
      throttleMult;
    const score = Math.round(rawScore);

    // Educational live feedback message
    if (throttled) {
      eduTitle = `🌡️ THERMAL THROTTLING (${Math.round(state.dieTempC)} °C) — Clock Speed Reduced!`;
      eduDetail = `Die temperature passed 95 °C! Like real CPUs/GPUs, firmware is reducing boost clocks to prevent silicon damage. Widen your metal heatspreader or lower V_core.`;
    } else if (dieBottlenecked) {
      eduTitle = `🔲 SILICON AREA BOTTLENECK — Only ${effectiveS2}/${state.s2}${spec.s2Unit} Active`;
      eduDetail = `Each Silicon Die block physically holds ${spec.capPerDie}${spec.s2Unit} of lithography. Place more Silicon Dies on the substrate to unlock full ${state.s2}${spec.s2Unit} capacity!`;
    } else if (voltPenalty > 8) {
      eduTitle = `⚡ V_DROOP INSTABILITY — Increase Core Voltage or Etch Copper Traces`;
      eduDetail = `At ${state.s1}${spec.s1Unit}, transistors need ~${reqVolt.toFixed(2)} V to switch cleanly without bit-flips. Etching copper traces also lowers impedance!`;
    } else {
      eduTitle = `✓ POST PASSED — ${connectedDies}/${totalDieCells} Silicon Dies Online • ${Math.round(pinRatio * 100)}% I/O Bus`;
      eduDetail = `Switching power scales quadratically with voltage (P = C·V²·f = ${tdpW} W). ${alloyInfo.name} conducts heat away from the ${connectedDies} active die(s) at ${Math.round(state.dieTempC)} °C.`;
    }

    return {
      canBoot: true,
      postError: null,
      eduTitle,
      eduDetail,
      attachedPins,
      totalPins,
      totalDieCells,
      connectedDies,
      connectedSet,
      traceCells,
      metalCells,
      maxSupportedS2,
      effectiveS2,
      tdpW,
      stability,
      score,
      throttled
    };
  }

  window.sfSaveDesign = function() {
    const metrics = computeMetrics();
    if (!metrics.canBoot) {
      spawnSparks(W * 0.5, H * 0.5, '#f43f5e', 16);
      return;
    }

    const nameInput = document.getElementById('sf-part-name');
    const customName = nameInput.value.trim() || `${state.partType.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const spec = PART_SPECS[state.partType];

    const attachedKeys = [];
    for (const [key, pin] of state.pinMap.entries()) {
      if (pin.attached) attachedKeys.push(key);
    }

    const record = {
      id: Date.now(),
      name: customName,
      partType: state.partType,
      alloy: state.alloy,
      s1: state.s1,
      s2: state.s2,
      s3: state.s3,
      voltage: state.voltage,
      grid: state.grid.map((row) => [...row]),
      attachedKeys,
      summary: `${(spec.s1Step < 1 ? state.s1.toFixed(1) : state.s1)}${spec.s1Unit} • ${metrics.effectiveS2}${spec.s2Unit} • ${state.s3}${spec.s3Unit}`,
      pinsLabel: `${metrics.attachedPins}/${metrics.totalPins} Gold Pins`,
      score: metrics.score
    };

    state.savedParts.unshift(record);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedParts));
    } catch (e) {}

    nameInput.value = '';
    spawnSparks(W * 0.5, H * 0.5, '#34d399', 22);
    renderSavedVault();
  };

  window.sfLoadDesign = function(id) {
    const item = state.savedParts.find((p) => p.id === id);
    if (!item) return;

    window.sfSetPartType(item.partType);
    state.alloy = item.alloy || 'copper';
    alloySelect.value = state.alloy;

    state.s1 = item.s1; s1Slider.value = item.s1;
    state.s2 = item.s2; s2Slider.value = item.s2;
    state.s3 = item.s3; s3Slider.value = item.s3;
    state.voltage = item.voltage; voltSlider.value = item.voltage;
    updateStatLabels();

    if (item.grid) {
      state.grid = item.grid.map((row) => [...row]);
      state.pinMap.clear();
      rebuildDynamicPins(false);
    }
    if (Array.isArray(item.attachedKeys)) {
      for (const key of item.attachedKeys) {
        const pin = state.pinMap.get(key);
        if (pin) {
          pin.attached = true;
          pin.extend = 1;
        }
      }
    }
  };

  window.sfDeleteDesign = function(id, event) {
    if (event) event.stopPropagation();
    state.savedParts = state.savedParts.filter((p) => p.id !== id);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedParts));
    } catch (e) {}
    renderSavedVault();
  };

  function renderSavedVault() {
    const listEl = document.getElementById('sf-saved-list');
    const countEl = document.getElementById('sf-saved-count');
    countEl.textContent = `${state.savedParts.length} Saved Part${state.savedParts.length === 1 ? '' : 's'}`;

    if (state.savedParts.length === 0) {
      listEl.innerHTML = `<div class="col-span-full text-xs text-slate-500 font-mono-tech py-3 text-center border border-dashed border-slate-800 rounded">No custom parts saved yet. Build a bootable part (POST PASSED) and click SAVE PART!</div>`;
      return;
    }

    const icons = { cpu: '🧠', ram: '📏', ssd: '💾', gpu: '🎮' };
    listEl.innerHTML = state.savedParts.map((item) => `
      <div onclick="sfLoadDesign(${item.id})" class="bg-[#070b12] hover:bg-[#111927] border border-slate-800 hover:border-amber-400/70 rounded-lg p-2 cursor-pointer transition flex items-start justify-between gap-2">
        <div>
          <div class="text-xs font-bold text-slate-100">${icons[item.partType] || '🔧'} ${item.name}</div>
          <div class="text-[10px] font-mono-tech text-slate-400 mt-0.5">${item.summary}</div>
          <div class="text-[10px] font-mono-tech text-amber-300 mt-0.5">${item.pinsLabel} • ${item.score} PTS</div>
        </div>
        <button onclick="sfDeleteDesign(${item.id}, event)" class="text-slate-500 hover:text-rose-400 text-xs px-1 cursor-pointer" title="Delete">✕</button>
      </div>
    `).join('');
  }

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (cx - rect.left) * (W / rect.width),
      y: (cy - rect.top) * (H / rect.height)
    };
  }

  function interactAt(x, y, isInitialClick) {
    state.thermalTrip = false;

    if (state.tool === 'pin') {
      for (const pin of state.pinMap.values()) {
        if (Math.hypot(pin.targetX - x, pin.targetY - y) < 17) {
          const prev = pin.attached;
          pin.attached = isInitialClick ? !pin.attached : true;
          if (!prev && pin.attached) {
            spawnSparks(pin.targetX, pin.targetY, '#fbbf24', 7);
          }
        }
      }
      return;
    }

    const c = Math.floor((x - GRID_OX) / CELL_SIZE);
    const r = Math.floor((y - GRID_OY) / CELL_SIZE);
    if (r < 0 || r >= GRID_ROWS || c < 0 || c >= GRID_COLS) return;

    const cx = GRID_OX + (c + 0.5) * CELL_SIZE;
    const cy = GRID_OY + (r + 0.5) * CELL_SIZE;

    if (state.tool === 'shape') {
      if (isInitialClick) {
        state.paintValue = state.grid[r][c] === 0 ? 1 : 0;
      }
      if (state.grid[r][c] !== state.paintValue) {
        state.grid[r][c] = state.paintValue;
        rebuildDynamicPins(false);
        spawnSparks(cx, cy, state.paintValue === 1 ? '#38bdf8' : '#fb923c', 6);
      }
    } else if (state.tool === 'die') {
      if (state.grid[r][c] !== 0) {
        const nextVal = isInitialClick && state.grid[r][c] === 2 ? 1 : 2;
        if (state.grid[r][c] !== nextVal) {
          state.grid[r][c] = nextVal;
          spawnSparks(cx, cy, '#38bdf8', 7);
        }
      }
    } else if (state.tool === 'trace') {
      if (state.grid[r][c] === 1) {
        state.grid[r][c] = 3;
        spawnSparks(cx, cy, '#f59e0b', 5);
      }
    }
  }

  canvas.addEventListener('mousedown', (e) => {
    state.mouseDown = true;
    const pos = getCanvasPos(e);
    interactAt(pos.x, pos.y, true);
  });

  window.addEventListener('mousemove', (e) => {
    if (!state.mouseDown) return;
    const pos = getCanvasPos(e);
    interactAt(pos.x, pos.y, false);
  });

  window.addEventListener('mouseup', () => {
    state.mouseDown = false;
  });

  function stepAnimation(metrics) {
    // Stop stress test immediately if part loses POST validity
    if (!metrics.canBoot && state.stressTesting) {
      state.stressTesting = false;
      document.getElementById('sf-stress-btn').textContent = '▶ Stress Test';
    }

    // 1. Smoothly animate pins moving in & out as metal is shaped
    for (const pin of state.pinMap.values()) {
      pin.x += (pin.targetX - pin.x) * 0.25;
      pin.y += (pin.targetY - pin.y) * 0.25;
      const targetExt = pin.attached ? 1.0 : 0.0;
      pin.extend += (targetExt - pin.extend) * 0.24;
    }

    // 2. Thermal simulation during Stress Test
    const targetTemp = state.stressTesting && metrics.canBoot
      ? 28 + metrics.tdpW * 0.42
      : 26;
    state.dieTempC += (targetTemp - state.dieTempC) * 0.045;

    // Trigger THERMTRIP emergency shutdown at 115°C
    if (state.stressTesting && state.dieTempC >= 115) {
      state.thermalTrip = true;
      state.stressTesting = false;
      document.getElementById('sf-stress-btn').textContent = '▶ Stress Test';
      spawnSparks(W * 0.5, H * 0.5, '#ef4444', 32);
    }

    // 3. Spawn electrical pulses from attached gold pins toward connected silicon dies
    if (state.stressTesting && metrics.canBoot && Math.random() < 0.5) {
      const attachedList = [];
      for (const pin of state.pinMap.values()) {
        if (pin.attached) attachedList.push(pin);
      }
      const dieCoords = Array.from(metrics.connectedSet).map((k) => k.split(',').map(Number));
      if (attachedList.length > 0 && dieCoords.length > 0) {
        const src = attachedList[Math.floor(Math.random() * attachedList.length)];
        const [dr, dc] = dieCoords[Math.floor(Math.random() * dieCoords.length)];
        state.pulses.push({
          x: src.x,
          y: src.y,
          tx: GRID_OX + (dc + 0.5) * CELL_SIZE,
          ty: GRID_OY + (dr + 0.5) * CELL_SIZE,
          progress: 0,
          speed: 0.035 + Math.random() * 0.03
        });
      }
    }

    for (let i = state.pulses.length - 1; i >= 0; i--) {
      const p = state.pulses[i];
      p.progress += p.speed;
      if (p.progress >= 1) state.pulses.splice(i, 1);
    }

    // 4. Update sparks
    for (let i = state.sparks.length - 1; i >= 0; i--) {
      const s = state.sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.12;
      s.life -= 0.045;
      if (s.life <= 0) state.sparks.splice(i, 1);
    }

    // 5. Check active Foundry Contract
    const contract = CONTRACTS[state.contractIdx];
    if (contract && !state.contractDone && contract.check(state, metrics)) {
      state.contractDone = true;
      state.xp += 150;
      const rank = state.xp >= 600 ? 'MASTER ARCHITECT' : state.xp >= 300 ? 'SENIOR ENGINEER' : 'FOUNDRY TECH';
      document.getElementById('sf-xp-badge').textContent = `${state.xp} XP • ${rank}`;
      updateContractBanner();
      spawnSparks(W * 0.5, H * 0.5, '#34d399', 26);
    }
  }

  function render() {
    const metrics = computeMetrics();
    stepAnimation(metrics);

    ctx.fillStyle = '#060a12';
    ctx.fillRect(0, 0, W, H);

    // Blueprint grid lines
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 32) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (let gy = 0; gy < H; gy += 32) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    const alloyInfo = ALLOYS[state.alloy];

    // Draw Dynamic Gold Pins
    for (const pin of state.pinMap.values()) {
      const extLen = 4 + pin.extend * 7;
      ctx.save();
      ctx.translate(pin.x, pin.y);

      if (pin.attached) {
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 1.2;
      } else {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
        ctx.lineWidth = 1;
      }

      if (pin.side === 'T' || pin.side === 'B' || pin.side === 'B1' || pin.side === 'B2') {
        const dir = pin.side === 'T' ? -1 : 1;
        ctx.fillRect(-3.2, dir > 0 ? -4 : -extLen + 4, 6.4, extLen);
        ctx.strokeRect(-3.2, dir > 0 ? -4 : -extLen + 4, 6.4, extLen);
      } else {
        const dir = pin.side === 'L' || pin.side === 'L1' || pin.side === 'L2' ? -1 : 1;
        ctx.fillRect(dir > 0 ? -4 : -extLen + 4, -3.2, extLen, 6.4);
        ctx.strokeRect(dir > 0 ? -4 : -extLen + 4, -3.2, extLen, 6.4);
      }
      ctx.restore();
    }

    // Draw substrate / metal cells
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const val = state.grid[r][c];
        const x = GRID_OX + c * CELL_SIZE;
        const y = GRID_OY + r * CELL_SIZE;

        if (val === 0) {
          ctx.strokeStyle = 'rgba(51, 65, 85, 0.22)';
          ctx.strokeRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);
        } else if (val === 1) {
          if (state.xrayThermal) {
            const heatNorm = Math.min(1, Math.max(0, (state.dieTempC - 26) / 85));
            ctx.fillStyle = `rgb(${Math.round(35 + heatNorm * 210)}, ${Math.round(90 - heatNorm * 40)}, ${Math.round(160 - heatNorm * 130)})`;
          } else {
            ctx.fillStyle = alloyInfo.fill;
          }
          ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
          ctx.strokeStyle = alloyInfo.edge;
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
        } else if (val === 2) {
          const isConnected = metrics.connectedSet.has(`${r},${c}`);
          if (!isConnected) {
            ctx.fillStyle = '#334155'; // Unpowered / disconnected die
          } else if (state.dieTempC > 95 || state.xrayThermal) {
            const heatNorm = Math.min(1, Math.max(0, (state.dieTempC - 26) / 85));
            ctx.fillStyle = `rgb(${Math.round(50 + heatNorm * 205)}, ${Math.round(130 - heatNorm * 95)}, ${Math.round(235 - heatNorm * 200)})`;
          } else {
            ctx.fillStyle = '#0284c7';
          }
          ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
          ctx.strokeStyle = isConnected ? '#7dd3fc' : '#f43f5e';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);

          ctx.strokeStyle = isConnected ? 'rgba(186, 230, 253, 0.45)' : 'rgba(244, 63, 94, 0.5)';
          ctx.beginPath();
          ctx.moveTo(x + 6, y + 6); ctx.lineTo(x + CELL_SIZE - 6, y + CELL_SIZE - 6);
          ctx.moveTo(x + CELL_SIZE - 6, y + 6); ctx.lineTo(x + 6, y + CELL_SIZE - 6);
          ctx.stroke();
        } else if (val === 3) {
          ctx.fillStyle = alloyInfo.fill;
          ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x, y + CELL_SIZE * 0.5);
          ctx.lineTo(x + CELL_SIZE, y + CELL_SIZE * 0.5);
          ctx.moveTo(x + CELL_SIZE * 0.5, y);
          ctx.lineTo(x + CELL_SIZE * 0.5, y + CELL_SIZE);
          ctx.stroke();
        }
      }
    }

    // Draw Live Signal Pulses during Stress Test
    for (const p of state.pulses) {
      const px = p.x + (p.tx - p.x) * p.progress;
      const py = p.y + (p.ty - p.y) * p.progress;
      ctx.fillStyle = '#fef08a';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Draw Sparks
    for (const s of state.sparks) {
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // Top Status Banner inside Canvas
    ctx.font = '800 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    if (!metrics.canBoot) {
      ctx.fillStyle = '#fb7185';
      ctx.fillText(`NO BOOT (${metrics.postError}) — BENCHMARK LOCKED AT 0 PTS`, W * 0.5, 24);
    } else if (state.stressTesting) {
      ctx.fillStyle = metrics.throttled ? '#fb923c' : '#34d399';
      ctx.fillText(
        metrics.throttled
          ? `WARNING: THERMAL THROTTLING AT ${Math.round(state.dieTempC)} °C!`
          : `LIVE STRESS TEST ACTIVE — ${metrics.connectedDies} DIE(S) POWERED BY ${metrics.attachedPins} GOLD PINS`,
        W * 0.5,
        24
      );
    }

    // Update UI Badges & Telemetry
    const postBadge = document.getElementById('sf-post-badge');
    if (metrics.canBoot) {
      postBadge.textContent = 'POST: OK (BOOTABLE)';
      postBadge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-200 border border-emerald-700/70';
    } else {
      postBadge.textContent = `POST: ${metrics.postError}`;
      postBadge.className = 'font-mono-tech text-[10px] px-2 py-0.5 rounded bg-rose-950 text-rose-200 border border-rose-700/70';
    }

    const spec = PART_SPECS[state.partType];
    document.getElementById('sf-die-cap-badge').textContent = `Silicon Cap: ${metrics.maxSupportedS2}${spec.s2Unit}`;
    document.getElementById('sf-tel-pins').textContent = `${metrics.attachedPins} / ${metrics.totalPins}`;
    document.getElementById('sf-tel-dies').textContent = `${metrics.connectedDies} / ${metrics.totalDieCells}`;
    document.getElementById('sf-tel-tdp').textContent = `${metrics.tdpW} W`;
    document.getElementById('sf-tel-temp').textContent = `${Math.round(state.dieTempC)} °C`;
    document.getElementById('sf-tel-stab').textContent = `${metrics.stability}%`;
    document.getElementById('sf-tel-score').textContent = `${metrics.score} PTS`;

    const eduTitleEl = document.getElementById('sf-edu-title');
    eduTitleEl.textContent = metrics.eduTitle;
    eduTitleEl.className = metrics.canBoot
      ? (metrics.throttled ? 'font-mono-tech text-[11px] font-bold text-amber-300' : 'font-mono-tech text-[11px] font-bold text-emerald-300')
      : 'font-mono-tech text-[11px] font-bold text-rose-400';
    document.getElementById('sf-edu-detail').textContent = metrics.eduDetail;

    window.__siliconFoundryRafId = requestAnimationFrame(render);
  }

  syncStatSlidersToPart();
  initGridAndPins('standard');
  updateContractBanner();
  renderSavedVault();
  window.__siliconFoundryRafId = requestAnimationFrame(render);
}

window.SiliconFoundry = {
  mount: mountSiliconFoundry
};