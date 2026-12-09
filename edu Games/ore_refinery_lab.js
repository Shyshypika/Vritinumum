// Interactive Ore Mining, 28-Process Chemical Metallurgy, Upgrades & 1,000-Metal Sandbox (v2)
// File: edu Games/ore_refinery_lab.js

function mountOreRefineryLab(targetOrId = document.body) {
  const container =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId)
      : targetOrId || document.body;
  if (!container) return;

  if (window.__oreLabRafId) {
    cancelAnimationFrame(window.__oreLabRafId);
    window.__oreLabRafId = null;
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

  if (!document.getElementById('ore-lab-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'ore-lab-styles';
    styleEl.textContent = `
      .ore-root {
        background-color: #080b12;
        color: #f1f5f9;
        font-family: 'Inter', sans-serif;
        border-radius: 12px;
        border: 1px solid #263142;
        overflow: hidden;
      }
      .ore-root * {
        box-sizing: border-box;
        user-select: none;
      }
      .ore-root .font-mono-tech {
        font-family: 'JetBrains Mono', monospace;
        font-variant-numeric: tabular-nums;
      }
      .ore-root .panel-bezel {
        background: linear-gradient(145deg, #111827 0%, #0b101b 100%);
        border: 1px solid #263246;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 6px 18px rgba(0, 0, 0, 0.55);
        border-radius: 10px;
      }
      .ore-root .proc-btn {
        background: linear-gradient(180deg, #1e293b 0%, #111827 100%);
        border: 1px solid #334155;
        color: #e2e8f0;
        border-radius: 8px;
        transition: all 0.12s ease;
      }
      .ore-root .proc-btn:hover:not(:disabled) {
        border-color: #f59e0b;
        transform: translateY(-1px);
        box-shadow: 0 0 12px rgba(245, 158, 11, 0.28);
      }
      .ore-root .proc-btn.recommended {
        background: linear-gradient(180deg, #b45309 0%, #78350f 100%);
        border-color: #fbbf24;
        color: #ffffff;
        box-shadow: 0 0 14px rgba(245, 158, 11, 0.45);
      }
      .ore-root .proc-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      .ore-root .tab-btn {
        background: #141d2e;
        border: 1px solid #2d3b52;
        color: #94a3b8;
        border-radius: 7px;
      }
      .ore-root .tab-btn.active {
        background: #d97706;
        border-color: #fcd34d;
        color: #fff;
        font-weight: 800;
      }
    `;
    document.head.appendChild(styleEl);
  }

  container.innerHTML = `
<div class="ore-root flex flex-col">
  <!-- TOP HUD -->
  <header class="bg-[#0b101b] border-b border-slate-800 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <div class="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_12px_#fbbf24]"></div>
      <h1 class="text-xs sm:text-sm font-black tracking-wider uppercase text-slate-100">
        ORE &amp; METALLURGY SANDBOX • 28 PROCESSES • 1,000 METALS
      </h1>
      <span id="ore-combo-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-600/70 font-bold">
        🔥 COMBO x1.0
      </span>
      <span id="ore-rp-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/70 font-bold">
        0 RP • APPRENTICE SMELTER
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <button id="ore-tab-sandbox" onclick="oreSwitchTab('sandbox')" class="tab-btn active px-2.5 py-1 text-[11px] font-mono-tech cursor-pointer">⚒️ Refinery Sandbox</button>
      <button id="ore-tab-upgrades" onclick="oreSwitchTab('upgrades')" class="tab-btn px-2.5 py-1 text-[11px] font-mono-tech text-amber-300 cursor-pointer">⚡ Rig Upgrades</button>
      <button id="ore-tab-dex" onclick="oreSwitchTab('dex')" class="tab-btn px-2.5 py-1 text-[11px] font-mono-tech text-sky-300 cursor-pointer">📚 1,000-Metal Index</button>
      <button id="ore-auto-btn" onclick="oreToggleAutoMine()" class="tab-btn px-2.5 py-1 text-[11px] font-mono-tech text-emerald-300 cursor-pointer">🤖 Auto-Drill: OFF</button>
    </div>
  </header>

  <!-- VIEW 1: SANDBOX REFINERY -->
  <div id="ore-view-sandbox" class="p-2.5 grid grid-cols-1 xl:grid-cols-12 gap-2.5">

    <!-- LEFT COLUMN: ORE VEIN, 28 PROCESSES & ALLOY BLENDER (5 cols) -->
    <div class="xl:col-span-5 flex flex-col gap-2.5">

      <!-- 1. SELECT ORE VEIN & MINING TOOL -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">1. Ore Vein &amp; Extraction Tool</span>
          <span id="ore-unlocked-count" class="font-mono-tech text-[10px] text-emerald-300">1 / 1,000 Discovered</span>
        </div>

        <select id="ore-vein-select" class="w-full bg-[#070b12] border border-slate-700 text-slate-100 text-xs rounded px-2.5 py-1.5 font-mono-tech">
          <option value="hematite">🪨 Hematite Iron Ore (Fe₂O₃) → Pig Iron &amp; Steel</option>
          <option value="chalcopyrite">🟡 Chalcopyrite Copper Ore (CuFeS₂) → Pure Copper</option>
          <option value="bauxite">🟠 Bauxite Aluminum Ore (Al₂O₃·2H₂O) → Aerospace Al</option>
          <option value="rutile">🟣 Rutile Titanium Ore (TiO₂) → Grade-5 Titanium</option>
          <option value="spodumene">🔋 Spodumene Lithium Ore (LiAl(SiO₃)₂) → Battery Li</option>
          <option value="pentlandite">🟢 Pentlandite Nickel-Cobalt ((Fe,Ni)₉S₈) → Superalloy Ni</option>
          <option value="wolframite">⚫ Wolframite Tungsten Ore ((Fe,Mn)WO₄) → Tungsten</option>
          <option value="auriferous">✨ Auriferous Quartz Gold (Au + SiO₂) → 24k Gold</option>
          <option value="bastnasite">🧲 Bastnäsite Rare-Earth (Ce,La,Nd)CO₃F → Neodymium</option>
          <option value="uraninite">☢️ Uraninite Pitchblende (UO₂) → Nuclear Fuel</option>
        </select>

        <div class="grid grid-cols-3 gap-1.5">
          <button id="ore-rig-pick" onclick="oreSetRig('pick')" class="tab-btn active py-1.5 text-[10px] font-mono-tech cursor-pointer">⛏️ Laser Pick</button>
          <button id="ore-rig-blast" onclick="oreSetRig('blast')" class="tab-btn py-1.5 text-[10px] font-mono-tech text-rose-300 cursor-pointer">🧨 Seismic Charge</button>
          <button id="ore-rig-plasma" onclick="oreSetRig('plasma')" class="tab-btn py-1.5 text-[10px] font-mono-tech text-cyan-300 cursor-pointer">⚡ Plasma Bore</button>
        </div>
      </section>

      <!-- 2. 28 METALLURGICAL & CHEMICAL PROCESSES -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-sky-400">2. Run 28 Refining Processes</span>
          <span class="font-mono-tech text-[10px] text-amber-300">Gold Glow = Next Step</span>
        </div>

        <div class="flex flex-wrap gap-1">
          <button onclick="oreFilterProcs('ALL')" class="tab-btn active px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer" data-pcat="ALL">All (28)</button>
          <button onclick="oreFilterProcs('MECH')" class="tab-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer" data-pcat="MECH">Comminution</button>
          <button onclick="oreFilterProcs('PYRO')" class="tab-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer" data-pcat="PYRO">Pyrometallurgy</button>
          <button onclick="oreFilterProcs('HYDRO')" class="tab-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer" data-pcat="HYDRO">Hydrometallurgy</button>
          <button onclick="oreFilterProcs('ELEC')" class="tab-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer" data-pcat="ELEC">Electro &amp; Alloy</button>
        </div>

        <div id="ore-proc-grid" class="grid grid-cols-2 gap-1.5 max-h-[245px] overflow-y-auto pr-1"></div>
      </section>

      <!-- 3. CUSTOM ALLOY SYNTHESIZER -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">3. Alloy Blender (Pick 2 Metals)</span>
          <button onclick="oreForgeAlloy()" class="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] font-mono-tech cursor-pointer">🔥 FUSE ALLOY</button>
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          <select id="ore-alloy-m1" class="bg-[#070b12] border border-slate-700 text-slate-100 text-[11px] rounded px-2 py-1 font-mono-tech"></select>
          <select id="ore-alloy-m2" class="bg-[#070b12] border border-slate-700 text-slate-100 text-[11px] rounded px-2 py-1 font-mono-tech"></select>
        </div>
        <div id="ore-ingot-stash" class="bg-[#060a12] border border-slate-800 rounded p-2 font-mono-tech text-[10px] text-slate-300 min-h-[38px]">
          Refine ores to stock pure ingots (Fe, Cu, Al, Ti, Li, Ni, W, Au, Nd, U) for alloy fusion!
        </div>
      </section>
    </div>

    <!-- RIGHT COLUMN: RUSH CONTRACT, QUARRY + REACTOR + CASTING CANVAS & EQUATIONS (7 cols) -->
    <div class="xl:col-span-7 flex flex-col gap-2.5">
      <div class="panel-bezel p-2 flex flex-col">

        <!-- Timed Rush Contract Banner -->
        <div class="bg-gradient-to-r from-[#1e1b4b] via-[#172554] to-[#0f172a] border border-indigo-500/40 rounded-lg px-2.5 py-1.5 mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 font-mono-tech text-[9px] font-black">RUSH ORDER</span>
            <span id="ore-contract-text" class="text-xs font-bold text-slate-100">Aerospace Frame: Forge 10 kg Pure Al</span>
          </div>
          <div class="flex items-center gap-2 font-mono-tech text-[11px]">
            <span id="ore-contract-reward" class="text-emerald-300 font-bold">+350 RP</span>
            <span id="ore-contract-timer" class="text-amber-300 font-bold">75s</span>
          </div>
        </div>

        <!-- Live Chemical Compound & Purity HUD -->
        <div class="bg-[#060911] border border-slate-800 rounded-lg p-2 mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-[9px] font-mono-tech uppercase text-slate-400">ACTIVE BATCH CHEMICAL FORMULA</div>
            <div id="ore-cur-formula" class="font-mono-tech text-sm sm:text-base font-black text-amber-300">
              Fe₂O₃ + SiO₂ (Raw Hematite Gangue)
            </div>
          </div>
          <div class="text-right">
            <div class="text-[9px] font-mono-tech uppercase text-slate-400">PURITY &amp; BATCH MASS</div>
            <div id="ore-cur-purity" class="font-mono-tech text-xs sm:text-sm font-bold text-cyan-300">
              32.0% Pure • 0 kg Batch
            </div>
          </div>
        </div>

        <!-- Interactive Sandbox Canvas -->
        <div class="relative w-full bg-[#05070d] rounded-lg overflow-hidden border border-slate-800" style="aspect-ratio: 16 / 10;">
          <canvas id="oreSandboxCanvas" width="800" height="500" class="w-full h-full block cursor-pointer"></canvas>
        </div>

        <!-- Balanced Chemical Reaction Equation & Fast Fact -->
        <div class="mt-2 bg-[#080d17] border border-slate-800 rounded-lg p-2.5">
          <div class="flex items-center justify-between mb-1">
            <span class="font-mono-tech text-[10px] font-bold text-emerald-400">⚗️ LAST REACTION EQUATION:</span>
            <span id="ore-next-hint" class="font-mono-tech text-[10px] text-amber-300">Click quarry to mine ore!</span>
          </div>
          <div id="ore-eq-box" class="font-mono-tech text-xs font-bold text-sky-300 bg-[#050810] border border-slate-800/90 rounded px-2.5 py-1.5 mb-1">
            Mine ore from the rock face on the left, then run the glowing recommended process!
          </div>
          <p id="ore-edu-fact" class="text-[11px] text-slate-300 m-0 leading-snug">
            Real metallurgy separates valuable metal minerals from worthless rock ("gangue") using density, magnetism, acid leaching, high-temperature reduction, and electrolysis.
          </p>
        </div>
      </div>
    </div>
  </div>

  <!-- VIEW 2: REFINERY EQUIPMENT UPGRADE SHOP -->
  <div id="ore-view-upgrades" class="hidden p-3 space-y-2.5">
    <div class="panel-bezel p-3">
      <div class="flex items-center justify-between mb-2">
        <div>
          <h2 class="text-sm font-extrabold text-amber-300 m-0">⚡ Spend Research Points (RP) on Refinery Equipment</h2>
          <p class="text-[11px] text-slate-400 m-0">Upgrade your extraction yield, auto-preheat mined ore, and boost RP multipliers.</p>
        </div>
        <span id="ore-shop-rp" class="font-mono-tech text-xs font-bold text-emerald-300">0 RP Available</span>
      </div>
      <div id="ore-upgrade-grid" class="grid grid-cols-1 md:grid-cols-2 gap-2.5 mt-2"></div>
    </div>
  </div>

  <!-- VIEW 3: SEARCHABLE 1,000-METAL & ALLOY COMPENDIUM -->
  <div id="ore-view-dex" class="hidden p-3 space-y-2.5">
    <div class="panel-bezel p-3 flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 class="text-sm font-extrabold text-amber-300 m-0">📚 1,000-Metal, Intermetallic &amp; Industrial Alloy Compendium</h2>
        <p class="text-[11px] text-slate-400 m-0">Search by metal name, chemical formula (e.g., Ti-6Al-4V, Nd₂Fe₁₄B, NiTi, CuSn), or real-world application.</p>
      </div>
      <input id="ore-dex-search" type="text" placeholder="Search 1,000 metals & compounds..." class="bg-[#060911] border border-slate-700 text-slate-100 text-xs rounded px-3 py-1.5 font-mono-tech min-w-[240px]" />
    </div>
    <div id="ore-dex-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 max-h-[540px] overflow-y-auto pr-1"></div>
  </div>
</div>
`;

  const canvas = document.getElementById('oreSandboxCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // 28 Real Metallurgical & Chemical Refining Processes
  const PROCESSES = [
    { id: 'jaw_crush',   cat: 'MECH',  name: '1. Jaw Crusher',          temp: '298 K', gas: null,   desc: 'Breaks boulders into 20 mm gravel' },
    { id: 'ball_mill',   cat: 'MECH',  name: '2. Ball Mill Grinding',   temp: '310 K', gas: null,   desc: 'Pulverizes ore into 75 µm powder' },
    { id: 'froth_flot',  cat: 'MECH',  name: '3. Froth Flotation',      temp: '300 K', gas: 'Air',  desc: 'Surfactant bubbles float sulfide grains' },
    { id: 'mag_sep',     cat: 'MECH',  name: '4. Magnetic Separator',   temp: '298 K', gas: null,   desc: 'Pulls ferromagnetic iron/nickel oxides' },
    { id: 'grav_sluice', cat: 'MECH',  name: '5. Gravity Shaker Table', temp: '298 K', gas: null,   desc: 'Separates dense gold/tungsten by SG' },
    { id: 'dense_media', cat: 'MECH',  name: '6. Dense Media Cyclone',  temp: '298 K', gas: null,   desc: 'Centrifugal sink-float gangue removal' },
    { id: 'calcine',     cat: 'PYRO',  name: '7. Rotary Calcination',   temp: '1150 K', gas: 'H₂O↑', desc: 'Drives off H₂O & CO₂ from hydrates/carbonates' },
    { id: 'roast_ox',    cat: 'PYRO',  name: '8. Oxidizing Roasting',   temp: '1050 K', gas: 'SO₂↑', desc: 'Converts metal sulfides to oxides + SO₂' },
    { id: 'sintering',   cat: 'PYRO',  name: '9. Sintering Bed',        temp: '1450 K', gas: 'CO₂↑', desc: 'Fuses fine ore powder into porous pellets' },
    { id: 'blast_furn',  cat: 'PYRO',  name: '10. Blast Furnace Smelt', temp: '1850 K', gas: 'CO₂↑', desc: 'CO gas reduces Fe₂O₃ into molten pig iron' },
    { id: 'flash_smelt', cat: 'PYRO',  name: '11. Flash Smelting',      temp: '1520 K', gas: 'SO₂↑', desc: 'Oxygen-enriched sulfide matte smelting' },
    { id: 'bof_blow',    cat: 'PYRO',  name: '12. BOF Oxygen Lance',    temp: '1920 K', gas: 'CO↑',  desc: 'Burns excess carbon out of pig iron → steel' },
    { id: 'eaf_arc',     cat: 'PYRO',  name: '13. Electric Arc Furnace',temp: '2050 K', gas: 'CO↑',  desc: 'High-current graphite arcs melt alloys' },
    { id: 'kroll_proc',  cat: 'PYRO',  name: '14. Kroll Mg Reduction',  temp: '1120 K', gas: 'Ar',   desc: 'Reduces TiCl₄ with molten Mg → Ti sponge' },
    { id: 'mond_proc',   cat: 'PYRO',  name: '15. Mond Carbonyl Refine',temp: '330 K', gas: 'CO',   desc: 'Ni(CO)₄ gas decomposes into 99.99% Ni' },
    { id: 'h2_reduce',   cat: 'PYRO',  name: '16. Hydrogen Reduction',  temp: '1100 K', gas: 'H₂O↑', desc: 'Reduces WO₃ with H₂ gas → pure tungsten' },
    { id: 'bayer_dig',   cat: 'HYDRO', name: '17. Bayer NaOH Digestion',temp: '450 K', gas: 'Steam',desc: 'Hot caustic soda dissolves Al₂O₃ from red mud' },
    { id: 'acid_leach',  cat: 'HYDRO', name: '18. H₂SO₄ Acid Leaching', temp: '355 K', gas: 'H₂↑',  desc: 'Sulfuric acid dissolves Cu/Li/U into solution' },
    { id: 'cyanide_cil', cat: 'HYDRO', name: '19. Cyanide CIL Leach',   temp: '298 K', gas: 'O₂',   desc: 'Forms soluble [Au(CN)₂]⁻ complex on carbon' },
    { id: 'solv_ext',    cat: 'HYDRO', name: '20. Solvent Extraction',  temp: '305 K', gas: null,   desc: 'Organic ligands isolate rare-earth ions' },
    { id: 'precip_salt', cat: 'HYDRO', name: '21. Carbonate Precipitate',temp: '340 K', gas: 'CO₂↑', desc: 'Na₂CO₃ precipitates battery-grade Li₂CO₃' },
    { id: 'fluorination',cat: 'HYDRO', name: '22. HF / Cl₂ Halogenation',temp: '750 K', gas: 'CO↑',  desc: 'Converts oxides into volatile TiCl₄ or UF₄' },
    { id: 'hall_heroult',cat: 'ELEC',  name: '23. Hall-Héroult Cell',   temp: '1230 K', gas: 'CO₂↑', desc: 'Electrolysis of Al₂O₃ in molten cryolite' },
    { id: 'electrowin',  cat: 'ELEC',  name: '24. Electrorefining Cell',temp: '335 K', gas: 'O₂↑',  desc: 'Plates 99.99% pure Cu/Au/Ni onto cathodes' },
    { id: 'molten_salt', cat: 'ELEC',  name: '25. Molten LiCl Cell',    temp: '720 K', gas: 'Cl₂↑', desc: 'Electrolyzes LiCl-KCl eutectic → Li metal' },
    { id: 'zone_refine', cat: 'ELEC',  name: '26. Zone Refining',       temp: '1680 K', gas: 'Ar',   desc: 'Sweeps impurities to ingot tip (99.9999%)' },
    { id: 'vac_arc',     cat: 'ELEC',  name: '27. Vacuum Arc Remelt',   temp: '1980 K', gas: 'Vac',  desc: 'Degasses aerospace titanium & superalloys' },
    { id: 'quench_temp', cat: 'ELEC',  name: '28. Quench & Tempering',  temp: '1120 K', gas: 'Steam',desc: 'Locks martensite crystal grain hardness' }
  ];

  // 10 Detailed Ore Pipelines with Real Chemical Compounds & Equations
  const ORES = {
    hematite: {
      name: 'Hematite Iron Ore',
      symbol: 'Fe',
      metalName: 'Refined Steel / Iron',
      color: '#ef4444',
      metalColor: '#cbd5e1',
      rawFormula: 'Fe₂O₃ + SiO₂ (Hematite + Silica Gangue)',
      steps: [
        { proc: 'jaw_crush',  formula: 'Fe₂O₃·SiO₂ (Crushed 20mm Aggregate)', purity: 42, eq: 'Mechanical Comminution: Surface area ×12 for separation', fact: 'Crushing exposes iron oxide grains locked inside silicate gangue rock.' },
        { proc: 'mag_sep',    formula: 'Fe₂O₃ Concentrate (91% Iron Oxide)', purity: 68, eq: 'Fe₂O₃ + SiO₂ → Fe₂O₃(conc) + SiO₂(tailings)', fact: 'High-intensity magnetic drums pull paramagnetic hematite away from quartz waste.' },
        { proc: 'blast_furn', formula: 'Fe(l) + 4% C (Molten Pig Iron)', purity: 88, eq: 'Fe₂O₃ + 3CO(g) → 2Fe(l) + 3CO₂(g)  [1850 K]', fact: 'Coke burns to form carbon monoxide, stripping oxygen atoms off iron oxide.' },
        { proc: 'bof_blow',   formula: 'Fe (99.6% Refined Low-Carbon Steel)', purity: 99.6, eq: 'C(in Fe) + ½O₂(g) → CO(g)↑  [Basic Oxygen Furnace]', fact: 'Supersonic pure oxygen oxidizes excess dissolved carbon, turning brittle pig iron into tough steel!' }
      ]
    },
    chalcopyrite: {
      name: 'Chalcopyrite Copper Ore',
      symbol: 'Cu',
      metalName: 'Electrolytic Copper (99.99%)',
      color: '#eab308',
      metalColor: '#f97316',
      rawFormula: 'CuFeS₂ + SiO₂ (Chalcopyrite Sulfide)',
      steps: [
        { proc: 'ball_mill',   formula: 'CuFeS₂ Slurry (75 µm Powder)', purity: 28, eq: 'Wet Ball Milling: Liberates chalcopyrite micro-crystals', fact: 'Copper ores often contain less than 1% copper and must be ground into talcum-fine powder.' },
        { proc: 'froth_flot',  formula: 'CuFeS₂ Froth Concentrate (30% Cu)', purity: 62, eq: 'Xanthate Collector + Air Bubbles → Hydrophobic CuFeS₂ Float', fact: 'Chemical collectors coat copper sulfide grains so they stick to rising air bubbles.' },
        { proc: 'flash_smelt', formula: 'Cu₂S·FeS Matte → Blister Cu (98.5%)', purity: 92, eq: '2CuFeS₂ + 4O₂ → Cu₂S + 2FeO + 3SO₂↑ ; Cu₂S + O₂ → 2Cu + SO₂', fact: 'Flash smelting oxidizes iron into silicate slag and sulfur into SO₂ gas (captured for H₂SO₄).' },
        { proc: 'electrowin',  formula: 'Cu(s) (99.99% Cathode Copper)', purity: 99.99, eq: 'Anode: Cu → Cu²⁺ + 2e⁻  |  Cathode: Cu²⁺ + 2e⁻ → Cu(s)', fact: 'Electrorefining dissolves impure blister copper and plates ultra-pure conductive copper onto stainless cathodes.' }
      ]
    },
    bauxite: {
      name: 'Bauxite Aluminum Ore',
      symbol: 'Al',
      metalName: 'Aerospace Aluminum',
      color: '#f97316',
      metalColor: '#e2e8f0',
      rawFormula: 'Al₂O₃·2H₂O + Fe₂O₃ (Gibbsite Bauxite)',
      steps: [
        { proc: 'bayer_dig',    formula: 'Na[Al(OH)₄](aq) (Sodium Aluminate)', purity: 64, eq: 'Al₂O₃·2H₂O + 2NaOH + H₂O → 2Na[Al(OH)₄](aq)  [450 K]', fact: 'Hot sodium hydroxide dissolves aluminum hydroxide while leaving iron oxide behind as red mud.' },
        { proc: 'calcine',      formula: 'Al₂O₃(s) (Anhydrous Smelter Alumina)', purity: 86, eq: '2Al(OH)₃(s) → Al₂O₃(s) + 3H₂O(g)↑  [1300 K]', fact: 'Calcining drives off chemically bound water to produce pure white alumina powder.' },
        { proc: 'hall_heroult', formula: 'Al(l) (99.8% Primary Aluminum)', purity: 99.8, eq: '2Al₂O₃(in Na₃AlF₆) + 3C(anode) → 4Al(l) + 3CO₂(g)', fact: 'Alumina melts at 2,072 °C, so it is dissolved in molten cryolite (Na₃AlF₆) at 960 °C for electrolysis!' }
      ]
    },
    rutile: {
      name: 'Rutile Titanium Ore',
      symbol: 'Ti',
      metalName: 'Aerospace Titanium Sponge',
      color: '#a855f7',
      metalColor: '#cbd5e1',
      rawFormula: 'TiO₂ + FeTiO₃ (Rutile & Ilmenite)',
      steps: [
        { proc: 'fluorination', formula: 'TiCl₄(g) (Titanium Tetrachloride)', purity: 72, eq: 'TiO₂(s) + 2Cl₂(g) + 2C(s) → TiCl₄(g) + 2CO(g)  [1173 K]', fact: 'Carbon cannot reduce TiO₂ directly without forming brittle titanium carbide, so chlorine converts it to TiCl₄.' },
        { proc: 'kroll_proc',   formula: 'Ti(s) + MgCl₂ (Kroll Titanium Sponge)', purity: 95, eq: 'TiCl₄(g) + 2Mg(l) → Ti(s) + 2MgCl₂(l)  [Argon Atmos.]', fact: 'Molten magnesium steals the chlorine atoms inside an oxygen-free argon reactor.' },
        { proc: 'vac_arc',      formula: 'Ti(s) (99.9% Vacuum-Melted Ingot)', purity: 99.9, eq: 'Vacuum Arc Remelting: Removes H₂, Cl₂ & MgCl₂ volatiles', fact: 'Remelting in a hard vacuum yields high-strength, corrosion-proof aerospace titanium.' }
      ]
    },
    spodumene: {
      name: 'Spodumene Lithium Ore',
      symbol: 'Li',
      metalName: 'Battery-Grade Lithium Metal',
      color: '#22d3ee',
      metalColor: '#f8fafc',
      rawFormula: 'LiAl(SiO₃)₂ (α-Spodumene Silicate)',
      steps: [
        { proc: 'calcine',     formula: 'β-LiAl(SiO₃)₂ (Expanded Crystal)', purity: 48, eq: 'α-LiAl(SiO₃)₂ → β-LiAl(SiO₃)₂  [1323 K Phase Shift]', fact: 'Heating to 1,050 °C expands the crystal lattice by 30% so acid can reach the lithium atoms.' },
        { proc: 'acid_leach',  formula: 'Li₂SO₄(aq) (Lithium Sulfate Solution)', purity: 76, eq: '2LiAl(SiO₃)₂ + H₂SO₄ → Li₂SO₄(aq) + Al₂O₃·4SiO₂ + H₂O', fact: 'Sulfuric acid swaps hydrogen ions for lithium ions, pulling lithium into solution.' },
        { proc: 'precip_salt', formula: 'Li₂CO₃ → LiCl (Purified Lithium Salt)', purity: 93, eq: 'Li₂SO₄ + Na₂CO₃ → Li₂CO₃↓ + Na₂SO₄ ; Li₂CO₃ + 2HCl → 2LiCl', fact: 'Soda ash precipitates pure white lithium carbonate, the feedstock for EV batteries.' },
        { proc: 'molten_salt', formula: 'Li(l) (99.9% Pure Lithium Metal)', purity: 99.9, eq: '2LiCl(l) → 2Li(l) + Cl₂(g)↑  [720 K Molten Electrolysis]', fact: 'Electrolysis of molten lithium chloride yields silvery, ultra-light lithium (density 0.534 g/cm³).' }
      ]
    },
    pentlandite: {
      name: 'Pentlandite Nickel-Cobalt Ore',
      symbol: 'Ni',
      metalName: 'Carbonyl Nickel (99.99%)',
      color: '#10b981',
      metalColor: '#94a3b8',
      rawFormula: '(Fe,Ni)₉S₈ (Pentlandite Sulfide)',
      steps: [
        { proc: 'froth_flot', formula: '(Fe,Ni)₉S₈ Concentrate', purity: 58, eq: 'Froth Flotation: Separates pentlandite from silicate rock', fact: 'Pentlandite contains both nickel and vital battery cobalt.' },
        { proc: 'roast_ox',   formula: 'NiO(s) (Nickel(II) Oxide)', purity: 84, eq: '2NiS + 3O₂(g) → 2NiO(s) + 2SO₂(g)↑', fact: 'Roasting burns away sulfur to leave porous nickel oxide.' },
        { proc: 'mond_proc',  formula: 'Ni(CO)₄(g) → Ni(s) (99.99% Pure)', purity: 99.99, eq: 'Ni + 4CO ⇌ Ni(CO)₄(g)  [323 K → 503 K Decomposition]', fact: 'The Mond Process turns nickel into a gas at 50 °C and deposits ultra-pure nickel spheres at 230 °C!' }
      ]
    },
    wolframite: {
      name: 'Wolframite Tungsten Ore',
      symbol: 'W',
      metalName: 'Refractory Tungsten (W)',
      color: '#64748b',
      metalColor: '#475569',
      rawFormula: '(Fe,Mn)WO₄ (Iron-Manganese Tungstate)',
      steps: [
        { proc: 'grav_sluice', formula: '(Fe,Mn)WO₄ Heavy Concentrate', purity: 65, eq: 'Gravity Separation: SG 7.3 wolframite sinks in water', fact: 'Tungsten ores are nearly 3× denser than quartz, making gravity tables super effective.' },
        { proc: 'bayer_dig',   formula: 'Na₂WO₄ → WO₃ (Tungsten Trioxide)', purity: 89, eq: 'FeWO₄ + 2NaOH → Na₂WO₄(aq) + Fe(OH)₂↓ → WO₃(s)', fact: 'Alkaline digestion converts wolframite into yellow tungsten trioxide powder.' },
        { proc: 'h2_reduce',   formula: 'W(s) (99.95% Tungsten Metal)', purity: 99.95, eq: 'WO₃(s) + 3H₂(g) → W(s) + 3H₂O(g)↑  [1100 K]', fact: 'Tungsten has the highest melting point of all pure metals (3,422 °C / 6,192 °F)!' }
      ]
    },
    auriferous: {
      name: 'Auriferous Quartz Gold Ore',
      symbol: 'Au',
      metalName: '24-Karat Fine Gold',
      color: '#fbbf24',
      metalColor: '#facc15',
      rawFormula: 'Au⁰ + SiO₂ (Native Gold in Quartz)',
      steps: [
        { proc: 'grav_sluice', formula: 'Au + Sulfide Gravity Concentrate', purity: 55, eq: 'Density Separation: Gold (19.3 g/cm³) vs Quartz (2.65 g/cm³)', fact: 'Gold is over 7 times heavier than silica rock.' },
        { proc: 'cyanide_cil', formula: 'Na[Au(CN)₂](aq) (Aurocyanide Complex)', purity: 88, eq: '4Au + 8NaCN + O₂ + 2H₂O → 4Na[Au(CN)₂] + 4NaOH', fact: 'Aerated cyanide selectively dissolves microscopic gold flakes onto activated carbon.' },
        { proc: 'electrowin',  formula: 'Au(s) (99.99% 24K Bullion)', purity: 99.99, eq: '[Au(CN)₂]⁻ + e⁻ → Au(s) + 2CN⁻  [Electrowinning]', fact: 'Electric current plates gleaming 24-karat gold onto steel wool cathodes.' }
      ]
    },
    bastnasite: {
      name: 'Bastnäsite Rare-Earth Ore',
      symbol: 'Nd',
      metalName: 'Neodymium Magnet Metal',
      color: '#ec4899',
      metalColor: '#c084fc',
      rawFormula: '(Ce,La,Nd)CO₃F (Fluoro-Carbonate)',
      steps: [
        { proc: 'roast_ox',    formula: '(Ce,La,Nd)₂O₃ (Rare-Earth Oxides)', purity: 54, eq: '2NdCO₃F + Heat → Nd₂O₃ + CO₂↑ + HF↑', fact: 'Roasting decomposes carbonate minerals into reactive rare-earth oxides.' },
        { proc: 'solv_ext',    formula: 'NdCl₃(aq) (Isolated Neodymium)', purity: 91, eq: 'Counter-Current Organic Extraction: Separates Nd³⁺ from La³⁺/Ce³⁺', fact: 'Hundreds of mixer-settler stages separate chemically similar lanthanides.' },
        { proc: 'molten_salt', formula: 'Nd(l) (99.5% Neodymium Metal)', purity: 99.5, eq: '2NdF₃ + 3Ca → 2Nd + 3CaF₂  (or Molten Fluoride Electrolysis)', fact: 'Neodymium is alloyed with iron and boron (Nd₂Fe₁₄B) to make the world’s strongest permanent magnets!' }
      ]
    },
    uraninite: {
      name: 'Uraninite Pitchblende Ore',
      symbol: 'U',
      metalName: 'Refined Uranium Metal',
      color: '#84cc16',
      metalColor: '#65a30d',
      rawFormula: 'UO₂ + U₃O₈ (Pitchblende Oxide)',
      steps: [
        { proc: 'acid_leach',   formula: 'UO₂(SO₄)₂²⁻ → U₃O₈ (Yellowcake)', purity: 74, eq: 'UO₂ + ½O₂ + H₂SO₄ → UO₂SO₄(aq) + H₂O → U₃O₈', fact: 'Sulfuric acid leaches uranium into solution before ammonia precipitates bright yellow U₃O₈.' },
        { proc: 'fluorination', formula: 'UF₄(s) (Green Salt Tetrafluoride)', purity: 92, eq: 'UO₂(s) + 4HF(g) → UF₄(s) + 2H₂O(g)  [823 K]', fact: 'Hydrofluoric acid converts uranium dioxide into solid green UF₄.' },
        { proc: 'kroll_proc',   formula: 'U(s) (99.9% Dense Uranium Metal)', purity: 99.9, eq: 'UF₄(s) + 2Mg(l) → U(s) + 2MgF₂(l)  [Bomb Reduction]', fact: 'Magnesium metal reduces UF₄ into ultra-dense uranium metal (19.1 g/cm³).' }
      ]
    }
  };

  const UPGRADES = [
    { id: 'diamond_bit',  name: '💎 Diamond-Tipped Drill Bits', cost: 120, desc: '+50% kg ore mined per click and auto-drill cycle.' },
    { id: 'preheater',    name: '🔥 Induction Pre-Heater',      cost: 280, desc: 'Automatically completes Step 1 whenever a new batch reaches 15 kg!' },
    { id: 'catalyst_ai',  name: '⚗️ Catalytic Yield Optimizer', cost: 450, desc: '+40% ingot yield from every refined batch and +0.3 extra combo per step.' },
    { id: 'turbo_rig',    name: '🤖 Twin-Bore Auto-Excavator',  cost: 650, desc: 'Doubles Auto-Drill mining speed when enabled.' }
  ];

  const CONTRACTS = [
    { label: 'Aerospace Cryo-Tank: Forge 10 kg Al', sym: 'Al', needKg: 10, reward: 350 },
    { label: 'EV Traction Motor: Forge 10 kg Nd',   sym: 'Nd', needKg: 10, reward: 420 },
    { label: 'Jet Turbine Blade: Forge 10 kg Ti',   sym: 'Ti', needKg: 10, reward: 400 },
    { label: 'Gigafactory Cell: Forge 10 kg Li',    sym: 'Li', needKg: 10, reward: 380 },
    { label: 'Power Grid Busbar: Forge 15 kg Cu',   sym: 'Cu', needKg: 15, reward: 320 },
    { label: 'Skyscraper Girder: Forge 20 kg Fe',   sym: 'Fe', needKg: 20, reward: 300 },
    { label: 'Satellite Foil: Forge 10 kg Au',      sym: 'Au', needKg: 10, reward: 450 }
  ];

  // Build 1,000-Metal & Alloy Compendium
  const METAL_INDEX = [];
  (function buildThousandMetals() {
    const pureElements = [
      ['Li', 'Lithium', 'Li', '180.5 °C', '0.53 g/cm³', 'EV Batteries & Aerospace Alloys'],
      ['Be', 'Beryllium', 'Be', '1287 °C', '1.85 g/cm³', 'JWST Space Mirrors & X-Ray Windows'],
      ['Na', 'Sodium', 'Na', '97.8 °C', '0.97 g/cm³', 'Fast-Reactor Liquid Metal Coolant'],
      ['Mg', 'Magnesium', 'Mg', '650 °C', '1.74 g/cm³', 'Ultralight Aerospace & Kroll Reduction'],
      ['Al', 'Aluminum', 'Al', '660.3 °C', '2.70 g/cm³', 'Aircraft Airframes & Power Lines'],
      ['Si', 'Silicon (Metalloid)', 'Si', '1414 °C', '2.33 g/cm³', 'Microchips & Solar Photovoltaics'],
      ['K',  'Potassium', 'K', '63.5 °C', '0.86 g/cm³', 'NaK Liquid Coolant Alloys'],
      ['Ca', 'Calcium', 'Ca', '842 °C', '1.55 g/cm³', 'Rare-Earth & Uranium Reduction'],
      ['Sc', 'Scandium', 'Sc', '1541 °C', '2.99 g/cm³', 'Al-Sc Weldable Aerospace Frames'],
      ['Ti', 'Titanium', 'Ti', '1668 °C', '4.51 g/cm³', 'Jet Engines, Rockets & Bone Implants'],
      ['V',  'Vanadium', 'V', '1910 °C', '6.11 g/cm³', 'High-Strength Tool Steel & Flow Batteries'],
      ['Cr', 'Chromium', 'Cr', '1907 °C', '7.19 g/cm³', 'Stainless Steel Passivation Layer'],
      ['Mn', 'Manganese', 'Mn', '1246 °C', '7.21 g/cm³', 'Hadfield Impact-Hardening Steel'],
      ['Fe', 'Iron', 'Fe', '1538 °C', '7.87 g/cm³', 'Structural Steel & Magnetic Cores'],
      ['Co', 'Cobalt', 'Co', '1495 °C', '8.90 g/cm³', 'Single-Crystal Turbine Blades & Cathodes'],
      ['Ni', 'Nickel', 'Ni', '1455 °C', '8.91 g/cm³', 'Inconel Superalloys & Stainless Steel'],
      ['Cu', 'Copper', 'Cu', '1085 °C', '8.96 g/cm³', 'Electrical Wiring, Motors & Heat Pipes'],
      ['Zn', 'Zinc', 'Zn', '419.5 °C', '7.14 g/cm³', 'Galvanized Steel & Brass Alloys'],
      ['Ga', 'Gallium', 'Ga', '29.8 °C', '5.91 g/cm³', 'GaN 5G Semiconductors & LEDs'],
      ['Ge', 'Germanium', 'Ge', '938 °C', '5.32 g/cm³', 'Infrared Optics & Fiber Optics'],
      ['Rb', 'Rubidium', 'Rb', '39.3 °C', '1.53 g/cm³', 'Atomic Clocks & Quantum Sensors'],
      ['Sr', 'Strontium', 'Sr', '777 °C', '2.64 g/cm³', 'Ferrite Magnets & Pyrotechnics'],
      ['Y',  'Yttrium', 'Y', '1526 °C', '4.47 g/cm³', 'YBCO High-Temp Superconductors'],
      ['Zr', 'Zirconium', 'Zr', '1855 °C', '6.52 g/cm³', 'Nuclear Fuel Cladding (Low Neutron Capture)'],
      ['Nb', 'Niobium', 'Nb', '2477 °C', '8.57 g/cm³', 'NbTi MRI Superconducting Magnets'],
      ['Mo', 'Molybdenum', 'Mo', '2623 °C', '10.28 g/cm³', 'Rocket Nozzles & High-Temp Steels'],
      ['Ru', 'Ruthenium', 'Ru', '2334 °C', '12.45 g/cm³', 'Hard Disk Platters & Catalysts'],
      ['Rh', 'Rhodium', 'Rh', '1964 °C', '12.41 g/cm³', 'Catalytic Converters & Mirrors'],
      ['Pd', 'Palladium', 'Pd', '1555 °C', '12.02 g/cm³', 'Hydrogen Purification Membranes'],
      ['Ag', 'Silver', 'Ag', '961.8 °C', '10.49 g/cm³', 'Highest Electrical & Thermal Conductivity'],
      ['Cd', 'Cadmium', 'Cd', '321.1 °C', '8.65 g/cm³', 'Nuclear Control Rods & CdTe Solar'],
      ['In', 'Indium', 'In', '156.6 °C', '7.31 g/cm³', 'ITO Transparent Touchscreen Electrodes'],
      ['Sn', 'Tin', 'Sn', '231.9 °C', '7.26 g/cm³', 'Lead-Free Electronics Solder & Bronze'],
      ['Sb', 'Antimony', 'Sb', '630.6 °C', '6.69 g/cm³', 'Semiconductor Dopants & Flame Retardants'],
      ['Cs', 'Cesium', 'Cs', '28.5 °C', '1.93 g/cm³', 'SI Second Standard Atomic Clocks'],
      ['Ba', 'Barium', 'Ba', '727 °C', '3.51 g/cm³', 'Vacuum Tube Getters & Superconductors'],
      ['La', 'Lanthanum', 'La', '920 °C', '6.16 g/cm³', 'NiMH Hybrid Car Batteries & Camera Lenses'],
      ['Ce', 'Cerium', 'Ce', '795 °C', '6.77 g/cm³', 'Precision Glass Polishing & Catalysts'],
      ['Pr', 'Praseodymium', 'Pr', '935 °C', '6.77 g/cm³', 'High-Strength Aircraft Magnet Alloys'],
      ['Nd', 'Neodymium', 'Nd', '1024 °C', '7.01 g/cm³', 'Nd₂Fe₁₄B Permanent EV Motor Magnets'],
      ['Sm', 'Samarium', 'Sm', '1072 °C', '7.52 g/cm³', 'SmCo₅ High-Temperature Aerospace Magnets'],
      ['Eu', 'Europium', 'Eu', '826 °C', '5.24 g/cm³', 'Red/Blue Phosphors & Euro Banknote Security'],
      ['Gd', 'Gadolinium', 'Gd', '1312 °C', '7.90 g/cm³', 'MRI Contrast Agents & Magnetic Cooling'],
      ['Tb', 'Terbium', 'Tb', '1356 °C', '8.23 g/cm³', 'Terfenol-D Magnetostrictive Actuators'],
      ['Dy', 'Dysprosium', 'Dy', '1407 °C', '8.54 g/cm³', 'High-Temp Coercivity Booster in EV Magnets'],
      ['Ho', 'Holmium', 'Ho', '1461 °C', '8.79 g/cm³', 'Highest Magnetic Moment of Any Element'],
      ['Er', 'Erbium', 'Er', '1529 °C', '9.07 g/cm³', 'Transoceanic Fiber-Optic Laser Amplifiers'],
      ['Tm', 'Thulium', 'Tm', '1545 °C', '9.32 g/cm³', 'Portable Surgical Lasers'],
      ['Yb', 'Ytterbium', 'Yb', '824 °C', '6.90 g/cm³', 'Optical Lattice Clocks & Fiber Lasers'],
      ['Lu', 'Lutetium', 'Lu', '1652 °C', '9.84 g/cm³', 'PET Scan Detector Crystals (LSO)'],
      ['Hf', 'Hafnium', 'Hf', '2233 °C', '13.31 g/cm³', 'Submarine Reactor Rods & High-K Transistors'],
      ['Ta', 'Tantalum', 'Ta', '3017 °C', '16.69 g/cm³', 'Micro-Capacitors & Chemical Reactors'],
      ['W',  'Tungsten', 'W', '3422 °C', '19.25 g/cm³', 'Rocket Throats, TIG Electrodes & Armor'],
      ['Re', 'Rhenium', 'Re', '3186 °C', '21.02 g/cm³', 'Single-Crystal Jet Turbine Superalloys'],
      ['Os', 'Osmium', 'Os', '3033 °C', '22.59 g/cm³', 'Densest Naturally Occurring Element'],
      ['Ir', 'Iridium', 'Ir', '2446 °C', '22.56 g/cm³', 'Deep-Space Thrusters & Spark Plugs'],
      ['Pt', 'Platinum', 'Pt', '1768 °C', '21.45 g/cm³', 'Hydrogen Fuel Cells & Lab Crucibles'],
      ['Au', 'Gold', 'Au', '1064 °C', '19.30 g/cm³', 'Spacecraft Thermal Foils & Chip Bonding'],
      ['Hg', 'Mercury', 'Hg', '-38.8 °C', '13.53 g/cm³', 'Liquid Metal Switches & Barometers'],
      ['Tl', 'Thallium', 'Tl', '304 °C', '11.85 g/cm³', 'Infrared Detectors & High-Index Glass'],
      ['Pb', 'Lead', 'Pb', '327.5 °C', '11.34 g/cm³', 'Gamma Radiation Shielding & Grid Batteries'],
      ['Bi', 'Bismuth', 'Bi', '271.4 °C', '9.78 g/cm³', 'Thermoelectric Coolers & Diamagnetic Levitation'],
      ['Th', 'Thorium', 'Th', '1750 °C', '11.72 g/cm³', 'Molten Salt Breeder Reactor Fuel'],
      ['U',  'Uranium', 'U', '1132 °C', '19.10 g/cm³', 'Nuclear Fission Fuel & Inertial Counterweights']
    ];

    pureElements.forEach((el, idx) => {
      METAL_INDEX.push({
        id: idx + 1,
        name: el[1],
        formula: el[2],
        melt: el[3],
        density: el[4],
        use: el[5],
        type: 'Pure Element'
      });
    });

    const alloyFamilies = [
      { prefix: 'AISI Carbon Steel', base: 'Fe-C', mBase: 1480, dBase: 7.85, use: 'Structural Beams, Gears & Forgings' },
      { prefix: 'SAE Chromium-Moly Steel', base: 'Fe-Cr-Mo', mBase: 1460, dBase: 7.85, use: 'Roll Cages, Aircraft Fuselages & Axles' },
      { prefix: 'Austenitic Stainless', base: 'Fe-Cr18-Ni10', mBase: 1420, dBase: 8.00, use: 'Cryogenic Tanks, Surgical Tools & Chemical Vats' },
      { prefix: 'Martensitic Tool Steel', base: 'Fe-W-Cr-V-C', mBase: 1430, dBase: 8.10, use: 'High-Speed CNC Drill Bits & Dies' },
      { prefix: 'Inconel Nickel Superalloy', base: 'Ni-Cr-Fe-Nb-Mo', mBase: 1350, dBase: 8.22, use: 'Rocket Combustion Chambers & Jet Turbines' },
      { prefix: 'Hastelloy Corrosion Alloy', base: 'Ni-Mo-Cr-W', mBase: 1370, dBase: 8.89, use: 'Hot Concentrated Acid Reactors' },
      { prefix: 'Aerospace Aluminum Series', base: 'Al-Zn-Mg-Cu', mBase: 635, dBase: 2.81, use: 'Wing Spars, Spacecraft Bulkheads & Satellites' },
      { prefix: 'Alpha-Beta Titanium Grade', base: 'Ti-6Al-4V', mBase: 1640, dBase: 4.43, use: 'Turbofan Blades, Hypersonic Skins & Implants' },
      { prefix: 'Phosphor & Silicon Bronze', base: 'Cu-Sn-P-Si', mBase: 1010, dBase: 8.80, use: 'Marine Propellers, Bearings & Springs' },
      { prefix: 'High-Tensile Brass Alloy', base: 'Cu-Zn-Al-Mn', mBase: 920, dBase: 8.45, use: 'Precision Valves & Low-Friction Bushings' },
      { prefix: 'Alnico & NdFeB Magnet', base: 'Nd₂Fe₁₄B / AlNiCo', mBase: 1280, dBase: 7.50, use: 'EV Traction Motors & Wind Turbine Generators' },
      { prefix: 'Refractory Carbide/Alloy', base: 'W-Re-Ta-HfC', mBase: 3250, dBase: 18.40, use: 'Re-Entry Nosecones & Plasma Thruster Grids' },
      { prefix: 'Shape-Memory Nitinol', base: 'Ni₅₀Ti₅₀', mBase: 1310, dBase: 6.45, use: 'Cardiac Stents & Deployable Space Antennas' },
      { prefix: 'Metallic Glass (BMG)', base: 'Zr₄₁Ti₁₄Cu₁₂Ni₁₀Be₂₃', mBase: 980, dBase: 6.10, use: 'Ultra-Elastic Gears & Micrometeoroid Shields' }
    ];

    let idCounter = METAL_INDEX.length + 1;
    let familyIdx = 0;
    while (METAL_INDEX.length < 1000) {
      const fam = alloyFamilies[familyIdx % alloyFamilies.length];
      const gradeNum = 100 + Math.floor(idCounter * 7.3);
      const pctA = (1 + (idCounter % 18)).toFixed(1);
      const pctB = (0.5 + ((idCounter * 3) % 12)).toFixed(1);
      METAL_INDEX.push({
        id: idCounter,
        name: `${fam.prefix} Grade-${gradeNum}`,
        formula: `${fam.base} (${pctA}%/${pctB}%)`,
        melt: `${fam.mBase + ((idCounter * 13) % 95) - 45} °C`,
        density: `${(fam.dBase + ((idCounter % 9) - 4) * 0.04).toFixed(2)} g/cm³`,
        use: fam.use,
        type: 'Industrial Alloy'
      });
      idCounter++;
      familyIdx++;
    }
  })();

  const state = {
    oreId: 'hematite',
    rig: 'pick',
    procFilter: 'ALL',
    stepIndex: 0,
    minedKg: 0,
    combo: 1.0,
    comboTimer: 0,
    rp: 0,
    autoMine: false,
    autoTick: 0,
    ownedUpgrades: new Set(),
    discovered: new Set(['Fe']),
    ingotInventory: {},
    castIngotStack: [],
    pouringAnim: null,
    gasClouds: [],
    fallingChunks: [],
    particles: [],
    floatingTexts: [],
    flashAlpha: 0,
    flashColor: '#f59e0b',
    quarryShake: 0,
    contractIdx: 0,
    contractSecs: 75,
    secFrame: 0
  };

  function getRankTitle(rp) {
    if (rp >= 3000) return 'CHIEF METALLURGIST';
    if (rp >= 1500) return 'ALLOY ARCHITECT';
    if (rp >= 600) return 'PROCESS ENGINEER';
    if (rp >= 200) return 'FURNACE OPERATOR';
    return 'APPRENTICE SMELTER';
  }

  function addFloatingText(x, y, text, color = '#fbbf24') {
    state.floatingTexts.push({ x, y, text, color, life: 1.0 });
  }

  function spawnSparkBurst(x, y, color, count = 18) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 5.5;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        r: 2 + Math.random() * 3,
        color,
        life: 1.0
      });
    }
  }

  function spawnGasVent(formula) {
    if (!formula) return;
    for (let i = 0; i < 4; i++) {
      state.gasClouds.push({
        x: 500 + Math.random() * 70,
        y: 112,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -1.1 - Math.random() * 0.8,
        r: 12 + Math.random() * 8,
        label: i === 0 ? formula : '',
        life: 1.0
      });
    }
  }

  function renderProcessButtons() {
    const grid = document.getElementById('ore-proc-grid');
    const ore = ORES[state.oreId];
    const nextStepObj = ore.steps[state.stepIndex] || null;

    const filtered = PROCESSES.filter((p) => state.procFilter === 'ALL' || p.cat === state.procFilter);
    grid.innerHTML = filtered
      .map((p) => {
        const isNext = nextStepObj && nextStepObj.proc === p.id && state.minedKg >= 10;
        return `
          <button data-proc="${p.id}" class="proc-btn ${isNext ? 'recommended' : ''} p-1.5 text-left cursor-pointer">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold truncate">${p.name}</span>
              <span class="font-mono-tech text-[9px] text-amber-300">${p.temp}</span>
            </div>
            <div class="text-[9px] text-slate-300 opacity-85 truncate">${p.desc}</div>
          </button>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-proc]').forEach((btn) => {
      btn.addEventListener('click', () => runRefiningProcess(btn.getAttribute('data-proc')));
    });
  }

  function renderUpgradeShop() {
    document.getElementById('ore-shop-rp').textContent = `${Math.round(state.rp)} RP Available`;
    const grid = document.getElementById('ore-upgrade-grid');
    grid.innerHTML = UPGRADES.map((u) => {
      const owned = state.ownedUpgrades.has(u.id);
      const canBuy = !owned && state.rp >= u.cost;
      return `
        <div class="bg-[#0b111e] border ${owned ? 'border-emerald-500/60' : 'border-slate-800'} rounded-lg p-3 flex flex-col justify-between gap-2">
          <div>
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold text-slate-100">${u.name}</span>
              <span class="font-mono-tech text-[11px] font-bold ${owned ? 'text-emerald-300' : 'text-amber-300'}">${owned ? 'INSTALLED' : `${u.cost} RP`}</span>
            </div>
            <p class="text-[11px] text-slate-400 mt-1 mb-0">${u.desc}</p>
          </div>
          <button data-upg="${u.id}" ${owned || !canBuy ? 'disabled' : ''} class="proc-btn py-1.5 text-xs font-mono-tech font-bold cursor-pointer">
            ${owned ? '✓ Active in Refinery' : canBuy ? `Purchase (${u.cost} RP)` : `Need ${u.cost} RP`}
          </button>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-upg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-upg');
        const item = UPGRADES.find((x) => x.id === id);
        if (!item || state.ownedUpgrades.has(id) || state.rp < item.cost) return;
        state.rp -= item.cost;
        state.ownedUpgrades.add(id);
        renderUpgradeShop();
        updateHUD();
      });
    });
  }

  function updateAlloyDropdowns() {
    const keys = Object.keys(state.ingotInventory).filter((k) => state.ingotInventory[k] >= 5);
    const s1 = document.getElementById('ore-alloy-m1');
    const s2 = document.getElementById('ore-alloy-m2');
    if (keys.length === 0) {
      s1.innerHTML = '<option value="">-- Need 5kg Metal 1 --</option>';
      s2.innerHTML = '<option value="">-- Need 5kg Metal 2 --</option>';
      return;
    }
    const prev1 = s1.value;
    const prev2 = s2.value;
    s1.innerHTML = keys.map((k) => `<option value="${k}">${k} (${state.ingotInventory[k]} kg)</option>`).join('');
    s2.innerHTML = keys.map((k) => `<option value="${k}">${k} (${state.ingotInventory[k]} kg)</option>`).join('');
    if (keys.includes(prev1)) s1.value = prev1;
    if (keys.includes(prev2)) s2.value = prev2;
    else if (keys.length > 1) s2.value = keys[1];
  }

  function checkRushContract() {
    const c = CONTRACTS[state.contractIdx];
    const have = state.ingotInventory[c.sym] || 0;
    if (have >= c.needKg) {
      state.rp += c.reward;
      addFloatingText(480, 140, `🎯 CONTRACT COMPLETE! +${c.reward} RP`, '#34d399');
      spawnSparkBurst(480, 150, '#34d399', 32);
      state.contractIdx = (state.contractIdx + 1) % CONTRACTS.length;
      state.contractSecs = 75;
    }
  }

  function updateHUD() {
    const ore = ORES[state.oreId];
    const curStep = state.stepIndex > 0 ? ore.steps[state.stepIndex - 1] : null;
    const nextStep = ore.steps[state.stepIndex] || null;
    const c = CONTRACTS[state.contractIdx];

    document.getElementById('ore-combo-badge').textContent = `🔥 COMBO x${state.combo.toFixed(1)}`;
    document.getElementById('ore-rp-badge').textContent = `${Math.round(state.rp)} RP • ${getRankTitle(state.rp)}`;
    document.getElementById('ore-unlocked-count').textContent = `${state.discovered.size} / 1,000 Discovered`;

    document.getElementById('ore-contract-text').textContent = `${c.label} (Have ${state.ingotInventory[c.sym] || 0}/${c.needKg} kg)`;
    document.getElementById('ore-contract-reward').textContent = `+${c.reward} RP`;
    document.getElementById('ore-contract-timer').textContent = `${state.contractSecs}s`;

    document.getElementById('ore-cur-formula').textContent = curStep ? curStep.formula : ore.rawFormula;
    const purityVal = curStep ? curStep.purity : 32.0;
    document.getElementById('ore-cur-purity').textContent = `${purityVal}% Pure • ${state.minedKg} kg Batch`;

    if (state.minedKg < 10) {
      document.getElementById('ore-next-hint').textContent = 'Mine at least 10 kg of ore on the left!';
    } else if (nextStep) {
      const procObj = PROCESSES.find((p) => p.id === nextStep.proc);
      document.getElementById('ore-next-hint').textContent = `Next Step: ${procObj ? procObj.name : nextStep.proc}`;
    } else {
      document.getElementById('ore-next-hint').textContent = 'Batch Complete!';
    }

    const keys = Object.keys(state.ingotInventory).filter((k) => state.ingotInventory[k] > 0);
    const stashEl = document.getElementById('ore-ingot-stash');
    if (keys.length === 0) {
      stashEl.textContent = 'Refine ores to stock pure ingots (Fe, Cu, Al, Ti, Li, Ni, W, Au, Nd, U) for alloy fusion!';
    } else {
      stashEl.innerHTML = keys
        .map((sym) => `<span class="inline-block px-2 py-0.5 mr-1.5 mb-1 rounded bg-slate-800 border border-amber-500/40 text-amber-300 font-bold">${sym}: ${state.ingotInventory[sym]} kg</span>`)
        .join('');
    }
    updateAlloyDropdowns();
  }

  function mineOreAction(clickX = 145, clickY = 250) {
    const ore = ORES[state.oreId];
    const baseYield = { pick: 15, blast: 45, plasma: 30 }[state.rig] || 15;
    const mult = state.ownedUpgrades.has('diamond_bit') ? 1.5 : 1.0;
    const kgGain = Math.round(baseYield * mult);

    state.minedKg += kgGain;
    state.combo = Math.min(5.0, +(state.combo + 0.2).toFixed(1));
    state.comboTimer = 160;
    state.quarryShake = state.rig === 'blast' ? 12 : 5;

    // Induction Pre-Heater auto-completes Step 1 when batch >= 15 kg
    if (state.ownedUpgrades.has('preheater') && state.stepIndex === 0 && state.minedKg >= 15) {
      state.stepIndex = 1;
      document.getElementById('ore-eq-box').textContent = `PRE-HEATER AUTO-STEP: ${ore.steps[0].eq}`;
    }

    const pts = Math.round(5 * state.combo);
    state.rp += pts;

    spawnSparkBurst(clickX, clickY, ore.color, state.rig === 'blast' ? 28 : 14);
    addFloatingText(clickX, clickY - 18, `+${kgGain} kg ${ore.symbol} (+${pts} RP)`, '#fcd34d');

    state.fallingChunks.push({
      x: 245 + Math.random() * 35,
      y: 120,
      vx: 2.0 + Math.random() * 1.2,
      vy: 1.5,
      r: state.rig === 'blast' ? 16 : 12,
      color: ore.color,
      label: ore.symbol
    });

    renderProcessButtons();
    updateHUD();
  }

  function runRefiningProcess(procId) {
    const ore = ORES[state.oreId];
    if (state.minedKg < 10) {
      addFloatingText(480, 220, 'Mine 10+ kg ore first!', '#f87171');
      return;
    }

    const expected = ore.steps[state.stepIndex];
    if (!expected) return;

    if (expected.proc !== procId) {
      state.combo = 1.0;
      const rightProc = PROCESSES.find((p) => p.id === expected.proc);
      addFloatingText(510, 230, `Wrong Process! Try ${rightProc ? rightProc.name : expected.proc}`, '#fb7185');
      updateHUD();
      return;
    }

    const procMeta = PROCESSES.find((p) => p.id === procId);
    if (procMeta && procMeta.gas) spawnGasVent(procMeta.gas);

    state.stepIndex += 1;
    const comboStep = state.ownedUpgrades.has('catalyst_ai') ? 0.7 : 0.4;
    state.combo = Math.min(5.0, +(state.combo + comboStep).toFixed(1));
    state.comboTimer = 190;
    const earnedRp = Math.round(25 * state.combo);
    state.rp += earnedRp;

    state.flashAlpha = 0.32;
    state.flashColor = '#f59e0b';
    spawnSparkBurst(525, 255, '#fbbf24', 26);

    document.getElementById('ore-eq-box').textContent = expected.eq;
    document.getElementById('ore-edu-fact').textContent = expected.fact;

    // Final step -> Pour molten metal into ingot mold!
    if (state.stepIndex >= ore.steps.length) {
      const yieldMult = state.ownedUpgrades.has('catalyst_ai') ? 0.9 : 0.65;
      const ingotKg = Math.max(5, Math.round(state.minedKg * yieldMult));
      state.ingotInventory[ore.symbol] = (state.ingotInventory[ore.symbol] || 0) + ingotKg;
      state.discovered.add(ore.symbol);
      state.discovered.add(`${ore.symbol}-Ingot-${state.discovered.size}`);
      state.rp += Math.round(85 * state.combo);

      state.pouringAnim = { life: 1.0, color: ore.metalColor, label: ore.symbol };
      state.castIngotStack.push({ symbol: ore.symbol, color: ore.metalColor });
      if (state.castIngotStack.length > 10) state.castIngotStack.shift();

      addFloatingText(535, 175, `🏆 CAST ${ingotKg} kg ${ore.symbol} INGOT! (+${earnedRp + 85} RP)`, '#34d399');
      spawnSparkBurst(690, 320, '#34d399', 36);

      state.stepIndex = 0;
      state.minedKg = 0;
      checkRushContract();
    } else {
      addFloatingText(525, 205, `✓ ${expected.purity}% Pure! (+${earnedRp} RP)`, '#38bdf8');
    }

    renderProcessButtons();
    updateHUD();
  }

  window.oreForgeAlloy = function() {
    const m1 = document.getElementById('ore-alloy-m1').value;
    const m2 = document.getElementById('ore-alloy-m2').value;
    if (!m1 || !m2 || m1 === m2) {
      addFloatingText(520, 250, 'Select 2 DIFFERENT pure metals (5+ kg each) to fuse!', '#f87171');
      return;
    }
    if ((state.ingotInventory[m1] || 0) < 5 || (state.ingotInventory[m2] || 0) < 5) {
      addFloatingText(520, 250, 'Need 5+ kg of each selected metal!', '#f87171');
      return;
    }

    state.ingotInventory[m1] -= 5;
    state.ingotInventory[m2] -= 5;

    const alloyMap = {
      'Fe+Cu': 'Cupronickel-Iron Marine Alloy',
      'Fe+Al': 'FeAl Lightweight Intermetallic',
      'Fe+Ti': 'Ferrotitanium Aerospace Grade',
      'Fe+Ni': 'Invar-36 Low-Expansion Alloy (Fe₆₄Ni₃₆)',
      'Fe+W':  'M2 High-Speed Tungsten Tool Steel',
      'Fe+Nd': 'Nd₂Fe₁₄B Super-Magnet Alloy',
      'Al+Cu': '2024 Duralumin Aircraft Alloy',
      'Al+Ti': 'TiAl Gamma Turbine Aluminide',
      'Al+Li': 'Al-Li 2195 Space Shuttle Tank Alloy',
      'Ti+Ni': 'Nitinol Shape-Memory Alloy (Ni₅₀Ti₅₀)',
      'Cu+Au': '18K Rose Gold Precision Alloy'
    };

    const alloyName = alloyMap[`${m1}+${m2}`] || alloyMap[`${m2}+${m1}`] || `${m1}-${m2} Binary Superalloy`;

    state.discovered.add(alloyName);
    state.rp += 160;
    state.flashAlpha = 0.42;
    state.flashColor = '#34d399';
    state.pouringAnim = { life: 1.0, color: '#a78bfa', label: `${m1}${m2}` };
    spawnSparkBurst(535, 240, '#a78bfa', 40);

    document.getElementById('ore-eq-box').textContent = `ALLOY FUSION: 5 kg ${m1}(l) + 5 kg ${m2}(l) → 10 kg ${alloyName} [1950 K]`;
    document.getElementById('ore-edu-fact').textContent = 'Alloying mixes different atomic radii inside a metallic crystal lattice, blocking dislocation slip and multiplying strength!';
    addFloatingText(515, 170, `✨ ALLOY FORGED: ${alloyName} (+160 RP)`, '#a78bfa');
    updateHUD();
  };

  window.oreSetRig = function(rig) {
    state.rig = rig;
    ['pick', 'blast', 'plasma'].forEach((r) => {
      document.getElementById('ore-rig-' + r).classList.toggle('active', r === rig);
    });
  };

  window.oreFilterProcs = function(cat) {
    state.procFilter = cat;
    document.querySelectorAll('[data-pcat]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-pcat') === cat);
    });
    renderProcessButtons();
  };

  window.oreToggleAutoMine = function() {
    state.autoMine = !state.autoMine;
    const btn = document.getElementById('ore-auto-btn');
    btn.textContent = state.autoMine ? '🤖 Auto-Drill: ON' : '🤖 Auto-Drill: OFF';
    btn.classList.toggle('active', state.autoMine);
  };

  window.oreSwitchTab = function(tab) {
    document.getElementById('ore-view-sandbox').classList.toggle('hidden', tab !== 'sandbox');
    document.getElementById('ore-view-upgrades').classList.toggle('hidden', tab !== 'upgrades');
    document.getElementById('ore-view-dex').classList.toggle('hidden', tab !== 'dex');
    document.getElementById('ore-tab-sandbox').classList.toggle('active', tab === 'sandbox');
    document.getElementById('ore-tab-upgrades').classList.toggle('active', tab === 'upgrades');
    document.getElementById('ore-tab-dex').classList.toggle('active', tab === 'dex');
    if (tab === 'upgrades') renderUpgradeShop();
    if (tab === 'dex') renderMetalCompendium('');
  };

  function renderMetalCompendium(query) {
    const q = query.trim().toLowerCase();
    const filtered = METAL_INDEX.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.formula.toLowerCase().includes(q) ||
        m.use.toLowerCase().includes(q)
    ).slice(0, 120);

    const grid = document.getElementById('ore-dex-grid');
    grid.innerHTML = filtered
      .map(
        (m) => `
        <div class="bg-[#0b111e] border border-slate-800 rounded-lg p-2.5">
          <div class="flex items-center justify-between mb-1">
            <span class="font-mono-tech text-[10px] text-amber-400 font-bold">#${m.id} • ${m.type}</span>
            <span class="font-mono-tech text-[10px] text-cyan-300">${m.melt}</span>
          </div>
          <div class="text-xs font-extrabold text-slate-100">${m.name}</div>
          <div class="font-mono-tech text-[11px] text-emerald-300 my-0.5">${m.formula}</div>
          <div class="text-[10px] text-slate-400">${m.density} • ${m.use}</div>
        </div>
      `
      )
      .join('');
  }

  document.getElementById('ore-dex-search').addEventListener('input', (e) => {
    renderMetalCompendium(e.target.value);
  });

  document.getElementById('ore-vein-select').addEventListener('change', (e) => {
    state.oreId = e.target.value;
    state.stepIndex = 0;
    state.minedKg = 0;
    document.getElementById('ore-eq-box').textContent = `Switched deposit to ${ORES[state.oreId].name}. Mine ore to begin!`;
    renderProcessButtons();
    updateHUD();
  });

  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (W / rect.width);
    const my = (e.clientY - rect.top) * (H / rect.height);
    if (mx < 300) {
      mineOreAction(mx, my);
    } else {
      const ore = ORES[state.oreId];
      const next = ore.steps[state.stepIndex];
      if (next) runRefiningProcess(next.proc);
    }
  });

  function stepAnimation() {
    state.secFrame += 1;
    if (state.secFrame >= 60) {
      state.secFrame = 0;
      state.contractSecs -= 1;
      if (state.contractSecs <= 0) {
        state.contractIdx = (state.contractIdx + 1) % CONTRACTS.length;
        state.contractSecs = 75;
      }
      document.getElementById('ore-contract-timer').textContent = `${state.contractSecs}s`;
    }

    if (state.comboTimer > 0) {
      state.comboTimer -= 1;
      if (state.comboTimer === 0) {
        state.combo = 1.0;
        updateHUD();
      }
    }

    if (state.autoMine) {
      state.autoTick += 1;
      const interval = state.ownedUpgrades.has('turbo_rig') ? 22 : 44;
      if (state.autoTick % interval === 0) {
        mineOreAction(135 + Math.random() * 40, 230 + Math.random() * 50);
      }
    }

    if (state.quarryShake > 0) state.quarryShake *= 0.82;
    if (state.flashAlpha > 0) state.flashAlpha = Math.max(0, state.flashAlpha - 0.02);
    if (state.pouringAnim) {
      state.pouringAnim.life -= 0.022;
      if (state.pouringAnim.life <= 0) state.pouringAnim = null;
    }

    for (let i = state.fallingChunks.length - 1; i >= 0; i--) {
      const c = state.fallingChunks[i];
      if (c.y < 325) {
        c.vy += 0.35;
        c.y += c.vy;
      } else {
        c.y = 325;
        c.x += 2.7;
      }
      if (c.x > 460) {
        spawnSparkBurst(465, 315, c.color, 8);
        state.fallingChunks.splice(i, 1);
      }
    }

    for (let i = state.gasClouds.length - 1; i >= 0; i--) {
      const g = state.gasClouds[i];
      g.x += g.vx;
      g.y += g.vy;
      g.r += 0.15;
      g.life -= 0.015;
      if (g.life <= 0) state.gasClouds.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.life -= 0.028;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 0.9;
      ft.life -= 0.018;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }
  }

  function renderCanvas() {
    ctx.fillStyle = '#060911';
    ctx.fillRect(0, 0, W, H);

    const ore = ORES[state.oreId];
    const sx = (Math.random() - 0.5) * state.quarryShake;
    const sy = (Math.random() - 0.5) * state.quarryShake;

    // 1. LEFT ZONE: INTERACTIVE ORE QUARRY VEIN
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(18, 445);
    ctx.lineTo(24, 95);
    ctx.lineTo(150, 65);
    ctx.lineTo(245, 165);
    ctx.lineTo(265, 445);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    for (let v = 0; v < 9; v++) {
      const vx = 62 + (v % 3) * 55;
      const vy = 135 + Math.floor(v / 3) * 85;
      ctx.fillStyle = ore.color;
      ctx.beginPath();
      ctx.moveTo(vx, vy - 18);
      ctx.lineTo(vx + 16, vy);
      ctx.lineTo(vx + 4, vy + 20);
      ctx.lineTo(vx - 15, vy + 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CLICK ORE VEIN TO MINE!', 140, 42);

    // 2. CONVEYOR BELT
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(240, 338, 195, 16);
    ctx.strokeStyle = '#475569';
    ctx.strokeRect(240, 338, 195, 16);

    // 3. CENTER ZONE: HIGH-TEMP SMELTER & REACTOR VESSEL
    const reactorX = 505;
    const reactorY = 250;
    const grad = ctx.createRadialGradient(reactorX, reactorY, 15, reactorX, reactorY, 115);
    grad.addColorStop(0, state.stepIndex > 0 ? '#f97316' : '#1e293b');
    grad.addColorStop(1, '#0b1120');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(425, 120, 160, 245, 22);
    ctx.fill();
    ctx.strokeStyle = state.stepIndex > 0 ? '#fbbf24' : '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 11px "JetBrains Mono", monospace';
    ctx.fillText('SMELTER / REACTOR', reactorX, 106);

    const curPurity = state.stepIndex > 0 ? ore.steps[state.stepIndex - 1].purity : 32;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(445, 325, 120, 14);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(445, 325, (curPurity / 100) * 120, 14);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.fillText(`PURITY ${curPurity}%`, reactorX, 335);

    // 4. RIGHT ZONE: INGOT CASTING MOLD & STORAGE RACK
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(625, 275, 145, 90, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 10px "JetBrains Mono", monospace';
    ctx.fillText('CAST INGOT RACK', 697, 265);

    // Molten Pouring Stream Animation
    if (state.pouringAnim) {
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 7 * state.pouringAnim.life;
      ctx.beginPath();
      ctx.moveTo(585, 245);
      ctx.quadraticCurveTo(645, 245, 665, 305);
      ctx.stroke();
    }

    // Stacked Cast Ingots on Rack
    state.castIngotStack.forEach((ing, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ix = 640 + col * 62;
      const iy = 342 - row * 15;
      ctx.fillStyle = ing.color;
      ctx.fillRect(ix, iy, 52, 12);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.strokeRect(ix, iy, 52, 12);
      ctx.fillStyle = '#090d16';
      ctx.font = '800 8px "JetBrains Mono", monospace';
      ctx.fillText(ing.symbol, ix + 26, iy + 9);
    });

    // Gas Vent Clouds
    for (const g of state.gasClouds) {
      ctx.fillStyle = `rgba(148, 163, 184, ${g.life * 0.45})`;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.fill();
      if (g.label) {
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText(g.label, g.x, g.y + 3);
      }
    }

    // Conveyor Ore Chunks
    for (const c of state.fallingChunks) {
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.font = '800 9px "JetBrains Mono", monospace';
      ctx.fillText(c.label, c.x, c.y + 3);
    }

    // Sparks
    for (const p of state.particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    if (state.flashAlpha > 0) {
      ctx.fillStyle = state.flashColor;
      ctx.globalAlpha = state.flashAlpha;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1.0;
    }

    for (const ft of state.floatingTexts) {
      ctx.fillStyle = ft.color;
      ctx.globalAlpha = Math.max(0, ft.life);
      ctx.font = '800 12px "JetBrains Mono", monospace';
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1.0;
  }

  function loop() {
    if (!document.getElementById('oreSandboxCanvas')) return;
    stepAnimation();
    renderCanvas();
    window.__oreLabRafId = requestAnimationFrame(loop);
  }

  renderProcessButtons();
  updateHUD();
  window.__oreLabRafId = requestAnimationFrame(loop);
}

window.OreRefineryLab = {
  mount: mountOreRefineryLab
};