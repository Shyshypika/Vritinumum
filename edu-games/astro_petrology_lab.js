// Interactive Astro-Petrology Sandbox, Multi-Body Physics & Geochemistry Lab (v3)
// File: edu Games/astro_petrology_lab.js

function mountAstroPetrologyLab(targetOrId = document.body) {
  const container =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId)
      : targetOrId || document.body;
  if (!container) return;

  if (window.__astroLabRafId) {
    cancelAnimationFrame(window.__astroLabRafId);
    window.__astroLabRafId = null;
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

  if (!document.getElementById('astro-lab-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'astro-lab-styles';
    styleEl.textContent = `
      .astro-root {
        background-color: #090d16;
        color: #e2e8f0;
        font-family: 'Inter', sans-serif;
        border-radius: 12px;
        border: 1px solid #253040;
        overflow: hidden;
      }
      .astro-root * {
        box-sizing: border-box;
        user-select: none;
      }
      .astro-root .font-mono-tech {
        font-family: 'JetBrains Mono', monospace;
        font-variant-numeric: tabular-nums;
      }
      .astro-root .panel-bezel {
        background: linear-gradient(145deg, #131b27 0%, #0d131c 100%);
        border: 1px solid #263244;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 6px 18px rgba(0, 0, 0, 0.55);
        border-radius: 10px;
      }
      .astro-root .tool-btn {
        background: linear-gradient(180deg, #1e293b 0%, #131b26 100%);
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 8px;
        transition: all 0.14s ease;
      }
      .astro-root .tool-btn:hover {
        border-color: #64748b;
        color: #ffffff;
      }
      .astro-root .tool-btn.active-tool {
        background: linear-gradient(180deg, #0d9488 0%, #115e59 100%);
        border-color: #5eead4;
        color: #ffffff;
        box-shadow: 0 0 14px rgba(20, 184, 166, 0.45);
      }
      .astro-root .action-btn {
        background: #162030;
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 6px;
        transition: all 0.12s ease;
      }
      .astro-root .action-btn:hover {
        border-color: #2dd4bf;
        color: #ffffff;
      }
      .astro-root .action-btn.active-view {
        background: #0369a1;
        border-color: #7dd3fc;
        color: #ffffff;
      }
      .astro-root input[type="range"].astro-slider {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 7px;
        background: #070b11;
        border: 1px solid #2a3647;
        border-radius: 5px;
        outline: none;
      }
      .astro-root input[type="range"].astro-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 16px;
        height: 16px;
        border-radius: 4px;
        background: #2dd4bf;
        border: 1px solid #ccfbf1;
        cursor: pointer;
      }
    `;
    document.head.appendChild(styleEl);
  }

  container.innerHTML = `
<div class="astro-root flex flex-col">
  <!-- TOP HEADER -->
  <header class="bg-[#0c111b] border-b border-[#253040] px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <div class="w-3 h-3 rounded-full bg-teal-400 shadow-[0_0_10px_#2dd4bf]"></div>
      <h1 class="text-xs sm:text-sm font-extrabold tracking-wider uppercase text-slate-100">
        ASTRO-PETROLOGY SANDBOX &amp; SPACE ROCK LAB
      </h1>
      <span id="astro-sample-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-teal-950 text-teal-200 border border-teal-700/70">
        ACTIVE • CARBONACEOUS CHONDRITE
      </span>
      <span id="astro-count-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-700/70">
        1 ROCK IN CHAMBER
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <button id="astro-grav-btn" onclick="astroToggleGravity()" class="action-btn active-view px-2.5 py-1 text-[11px] font-mono-tech font-bold cursor-pointer">🌍 1G Lab Bench</button>
      <button id="astro-emag-btn" onclick="astroToggleElectromagnet()" class="action-btn px-2.5 py-1 text-[11px] font-mono-tech text-amber-300 cursor-pointer">🧲 Floor Magnet: OFF</button>
      <button onclick="astroClearChamber()" class="action-btn px-2.5 py-1 text-[11px] font-mono-tech text-rose-300 cursor-pointer">🗑️ Clear</button>
      <button onclick="astroResetSample()" class="action-btn px-2.5 py-1 text-[11px] font-mono-tech text-sky-300 cursor-pointer">🔄 Reset</button>
    </div>
  </header>

  <!-- MAIN WORKSPACE -->
  <div class="p-2.5 grid grid-cols-1 xl:grid-cols-12 gap-2.5">

    <!-- LEFT SANDBOX PALETTE & INSTRUMENTS (4 cols) -->
    <div class="xl:col-span-4 flex flex-col gap-2.5">

      <!-- 1. SPAWN SPACE ROCKS -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-teal-400">1. Spawn Space Rocks into Sandbox</span>
          <span class="font-mono-tech text-[10px] text-slate-400">Multi-Body</span>
        </div>
        <div class="flex gap-1.5">
          <select id="astro-sample-select" class="flex-1 bg-[#080c14] border border-slate-700 text-slate-100 text-xs rounded px-2 py-1.5 font-mono-tech">
            <option value="chondrite">☄️ Murchison Chondrite (Organics)</option>
            <option value="iron">🧲 Campo del Cielo Iron-Nickel</option>
            <option value="pallasite">💎 Esquel Pallasite (Olivine Gems)</option>
            <option value="martian">🔴 Tissint Martian Basalt</option>
            <option value="lunar">🌕 Lunar Highlands Anorthosite</option>
            <option value="comet">❄️ 67P Cometary Ice-Dust Core</option>
            <option value="vesta">🪨 Vesta Eucrite Lava Rock</option>
            <option value="chelyabinsk">💥 Chelyabinsk Shock Chondrite</option>
          </select>
          <button onclick="astroSpawnSelectedRock()" class="px-3 py-1.5 rounded bg-teal-600 hover:bg-teal-500 text-white font-extrabold text-xs font-mono-tech cursor-pointer">+ SPAWN</button>
        </div>
        <div class="grid grid-cols-3 gap-1">
          <button onclick="astroSpawnMeteorShower()" class="action-btn py-1 text-[10px] font-mono-tech text-amber-300 cursor-pointer">🌠 Meteor Shower</button>
          <button onclick="astroSpawnMysterySample()" class="action-btn py-1 text-[10px] font-mono-tech text-violet-300 cursor-pointer">❓ Mystery Rock</button>
          <button onclick="astroFuseAllRocks()" class="action-btn py-1 text-[10px] font-mono-tech text-emerald-300 cursor-pointer">🔗 Accrete Cluster</button>
        </div>
      </section>

      <!-- 2. SANDBOX TOOLS & CHEMICAL REAGENTS -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="text-[11px] font-bold uppercase tracking-wider text-sky-400">
          2. Sandbox Tools &amp; Chemical Reagents
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          <button id="astro-tool-grab" onclick="astroSetTool('grab')" class="tool-btn active-tool p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🖐️ Grab &amp; Toss Rock</div>
            <div class="text-[9px] opacity-85">Drag, throw &amp; smash rocks</div>
          </button>

          <button id="astro-tool-saw" onclick="astroSetTool('saw')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🪚 Diamond Core Saw</div>
            <div class="text-[9px] opacity-85">Slice rock into two halves!</div>
          </button>

          <button id="astro-tool-smash" onclick="astroSetTool('smash')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🔨 Hydraulic Crusher</div>
            <div class="text-[9px] opacity-85">Fracture rock into shards</div>
          </button>

          <button id="astro-tool-hcl" onclick="astroSetTool('hcl')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🧪 10% HCl Acid</div>
            <div class="text-[9px] opacity-85">Dissolve carbonate &amp; fizz CO₂</div>
          </button>

          <button id="astro-tool-nital" onclick="astroSetTool('nital')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">⚗️ Nital Metal Etch</div>
            <div class="text-[9px] opacity-85">Reveal Widmanstätten crystals</div>
          </button>

          <button id="astro-tool-ninhydrin" onclick="astroSetTool('ninhydrin')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🧬 Ninhydrin Stain</div>
            <div class="text-[9px] opacity-85">Turn amino acids vivid purple</div>
          </button>

          <button id="astro-tool-laser" onclick="astroSetTool('laser')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🔦 LIBS Laser Ablator</div>
            <div class="text-[9px] opacity-85">Blast craters &amp; read elements</div>
          </button>

          <button id="astro-tool-torch" onclick="astroSetTool('torch')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🔥 Plasma Micro-Torch</div>
            <div class="text-[9px] opacity-85">Melt crust &amp; outgas volatiles</div>
          </button>

          <button id="astro-tool-uv" onclick="astroSetTool('uv')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">🟣 UV-C Fluorescence</div>
            <div class="text-[9px] opacity-85">Excite glowing mineral veins</div>
          </button>

          <button id="astro-tool-synth" onclick="astroSetTool('synth')" class="tool-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold">✨ Mineral Injector</div>
            <div class="text-[9px] opacity-85">Embed olivine, Fe-Ni, or ice</div>
          </button>
        </div>

        <div class="pt-1 border-t border-slate-800 space-y-1.5">
          <div>
            <div class="flex justify-between text-[11px] mb-0.5">
              <span class="text-slate-300">Chamber Vacuum Pressure</span>
              <span id="astro-lbl-press" class="font-mono-tech text-cyan-300">1.00 atm (Lab Air)</span>
            </div>
            <input id="astro-slider-press" type="range" min="0" max="1" step="0.05" value="1.0" class="astro-slider" />
          </div>
          <div class="grid grid-cols-2 gap-1.5">
            <button onclick="astroApplyReagentWash('water')" class="action-btn py-1 text-[10px] font-mono-tech text-sky-300 cursor-pointer">💧 Distilled H₂O Shower</button>
            <button onclick="astroApplyReagentWash('cryo')" class="action-btn py-1 text-[10px] font-mono-tech text-indigo-300 cursor-pointer">❄️ Liquid N₂ Cryo-Freeze</button>
          </div>
        </div>
      </section>

      <!-- 3. SELECTED ROCK TELEMETRY -->
      <section class="panel-bezel p-2.5">
        <div class="text-[11px] font-bold uppercase tracking-wider text-emerald-400 mb-1.5">
          3. Selected Specimen Live Telemetry
        </div>
        <div class="bg-[#06090f] border border-slate-800 rounded p-2 font-mono-tech text-[11px] grid grid-cols-2 gap-2">
          <div>
            <div class="text-[9px] text-slate-400">BULK DENSITY</div>
            <div id="astro-tel-density" class="text-slate-100 font-bold">2.71 g/cm³</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">CHUNK MASS</div>
            <div id="astro-tel-mass" class="text-cyan-300 font-bold">420.0 g</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">FERROMAGNETISM</div>
            <div id="astro-tel-mag" class="text-amber-300 font-bold">0.22 χ</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">SURFACE TEMP</div>
            <div id="astro-tel-temp" class="text-rose-300 font-bold">294 K</div>
          </div>
          <div class="col-span-2 border-t border-slate-800/80 pt-1">
            <div class="text-[9px] text-slate-400">CHEMICAL &amp; STRUCTURAL STATE</div>
            <div id="astro-tel-acid" class="text-teal-300 font-bold">Intact Fusion Crust</div>
          </div>
          <div class="col-span-2 border-t border-slate-800/80 pt-1">
            <div class="text-[9px] text-slate-400">OUTGASSED VOLATILES (MASS SPEC)</div>
            <div id="astro-tel-gas" class="text-violet-300 font-bold">Heat or lower pressure to outgas...</div>
          </div>
        </div>
      </section>
    </div>

    <!-- RIGHT COLUMN: SANDBOX CHAMBER & EMISSION SPECTROMETER (8 cols) -->
    <div class="xl:col-span-8 flex flex-col gap-2.5">
      <div class="panel-bezel p-2 flex flex-col">
        <div class="flex flex-wrap items-center justify-between gap-2 px-1 pb-1.5 border-b border-slate-800">
          <span id="astro-canvas-hint" class="text-xs font-bold uppercase tracking-wider text-slate-200">
            Tool: Grab &amp; Toss — Drag any space rock, throw it, or smash rocks together!
          </span>
          <div class="flex items-center gap-1">
            <button id="astro-view-macro" onclick="astroSetViewMode('macro')" class="action-btn active-view px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">🔬 Macro 3D</button>
            <button id="astro-view-micro" onclick="astroSetViewMode('micro')" class="action-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">💎 40x Polarized</button>
            <button id="astro-view-thermal" onclick="astroSetViewMode('thermal')" class="action-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">🌡️ Thermal IR</button>
          </div>
        </div>

        <div class="relative w-full bg-[#05080e] rounded-lg mt-1.5 overflow-hidden border border-slate-800" style="aspect-ratio: 16 / 10;">
          <canvas id="astroLabCanvas" width="820" height="512" class="w-full h-full block cursor-crosshair"></canvas>
        </div>

        <!-- EDUCATIONAL FIELD NOTES -->
        <div class="mt-2 bg-[#080d17] border border-slate-800 rounded-lg p-2.5 text-xs">
          <div class="flex items-center justify-between mb-1">
            <span id="astro-edu-title" class="font-mono-tech text-[11px] font-bold text-teal-300">
              🔬 Murchison Carbonaceous Chondrite (CM2)
            </span>
            <span id="astro-sliced-badge" class="font-mono-tech text-[10px] text-slate-400">Sandbox Mode Active</span>
          </div>
          <p id="astro-edu-desc" class="text-[11px] text-slate-300 leading-relaxed m-0">
            Spawn multiple rocks, slice them open with the Diamond Core Saw, crush them into fragments, etch metallic bands with Nital, stain organics with Ninhydrin, or switch to Zero-G Space Float!
          </p>
        </div>
      </div>
    </div>

  </div>
</div>
`;

  const canvas = document.getElementById('astroLabCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const FLOOR_Y = 352;

  const SPECIMENS = {
    chondrite: {
      name: 'Murchison Carbonaceous Chondrite (CM2)',
      shortName: 'CARBONACEOUS CHONDRITE',
      density: 2.71,
      baseMass: 420.0,
      magLevel: 0.22,
      hclReact: 'Strong CO₂ Effervescence (CaCO₃ Veins)',
      nitalReact: 'Stony Silicate Matrix (No Metallic Lattice)',
      ninhydrinReact: 'POSITIVE! Violet Stain (70+ Amino Acids)',
      hasOrganics: true,
      trappedGases: 'H₂O Vapor (12%), CO₂, CH₄, NH₃',
      uvColor: '#34d399',
      crustDark: '#13171d',
      crustLight: '#333c48',
      interiorDark: '#262d37',
      interiorLight: '#525f70',
      inclusions: 'chondrules',
      elements: [
        { sym: 'Mg', nm: 518, color: '#4ade80', strength: 0.92, wt: '14.2%' },
        { sym: 'Fe', nm: 438, color: '#60a5fa', strength: 0.78, wt: '21.5%' },
        { sym: 'C',  nm: 658, color: '#f87171', strength: 0.88, wt: '3.4%' },
        { sym: 'Ca', nm: 422, color: '#a78bfa', strength: 0.65, wt: '1.8%' },
        { sym: 'Si', nm: 635, color: '#fb923c', strength: 0.84, wt: '15.9%' }
      ],
      volatileRich: true,
      eduSummary: 'Carbonaceous chondrites are 4.56-billion-year-old primitive asteroids containing water-bearing clays, carbonate veins that fizz in HCl, and prebiotic amino acids detected by Ninhydrin.'
    },
    iron: {
      name: 'Campo del Cielo Iron-Nickel Octahedrite',
      shortName: 'IRON-NICKEL OCTAHEDRITE',
      density: 7.85,
      baseMass: 1180.0,
      magLevel: 0.98,
      hclReact: 'Slow H₂ Micro-Bubbles on Fe-Ni Alloy',
      nitalReact: 'ETCHED! Widmanstätten Kamacite/Taenite Bands',
      ninhydrinReact: 'Negative (Inorganic Metallic Core)',
      hasOrganics: false,
      trappedGases: 'Trace Cosmogenic ³He & ²¹Ne',
      uvColor: '#38bdf8',
      crustDark: '#1e293b',
      crustLight: '#64748b',
      interiorDark: '#64748b',
      interiorLight: '#e2e8f0',
      inclusions: 'widmanstatten',
      elements: [
        { sym: 'Fe', nm: 438, color: '#60a5fa', strength: 1.00, wt: '92.6%' },
        { sym: 'Ni', nm: 547, color: '#2dd4bf', strength: 0.86, wt: '6.7%' },
        { sym: 'Co', nm: 486, color: '#38bdf8', strength: 0.42, wt: '0.4%' },
        { sym: 'S',  nm: 564, color: '#facc15', strength: 0.35, wt: '0.3%' }
      ],
      volatileRich: false,
      eduSummary: 'Iron meteorites originate from shattered metallic planetary cores. Slicing with a diamond saw and etching with Nital reveals interlocking Widmanstätten crystals that cooled over millions of years.'
    },
    pallasite: {
      name: 'Esquel Pallasite (Stony-Iron Gem)',
      shortName: 'PALLASITE STONY-IRON',
      density: 4.75,
      baseMass: 740.0,
      magLevel: 0.74,
      hclReact: 'Mild Etch on Metal Web; Olivine Unreactive',
      nitalReact: 'ETCHED! Kamacite Rim Around Gem Olivine',
      ninhydrinReact: 'Negative (Core-Mantle Silicate/Metal)',
      hasOrganics: false,
      trappedGases: 'Trace Solar-Type Noble Gases (Xe, Kr)',
      uvColor: '#a3e635',
      crustDark: '#27272a',
      crustLight: '#52525b',
      interiorDark: '#52525b',
      interiorLight: '#a1a1aa',
      inclusions: 'olivine',
      elements: [
        { sym: 'Fe', nm: 438, color: '#60a5fa', strength: 0.88, wt: '52.0%' },
        { sym: 'Mg', nm: 518, color: '#4ade80', strength: 0.90, wt: '19.4%' },
        { sym: 'Si', nm: 635, color: '#fb923c', strength: 0.82, wt: '14.8%' },
        { sym: 'Ni', nm: 547, color: '#2dd4bf', strength: 0.68, wt: '5.1%' }
      ],
      volatileRich: false,
      eduSummary: 'Pallasites form at the core-mantle boundary of differentiated asteroids, suspending translucent green-gold olivine crystals inside a solid iron-nickel web.'
    },
    martian: {
      name: 'Tissint Martian Basalt (Shergottite)',
      shortName: 'MARTIAN BASALT',
      density: 3.32,
      baseMass: 515.0,
      magLevel: 0.36,
      hclReact: 'Trace Fizz in Secondary Martian Carbonate',
      nitalReact: 'Reveals Pyroxene & Maskelynite Shock Glass',
      ninhydrinReact: 'Trace Abiotic Magmatic Carbonyls',
      hasOrganics: false,
      trappedGases: 'Martian Atmosphere: CO₂ (95%), N₂, ⁴⁰Ar/³⁶Ar',
      uvColor: '#f472b6',
      crustDark: '#141212',
      crustLight: '#3f3835',
      interiorDark: '#44403c',
      interiorLight: '#78716c',
      inclusions: 'basalt',
      elements: [
        { sym: 'Si', nm: 635, color: '#fb923c', strength: 0.91, wt: '22.8%' },
        { sym: 'Fe', nm: 438, color: '#60a5fa', strength: 0.85, wt: '16.4%' },
        { sym: 'Ca', nm: 422, color: '#a78bfa', strength: 0.74, wt: '7.6%' },
        { sym: 'Ti', nm: 498, color: '#f472b6', strength: 0.58, wt: '1.1%' },
        { sym: 'Mg', nm: 518, color: '#4ade80', strength: 0.72, wt: '8.9%' }
      ],
      volatileRich: false,
      eduSummary: 'Blasted off Mars by an asteroid impact, Shergottites trap tiny bubbles of Martian atmosphere whose isotope ratios match NASA rover measurements.'
    },
    lunar: {
      name: 'Apollo 16 Lunar Highlands Anorthosite',
      shortName: 'LUNAR ANORTHOSITE',
      density: 2.76,
      baseMass: 445.0,
      magLevel: 0.05,
      hclReact: 'No Carbonate Fizz (Bone-Dry Anhydrous)',
      nitalReact: 'Reveals Brecciated Plagioclase Clasts',
      ninhydrinReact: 'Negative (Zero Water or Amino Acids)',
      hasOrganics: false,
      trappedGases: 'Solar-Wind Implanted ³He & H₂',
      uvColor: '#c084fc',
      crustDark: '#475569',
      crustLight: '#94a3b8',
      interiorDark: '#94a3b8',
      interiorLight: '#f1f5f9',
      inclusions: 'anorthosite',
      elements: [
        { sym: 'Ca', nm: 422, color: '#a78bfa', strength: 0.95, wt: '13.9%' },
        { sym: 'Al', nm: 396, color: '#38bdf8', strength: 0.92, wt: '18.6%' },
        { sym: 'Si', nm: 635, color: '#fb923c', strength: 0.89, wt: '20.7%' },
        { sym: 'O',  nm: 777, color: '#f87171', strength: 0.85, wt: '45.2%' }
      ],
      volatileRich: false,
      eduSummary: 'Lunar Highlands rocks are 4.4-billion-year-old calcium-aluminum plagioclase feldspars that crystallized and floated atop the Moon’s primordial magma ocean.'
    },
    comet: {
      name: '67P/Churyumov Cometary Ice-Dust Core',
      shortName: 'COMETARY ICE CORE',
      density: 0.53,
      baseMass: 210.0,
      magLevel: 0.08,
      hclReact: 'Rapid Exothermic Ice Sublimation!',
      nitalReact: 'Dissolves Frozen Clathrate Matrix',
      ninhydrinReact: 'POSITIVE! Violet Stain (Glycine & Methylamine)',
      hasOrganics: true,
      trappedGases: 'H₂O (78%), CO₂ (14%), CO, NH₃, Glycine',
      uvColor: '#22d3ee',
      crustDark: '#1e3a5f',
      crustLight: '#38bdf8',
      interiorDark: '#0284c7',
      interiorLight: '#bae6fd',
      inclusions: 'ice',
      elements: [
        { sym: 'H',  nm: 656, color: '#f43f5e', strength: 0.96, wt: '9.8%' },
        { sym: 'O',  nm: 777, color: '#38bdf8', strength: 0.94, wt: '68.4%' },
        { sym: 'C',  nm: 658, color: '#fb923c', strength: 0.82, wt: '11.2%' },
        { sym: 'N',  nm: 500, color: '#34d399', strength: 0.70, wt: '2.6%' }
      ],
      volatileRich: true,
      eduSummary: 'Cometary nuclei are ultra-porous mixtures of water ice, dry ice (CO₂), ammonia, glycine, and silicate dust. Lowering pressure triggers dramatic sublimation jets.'
    },
    vesta: {
      name: 'Millbillillie Vesta Eucrite (HED Achondrite)',
      shortName: 'VESTA EUCRITE BASALT',
      density: 3.18,
      baseMass: 490.0,
      magLevel: 0.14,
      hclReact: 'No Fizz (Igneous Crustal Basalt)',
      nitalReact: 'Reveals Ophitic Pigeonite-Plagioclase Texture',
      ninhydrinReact: 'Negative (Igneous Asteroid Crust)',
      hasOrganics: false,
      trappedGases: 'Solar-Wind ⁴He & ²⁰Ne',
      uvColor: '#818cf8',
      crustDark: '#090d16',
      crustLight: '#334155',
      interiorDark: '#475569',
      interiorLight: '#94a3b8',
      inclusions: 'basalt',
      elements: [
        { sym: 'Si', nm: 635, color: '#fb923c', strength: 0.93, wt: '23.1%' },
        { sym: 'Al', nm: 396, color: '#38bdf8', strength: 0.76, wt: '6.8%' },
        { sym: 'Ca', nm: 422, color: '#a78bfa', strength: 0.79, wt: '7.4%' },
        { sym: 'Fe', nm: 438, color: '#60a5fa', strength: 0.81, wt: '14.5%' }
      ],
      volatileRich: false,
      eduSummary: 'Eucrites are basaltic lava rocks from the crust of giant asteroid 4 Vesta, featuring glossy black fusion crusts formed during atmospheric entry.'
    },
    chelyabinsk: {
      name: 'Chelyabinsk Shock-Darkened Chondrite (LL5)',
      shortName: 'SHOCK-VEINED CHONDRITE',
      density: 3.48,
      baseMass: 560.0,
      magLevel: 0.44,
      hclReact: 'Weak H₂S Odor from Troilite Shock Veins',
      nitalReact: 'Highlights Black Impact-Melt Shock Veins',
      ninhydrinReact: 'Negative (Thermal Shock Metamorphosed)',
      hasOrganics: false,
      trappedGases: 'Radiogenic ⁴⁰Ar & Shock-Implanted N₂',
      uvColor: '#fbbf24',
      crustDark: '#171c26',
      crustLight: '#3b4454',
      interiorDark: '#334155',
      interiorLight: '#64748b',
      inclusions: 'shockveins',
      elements: [
        { sym: 'Si', nm: 635, color: '#fb923c', strength: 0.90, wt: '19.1%' },
        { sym: 'Mg', nm: 518, color: '#4ade80', strength: 0.86, wt: '15.3%' },
        { sym: 'Fe', nm: 438, color: '#60a5fa', strength: 0.83, wt: '20.2%' },
        { sym: 'S',  nm: 564, color: '#facc15', strength: 0.62, wt: '2.4%' }
      ],
      volatileRich: false,
      eduSummary: 'LL5 ordinary chondrites suffered hypervelocity asteroid collisions in space, forging dark shock-melt veins of iron sulfide (troilite) across stony silicate rock.'
    }
  };

  let nextRockUid = 1;

  const state = {
    rocks: [],
    selectedRockId: null,
    grabbedRockId: null,
    grabOffsetX: 0,
    grabOffsetY: 0,
    prevMouseX: 0,
    prevMouseY: 0,
    tool: 'grab',
    viewMode: 'macro',
    gravityOn: true,
    electromagnetOn: false,
    pressureAtm: 1.0,
    particles: [],
    laserBeam: null,
    mouse: { x: -200, y: -200, down: false }
  };

  function createRockEntity(sampleId, x, y, scale = 1.0, sliced = false) {
    const spec = SPECIMENS[sampleId];
    const uid = nextRockUid++;
    const baseRx = 112 * scale;
    const baseRy = 82 * scale;
    const numPts = 28;
    const seed = Math.random() * 100;

    const verts = [];
    for (let i = 0; i < numPts; i++) {
      const ang = (i / numPts) * Math.PI * 2;
      const wobble = 1 + Math.sin(i * 3.1 + seed) * 0.13 + Math.cos(i * 5.3 + seed) * 0.08;
      verts.push({
        x: Math.cos(ang) * baseRx * wobble,
        y: Math.sin(ang) * baseRy * wobble
      });
    }

    // Procedural impact craters on the fusion crust
    const craters = [];
    const numCraters = Math.max(3, Math.round(7 * scale));
    for (let i = 0; i < numCraters; i++) {
      const ang = Math.random() * Math.PI * 2;
      const d = Math.random() * 0.62;
      craters.push({
        x: Math.cos(ang) * baseRx * d,
        y: Math.sin(ang) * baseRy * d,
        rx: (8 + Math.random() * 14) * scale,
        ry: (6 + Math.random() * 10) * scale,
        rot: Math.random() * Math.PI
      });
    }

    // Procedural interior crystals / chondrules / inclusions
    const birefringentPalette = ['#f43f5e', '#38bdf8', '#fbbf24', '#a855f7', '#34d399', '#fb923c'];
    const crystals = [];
    const numCrystals = Math.max(8, Math.round(28 * scale));
    for (let i = 0; i < numCrystals; i++) {
      const ang = Math.random() * Math.PI * 2;
      const d = Math.random() * 0.72;
      crystals.push({
        x: Math.cos(ang) * baseRx * d,
        y: Math.sin(ang) * baseRy * d,
        r: (5 + Math.random() * 10) * scale,
        rot: Math.random() * Math.PI,
        microColor: birefringentPalette[i % birefringentPalette.length],
        customType: null
      });
    }

    return {
      uid,
      sampleId,
      x,
      y,
      vx: (Math.random() - 0.5) * 1.5,
      vy: 0,
      angle: (Math.random() - 0.5) * 0.35,
      vAngle: 0,
      scale,
      rx: baseRx,
      ry: baseRy,
      verts,
      craters,
      crystals,
      ablationPits: [],
      ninhydrinSpots: [],
      sliced,
      nitalEtched: false,
      hclTested: false,
      ninhydrinTested: false,
      laserScanned: false,
      uvScanned: false,
      gasesReleased: false,
      tempK: sampleId === 'comet' ? 165 : 294,
      massG: +(spec.baseMass * scale * scale).toFixed(1)
    };
  }

  function getSelectedRock() {
    return state.rocks.find((r) => r.uid === state.selectedRockId) || state.rocks[0] || null;
  }

  function updateTelemetryUI() {
    const rock = getSelectedRock();
    document.getElementById('astro-count-badge').textContent = `${state.rocks.length} ROCK${state.rocks.length === 1 ? '' : 'S'} IN CHAMBER`;

    if (!rock) {
      document.getElementById('astro-sample-badge').textContent = 'CHAMBER EMPTY • SPAWN A ROCK';
      document.getElementById('astro-tel-mass').textContent = '0.0 g';
      return;
    }

    const spec = SPECIMENS[rock.sampleId];
    document.getElementById('astro-sample-badge').textContent = `SELECTED #${rock.uid} • ${spec.shortName}`;
    document.getElementById('astro-tel-density').textContent = `${spec.density.toFixed(2)} g/cm³`;
    document.getElementById('astro-tel-mass').textContent = `${rock.massG.toFixed(1)} g`;
    document.getElementById('astro-tel-mag').textContent = `${spec.magLevel.toFixed(2)} χ (${spec.magLevel > 0.6 ? 'Strong' : spec.magLevel > 0.2 ? 'Moderate' : 'Weak'})`;
    document.getElementById('astro-tel-temp').textContent = `${Math.round(rock.tempK)} K`;

    const notes = [];
    if (rock.sliced) notes.push('Saw-Sliced');
    if (rock.hclTested) notes.push(spec.hclReact);
    if (rock.nitalEtched) notes.push(spec.nitalReact);
    if (rock.ninhydrinTested) notes.push(spec.ninhydrinReact);
    document.getElementById('astro-tel-acid').textContent = notes.length > 0 ? notes.join(' • ') : 'Intact Fusion Crust';

    document.getElementById('astro-tel-gas').textContent = rock.gasesReleased
      ? spec.trappedGases
      : 'Heat (>480 K) or lower vacuum pressure to outgas...';

    document.getElementById('astro-edu-title').textContent = `🔬 ${spec.name} (Chunk #${rock.uid})`;
    document.getElementById('astro-edu-desc').textContent = spec.eduSummary;
  }

  // Sandbox Actions
  window.astroSpawnSelectedRock = function() {
    if (state.rocks.length >= 10) state.rocks.shift();
    const id = document.getElementById('astro-sample-select').value;
    const rock = createRockEntity(id, 220 + Math.random() * 340, 95 + Math.random() * 60, 0.92 + Math.random() * 0.16, false);
    state.rocks.push(rock);
    state.selectedRockId = rock.uid;
    updateTelemetryUI();
  };

  window.astroSpawnMeteorShower = function() {
    const keys = Object.keys(SPECIMENS);
    for (let i = 0; i < 3; i++) {
      if (state.rocks.length >= 10) state.rocks.shift();
      const pick = keys[Math.floor(Math.random() * keys.length)];
      const r = createRockEntity(pick, 140 + i * 210, 70 + i * 25, 0.68, false);
      r.vx = (Math.random() - 0.5) * 6;
      r.vy = 2 + Math.random() * 3;
      r.vAngle = (Math.random() - 0.5) * 0.08;
      state.rocks.push(r);
      state.selectedRockId = r.uid;
    }
    updateTelemetryUI();
  };

  window.astroSpawnMysterySample = function() {
    const keys = Object.keys(SPECIMENS);
    const pick = keys[Math.floor(Math.random() * keys.length)];
    if (state.rocks.length >= 10) state.rocks.shift();
    const rock = createRockEntity(pick, 380, 120, 1.0, false);
    state.rocks.push(rock);
    state.selectedRockId = rock.uid;
    updateTelemetryUI();
  };

  window.astroFuseAllRocks = function() {
    if (state.rocks.length < 2) return;
    const base = state.rocks[0];
    let totalMass = base.massG;
    for (let i = 1; i < state.rocks.length; i++) {
      totalMass += state.rocks[i].massG;
    }
    base.scale = Math.min(1.45, base.scale + 0.15 * (state.rocks.length - 1));
    base.rx = 112 * base.scale;
    base.ry = 82 * base.scale;
    base.massG = +totalMass.toFixed(1);
    base.sliced = true;
    state.rocks = [base];
    state.selectedRockId = base.uid;
    spawnBurst(base.x, base.y, '#34d399', 26);
    updateTelemetryUI();
  };

  window.astroClearChamber = function() {
    state.rocks = [];
    state.selectedRockId = null;
    state.particles = [];
    updateTelemetryUI();
  };

  window.astroResetSample = function() {
    state.rocks = [];
    const id = document.getElementById('astro-sample-select').value;
    const rock = createRockEntity(id, 390, 195, 1.05, false);
    state.rocks.push(rock);
    state.selectedRockId = rock.uid;
    state.particles = [];
    updateTelemetryUI();
  };

  window.astroToggleGravity = function() {
    state.gravityOn = !state.gravityOn;
    const btn = document.getElementById('astro-grav-btn');
    btn.textContent = state.gravityOn ? '🌍 1G Lab Bench' : '🛸 0G Space Float';
    btn.classList.toggle('active-view', state.gravityOn);
    if (!state.gravityOn) {
      for (const r of state.rocks) {
        r.vy -= 1.5;
        r.vAngle += (Math.random() - 0.5) * 0.03;
      }
    }
  };

  window.astroToggleElectromagnet = function() {
    state.electromagnetOn = !state.electromagnetOn;
    const btn = document.getElementById('astro-emag-btn');
    btn.textContent = state.electromagnetOn ? '🧲 Floor Magnet: ON' : '🧲 Floor Magnet: OFF';
    btn.classList.toggle('active-tool', state.electromagnetOn);
  };

  window.astroSetTool = function(tool) {
    state.tool = tool;
    document.querySelectorAll('.astro-root .tool-btn').forEach((b) => b.classList.remove('active-tool'));
    const btn = document.getElementById('astro-tool-' + tool);
    if (btn) btn.classList.add('active-tool');

    const hints = {
      grab:      'Tool: Grab & Toss — Drag any space rock, throw it, or smash rocks together!',
      saw:       'Tool: Diamond Core Saw — Click or drag across any rock to slice it into two pieces!',
      smash:     'Tool: Hydraulic Crusher — Click any rock to crack it into smaller mineral shards!',
      hcl:       'Tool: 10% HCl Acid — Drop acid onto rocks to bubble CO₂ and dissolve carbonate pits!',
      nital:     'Tool: Nital Metal Etch — Etch sliced metallic rocks to reveal Widmanstätten crystals!',
      ninhydrin: 'Tool: Ninhydrin Stain — Drop onto rocks to turn amino acids vivid purple!',
      laser:     'Tool: LIBS Laser Ablator — Blast plasma craters & read elemental weight % peaks!',
      torch:     'Tool: Plasma Micro-Torch — Superheat rocks to melt crust & outgas trapped gases!',
      uv:        'Tool: UV-C Lamp — Sweep over rocks to illuminate fluorescent minerals!',
      synth:     'Tool: Mineral Injector — Click a rock to inject olivine gems, Fe-Ni blebs, or ice pockets!'
    };
    document.getElementById('astro-canvas-hint').textContent = hints[tool] || '';
  };

  window.astroSetViewMode = function(mode) {
    state.viewMode = mode;
    ['macro', 'micro', 'thermal'].forEach((m) => {
      const btn = document.getElementById('astro-view-' + m);
      if (btn) btn.classList.toggle('active-view', m === mode);
    });
  };

  window.astroApplyReagentWash = function(type) {
    for (let i = 0; i < 36; i++) {
      state.particles.push({
        x: 80 + Math.random() * (W - 160),
        y: 25 + Math.random() * 45,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 2.2 + Math.random() * 2.5,
        r: 2.6 + Math.random() * 2,
        color: type === 'water' ? '#38bdf8' : '#a5f3fc',
        life: 1.0
      });
    }
    for (const r of state.rocks) {
      if (type === 'cryo') {
        r.tempK = Math.max(77, r.tempK - 160);
      } else if (type === 'water' && r.sampleId === 'comet') {
        r.tempK = Math.min(285, r.tempK + 30);
        r.gasesReleased = true;
      }
    }
    updateTelemetryUI();
  };

  document.getElementById('astro-slider-press').addEventListener('input', (e) => {
    state.pressureAtm = parseFloat(e.target.value);
    const lbl = document.getElementById('astro-lbl-press');
    lbl.textContent = state.pressureAtm === 0 ? '0.00 atm (Hard Space Vacuum)' : `${state.pressureAtm.toFixed(2)} atm`;
  });

  function spawnBurst(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 4.2;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.2 + Math.random() * 2.5,
        color,
        life: 1.0
      });
    }
  }

  function findRockAt(x, y) {
    for (let i = state.rocks.length - 1; i >= 0; i--) {
      const r = state.rocks[i];
      if (Math.hypot((x - r.x) / (r.rx * 1.05), (y - r.y) / (r.ry * 1.05)) <= 1.0) {
        return r;
      }
    }
    return null;
  }

  function sliceOrCrushRock(rock, isSlice) {
    if (rock.scale < 0.45) return;
    const idx = state.rocks.indexOf(rock);
    if (idx === -1) return;

    const newScale = +(rock.scale * 0.68).toFixed(2);
    const leftChunk = createRockEntity(rock.sampleId, rock.x - 28 * rock.scale, rock.y - 6, newScale, true);
    const rightChunk = createRockEntity(rock.sampleId, rock.x + 28 * rock.scale, rock.y + 6, newScale, true);

    leftChunk.vx = rock.vx - (isSlice ? 2.4 : 3.8);
    leftChunk.vy = rock.vy - 2.2;
    leftChunk.vAngle = -0.04;
    leftChunk.nitalEtched = rock.nitalEtched;
    leftChunk.hclTested = rock.hclTested;

    rightChunk.vx = rock.vx + (isSlice ? 2.4 : 3.8);
    rightChunk.vy = rock.vy - 2.2;
    rightChunk.vAngle = 0.04;
    rightChunk.nitalEtched = rock.nitalEtched;
    rightChunk.hclTested = rock.hclTested;

    state.rocks.splice(idx, 1, leftChunk, rightChunk);
    if (state.rocks.length > 12) state.rocks.splice(0, state.rocks.length - 12);
    state.selectedRockId = leftChunk.uid;
    spawnBurst(rock.x, rock.y, isSlice ? '#fcd34d' : '#94a3b8', 24);
    updateTelemetryUI();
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

  function applyToolAt(x, y, isClick) {
    const rock = findRockAt(x, y);
    if (!rock) return;

    state.selectedRockId = rock.uid;
    const spec = SPECIMENS[rock.sampleId];

    // Local coordinates relative to rock center
    const lx = x - rock.x;
    const ly = y - rock.y;

    if (state.tool === 'saw' && isClick) {
      sliceOrCrushRock(rock, true);
    } else if (state.tool === 'smash' && isClick) {
      sliceOrCrushRock(rock, false);
    } else if (state.tool === 'hcl') {
      rock.hclTested = true;
      const isFizzy = spec.hclReact.includes('Strong') || spec.hclReact.includes('Rapid') || spec.hclReact.includes('Trace');
      if (isFizzy && rock.ablationPits.length < 35) {
        rock.ablationPits.push({ x: lx, y: ly, r: 6 + Math.random() * 6, type: 'acid' });
        rock.massG = Math.max(5, +(rock.massG - 0.35).toFixed(1));
      }
      for (let i = 0; i < (isFizzy ? 7 : 2); i++) {
        state.particles.push({
          x: x + (Math.random() - 0.5) * 16,
          y: y + (Math.random() - 0.5) * 16,
          vx: (Math.random() - 0.5) * 1.4,
          vy: -1.5 - Math.random() * 2.2,
          r: isFizzy ? 3 + Math.random() * 2.5 : 2,
          color: isFizzy ? '#5eead4' : '#94a3b8',
          life: 1.0
        });
      }
      updateTelemetryUI();
    } else if (state.tool === 'nital') {
      rock.nitalEtched = true;
      spawnBurst(x, y, '#fde047', 5);
      updateTelemetryUI();
    } else if (state.tool === 'ninhydrin') {
      rock.ninhydrinTested = true;
      if (rock.ninhydrinSpots.length < 30) {
        rock.ninhydrinSpots.push({ x: lx, y: ly, r: 11 + Math.random() * 9, positive: spec.hasOrganics });
      }
      updateTelemetryUI();
    } else if (state.tool === 'laser') {
      rock.laserScanned = true;
      rock.tempK = Math.min(1700, rock.tempK + 28);
      rock.massG = Math.max(5, +(rock.massG - 0.4).toFixed(1));
      if (rock.ablationPits.length < 35) {
        rock.ablationPits.push({ x: lx, y: ly, r: 7 + Math.random() * 5, type: 'laser' });
      }
      if (rock.tempK > 480) rock.gasesReleased = true;
      state.laserBeam = { x, y, life: 1.0 };
      spawnBurst(x, y, '#fb7185', 14);
      updateTelemetryUI();
    } else if (state.tool === 'torch') {
      rock.tempK = Math.min(1850, rock.tempK + 22);
      if (rock.tempK > 480 || spec.volatileRich) {
        rock.gasesReleased = true;
        rock.massG = Math.max(5, +(rock.massG - (spec.volatileRich ? 0.55 : 0.15)).toFixed(1));
      }
      for (let i = 0; i < 6; i++) {
        state.particles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 1.8,
          vy: -1.6 - Math.random() * 2.4,
          r: 3 + Math.random() * 3,
          color: spec.volatileRich ? '#bae6fd' : '#fb923c',
          life: 1.0
        });
      }
      updateTelemetryUI();
    } else if (state.tool === 'uv') {
      rock.uvScanned = true;
      updateTelemetryUI();
    } else if (state.tool === 'synth' && isClick) {
      rock.sliced = true;
      rock.crystals.push({
        x: lx,
        y: ly,
        r: 9 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        microColor: '#34d399',
        customType: 'olivine'
      });
      rock.massG = +(rock.massG + 12.5).toFixed(1);
      spawnBurst(x, y, '#a3e635', 14);
      updateTelemetryUI();
    }
  }

  canvas.addEventListener('mousedown', (e) => {
    const pos = getCanvasPos(e);
    state.mouse.down = true;
    state.mouse.x = pos.x;
    state.mouse.y = pos.y;
    state.prevMouseX = pos.x;
    state.prevMouseY = pos.y;

    const hit = findRockAt(pos.x, pos.y);
    if (hit) {
      state.selectedRockId = hit.uid;
      updateTelemetryUI();
      if (state.tool === 'grab') {
        state.grabbedRockId = hit.uid;
        state.grabOffsetX = pos.x - hit.x;
        state.grabOffsetY = pos.y - hit.y;
        hit.vx = 0;
        hit.vy = 0;
        return;
      }
    }
    applyToolAt(pos.x, pos.y, true);
  });

  window.addEventListener('mousemove', (e) => {
    const pos = getCanvasPos(e);
    const dx = pos.x - state.prevMouseX;
    const dy = pos.y - state.prevMouseY;
    state.prevMouseX = pos.x;
    state.prevMouseY = pos.y;
    state.mouse.x = pos.x;
    state.mouse.y = pos.y;

    if (state.mouse.down) {
      if (state.tool === 'grab' && state.grabbedRockId !== null) {
        const rock = state.rocks.find((r) => r.uid === state.grabbedRockId);
        if (rock) {
          rock.x = Math.max(rock.rx + 10, Math.min(W - rock.rx - 10, pos.x - state.grabOffsetX));
          rock.y = Math.max(rock.ry + 10, Math.min(FLOOR_Y - rock.ry, pos.y - state.grabOffsetY));
          rock.vx = dx * 0.65;
          rock.vy = dy * 0.65;
        }
      } else {
        applyToolAt(pos.x, pos.y, false);
      }
    }
  });

  window.addEventListener('mouseup', () => {
    state.mouse.down = false;
    state.grabbedRockId = null;
  });

  function stepPhysics() {
    for (let i = 0; i < state.rocks.length; i++) {
      const r = state.rocks[i];
      const spec = SPECIMENS[r.sampleId];

      // Ambient thermal relaxation
      const baseT = r.sampleId === 'comet' ? 165 : 294;
      r.tempK += (baseT - r.tempK) * 0.01;

      // Vacuum outgassing
      if (state.pressureAtm < 0.3 && (spec.volatileRich || r.tempK > 450)) {
        if (!r.gasesReleased) {
          r.gasesReleased = true;
          if (r.uid === state.selectedRockId) updateTelemetryUI();
        }
        if (Math.random() < 0.32) {
          r.massG = Math.max(5, +(r.massG - 0.05).toFixed(1));
          state.particles.push({
            x: r.x + (Math.random() - 0.5) * r.rx,
            y: r.y + (Math.random() - 0.5) * r.ry,
            vx: (Math.random() - 0.5) * 2.2,
            vy: -1.4 - Math.random() * 2.0,
            r: 2.5 + Math.random() * 2.2,
            color: 'rgba(186, 230, 253, 0.82)',
            life: 1.0
          });
        }
      }

      if (r.uid === state.grabbedRockId) continue;

      if (state.gravityOn) {
        r.vy += 0.32;
      } else {
        r.vx *= 0.992;
        r.vy *= 0.992;
      }

      // Floor Electromagnet pulls ferromagnetic rocks down and toward center
      if (state.electromagnetOn && spec.magLevel > 0.25) {
        const pull = spec.magLevel * 0.55;
        r.vy += pull;
        r.vx += (W * 0.5 - r.x) * 0.002 * spec.magLevel;
      }

      r.x += r.vx;
      r.y += r.vy;
      r.angle += r.vAngle;
      r.vAngle *= 0.95;

      // Chamber walls & floor collisions
      if (r.x - r.rx < 12) { r.x = 12 + r.rx; r.vx = Math.abs(r.vx) * 0.65; }
      if (r.x + r.rx > W - 12) { r.x = W - 12 - r.rx; r.vx = -Math.abs(r.vx) * 0.65; }
      if (r.y - r.ry < 12) { r.y = 12 + r.ry; r.vy = Math.abs(r.vy) * 0.65; }
      if (r.y + r.ry > FLOOR_Y) {
        r.y = FLOOR_Y - r.ry;
        r.vy = -Math.abs(r.vy) * 0.42;
        r.vx *= 0.86;
        r.vAngle *= 0.75;
      }
    }

    // Rock-to-rock collisions (high-speed impacts spawn mineral sparks!)
    for (let i = 0; i < state.rocks.length; i++) {
      for (let j = i + 1; j < state.rocks.length; j++) {
        const a = state.rocks[i];
        const b = state.rocks[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = (a.rx + b.rx) * 0.68;
        if (dist > 0 && dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const relVel = Math.hypot(b.vx - a.vx, b.vy - a.vy);
          const tmpVx = a.vx;
          const tmpVy = a.vy;
          a.vx = b.vx * 0.78;
          a.vy = b.vy * 0.78;
          b.vx = tmpVx * 0.78;
          b.vy = tmpVy * 0.78;

          if (relVel > 5.5) {
            spawnBurst((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, '#fbbf24', 10);
          }
        }
      }
    }

    // Update particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.028;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    if (state.laserBeam) {
      state.laserBeam.life -= 0.06;
      if (state.laserBeam.life <= 0) state.laserBeam = null;
    }

    const sel = getSelectedRock();
    if (sel) {
      document.getElementById('astro-tel-temp').textContent = `${Math.round(sel.tempK)} K`;
      document.getElementById('astro-tel-mass').textContent = `${sel.massG.toFixed(1)} g`;
    }
  }

  function drawDetailedRock(rock) {
    const spec = SPECIMENS[rock.sampleId];
    const isSelected = rock.uid === state.selectedRockId;

    ctx.save();
    ctx.translate(rock.x, rock.y);
    ctx.rotate(rock.angle);

    // Drop shadow on lab bench
    if (state.gravityOn) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(6, rock.ry * 0.85, rock.rx * 0.92, 14 * rock.scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Build outer polygon path
    ctx.beginPath();
    rock.verts.forEach((v, idx) => {
      if (idx === 0) ctx.moveTo(v.x, v.y);
      else ctx.lineTo(v.x, v.y);
    });
    ctx.closePath();

    // 3D Directional Radial Shading
    const grad = ctx.createRadialGradient(-rock.rx * 0.3, -rock.ry * 0.35, 10, 0, 0, rock.rx * 1.15);
    if (state.viewMode === 'thermal') {
      const tNorm = Math.min(1, Math.max(0, (rock.tempK - 150) / 1100));
      grad.addColorStop(0, `rgb(${Math.round(90 + tNorm * 165)}, ${Math.round(70 + tNorm * 150)}, ${Math.round(180 - tNorm * 150)})`);
      grad.addColorStop(1, '#1e1b4b');
    } else if (rock.sliced) {
      grad.addColorStop(0, spec.interiorLight);
      grad.addColorStop(1, spec.interiorDark);
    } else {
      grad.addColorStop(0, spec.crustLight);
      grad.addColorStop(1, spec.crustDark);
    }

    ctx.fillStyle = grad;
    ctx.fill();

    // Outer fusion crust / selection rim
    ctx.lineWidth = isSelected ? 3 : 2;
    ctx.strokeStyle = isSelected ? '#2dd4bf' : (rock.sliced ? '#cbd5e1' : '#334155');
    ctx.stroke();

    ctx.clip();

    // 40x Polarized Thin-Section View
    if (state.viewMode === 'micro') {
      ctx.fillStyle = '#070b14';
      ctx.fillRect(-rock.rx, -rock.ry, rock.rx * 2, rock.ry * 2);
      for (const cr of rock.crystals) {
        ctx.save();
        ctx.translate(cr.x, cr.y);
        ctx.rotate(cr.rot);
        ctx.fillStyle = cr.microColor;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.fillRect(-cr.r, -cr.r * 0.7, cr.r * 2, cr.r * 1.4);
        ctx.strokeRect(-cr.r, -cr.r * 0.7, cr.r * 2, cr.r * 1.4);
        ctx.restore();
      }
    } else if (rock.sliced) {
      // Interior mineral architecture
      if (spec.inclusions === 'widmanstatten') {
        ctx.strokeStyle = rock.nitalEtched ? 'rgba(255, 255, 255, 0.88)' : 'rgba(226, 232, 240, 0.25)';
        ctx.lineWidth = rock.nitalEtched ? 2.4 : 1.2;
        for (let k = -160; k < 200; k += 14) {
          ctx.beginPath();
          ctx.moveTo(-140 + k, -110);
          ctx.lineTo(40 + k, 110);
          ctx.moveTo(140 - k, -110);
          ctx.lineTo(-40 - k, 110);
          ctx.stroke();
        }
      } else if (spec.inclusions === 'olivine') {
        for (const cr of rock.crystals) {
          const gGrad = ctx.createRadialGradient(cr.x - 2, cr.y - 2, 1, cr.x, cr.y, cr.r);
          gGrad.addColorStop(0, '#fef08a');
          gGrad.addColorStop(0.5, '#84cc16');
          gGrad.addColorStop(1, '#3f6212');
          ctx.fillStyle = gGrad;
          ctx.beginPath();
          ctx.arc(cr.x, cr.y, cr.r * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (spec.inclusions === 'chondrules') {
        for (const cr of rock.crystals) {
          ctx.fillStyle = cr.customType === 'olivine' ? '#84cc16' : '#64748b';
          ctx.beginPath();
          ctx.arc(cr.x, cr.y, cr.r * 0.62, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (spec.inclusions === 'ice') {
        for (const cr of rock.crystals) {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
          ctx.beginPath();
          ctx.arc(cr.x, cr.y, cr.r * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (spec.inclusions === 'shockveins') {
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-80, -45);
        ctx.lineTo(0, 5);
        ctx.lineTo(85, -25);
        ctx.moveTo(0, 5);
        ctx.lineTo(30, 65);
        ctx.stroke();
      }
    } else {
      // Exterior Impact Craters & Regmaglypt Thumbprints
      for (const c of rock.craters) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, 0, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Acid Dissolution & Laser Ablation Pits
    for (const pit of rock.ablationPits) {
      ctx.fillStyle = pit.type === 'laser' ? 'rgba(244, 63, 94, 0.55)' : 'rgba(20, 184, 166, 0.45)';
      ctx.beginPath();
      ctx.arc(pit.x, pit.y, pit.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ninhydrin Amino Acid Purple Stains
    for (const sp of rock.ninhydrinSpots) {
      ctx.fillStyle = sp.positive ? 'rgba(168, 85, 247, 0.65)' : 'rgba(253, 224, 71, 0.25)';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Incandescent Thermal Glow (>650 K)
    if (rock.tempK > 650 && state.viewMode !== 'thermal') {
      const glow = Math.min(0.75, (rock.tempK - 650) / 1000);
      ctx.fillStyle = `rgba(249, 115, 22, ${glow})`;
      ctx.fillRect(-rock.rx, -rock.ry, rock.rx * 2, rock.ry * 2);
    }

    // UV-C Fluorescence Spotlight
    if (state.tool === 'uv' && state.mouse.x > 0 && state.mouse.y > 0) {
      const localMx = state.mouse.x - rock.x;
      const localMy = state.mouse.y - rock.y;
      const gradUv = ctx.createRadialGradient(localMx, localMy, 6, localMx, localMy, 85);
      gradUv.addColorStop(0, spec.uvColor);
      gradUv.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = gradUv;
      ctx.fillRect(-rock.rx, -rock.ry, rock.rx * 2, rock.ry * 2);
    }

    ctx.restore();
  }

  function renderChamber() {
    ctx.fillStyle = state.gravityOn ? '#070b13' : '#03050a';
    ctx.fillRect(0, 0, W, 365);

    // Stars if in 0G Space Float mode
    if (!state.gravityOn) {
      ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
      for (let s = 0; s < 38; s++) {
        const sx = (s * 197) % W;
        const sy = (s * 89) % 340;
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }
    }

    // Lab Bench Surface & Electromagnet Coil Bar
    ctx.fillStyle = state.electromagnetOn ? '#1e1b4b' : '#0f172a';
    ctx.fillRect(0, FLOOR_Y, W, 14);
    ctx.strokeStyle = state.electromagnetOn ? '#f59e0b' : '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y);
    ctx.lineTo(W, FLOOR_Y);
    ctx.stroke();

    // Render all space rocks
    for (const rock of state.rocks) {
      drawDetailedRock(rock);
    }

    // Draw LIBS Laser Beam
    if (state.laserBeam) {
      ctx.strokeStyle = `rgba(244, 63, 94, ${state.laserBeam.life})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(W * 0.5, 12);
      ctx.lineTo(state.laserBeam.x, state.laserBeam.y);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(state.laserBeam.x, state.laserBeam.y, 7 * state.laserBeam.life, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Particles
    for (const p of state.particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;
  }

  function renderSpectrometer() {
    const topY = 370;
    const panelH = H - topY - 6;

    ctx.fillStyle = '#060a12';
    ctx.fillRect(6, topY, W - 12, panelH);
    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(6, topY, W - 12, panelH);

    const rock = getSelectedRock();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      `LIBS ATOMIC EMISSION SPECTROMETER (380 nm – 800 nm) • ${rock ? SPECIMENS[rock.sampleId].shortName : 'NO SPECIMEN'}`,
      16,
      topY + 16
    );

    if (!rock || !rock.laserScanned) {
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.fillText('Select "LIBS Laser Ablator" and click any space rock to vaporize plasma & plot elemental wt% peaks', W * 0.5, topY + 76);
      return;
    }

    const spec = SPECIMENS[rock.sampleId];
    const leftX = 42;
    const rightX = W - 42;
    const baseY = topY + panelH - 16;

    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(leftX, baseY);
    ctx.lineTo(rightX, baseY);
    ctx.stroke();

    for (const el of spec.elements) {
      const ratio = (el.nm - 380) / (800 - 380);
      const px = leftX + ratio * (rightX - leftX);
      const barH = el.strength * (panelH - 48);

      ctx.strokeStyle = el.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px, baseY);
      ctx.lineTo(px, baseY - barH);
      ctx.stroke();

      ctx.fillStyle = el.color;
      ctx.textAlign = 'center';
      ctx.fillText(`${el.sym} ${el.wt}`, px, baseY - barH - 6);
    }
  }

  function loop() {
    if (!document.getElementById('astroLabCanvas')) return;
    stepPhysics();
    ctx.clearRect(0, 0, W, H);
    renderChamber();
    renderSpectrometer();
    window.__astroLabRafId = requestAnimationFrame(loop);
  }

  window.astroResetSample();
  window.__astroLabRafId = requestAnimationFrame(loop);
}

window.AstroPetrologyLab = {
  mount: mountAstroPetrologyLab
};