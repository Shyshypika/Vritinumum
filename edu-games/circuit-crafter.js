/**
 * Circuit Crafter v2.0 - True Closed-Loop Physics, Ohm's Law, Animated Electrons & Logic Gates
 * File: edu Games/circuit-crafter.js
 * Works on both file:// protocol and GitHub Pages.
 */

(function () {
  const ROWS = 8;
  const COLS = 12;

  // Directions: 0 = Right (+c), 1 = Down (+r), 2 = Left (-c), 3 = Up (-r)
  const DIRS = [
    { dr: 0, dc: 1, name: 'Right' },
    { dr: 1, dc: 0, name: 'Down' },
    { dr: 0, dc: -1, name: 'Left' },
    { dr: -1, dc: 0, name: 'Up' }
  ];

  const PALETTE = [
    { type: 'wire',      label: 'Wire',       icon: '━',  ohms: 0.1, desc: 'Low-resistance copper trace connecting two opposite sides.' },
    { type: 'corner',    label: 'Corner',     icon: '┗',  ohms: 0.1, desc: '90-degree bent copper trace.' },
    { type: 'tee',       label: 'T-Split',    icon: '┻',  ohms: 0.1, desc: '3-way T-junction for branching parallel circuits.' },
    { type: 'cross',     label: '4-Way',      icon: '╋',  ohms: 0.1, desc: '4-way conductive node connecting all four sides.' },
    { type: 'battery',   label: '9V Battery', icon: '🔋', ohms: 1,   desc: '9V DC source: + terminal on forward tip, − return on back.' },
    { type: 'switch',    label: 'Switch',     icon: '🔘', ohms: 0.1, desc: 'Latching toggle switch. Click placed switch to open/close.' },
    { type: 'res100',    label: '100Ω Res',   icon: '〰️', ohms: 100, desc: '100 Ω resistor: drops voltage and limits current safely.' },
    { type: 'res330',    label: '330Ω Res',   icon: '≋',  ohms: 330, desc: '330 Ω resistor: high resistance for dim/low-current LEDs.' },
    { type: 'led',       label: 'LED Lamp',   icon: '💡', ohms: 20,  desc: 'Light-Emitting Diode. Needs 15–95 mA to glow; >120 mA burns out!' },
    { type: 'buzzer',    label: 'Buzzer',     icon: '🔊', ohms: 40,  desc: 'Piezo sounder that activates when powered in a closed loop.' },
    { type: 'and',       label: 'AND Gate',   icon: '&',  ohms: 10,  desc: 'Outputs 9V if BOTH side inputs are powered (referenced to −).' },
    { type: 'or',        label: 'OR Gate',    icon: '≥1', ohms: 10,  desc: 'Outputs 9V if EITHER side input is powered.' },
    { type: 'not',       label: 'NOT Gate',   icon: '▷o', ohms: 10,  desc: 'Inverter: outputs 9V when rear input is LOW (0V).' },
    { type: 'probe',     label: 'Meter Probe',icon: '📟', ohms: 0,   desc: 'Click any component on the board to inspect Voltage, Current & Ohms.' },
    { type: 'erase',     label: 'Remove',     icon: '🗑️', ohms: 0,   desc: 'Click any tile to remove it from the breadboard.' }
  ];

  const CHALLENGES = [
    {
      id: 1,
      title: '1. Complete the Closed Loop',
      goal: 'Close the return path from the LED back to the − (minus) side of the 9V Battery.',
      hint: 'Electricity needs a complete loop! Connect the right side of the LED down and back into the left (−) side of the battery.',
      preset: () => {
        const g = emptyGrid();
        g[2][2] = { type: 'battery', rot: 0, on: true };
        g[2][3] = { type: 'res100', rot: 0, on: true };
        g[2][4] = { type: 'wire', rot: 0, on: true };
        g[2][5] = { type: 'led', rot: 0, on: true };
        g[2][6] = { type: 'corner', rot: 2, on: true };
        g[3][6] = { type: 'wire', rot: 1, on: true };
        g[4][6] = { type: 'corner', rot: 3, on: true };
        g[4][5] = { type: 'wire', rot: 0, on: true };
        g[4][4] = { type: 'wire', rot: 0, on: true };
        g[4][3] = { type: 'wire', rot: 0, on: true };
        // Player just needs to connect [4][2] and [3][2] or [2][1]
        g[2][1] = { type: 'corner', rot: 1, on: true };
        g[3][1] = { type: 'wire', rot: 1, on: true };
        g[4][1] = { type: 'corner', rot: 0, on: true };
        return g;
      },
      check: (sim) => sim.healthyLeds >= 1 && sim.shortCircuits === 0
    },
    {
      id: 2,
      title: '2. Ohm’s Law & LED Protection',
      goal: 'Power an LED safely without burning it out (keep current under 120 mA using a Resistor).',
      hint: 'Without a resistor, 9V pushes >400 mA through an LED and blows it! Add a 100Ω or 330Ω Resistor in series.',
      preset: () => {
        const g = emptyGrid();
        g[2][2] = { type: 'battery', rot: 0, on: true };
        g[2][4] = { type: 'led', rot: 0, on: true };
        return g;
      },
      check: (sim) => sim.healthyLeds >= 1 && sim.burnedLeds === 0 && sim.shortCircuits === 0
    },
    {
      id: 3,
      title: '3. Switched Alarm Circuit',
      goal: 'Wire a Switch in series with a 100Ω Resistor, an LED, and a Buzzer, then turn the Switch ON.',
      hint: 'Place a Switch in the loop so opening it cuts power to both the LED and Buzzer.',
      preset: () => {
        const g = emptyGrid();
        g[2][2] = { type: 'battery', rot: 0, on: true };
        g[2][3] = { type: 'switch', rot: 0, on: false };
        return g;
      },
      check: (sim) => sim.healthyLeds >= 1 && sim.activeBuzzers >= 1 && sim.closedSwitches >= 1 && sim.shortCircuits === 0
    },
    {
      id: 4,
      title: '4. Parallel Branch Lighting',
      goal: 'Light 3 separate LEDs in parallel using T-Split (┻) junctions without dimming them out.',
      hint: 'In parallel, each branch gets full 9V! Use T-Split tiles along top and bottom rails.',
      preset: () => {
        const g = emptyGrid();
        g[3][1] = { type: 'battery', rot: 3, on: true };
        g[1][1] = { type: 'corner', rot: 1, on: true };
        g[1][3] = { type: 'tee', rot: 2, on: true };
        g[5][1] = { type: 'corner', rot: 0, on: true };
        g[5][3] = { type: 'tee', rot: 0, on: true };
        return g;
      },
      check: (sim) => sim.healthyLeds >= 3 && sim.shortCircuits === 0
    },
    {
      id: 5,
      title: '5. Series Voltage Divider',
      goal: 'Connect TWO 330Ω Resistors in series with 1 LED in a single loop (total resistance ≥ 660 Ω).',
      hint: 'Higher series resistance reduces current (I = V / R), making the LED glow softly.',
      preset: () => emptyGrid(),
      check: (sim) => sim.healthyLeds >= 1 && sim.resistorCount >= 2 && sim.maxLoopOhms >= 660 && sim.shortCircuits === 0
    },
    {
      id: 6,
      title: '6. AND-Gate Safety Interlock',
      goal: 'Use an AND Gate controlled by TWO closed Switches so the LED only lights when BOTH switches are ON.',
      hint: 'Feed 9V through two separate Switches into the top and bottom inputs of an AND Gate, then wire its output through a Resistor + LED back to battery −.',
      preset: () => {
        const g = emptyGrid();
        g[3][1] = { type: 'battery', rot: 3, on: true };
        g[3][6] = { type: 'and', rot: 0, on: true };
        return g;
      },
      check: (sim) => sim.healthyLeds >= 1 && sim.activeGates >= 1 && sim.closedSwitches >= 2 && sim.shortCircuits === 0
    },
    {
      id: 7,
      title: '7. NOT-Gate Dark Sensor',
      goal: 'Build a NOT Gate circuit where opening a Switch turns the LED ON!',
      hint: 'Feed a Switch into the rear input of a NOT Gate. When the Switch is OFF (0V), the NOT Gate outputs 9V!',
      preset: () => {
        const g = emptyGrid();
        g[3][1] = { type: 'battery', rot: 3, on: true };
        g[3][5] = { type: 'not', rot: 0, on: true };
        return g;
      },
      check: (sim) => sim.healthyLeds >= 1 && sim.activeGates >= 1 && sim.shortCircuits === 0
    },
    {
      id: 8,
      title: '8. Master Electronics Sandbox',
      goal: 'Unlimited free-build mode! Design multi-battery, logic-controlled, or parallel circuits.',
      hint: 'Use the Meter Probe (📟) to measure exact voltage and milliamps anywhere on your board.',
      preset: () => emptyGrid(),
      check: () => true
    }
  ];

  function emptyGrid() {
    return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null));
  }

  let selectedTool = 'wire';
  let currentRotation = 0;
  let currentLevel = 0;
  let grid = CHALLENGES[0].preset();
  let inspectedCoord = { r: 2, c: 5 };
  let electronPhase = 0;
  let animTimer = null;

  // Return port directions [0..3] for passive/active connectivity
  function getPorts(cell) {
    if (!cell) return [];
    const r = cell.rot % 4;
    switch (cell.type) {
      case 'wire':
      case 'res100':
      case 'res330':
      case 'led':
      case 'buzzer':
      case 'battery':
        return [r, (r + 2) % 4];
      case 'switch':
        return cell.on ? [r, (r + 2) % 4] : [];
      case 'corner':
        return [r, (r + 3) % 4];
      case 'tee':
        return [r, (r + 2) % 4, (r + 3) % 4];
      case 'cross':
        return [0, 1, 2, 3];
      case 'and':
      case 'or':
        return [r, (r + 1) % 4, (r + 3) % 4];
      case 'not':
        return [r, (r + 2) % 4];
      default:
        return [];
    }
  }

  function getCellOhms(cell) {
    if (!cell) return 0;
    const meta = PALETTE.find((p) => p.type === cell.type);
    return meta ? meta.ohms : 0.1;
  }

  // ==========================================
  // TRUE CLOSED-LOOP & OHM'S LAW SOLVER
  // ==========================================
  function simulate() {
    const cellState = Array.from({ length: ROWS }, () =>
      Array.from({ length: COLS }, () => ({
        energized: false,
        voltage: 0,
        currentMa: 0,
        loopOhms: 0,
        shorted: false,
        burned: false,
        flowDirs: [] // array of outgoing directions for electron animation
      }))
    );

    // Collect all batteries & active logic gate sources
    // Battery: positive terminal is rot, negative return terminal is (rot + 2) % 4
    const sources = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = grid[r][c];
        if (!cell) continue;
        if (cell.type === 'battery') {
          sources.push({ r, c, posDir: cell.rot % 4, negDir: (cell.rot + 2) % 4, volts: 9.0, isGate: false });
        }
      }
    }

    // Helper: find shortest conductive path from (startR, startC, enterDir) to target (endR, endC, targetSide)
    function findConductivePaths(src) {
      const startR = src.r + DIRS[src.posDir].dr;
      const startC = src.c + DIRS[src.posDir].dc;
      const enterDir = (src.posDir + 2) % 4;

      const targetR = src.r + DIRS[src.negDir].dr;
      const targetC = src.c + DIRS[src.negDir].dc;
      const targetEnterDir = (src.negDir + 2) % 4;

      if (startR < 0 || startR >= ROWS || startC < 0 || startC >= COLS) return [];
      const firstCell = grid[startR][startC];
      if (!firstCell || !getPorts(firstCell).includes(enterDir)) return [];

      // DFS to find simple loops back to battery negative terminal
      const validLoops = [];
      const visited = new Set();

      function dfs(r, c, inDir, path) {
        if (validLoops.length >= 12 || path.length > 42) return;
        const cell = grid[r][c];
        if (!cell) return;

        // Check if this cell directly connects into battery negative terminal
        const ports = getPorts(cell);
        if (r === targetR && c === targetC && ports.includes(targetEnterDir)) {
          // Avoid trivial 0-length back-through-battery
          if (path.length >= 2) {
            validLoops.push([...path, { r, c, inDir, outDir: targetEnterDir }]);
          }
        }

        const key = `${r},${c}`;
        visited.add(key);

        for (const outDir of ports) {
          if (outDir === inDir && cell.type !== 'cross' && cell.type !== 'tee') continue;
          // Do not pass forward through another battery backwards
          if (cell.type === 'battery' && !(r === src.r && c === src.c)) continue;
          // Logic gates only output on rot
          if ((cell.type === 'and' || cell.type === 'or' || cell.type === 'not') && outDir !== cell.rot % 4) continue;

          const nr = r + DIRS[outDir].dr;
          const nc = c + DIRS[outDir].dc;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
          if (nr === src.r && nc === src.c) continue;
          if (visited.has(`${nr},${nc}`)) continue;

          const nextCell = grid[nr][nc];
          if (!nextCell) continue;
          const nextInDir = (outDir + 2) % 4;
          if (!getPorts(nextCell).includes(nextInDir)) continue;

          path.push({ r, c, inDir, outDir });
          dfs(nr, nc, nextInDir, path);
          path.pop();
        }

        visited.delete(key);
      }

      dfs(startR, startC, enterDir, []);
      return validLoops;
    }

    // Evaluate battery closed loops first
    let shortCircuits = 0;
    let maxLoopOhms = 0;

    sources.forEach((src) => {
      const loops = findConductivePaths(src);
      if (loops.length > 0) {
        cellState[src.r][src.c].energized = true;
        cellState[src.r][src.c].voltage = src.volts;
        cellState[src.r][src.c].flowDirs.push(src.posDir);
      }

      loops.forEach((loop) => {
        let totalOhms = 1.0; // internal battery resistance
        loop.forEach((step) => {
          totalOhms += getCellOhms(grid[step.r][step.c]);
        });
        if (totalOhms > maxLoopOhms) maxLoopOhms = totalOhms;

        const currentMa = (src.volts / totalOhms) * 1000;
        const isShort = totalOhms < 10;
        if (isShort) shortCircuits++;

        if (currentMa > cellState[src.r][src.c].currentMa) {
          cellState[src.r][src.c].currentMa = currentMa;
          cellState[src.r][src.c].shorted = isShort;
        }

        let remainingVolts = src.volts;
        loop.forEach((step) => {
          const st = cellState[step.r][step.c];
          const cObj = grid[step.r][step.c];
          const cOhms = getCellOhms(cObj);
          st.energized = true;
          st.voltage = Math.max(st.voltage, Number(remainingVolts.toFixed(2)));
          st.currentMa = Math.max(st.currentMa, Number(currentMa.toFixed(1)));
          st.loopOhms = Math.max(st.loopOhms, Math.round(totalOhms));
          if (isShort) st.shorted = true;
          if (cObj.type === 'led' && currentMa > 120) {
            st.burned = true;
          }
          if (!st.flowDirs.includes(step.outDir)) {
            st.flowDirs.push(step.outDir);
          }
          const vDrop = src.volts * (cOhms / totalOhms);
          remainingVolts = Math.max(0, remainingVolts - vDrop);
        });
      });
    });

    // Evaluate Logic Gates (can be driven by any energized wire/switch/battery at input pins)
    for (let pass = 0; pass < 4; pass++) {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = grid[r][c];
          if (!cell) continue;
          if (cell.type === 'and' || cell.type === 'or' || cell.type === 'not') {
            const outDir = cell.rot % 4;
            let highOut = false;

            if (cell.type === 'not') {
              const inDir = (cell.rot + 2) % 4;
              const sig = checkSignalAtPin(r, c, inDir, cellState);
              highOut = !sig;
            } else {
              const in1 = checkSignalAtPin(r, c, (cell.rot + 1) % 4, cellState);
              const in2 = checkSignalAtPin(r, c, (cell.rot + 3) % 4, cellState);
              highOut = cell.type === 'and' ? (in1 && in2) : (in1 || in2);
            }

            if (highOut) {
              cellState[r][c].energized = true;
              cellState[r][c].voltage = 9.0;
              if (!cellState[r][c].flowDirs.includes(outDir)) {
                cellState[r][c].flowDirs.push(outDir);
              }
              propagateGateOutput(r, c, outDir, cellState);
            }
          }
        }
      }
    }

    // Tally stats
    let healthyLeds = 0;
    let burnedLeds = 0;
    let activeBuzzers = 0;
    let closedSwitches = 0;
    let resistorCount = 0;
    let activeGates = 0;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = grid[r][c];
        const st = cellState[r][c];
        if (!cell) continue;
        if (cell.type === 'res100' || cell.type === 'res330') resistorCount++;
        if (cell.type === 'switch' && cell.on && st.energized) closedSwitches++;
        if ((cell.type === 'and' || cell.type === 'or' || cell.type === 'not') && st.energized) activeGates++;
        if (cell.type === 'led' && st.energized) {
          if (st.burned || st.shorted) burnedLeds++;
          else healthyLeds++;
        }
        if (cell.type === 'buzzer' && st.energized && !st.shorted) {
          activeBuzzers++;
        }
      }
    }

    return {
      cellState,
      healthyLeds,
      burnedLeds,
      activeBuzzers,
      closedSwitches,
      resistorCount,
      activeGates,
      shortCircuits,
      maxLoopOhms
    };
  }

  function checkSignalAtPin(r, c, pinDir, cellState) {
    const nr = r + DIRS[pinDir].dr;
    const nc = c + DIRS[pinDir].dc;
    if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return false;
    const neighbor = grid[nr][nc];
    if (!neighbor) return false;
    const opp = (pinDir + 2) % 4;
    if (!getPorts(neighbor).includes(opp)) return false;
    // Allow direct battery or switch-fed wire carrying voltage > 2V
    return cellState[nr][nc].energized && cellState[nr][nc].voltage >= 2.0;
  }

  function propagateGateOutput(gateR, gateC, outDir, cellState) {
    // Trace gate output through connected components to drive LEDs/Buzzers
    const queue = [{ r: gateR + DIRS[outDir].dr, c: gateC + DIRS[outDir].dc, inDir: (outDir + 2) % 4, ohms: 10 }];
    const seen = new Set([`${gateR},${gateC}`]);

    // First pass calculate series ohms along gate output branch
    const branchNodes = [];
    let branchOhms = 10;
    while (queue.length > 0) {
      const curr = queue.shift();
      if (curr.r < 0 || curr.r >= ROWS || curr.c < 0 || curr.c >= COLS) continue;
      const key = `${curr.r},${curr.c}`;
      if (seen.has(key)) continue;
      const cell = grid[curr.r][curr.c];
      if (!cell || !getPorts(cell).includes(curr.inDir)) continue;
      if (cell.type === 'battery') continue;

      seen.add(key);
      branchNodes.push(curr);
      branchOhms += getCellOhms(cell);

      getPorts(cell).forEach((d) => {
        if (d === curr.inDir) return;
        if ((cell.type === 'and' || cell.type === 'or' || cell.type === 'not') && d !== cell.rot % 4) return;
        queue.push({ r: curr.r + DIRS[d].dr, c: curr.c + DIRS[d].dc, inDir: (d + 2) % 4 });
      });
    }

    const currentMa = (9.0 / branchOhms) * 1000;
    branchNodes.forEach((node) => {
      const st = cellState[node.r][node.c];
      const cell = grid[node.r][node.c];
      st.energized = true;
      st.voltage = Math.max(st.voltage, 9.0);
      st.currentMa = Math.max(st.currentMa, Number(currentMa.toFixed(1)));
      st.loopOhms = Math.max(st.loopOhms, Math.round(branchOhms));
      if (cell.type === 'led' && currentMa > 120) st.burned = true;
      getPorts(cell).forEach((d) => {
        if (d !== node.inDir && !st.flowDirs.includes(d)) st.flowDirs.push(d);
      });
    });
  }

  // ==========================================
  // SVG RENDERER WITH ANIMATED ELECTRONS
  // ==========================================
  function renderTileSVG(cell, st, isInspected) {
    if (!cell) return '';
    const deg = (cell.rot % 4) * 90;
    const active = st.energized;
    const wireCol = st.shorted ? '#ef4444' : active ? '#38bdf8' : '#475569';
    const glow = active ? `filter: drop-shadow(0 0 5px ${wireCol});` : '';

    // Animated electron dots along active flow directions
    let electrons = '';
    if (active && st.flowDirs.length > 0) {
      const speedMult = st.shorted ? 2.5 : st.currentMa > 50 ? 1.4 : 0.8;
      const t = ((electronPhase * speedMult) % 100) / 100;
      const dist = 6 + t * 48;
      electrons = `<circle cx="${dist}" cy="30" r="3.2" fill="${st.shorted ? '#fca5a5' : '#fef08a'}" />`;
    }

    let body = '';
    switch (cell.type) {
      case 'wire':
        body = `<line x1="0" y1="30" x2="60" y2="30" stroke="${wireCol}" stroke-width="5" style="${glow}"/>${electrons}`;
        break;
      case 'corner':
        body = `<path d="M30 0 V30 H60" stroke="${wireCol}" stroke-width="5" fill="none" stroke-linejoin="round" style="${glow}"/>${electrons}`;
        break;
      case 'tee':
        body = `<path d="M0 30 H60 M30 0 V30" stroke="${wireCol}" stroke-width="5" fill="none" style="${glow}"/><circle cx="30" cy="30" r="4.5" fill="${wireCol}"/>${electrons}`;
        break;
      case 'cross':
        body = `<path d="M0 30 H60 M30 0 V60" stroke="${wireCol}" stroke-width="5" style="${glow}"/><circle cx="30" cy="30" r="5" fill="${wireCol}"/>${electrons}`;
        break;
      case 'battery':
        body = `
          <line x1="0" y1="30" x2="14" y2="30" stroke="#94a3b8" stroke-width="4"/>
          <line x1="46" y1="30" x2="60" y2="30" stroke="#ef4444" stroke-width="4"/>
          <rect x="13" y="14" width="34" height="32" rx="6" fill="#1e293b" stroke="${st.shorted ? '#ef4444' : '#fbbf24'}" stroke-width="2.5"/>
          <text x="21" y="34" text-anchor="middle" fill="#94a3b8" font-size="12" font-weight="900">−</text>
          <text x="39" y="34" text-anchor="middle" fill="#ef4444" font-size="12" font-weight="900">+</text>
          <text x="30" y="23" text-anchor="middle" fill="#fbbf24" font-size="8" font-weight="800">9V</text>
        `;
        break;
      case 'switch':
        body = `
          <line x1="0" y1="30" x2="17" y2="30" stroke="${wireCol}" stroke-width="4"/>
          <line x1="43" y1="30" x2="60" y2="30" stroke="${wireCol}" stroke-width="4"/>
          <circle cx="17" cy="30" r="4" fill="#cbd5e1"/>
          <circle cx="43" cy="30" r="4" fill="#cbd5e1"/>
          <line x1="17" y1="30" x2="${cell.on ? '43' : '39'}" y2="${cell.on ? '30' : '14'}" stroke="${cell.on ? '#22c55e' : '#f87171'}" stroke-width="4" stroke-linecap="round"/>
        `;
        break;
      case 'res100':
      case 'res330': {
        const bandCol = cell.type === 'res100' ? '#f59e0b' : '#a855f7';
        body = `
          <line x1="0" y1="30" x2="12" y2="30" stroke="${wireCol}" stroke-width="4"/>
          <line x1="48" y1="30" x2="60" y2="30" stroke="${wireCol}" stroke-width="4"/>
          <rect x="12" y="19" width="36" height="22" rx="5" fill="#1e293b" stroke="${bandCol}" stroke-width="2.2"/>
          <text x="30" y="33" text-anchor="middle" fill="${bandCol}" font-size="9" font-weight="800">${cell.type === 'res100' ? '100Ω' : '330Ω'}</text>
        `;
        break;
      }
      case 'led': {
        const fill = !active ? '#334155' : st.burned ? '#7f1d1d' : '#22c55e';
        const stroke = st.burned ? '#ef4444' : '#f8fafc';
        const ledGlow = active && !st.burned ? 'filter: drop-shadow(0 0 11px #22c55e);' : '';
        body = `
          <line x1="0" y1="30" x2="16" y2="30" stroke="${wireCol}" stroke-width="4"/>
          <line x1="44" y1="30" x2="60" y2="30" stroke="${wireCol}" stroke-width="4"/>
          <circle cx="30" cy="30" r="14" fill="${fill}" stroke="${stroke}" stroke-width="2.2" style="${ledGlow}"/>
          <text x="30" y="34" text-anchor="middle" fill="#fff" font-size="9" font-weight="900">${!active ? 'LED' : st.burned ? 'BLOWN' : 'GLOW'}</text>
        `;
        break;
      }
      case 'buzzer':
        body = `
          <line x1="0" y1="30" x2="16" y2="30" stroke="${wireCol}" stroke-width="4"/>
          <line x1="44" y1="30" x2="60" y2="30" stroke="${wireCol}" stroke-width="4"/>
          <circle cx="30" cy="30" r="14" fill="${active ? '#0284c7' : '#1e293b'}" stroke="#38bdf8" stroke-width="2.2"/>
          <text x="30" y="34" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">${active ? '🔊' : 'BZ'}</text>
        `;
        break;
      case 'and':
      case 'or':
        body = `
          <line x1="30" y1="0" x2="30" y2="14" stroke="#94a3b8" stroke-width="3.5"/>
          <line x1="30" y1="46" x2="30" y2="60" stroke="#94a3b8" stroke-width="3.5"/>
          <line x1="46" y1="30" x2="60" y2="30" stroke="${wireCol}" stroke-width="4"/>
          <rect x="14" y="14" width="32" height="32" rx="6" fill="#1e293b" stroke="${active ? '#38bdf8' : '#818cf8'}" stroke-width="2.5"/>
          <text x="30" y="34" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="900">${cell.type.toUpperCase()}</text>
        `;
        break;
      case 'not':
        body = `
          <line x1="0" y1="30" x2="16" y2="30" stroke="#94a3b8" stroke-width="3.5"/>
          <line x1="46" y1="30" x2="60" y2="30" stroke="${wireCol}" stroke-width="4"/>
          <polygon points="16,16 42,30 16,44" fill="#1e293b" stroke="${active ? '#38bdf8' : '#818cf8'}" stroke-width="2.5"/>
          <circle cx="45" cy="30" r="3.5" fill="#f8fafc"/>
        `;
        break;
    }

    const inspectRing = isInspected
      ? `<rect x="2" y="2" width="56" height="56" rx="7" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3"/>`
      : '';

    return `<svg viewBox="0 0 60 60" width="100%" height="100%"><g transform="rotate(${deg} 30 30)">${body}</g>${inspectRing}</svg>`;
  }

  function injectStyles() {
    if (document.getElementById('cc-v2-styles')) return;
    const style = document.createElement('style');
    style.id = 'cc-v2-styles';
    style.textContent = `
      .cc2-wrap {
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background: #0b1120; color: #f8fafc; border: 1px solid #1e293b; border-radius: 16px;
        overflow: hidden; max-width: 1220px; margin: 0 auto; box-shadow: 0 20px 45px rgba(0,0,0,0.45);
      }
      .cc2-header {
        display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px;
        padding: 16px 22px; background: linear-gradient(135deg, #0f172a 0%, #064e3b 100%);
        border-bottom: 1px solid #1e293b;
      }
      .cc2-title { margin: 0; font-size: 1.25rem; font-weight: 800; }
      .cc2-sub { margin: 2px 0 0; font-size: 0.8rem; color: #a7f3d0; }
      .cc2-badges { display: flex; flex-wrap: wrap; gap: 8px; }
      .cc2-pill {
        background: rgba(15, 23, 42, 0.85); border: 1px solid #334155; padding: 6px 12px;
        border-radius: 999px; font-size: 0.78rem; font-weight: 700;
      }
      .cc2-pill.danger { background: rgba(127, 29, 29, 0.75); border-color: #ef4444; color: #fecaca; }
      .cc2-body { padding: 18px 22px; }
      .cc2-mission {
        background: #0f172a; border: 1px solid #334155; border-radius: 12px; padding: 14px 16px;
        margin-bottom: 16px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px;
      }
      .cc2-grid-layout { display: grid; grid-template-columns: 270px 1fr 240px; gap: 16px; }
      @media (max-width: 1040px) { .cc2-grid-layout { grid-template-columns: 1fr; } }
      .cc2-card { background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 14px; }
      .cc2-palette { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
      .cc2-tool {
        background: #1e293b; border: 1px solid #334155; color: #f8fafc; border-radius: 8px;
        padding: 7px 8px; font-size: 0.76rem; font-weight: 700; cursor: pointer;
        display: flex; align-items: center; gap: 6px; text-align: left;
      }
      .cc2-tool:hover { border-color: #38bdf8; }
      .cc2-tool.active { background: #059669; border-color: #34d399; color: #fff; }
      .cc2-board {
        display: grid; grid-template-columns: repeat(${COLS}, minmax(42px, 1fr));
        gap: 3px; background: #1e293b; padding: 6px; border-radius: 12px; border: 2px solid #334155;
      }
      .cc2-cell {
        aspect-ratio: 1; background: #070b14; border-radius: 6px; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
      }
      .cc2-cell:hover { outline: 2px solid #38bdf8; z-index: 2; }
      .cc2-btn {
        background: #1e293b; border: 1px solid #334155; color: #f8fafc;
        padding: 8px 13px; border-radius: 8px; font-weight: 700; font-size: 0.82rem; cursor: pointer;
      }
      .cc2-btn.primary { background: #10b981; border-color: #34d399; color: #06281e; }
      .cc2-meter-box {
        background: #070b14; border: 1px solid #334155; border-radius: 10px; padding: 12px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      }
      .cc2-meter-row { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 0.82rem; }
    `;
    document.head.appendChild(style);
  }

  function renderGame(container) {
    injectStyles();
    const sim = simulate();
    const challenge = CHALLENGES[currentLevel];
    const passed = challenge.check(sim);

    const inspCell = grid[inspectedCoord.r] && grid[inspectedCoord.r][inspectedCoord.c];
    const inspState = sim.cellState[inspectedCoord.r][inspectedCoord.c];
    const inspMeta = inspCell ? PALETTE.find((p) => p.type === inspCell.type) : null;

    const paletteHTML = PALETTE.map((p) => `
      <button class="cc2-tool ${selectedTool === p.type ? 'active' : ''}" data-cc2-tool="${p.type}" title="${p.desc}">
        <span>${p.icon}</span><span>${p.label}</span>
      </button>
    `).join('');

    let boardHTML = '';
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = grid[r][c];
        const isInsp = inspectedCoord.r === r && inspectedCoord.c === c;
        boardHTML += `
          <div class="cc2-cell" data-r="${r}" data-c="${c}">
            ${renderTileSVG(cell, sim.cellState[r][c], isInsp)}
          </div>
        `;
      }
    }

    container.innerHTML = `
      <div class="cc2-wrap">
        <div class="cc2-header">
          <div>
            <h2 class="cc2-title">Circuit Crafter v2.0</h2>
            <p class="cc2-sub">Closed-loop DC physics, Ohm’s Law current limiting, live multimeter &amp; logic gates</p>
          </div>
          <div class="cc2-badges">
            <span class="cc2-pill">Healthy LEDs: <span style="color:#34d399">${sim.healthyLeds}</span></span>
            ${sim.burnedLeds > 0 ? `<span class="cc2-pill danger">💥 ${sim.burnedLeds} LED Blown (&gt;120 mA)! Add Resistor</span>` : ''}
            ${sim.shortCircuits > 0 ? `<span class="cc2-pill danger">⚡ SHORT CIRCUIT DETECTED! Add Resistance</span>` : ''}
          </div>
        </div>

        <div class="cc2-body">
          <div class="cc2-mission">
            <div style="flex:1; min-width:260px;">
              <div style="font-size:0.75rem; font-weight:800; color:#34d399; text-transform:uppercase;">
                ${challenge.title} ${passed ? '— ✅ OBJECTIVE COMPLETE!' : ''}
              </div>
              <div style="font-weight:700; font-size:0.95rem; margin:3px 0;">${challenge.goal}</div>
              <div style="font-size:0.8rem; color:#94a3b8;">💡 ${challenge.hint}</div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="cc2-btn" id="cc2-reset-lvl">↺ Reset Level</button>
              ${currentLevel > 0 ? `<button class="cc2-btn" id="cc2-prev-lvl">← Prev</button>` : ''}
              ${currentLevel < CHALLENGES.length - 1 ? `<button class="cc2-btn ${passed ? 'primary' : ''}" id="cc2-next-lvl">Next Level →</button>` : ''}
            </div>
          </div>

          <div class="cc2-grid-layout">
            <div class="cc2-card">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <span style="font-size:0.78rem; font-weight:800; color:#94a3b8; text-transform:uppercase;">Parts Bin</span>
                <button class="cc2-btn" id="cc2-rot-btn" style="padding:4px 10px; font-size:0.75rem;">↻ Rotate (${currentRotation * 90}°)</button>
              </div>
              <div class="cc2-palette">${paletteHTML}</div>
              <div style="margin-top:10px;">
                <button class="cc2-btn" id="cc2-clear-btn" style="width:100%; font-size:0.76rem;">Clear Entire Board</button>
              </div>
            </div>

            <div>
              <div class="cc2-board" id="cc2-board">${boardHTML}</div>
              <div style="font-size:0.76rem; color:#94a3b8; margin-top:8px;">
                <strong>Tip:</strong> Every battery loop must return to its <strong>− (left/back)</strong> terminal. Press <strong>R</strong> on your keyboard to rotate parts anytime!
              </div>
            </div>

            <div class="cc2-card">
              <div style="font-size:0.78rem; font-weight:800; color:#fbbf24; text-transform:uppercase; margin-bottom:10px;">
                📟 Live Multimeter
              </div>
              <div class="cc2-meter-box">
                <div class="cc2-meter-row"><span style="color:#94a3b8;">Grid Pos:</span><span>[${inspectedCoord.r}, ${inspectedCoord.c}]</span></div>
                <div class="cc2-meter-row"><span style="color:#94a3b8;">Part:</span><span style="color:#38bdf8; font-weight:700;">${inspMeta ? inspMeta.label : 'Empty'}</span></div>
                <div class="cc2-meter-row"><span style="color:#94a3b8;">Voltage:</span><span style="color:#4ade80; font-weight:700;">${inspState.voltage.toFixed(2)} V</span></div>
                <div class="cc2-meter-row"><span style="color:#94a3b8;">Current:</span><span style="color:#fbbf24; font-weight:700;">${inspState.currentMa.toFixed(1)} mA</span></div>
                <div class="cc2-meter-row"><span style="color:#94a3b8;">Part Ohms:</span><span>${inspCell ? getCellOhms(inspCell) : 0} Ω</span></div>
                <div class="cc2-meter-row" style="margin-bottom:0;"><span style="color:#94a3b8;">Loop Ohms:</span><span>${inspState.loopOhms} Ω</span></div>
              </div>
              <p style="font-size:0.76rem; color:#94a3b8; line-height:1.45; margin-top:10px;">
                ${inspMeta ? inspMeta.desc : 'Click any tile with the Meter Probe (📟) to inspect its live electrical readings.'}
              </p>
              <div style="background:#1e293b; border-radius:8px; padding:9px; font-size:0.75rem; color:#cbd5e1; margin-top:10px;">
                <strong>Ohm’s Law:</strong><br/>
                <code>I = V / R</code><br/>
                9V ÷ 121Ω ≈ <strong>74 mA</strong> (Safe LED glow!)
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    bindEvents(container);
  }

  function bindEvents(container) {
    container.querySelectorAll('[data-cc2-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTool = btn.getAttribute('data-cc2-tool');
        renderGame(container);
      });
    });

    const rotBtn = container.querySelector('#cc2-rot-btn');
    if (rotBtn) {
      rotBtn.addEventListener('click', () => {
        currentRotation = (currentRotation + 1) % 4;
        renderGame(container);
      });
    }

    const resetLvlBtn = container.querySelector('#cc2-reset-lvl');
    if (resetLvlBtn) {
      resetLvlBtn.addEventListener('click', () => {
        grid = CHALLENGES[currentLevel].preset();
        renderGame(container);
      });
    }

    const clearBtn = container.querySelector('#cc2-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        grid = emptyGrid();
        renderGame(container);
      });
    }

    const prevLvl = container.querySelector('#cc2-prev-lvl');
    if (prevLvl) {
      prevLvl.addEventListener('click', () => {
        currentLevel--;
        grid = CHALLENGES[currentLevel].preset();
        renderGame(container);
      });
    }

    const nextLvl = container.querySelector('#cc2-next-lvl');
    if (nextLvl) {
      nextLvl.addEventListener('click', () => {
        currentLevel++;
        grid = CHALLENGES[currentLevel].preset();
        renderGame(container);
      });
    }

    container.querySelectorAll('.cc2-cell').forEach((cellEl) => {
      cellEl.addEventListener('click', () => {
        const r = Number(cellEl.getAttribute('data-r'));
        const c = Number(cellEl.getAttribute('data-c'));
        inspectedCoord = { r, c };
        const existing = grid[r][c];

        if (selectedTool === 'probe') {
          renderGame(container);
          return;
        }

        if (selectedTool === 'erase') {
          grid[r][c] = null;
          renderGame(container);
          return;
        }

        if (existing && existing.type === 'switch' && selectedTool !== 'switch') {
          existing.on = !existing.on;
          renderGame(container);
          return;
        }

        if (existing && existing.type === selectedTool) {
          if (existing.type === 'switch') {
            existing.on = !existing.on;
          } else {
            existing.rot = (existing.rot + 1) % 4;
          }
          renderGame(container);
          return;
        }

        grid[r][c] = {
          type: selectedTool,
          rot: currentRotation,
          on: true
        };
        renderGame(container);
      });
    });
  }

  // Keyboard shortcut 'R' to rotate
  window.addEventListener('keydown', (e) => {
    if ((e.key === 'r' || e.key === 'R') && document.querySelector('.cc2-wrap')) {
      currentRotation = (currentRotation + 1) % 4;
      const mount = document.getElementById('active-game-mount');
      if (mount) renderGame(mount);
    }
  });

  window.CircuitCrafter = {
    mount: function (targetOrId) {
      const container = typeof targetOrId === 'string' ? document.getElementById(targetOrId) : targetOrId;
      if (!container) return;

      if (animTimer) clearInterval(animTimer);
      renderGame(container);

      // Smoothly animate electron flow dots along active wires
      animTimer = setInterval(() => {
        if (!document.body.contains(container) || !container.querySelector('.cc2-wrap')) {
          clearInterval(animTimer);
          return;
        }
        electronPhase = (electronPhase + 12) % 1000;
        const sim = simulate();
        const cells = container.querySelectorAll('.cc2-cell');
        cells.forEach((cellEl) => {
          const r = Number(cellEl.getAttribute('data-r'));
          const c = Number(cellEl.getAttribute('data-c'));
          const cell = grid[r][c];
          if (cell && sim.cellState[r][c].energized) {
            const isInsp = inspectedCoord.r === r && inspectedCoord.c === c;
            cellEl.innerHTML = renderTileSVG(cell, sim.cellState[r][c], isInsp);
          }
        });
      }, 110);
    }
  };
})();