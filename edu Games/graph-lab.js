/**
 * GraphLab Studio - Desmos-Style Interactive Graphing & Scientific Calculator
 * File: edu Games/graph-lab.js
 * Works offline (file://) and on GitHub Pages with zero external dependencies.
 */

(function () {
  const COLORS = ['#38bdf8', '#f87171', '#4ade80', '#fbbf24', '#c084fc', '#fb923c', '#2dd4bf', '#f472b6'];

  // ==========================================
  // 1. MATHEMATICAL PARSER & EVALUATOR
  // ==========================================
  const MATH_HELPERS = {
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    asin: Math.asin,
    acos: Math.acos,
    atan: Math.atan,
    atan2: Math.atan2,
    sinh: Math.sinh,
    cosh: Math.cosh,
    tanh: Math.tanh,
    sec: (x) => 1 / Math.cos(x),
    csc: (x) => 1 / Math.sin(x),
    cot: (x) => 1 / Math.tan(x),
    sqrt: Math.sqrt,
    cbrt: Math.cbrt,
    abs: Math.abs,
    ln: Math.log,
    log: Math.log10,
    log2: Math.log2,
    logb: (x, b) => Math.log(x) / Math.log(b),
    exp: Math.exp,
    floor: Math.floor,
    ceil: Math.ceil,
    round: (x, d = 0) => {
      const f = Math.pow(10, d);
      return Math.round(x * f) / f;
    },
    sign: Math.sign,
    mod: (a, b) => ((a % b) + b) % b,
    gcd: (a, b) => {
      a = Math.abs(Math.round(a));
      b = Math.abs(Math.round(b));
      while (b) { const t = b; b = a % b; a = t; }
      return a;
    },
    lcm: (a, b) => (a === 0 || b === 0 ? 0 : Math.abs(Math.round(a * b)) / MATH_HELPERS.gcd(a, b)),
    fact: (n) => {
      n = Math.floor(n);
      if (n < 0 || n > 170) return NaN;
      let r = 1;
      for (let i = 2; i <= n; i++) r *= i;
      return r;
    },
    nPr: (n, r) => MATH_HELPERS.fact(n) / MATH_HELPERS.fact(n - r),
    nCr: (n, r) => MATH_HELPERS.fact(n) / (MATH_HELPERS.fact(r) * MATH_HELPERS.fact(n - r)),
    min: (...args) => Math.min(...args.flat()),
    max: (...args) => Math.max(...args.flat()),
    mean: (arr) => {
      const a = Array.isArray(arr) ? arr : [arr];
      return a.reduce((s, v) => s + v, 0) / a.length;
    },
    median: (arr) => {
      const a = [...(Array.isArray(arr) ? arr : [arr])].sort((x, y) => x - y);
      const m = Math.floor(a.length / 2);
      return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
    },
    stdev: (arr) => {
      const a = Array.isArray(arr) ? arr : [arr];
      if (a.length < 2) return 0;
      const avg = MATH_HELPERS.mean(a);
      return Math.sqrt(a.reduce((s, v) => s + (v - avg) ** 2, 0) / (a.length - 1));
    },
    total: (arr) => (Array.isArray(arr) ? arr : [arr]).reduce((s, v) => s + v, 0),
    count: (arr) => (Array.isArray(arr) ? arr.length : 1),
    pi: Math.PI,
    tau: Math.PI * 2,
    e: Math.E
  };

  function preprocessMath(raw) {
    let s = raw.trim();
    // Replace unicode operators
    s = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi').replace(/θ/g, 'theta');
    // Absolute value bars |expr| -> abs(expr)
    s = s.replace(/\|([^|]+)\|/g, 'abs($1)');
    // Exponentiation ^ -> **
    s = s.replace(/\^/g, '**');
    // Factorial n! -> fact(n)
    s = s.replace(/(\d+|\([^()]+\))!/g, 'fact($1)');
    // Implicit multiplication: 2x -> 2*x, 2(x+1) -> 2*(x+1), (x+1)(x-1) -> (x+1)*(x-1), 2sin(x) -> 2*sin(x)
    s = s.replace(/(\d)([a-zA-Z(])/g, '$1*$2');
    s = s.replace(/(\))(\d|[a-zA-Z(])/g, '$1*$2');
    s = s.replace(/\b([xyt])\(/g, '$1*(');
    return s;
  }

  function compileExpression(rawExpr) {
    const clean = preprocessMath(rawExpr);
    if (!clean) return null;
    try {
      // Build safe evaluator taking scope object
      const fn = new Function(
        'scope',
        'H',
        `with (H) { with (scope) { return (${clean}); } }`
      );
      return (scope) => {
        try {
          return fn(scope, MATH_HELPERS);
        } catch (e) {
          return NaN;
        }
      };
    } catch (e) {
      return null;
    }
  }

  // Numerical calculus & series helpers injected into scope
  function createScope(baseVars, userFns) {
    const scope = Object.assign({}, baseVars, userFns);

    // Numerical derivative: deriv(fnOrExprStr, xVal) or d_dx(fn, xVal)
    scope.deriv = (fn, xVal) => {
      if (typeof fn !== 'function') return NaN;
      const h = 1e-5;
      return (fn(xVal + h) - fn(xVal - h)) / (2 * h);
    };

    // Numerical definite integral using Simpson's rule: int(fn, a, b)
    scope.int = (fn, a, b) => {
      if (typeof fn !== 'function' || !isFinite(a) || !isFinite(b)) return NaN;
      if (a === b) return 0;
      const n = 200;
      const h = (b - a) / n;
      let sum = fn(a) + fn(b);
      for (let i = 1; i < n; i++) {
        sum += (i % 2 === 0 ? 2 : 4) * fn(a + i * h);
      }
      return (sum * h) / 3;
    };

    // Summation: sum(fn, start, end)
    scope.sum = (fn, start, end) => {
      if (typeof fn !== 'function') return NaN;
      let total = 0;
      const lo = Math.ceil(start);
      const hi = Math.floor(end);
      if (hi - lo > 10000) return NaN;
      for (let k = lo; k <= hi; k++) total += fn(k);
      return total;
    };

    return scope;
  }

  // ==========================================
  // 2. PRESET WORKSPACES & INITIAL EXPRESSIONS
  // ==========================================
  const PRESETS = [
    {
      name: 'Wave Interference & Sliders',
      items: [
        { text: 'a = 2.5', color: COLORS[0], visible: true, slider: { min: -5, max: 5, step: 0.1, playing: false, dir: 1 } },
        { text: 'b = 1.2', color: COLORS[1], visible: true, slider: { min: 0.2, max: 5, step: 0.1, playing: false, dir: 1 } },
        { text: 'f(x) = a * sin(b * x) * cos(0.5x)', color: COLORS[0], visible: true },
        { text: 'g(x) = deriv(f, x)', color: COLORS[2], visible: true },
        { text: 'y <= -0.3x^2 + 3', color: COLORS[4], visible: true }
      ]
    },
    {
      name: 'Conic Sections & Polar Rose',
      items: [
        { text: 'k = 4', color: COLORS[3], visible: true, slider: { min: 1, max: 8, step: 1, playing: false, dir: 1 } },
        { text: 'r = 4 * cos(k * theta)', color: COLORS[5], visible: true },
        { text: '(3*cos(t), 3*sin(t))', color: COLORS[0], visible: true }
      ]
    },
    {
      name: 'Calculus: Tangent & Area Under Curve',
      items: [
        { text: 'x0 = 1.5', color: COLORS[1], visible: true, slider: { min: -3, max: 3, step: 0.1, playing: false, dir: 1 } },
        { text: 'f(x) = 0.4x^3 - 2x + 2', color: COLORS[0], visible: true },
        { text: 'y = f(x0) + deriv(f, x0)*(x - x0)', color: COLORS[1], visible: true },
        { text: '(x0, f(x0))', color: COLORS[3], visible: true },
        { text: 'int(f, 0, 2)', color: COLORS[2], visible: true }
      ]
    },
    {
      name: 'Statistics & Data List',
      items: [
        { text: 'L = [2, 4, 5, 7, 8, 10, 13]', color: COLORS[0], visible: true },
        { text: 'mean(L)', color: COLORS[2], visible: true },
        { text: 'stdev(L)', color: COLORS[3], visible: true },
        { text: 'median(L)', color: COLORS[4], visible: true }
      ]
    }
  ];

  // ==========================================
  // 3. APPLICATION STATE
  // ==========================================
  let nextId = 1;
  let expressions = [];
  let viewport = { xMin: -10, xMax: 10, yMin: -6.5, yMax: 6.5 };
  let angleMode = 'RAD'; // 'RAD' | 'DEG'
  let showGrid = true;
  let showKeypad = true;
  let tableExprId = null;
  let tableXs = [-2, -1, 0, 1, 2, 3];
  let hoverScreen = null;
  let pinnedPoint = null;
  let isDragging = false;
  let dragStart = { x: 0, y: 0, xMin: 0, xMax: 0, yMin: 0, yMax: 0 };
  let sliderTimer = null;

  function loadPreset(idx) {
    const preset = PRESETS[idx] || PRESETS[0];
    expressions = preset.items.map((item, i) => ({
      id: nextId++,
      text: item.text,
      color: item.color || COLORS[i % COLORS.length],
      visible: item.visible !== false,
      slider: item.slider ? Object.assign({}, item.slider) : null
    }));
    viewport = { xMin: -10, xMax: 10, yMin: -6.5, yMax: 6.5 };
    pinnedPoint = null;
    tableExprId = null;
  }

  loadPreset(0);

  // ==========================================
  // 4. EXPRESSION CLASSIFICATION & EVALUATION
  // ==========================================
  function parseAllExpressions() {
    const vars = {};
    const userFns = {};
    const parsedList = [];

    // Pass 1: Extract scalar variables, lists, and named functions f(x) = ...
    expressions.forEach((expr) => {
      const raw = expr.text.trim();
      if (!raw) {
        parsedList.push({ expr, kind: 'empty' });
        return;
      }

      // Variable assignment: a = 2.5 or L = [1, 2, 3]
      const varMatch = raw.match(/^([a-zA-Z][a-zA-Z0-9_]*)\s*=\s*(.+)$/);
      if (varMatch && !['y', 'r', 'x'].includes(varMatch[1])) {
        const name = varMatch[1];
        const rhs = varMatch[2];
        const fn = compileExpression(rhs);
        if (fn) {
          const val = fn(createScope(vars, userFns));
          if (typeof val === 'number' && isFinite(val)) {
            vars[name] = val;
            if (!expr.slider) {
              expr.slider = { min: Math.min(-10, Math.floor(val - 5)), max: Math.max(10, Math.ceil(val + 5)), step: 0.1, playing: false, dir: 1 };
            }
            parsedList.push({ expr, kind: 'variable', name, value: val });
            return;
          } else if (Array.isArray(val)) {
            vars[name] = val;
            parsedList.push({ expr, kind: 'list', name, value: val });
            return;
          }
        }
      }

      // Named function: f(x) = ... or g(x) = ...
      const fnMatch = raw.match(/^([a-zA-Z][a-zA-Z0-9_]*)\(\s*([a-zA-Z])\s*\)\s*=\s*(.+)$/);
      if (fnMatch) {
        const fnName = fnMatch[1];
        const param = fnMatch[2];
        const body = fnMatch[3];
        const compiled = compileExpression(body);
        if (compiled) {
          const callable = (argVal) => {
            const localScope = createScope(vars, userFns);
            localScope[param] = argVal;
            return compiled(localScope);
          };
          userFns[fnName] = callable;
          parsedList.push({ expr, kind: 'function', fnName, param, fn: callable });
          return;
        }
      }

      parsedList.push({ expr, kind: 'pending', raw });
    });

    // Pass 2: Evaluate equations, inequalities, points, polar, parametric & direct calculations
    const finalItems = parsedList.map((item) => {
      if (item.kind !== 'pending') return item;
      const raw = item.raw;

      // Inequality: y <= ..., y >= ..., y < ..., y > ...
      const ineqMatch = raw.match(/^y\s*(<=|>=|<|>)\s*(.+)$/);
      if (ineqMatch) {
        const op = ineqMatch[1];
        const compiled = compileExpression(ineqMatch[2]);
        if (compiled) {
          const fn = (x) => {
            const sc = createScope(vars, userFns);
            sc.x = x;
            return compiled(sc);
          };
          return { expr: item.expr, kind: 'inequality', op, fn };
        }
      }

      // Explicit y = ...
      const yMatch = raw.match(/^y\s*=\s*(.+)$/);
      if (yMatch) {
        const compiled = compileExpression(yMatch[1]);
        if (compiled) {
          const fn = (x) => {
            const sc = createScope(vars, userFns);
            sc.x = x;
            return compiled(sc);
          };
          return { expr: item.expr, kind: 'function', fnName: 'y', param: 'x', fn };
        }
      }

      // Vertical line x = ...
      const xMatch = raw.match(/^x\s*=\s*(.+)$/);
      if (xMatch) {
        const compiled = compileExpression(xMatch[1]);
        if (compiled) {
          const xVal = compiled(createScope(vars, userFns));
          if (typeof xVal === 'number' && isFinite(xVal)) {
            return { expr: item.expr, kind: 'vline', xVal };
          }
        }
      }

      // Polar equation r = ... (in terms of theta)
      const polarMatch = raw.match(/^r\s*=\s*(.+)$/);
      if (polarMatch) {
        const compiled = compileExpression(polarMatch[1]);
        if (compiled) {
          const fn = (theta) => {
            const sc = createScope(vars, userFns);
            sc.theta = theta;
            return compiled(sc);
          };
          return { expr: item.expr, kind: 'polar', fn };
        }
      }

      // Coordinate point or Parametric tuple: (expr1, expr2)
      if (raw.startsWith('(') && raw.endsWith(')')) {
        const inner = raw.slice(1, -1);
        const commaIdx = findTopLevelComma(inner);
        if (commaIdx !== -1) {
          const leftStr = inner.slice(0, commaIdx);
          const rightStr = inner.slice(commaIdx + 1);
          const c1 = compileExpression(leftStr);
          const c2 = compileExpression(rightStr);
          if (c1 && c2) {
            if (/\bt\b/.test(inner)) {
              const fnX = (t) => { const sc = createScope(vars, userFns); sc.t = t; return c1(sc); };
              const fnY = (t) => { const sc = createScope(vars, userFns); sc.t = t; return c2(sc); };
              return { expr: item.expr, kind: 'parametric', fnX, fnY };
            } else {
              const sc = createScope(vars, userFns);
              const px = c1(sc);
              const py = c2(sc);
              if (typeof px === 'number' && typeof py === 'number' && isFinite(px) && isFinite(py)) {
                return { expr: item.expr, kind: 'point', x: px, y: py };
              }
            }
          }
        }
      }

      // Try evaluating as standalone calculation OR expression in x
      const compiled = compileExpression(raw);
      if (compiled) {
        const sc = createScope(vars, userFns);
        sc.x = 1;
        const testVal = compiled(sc);
        const hasX = /\bx\b/.test(raw);
        if (!hasX && typeof testVal === 'number' && isFinite(testVal)) {
          return { expr: item.expr, kind: 'eval', value: Number(testVal.toFixed(8)) };
        }
        if (hasX) {
          const fn = (x) => {
            const local = createScope(vars, userFns);
            local.x = x;
            return compiled(local);
          };
          if (typeof fn(0) === 'number' || typeof fn(1) === 'number') {
            return { expr: item.expr, kind: 'function', fnName: 'y', param: 'x', fn };
          }
        }
      }

      return { expr: item.expr, kind: 'error', message: 'Syntax error' };
    });

    return { items: finalItems, vars, userFns };
  }

  function findTopLevelComma(str) {
    let depth = 0;
    for (let i = 0; i < str.length; i++) {
      if (str[i] === '(' || str[i] === '[') depth++;
      else if (str[i] === ')' || str[i] === ']') depth--;
      else if (str[i] === ',' && depth === 0) return i;
    }
    return -1;
  }

  // ==========================================
  // 5. HIGH-DPI CANVAS GRAPHING RENDERER
  // ==========================================
  function drawGraph(canvas, parsedItems) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(300, Math.floor(rect.width));
    const h = Math.max(300, Math.floor(rect.height));

    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    const toScreenX = (x) => ((x - viewport.xMin) / (viewport.xMax - viewport.xMin)) * w;
    const toScreenY = (y) => h - ((y - viewport.yMin) / (viewport.yMax - viewport.yMin)) * h;
    const toMathX = (sx) => viewport.xMin + (sx / w) * (viewport.xMax - viewport.xMin);
    const toMathY = (sy) => viewport.yMin + ((h - sy) / h) * (viewport.yMax - viewport.yMin);

    // Adaptive Grid Spacing
    function niceStep(range) {
      const rough = range / 10;
      const pow10 = Math.pow(10, Math.floor(Math.log10(rough)));
      const norm = rough / pow10;
      if (norm < 1.5) return 1 * pow10;
      if (norm < 3.5) return 2 * pow10;
      if (norm < 7.5) return 5 * pow10;
      return 10 * pow10;
    }

    const stepX = niceStep(viewport.xMax - viewport.xMin);
    const stepY = niceStep(viewport.yMax - viewport.yMin);

    if (showGrid) {
      // Minor grid
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.55)';
      ctx.lineWidth = 1;
      const minorX = stepX / 5;
      const minorY = stepY / 5;
      for (let x = Math.floor(viewport.xMin / minorX) * minorX; x <= viewport.xMax; x += minorX) {
        const sx = toScreenX(x);
        ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, h); ctx.stroke();
      }
      for (let y = Math.floor(viewport.yMin / minorY) * minorY; y <= viewport.yMax; y += minorY) {
        const sy = toScreenY(y);
        ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(w, sy); ctx.stroke();
      }

      // Major grid
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.2;
      for (let x = Math.floor(viewport.xMin / stepX) * stepX; x <= viewport.xMax; x += stepX) {
        const sx = toScreenX(x);
        ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, h); ctx.stroke();
      }
      for (let y = Math.floor(viewport.yMin / stepY) * stepY; y <= viewport.yMax; y += stepY) {
        const sy = toScreenY(y);
        ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(w, sy); ctx.stroke();
      }
    }

    // Main Axes (x = 0, y = 0)
    const zeroX = toScreenX(0);
    const zeroY = toScreenY(0);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    if (zeroX >= 0 && zeroX <= w) {
      ctx.beginPath(); ctx.moveTo(zeroX, 0); ctx.lineTo(zeroX, h); ctx.stroke();
    }
    if (zeroY >= 0 && zeroY <= h) {
      ctx.beginPath(); ctx.moveTo(0, zeroY); ctx.lineTo(w, zeroY); ctx.stroke();
    }

    // Axis Tick Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let x = Math.floor(viewport.xMin / stepX) * stepX; x <= viewport.xMax; x += stepX) {
      if (Math.abs(x) < stepX * 0.01) continue;
      const sx = toScreenX(x);
      const labelY = Math.min(Math.max(zeroY + 14, 14), h - 6);
      ctx.fillText(Number(x.toFixed(4)).toString(), sx, labelY);
    }
    ctx.textAlign = 'right';
    for (let y = Math.floor(viewport.yMin / stepY) * stepY; y <= viewport.yMax; y += stepY) {
      if (Math.abs(y) < stepY * 0.01) continue;
      const sy = toScreenY(y);
      const labelX = Math.min(Math.max(zeroX - 6, 32), w - 6);
      ctx.fillText(Number(y.toFixed(4)).toString(), labelX, sy + 4);
    }

    // Plot Expressions
    const plottedCurves = [];
    parsedItems.forEach((item) => {
      if (!item.expr.visible) return;
      const col = item.expr.color;

      if (item.kind === 'function' || item.kind === 'inequality') {
        plottedCurves.push(item);

        // Shaded inequality region
        if (item.kind === 'inequality') {
          ctx.fillStyle = col + '2e'; // ~18% alpha
          ctx.beginPath();
          let started = false;
          for (let px = 0; px <= w; px += 2) {
            const mx = toMathX(px);
            const my = item.fn(mx);
            if (!isFinite(my)) continue;
            const sy = Math.min(Math.max(toScreenY(my), -50), h + 50);
            if (!started) {
              ctx.moveTo(px, item.op.includes('>') ? 0 : h);
              ctx.lineTo(px, sy);
              started = true;
            } else {
              ctx.lineTo(px, sy);
            }
          }
          if (started) {
            ctx.lineTo(w, item.op.includes('>') ? 0 : h);
            ctx.closePath();
            ctx.fill();
          }
        }

        // Stroke curve
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.6;
        if (item.kind === 'inequality' && (item.op === '<' || item.op === '>')) {
          ctx.setLineDash([6, 5]);
        } else {
          ctx.setLineDash([]);
        }

        ctx.beginPath();
        let penDown = false;
        let prevSy = null;
        for (let px = 0; px <= w; px += 1.5) {
          const mx = toMathX(px);
          const my = item.fn(mx);
          if (typeof my !== 'number' || !isFinite(my) || Math.abs(my) > 1e6) {
            penDown = false;
            prevSy = null;
            continue;
          }
          const sy = toScreenY(my);
          // Break asymptote jumps
          if (prevSy !== null && Math.abs(sy - prevSy) > h * 0.85) {
            penDown = false;
          }
          if (!penDown) {
            ctx.moveTo(px, sy);
            penDown = true;
          } else {
            ctx.lineTo(px, sy);
          }
          prevSy = sy;
        }
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (item.kind === 'vline') {
        const sx = toScreenX(item.xVal);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, h); ctx.stroke();
      } else if (item.kind === 'polar') {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        let started = false;
        const maxTheta = Math.PI * 4;
        for (let th = 0; th <= maxTheta; th += 0.015) {
          const r = item.fn(th);
          if (!isFinite(r)) { started = false; continue; }
          const sx = toScreenX(r * Math.cos(th));
          const sy = toScreenY(r * Math.sin(th));
          if (!started) { ctx.moveTo(sx, sy); started = true; }
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      } else if (item.kind === 'parametric') {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        let started = false;
        for (let t = 0; t <= Math.PI * 2 + 0.02; t += 0.02) {
          const mx = item.fnX(t);
          const my = item.fnY(t);
          if (!isFinite(mx) || !isFinite(my)) { started = false; continue; }
          const sx = toScreenX(mx);
          const sy = toScreenY(my);
          if (!started) { ctx.moveTo(sx, sy); started = true; }
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      } else if (item.kind === 'point') {
        const sx = toScreenX(item.x);
        const sy = toScreenY(item.y);
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(sx, sy, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`(${Number(item.x.toFixed(3))}, ${Number(item.y.toFixed(3))})`, sx + 9, sy - 6);
      }
    });

    // Hover Snapping to Nearest Curve (Desmos-style trace dot)
    let activeTrace = pinnedPoint;
    if (hoverScreen && plottedCurves.length > 0) {
      const mx = toMathX(hoverScreen.x);
      let bestDist = 28;
      plottedCurves.forEach((c) => {
        const my = c.fn(mx);
        if (typeof my === 'number' && isFinite(my)) {
          const sy = toScreenY(my);
          const dist = Math.abs(sy - hoverScreen.y);
          if (dist < bestDist) {
            bestDist = dist;
            activeTrace = { x: mx, y: my, color: c.expr.color };
          }
        }
      });
    }

    if (activeTrace) {
      const sx = toScreenX(activeTrace.x);
      const sy = toScreenY(activeTrace.y);
      ctx.fillStyle = activeTrace.color || '#fbbf24';
      ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();

      const label = `(${Number(activeTrace.x.toFixed(3))}, ${Number(activeTrace.y.toFixed(3))})`;
      ctx.font = 'bold 12px ui-monospace, monospace';
      const tw = ctx.measureText(label).width + 14;
      const bx = Math.min(Math.max(sx + 10, 8), w - tw - 8);
      const by = Math.max(sy - 28, 8);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fillRect(bx, by, tw, 22);
      ctx.strokeStyle = activeTrace.color || '#38bdf8';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, tw, 22);
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'left';
      ctx.fillText(label, bx + 7, by + 15);
    }

    ctx.restore();
  }

  // ==========================================
  // 6. UI & KEYPAD RENDERER
  // ==========================================
  function injectStyles() {
    if (document.getElementById('glab-styles')) return;
    const style = document.createElement('style');
    style.id = 'glab-styles';
    style.textContent = `
      .glab-wrap {
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background: #0b1120; color: #f8fafc; border: 1px solid #1e293b; border-radius: 16px;
        overflow: hidden; max-width: 1260px; margin: 0 auto; box-shadow: 0 20px 45px rgba(0,0,0,0.45);
      }
      .glab-header {
        display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;
        padding: 14px 20px; background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
        border-bottom: 1px solid #1e293b;
      }
      .glab-title { margin: 0; font-size: 1.22rem; font-weight: 800; }
      .glab-sub { margin: 2px 0 0; font-size: 0.78rem; color: #bae6fd; }
      .glab-toolbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
      .glab-btn {
        background: #1e293b; border: 1px solid #334155; color: #f8fafc;
        padding: 7px 12px; border-radius: 8px; font-weight: 700; font-size: 0.8rem; cursor: pointer;
      }
      .glab-btn:hover { border-color: #38bdf8; }
      .glab-btn.primary { background: #2563eb; border-color: #3b82f6; }
      .glab-select {
        background: #0f172a; border: 1px solid #334155; color: #f8fafc;
        padding: 7px 10px; border-radius: 8px; font-size: 0.8rem; font-weight: 600;
      }
      .glab-main {
        display: grid; grid-template-columns: 370px 1fr; min-height: 540px;
      }
      @media (max-width: 900px) { .glab-main { grid-template-columns: 1fr; } }
      .glab-sidebar {
        background: #0f172a; border-right: 1px solid #1e293b; display: flex; flex-direction: column;
        max-height: 600px; overflow-y: auto;
      }
      .glab-expr-row {
        padding: 10px 12px; border-bottom: 1px solid #1e293b; background: #0f172a;
      }
      .glab-expr-top { display: flex; align-items: center; gap: 8px; }
      .glab-swatch {
        width: 24px; height: 24px; border-radius: 50%; border: 2px solid #fff; cursor: pointer; flex-shrink: 0;
        display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 900; color: #090d16;
      }
      .glab-input {
        flex: 1; background: #070b14; border: 1px solid #334155; color: #f8fafc;
        padding: 8px 10px; border-radius: 7px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.9rem; font-weight: 600;
      }
      .glab-input:focus { outline: none; border-color: #38bdf8; }
      .glab-eval-badge {
        margin-top: 6px; padding: 4px 8px; border-radius: 6px; background: #1e293b;
        font-family: ui-monospace, monospace; font-size: 0.82rem; color: #4ade80; font-weight: 700;
        display: flex; justify-content: space-between; align-items: center;
      }
      .glab-slider-box {
        margin-top: 8px; padding-top: 6px; border-top: 1px dashed #1e293b;
        display: flex; align-items: center; gap: 8px; font-size: 0.75rem; color: #94a3b8;
      }
      .glab-canvas-wrap { position: relative; background: #070b14; min-height: 480px; }
      .glab-canvas { width: 100%; height: 100%; display: block; cursor: crosshair; }
      .glab-zoom-controls {
        position: absolute; top: 12px; right: 12px; display: flex; flex-direction: column; gap: 6px;
      }
      .glab-zoom-btn {
        width: 34px; height: 34px; border-radius: 8px; background: rgba(15, 23, 42, 0.9);
        border: 1px solid #334155; color: #f8fafc; font-weight: 900; font-size: 1rem; cursor: pointer;
      }
      .glab-zoom-btn:hover { border-color: #38bdf8; }
      .glab-keypad {
        background: #0f172a; border-top: 1px solid #1e293b; padding: 10px 14px;
        display: grid; grid-template-columns: repeat(auto-fit, minmax(56px, 1fr)); gap: 6px;
      }
      .glab-key {
        background: #1e293b; border: 1px solid #334155; color: #f8fafc;
        padding: 8px 4px; border-radius: 7px; font-family: ui-monospace, monospace;
        font-size: 0.82rem; font-weight: 700; cursor: pointer; text-align: center;
      }
      .glab-key:hover { background: #334155; border-color: #38bdf8; }
      .glab-table-drawer {
        background: #0f172a; border-top: 1px solid #1e293b; padding: 12px 16px;
      }
    `;
    document.head.appendChild(style);
  }

  let focusedExprId = null;

  function renderApp(container) {
    injectStyles();
    const { items } = parseAllExpressions();
    if (!focusedExprId && expressions.length > 0) focusedExprId = expressions[0].id;

    const exprRowsHTML = items.map((item, idx) => {
      const e = item.expr;
      let statusHTML = '';
      if (item.kind === 'eval') {
        statusHTML = `<div class="glab-eval-badge"><span>= ${item.value}</span><span style="color:#94a3b8; font-size:0.7rem;">Evaluated</span></div>`;
      } else if (item.kind === 'list') {
        statusHTML = `<div class="glab-eval-badge"><span>${item.value.length}-element list</span><span style="color:#38bdf8; font-size:0.7rem;">mean=${Number(MATH_HELPERS.mean(item.value).toFixed(3))}</span></div>`;
      } else if (item.kind === 'error') {
        statusHTML = `<div class="glab-eval-badge" style="color:#f87171;"><span>⚠️ Check syntax</span></div>`;
      }

      const sliderHTML = (item.kind === 'variable' && e.slider) ? `
        <div class="glab-slider-box">
          <button class="glab-btn" data-play-slider="${e.id}" style="padding:3px 7px; font-size:0.72rem;">${e.slider.playing ? '⏸' : '▶'}</button>
          <span>${e.slider.min}</span>
          <input type="range" data-range-slider="${e.id}" min="${e.slider.min}" max="${e.slider.max}" step="${e.slider.step}" value="${item.value}" style="flex:1;" />
          <span>${e.slider.max}</span>
        </div>
      ` : '';

      const tableBtnHTML = (item.kind === 'function')
        ? `<button class="glab-btn" data-open-table="${e.id}" title="View (x, y) value table" style="padding:4px 7px; font-size:0.72rem;">📋</button>`
        : '';

      return `
        <div class="glab-expr-row">
          <div class="glab-expr-top">
            <span style="font-size:0.72rem; color:#64748b; width:14px;">${idx + 1}</span>
            <button class="glab-swatch" data-toggle-vis="${e.id}" style="background:${e.visible ? e.color : 'transparent'}; border-color:${e.color};" title="Toggle visibility">
              ${e.visible ? '' : '✕'}
            </button>
            <input type="text" class="glab-input" data-expr-input="${e.id}" value="${e.text.replace(/"/g, '&quot;')}" placeholder="Enter y=..., f(x)=..., deriv(f,x), int(f,0,2)..." />
            ${tableBtnHTML}
            <button class="glab-btn" data-del-expr="${e.id}" style="padding:4px 8px; color:#94a3b8;" title="Remove">✕</button>
          </div>
          ${statusHTML}
          ${sliderHTML}
        </div>
      `;
    }).join('');

    // Value Table Drawer if active
    let tableDrawerHTML = '';
    if (tableExprId) {
      const targetItem = items.find((it) => it.expr.id === tableExprId && it.kind === 'function');
      if (targetItem) {
        const rows = tableXs.map((xv, i) => {
          const yv = targetItem.fn(xv);
          return `
            <tr>
              <td style="padding:5px 10px; border-bottom:1px solid #1e293b;">
                <input type="number" data-table-x="${i}" value="${xv}" style="width:70px; background:#070b14; border:1px solid #334155; color:#38bdf8; padding:4px 6px; border-radius:5px;" />
              </td>
              <td style="padding:5px 10px; border-bottom:1px solid #1e293b; font-family:monospace; color:#4ade80; font-weight:700;">
                ${isFinite(yv) ? Number(yv.toFixed(6)) : 'undefined'}
              </td>
            </tr>
          `;
        }).join('');
        tableDrawerHTML = `
          <div class="glab-table-drawer">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <strong style="font-size:0.84rem; color:#38bdf8;">Value Table: ${targetItem.expr.text}</strong>
              <div style="display:flex; gap:6px;">
                <button class="glab-btn" id="glab-add-table-row" style="padding:4px 8px; font-size:0.74rem;">+ Add x</button>
                <button class="glab-btn" id="glab-close-table" style="padding:4px 8px; font-size:0.74rem;">Close</button>
              </div>
            </div>
            <table style="width:100%; border-collapse:collapse; font-size:0.84rem;">
              <thead><tr style="background:#1e293b; color:#94a3b8;"><th style="text-align:left; padding:6px 10px;">x</th><th style="text-align:left; padding:6px 10px;">y</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        `;
      }
    }

    const keypadKeys = [
      'x', 'y', 't', 'theta', 'pi', 'e', '^2', '^', 'sqrt(', 'abs(',
      'sin(', 'cos(', 'tan(', 'ln(', 'log(', 'deriv(', 'int(', 'sum(', 'mean(', 'stdev(',
      '7', '8', '9', '/', '(', '4', '5', '6', '*', ')',
      '1', '2', '3', '-', '<=', '0', '.', '=', '+', '>='
    ];

    container.innerHTML = `
      <div class="glab-wrap">
        <div class="glab-header">
          <div>
            <h2 class="glab-title">GraphLab Studio — Graphing &amp; Scientific Calculator</h2>
            <p class="glab-sub">Functions, animated sliders, derivatives, integrals, polar/parametric curves, inequalities &amp; statistics</p>
          </div>
          <div class="glab-toolbar">
            <select class="glab-select" id="glab-preset-select">
              <option value="">Load Example Workspace...</option>
              ${PRESETS.map((p, i) => `<option value="${i}">${p.name}</option>`).join('')}
            </select>
            <button class="glab-btn" id="glab-toggle-grid">${showGrid ? 'Grid: ON' : 'Grid: OFF'}</button>
            <button class="glab-btn" id="glab-toggle-kbd">${showKeypad ? 'Hide Keypad' : 'Show Keypad'}</button>
            <button class="glab-btn primary" id="glab-add-expr">+ Add Expression</button>
          </div>
        </div>

        <div class="glab-main">
          <div class="glab-sidebar">
            ${exprRowsHTML}
            ${tableDrawerHTML}
            <div style="padding:12px; font-size:0.75rem; color:#64748b; line-height:1.45;">
              <strong>Quick Syntax Guide:</strong><br/>
              &bull; Functions: <code>f(x) = x^2 - 3x + 1</code><br/>
              &bull; Calculus: <code>deriv(f, x)</code> or <code>int(f, 0, 2)</code><br/>
              &bull; Polar / Parametric: <code>r = 4*cos(3*theta)</code> or <code>(cos(t), sin(t))</code><br/>
              &bull; Stats: <code>L = [1, 4, 7, 10]</code> then <code>mean(L)</code>, <code>stdev(L)</code>
            </div>
          </div>

          <div class="glab-canvas-wrap">
            <canvas id="glab-canvas" class="glab-canvas"></canvas>
            <div class="glab-zoom-controls">
              <button class="glab-zoom-btn" id="glab-zoom-in" title="Zoom In">+</button>
              <button class="glab-zoom-btn" id="glab-zoom-out" title="Zoom Out">−</button>
              <button class="glab-zoom-btn" id="glab-zoom-home" title="Reset Viewport">⌂</button>
            </div>
          </div>
        </div>

        ${showKeypad ? `
          <div class="glab-keypad">
            ${keypadKeys.map((k) => `<button class="glab-key" data-insert-key="${k}">${k}</button>`).join('')}
          </div>
        ` : ''}
      </div>
    `;

    const canvas = container.querySelector('#glab-canvas');
    drawGraph(canvas, items);
    bindEvents(container, items);
  }

  function zoomViewport(factor) {
    const cx = (viewport.xMin + viewport.xMax) / 2;
    const cy = (viewport.yMin + viewport.yMax) / 2;
    const halfW = ((viewport.xMax - viewport.xMin) / 2) * factor;
    const halfH = ((viewport.yMax - viewport.yMin) / 2) * factor;
    viewport = { xMin: cx - halfW, xMax: cx + halfW, yMin: cy - halfH, yMax: cy + halfH };
  }

  function bindEvents(container, items) {
    const canvas = container.querySelector('#glab-canvas');

    const presetSel = container.querySelector('#glab-preset-select');
    if (presetSel) {
      presetSel.addEventListener('change', (e) => {
        if (e.target.value !== '') {
          loadPreset(Number(e.target.value));
          renderApp(container);
        }
      });
    }

    const addBtn = container.querySelector('#glab-add-expr');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const id = nextId++;
        expressions.push({
          id,
          text: '',
          color: COLORS[expressions.length % COLORS.length],
          visible: true,
          slider: null
        });
        focusedExprId = id;
        renderApp(container);
        const inp = container.querySelector(`[data-expr-input="${id}"]`);
        if (inp) inp.focus();
      });
    }

    const gridBtn = container.querySelector('#glab-toggle-grid');
    if (gridBtn) {
      gridBtn.addEventListener('click', () => {
        showGrid = !showGrid;
        renderApp(container);
      });
    }

    const kbdBtn = container.querySelector('#glab-toggle-kbd');
    if (kbdBtn) {
      kbdBtn.addEventListener('click', () => {
        showKeypad = !showKeypad;
        renderApp(container);
      });
    }

    // Expression Inputs (live redraw without losing focus)
    container.querySelectorAll('[data-expr-input]').forEach((inp) => {
      const id = Number(inp.getAttribute('data-expr-input'));
      inp.addEventListener('focus', () => { focusedExprId = id; });
      inp.addEventListener('input', (e) => {
        const target = expressions.find((x) => x.id === id);
        if (target) {
          target.text = e.target.value;
          const fresh = parseAllExpressions();
          drawGraph(canvas, fresh.items);
        }
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          renderApp(container);
        }
      });
    });

    container.querySelectorAll('[data-toggle-vis]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-toggle-vis'));
        const target = expressions.find((x) => x.id === id);
        if (target) {
          target.visible = !target.visible;
          renderApp(container);
        }
      });
    });

    container.querySelectorAll('[data-del-expr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-del-expr'));
        expressions = expressions.filter((x) => x.id !== id);
        if (expressions.length === 0) {
          expressions.push({ id: nextId++, text: '', color: COLORS[0], visible: true, slider: null });
        }
        renderApp(container);
      });
    });

    // Parameter Sliders
    container.querySelectorAll('[data-range-slider]').forEach((rng) => {
      const id = Number(rng.getAttribute('data-range-slider'));
      rng.addEventListener('input', (e) => {
        const target = expressions.find((x) => x.id === id);
        if (target) {
          const varName = target.text.split('=')[0].trim();
          target.text = `${varName} = ${e.target.value}`;
          const inp = container.querySelector(`[data-expr-input="${id}"]`);
          if (inp) inp.value = target.text;
          const fresh = parseAllExpressions();
          drawGraph(canvas, fresh.items);
        }
      });
    });

    container.querySelectorAll('[data-play-slider]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-play-slider'));
        const target = expressions.find((x) => x.id === id);
        if (target && target.slider) {
          target.slider.playing = !target.slider.playing;
          renderApp(container);
        }
      });
    });

    // Table Controls
    container.querySelectorAll('[data-open-table]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-open-table'));
        tableExprId = tableExprId === id ? null : id;
        renderApp(container);
      });
    });

    const closeTbl = container.querySelector('#glab-close-table');
    if (closeTbl) closeTbl.addEventListener('click', () => { tableExprId = null; renderApp(container); });

    const addTblRow = container.querySelector('#glab-add-table-row');
    if (addTblRow) {
      addTblRow.addEventListener('click', () => {
        const last = tableXs.length ? tableXs[tableXs.length - 1] : 0;
        tableXs.push(last + 1);
        renderApp(container);
      });
    }

    container.querySelectorAll('[data-table-x]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const idx = Number(inp.getAttribute('data-table-x'));
        tableXs[idx] = Number(e.target.value);
        renderApp(container);
      });
    });

    // Math Keypad Buttons
    container.querySelectorAll('[data-insert-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const token = btn.getAttribute('data-insert-key');
        const target = expressions.find((x) => x.id === focusedExprId) || expressions[0];
        if (!target) return;
        target.text += token;
        renderApp(container);
        const inp = container.querySelector(`[data-expr-input="${target.id}"]`);
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
      });
    });

    // Zoom Buttons
    container.querySelector('#glab-zoom-in').addEventListener('click', () => { zoomViewport(0.75); renderApp(container); });
    container.querySelector('#glab-zoom-out').addEventListener('click', () => { zoomViewport(1.33); renderApp(container); });
    container.querySelector('#glab-zoom-home').addEventListener('click', () => {
      viewport = { xMin: -10, xMax: 10, yMin: -6.5, yMax: 6.5 };
      pinnedPoint = null;
      renderApp(container);
    });

    // Canvas Mouse Pan, Wheel Zoom & Curve Tracing
    if (canvas) {
      canvas.addEventListener('mousedown', (e) => {
        isDragging = true;
        dragStart = {
          x: e.clientX,
          y: e.clientY,
          xMin: viewport.xMin,
          xMax: viewport.xMax,
          yMin: viewport.yMin,
          yMax: viewport.yMax
        };
      });

      window.addEventListener('mousemove', (e) => {
        if (!document.body.contains(canvas)) return;
        const rect = canvas.getBoundingClientRect();
        if (isDragging) {
          const dx = e.clientX - dragStart.x;
          const dy = e.clientY - dragStart.y;
          const spanX = dragStart.xMax - dragStart.xMin;
          const spanY = dragStart.yMax - dragStart.yMin;
          viewport.xMin = dragStart.xMin - (dx / rect.width) * spanX;
          viewport.xMax = dragStart.xMax - (dx / rect.width) * spanX;
          viewport.yMin = dragStart.yMin + (dy / rect.height) * spanY;
          viewport.yMax = dragStart.yMax + (dy / rect.height) * spanY;
          drawGraph(canvas, parseAllExpressions().items);
        } else if (
          e.clientX >= rect.left && e.clientX <= rect.right &&
          e.clientY >= rect.top && e.clientY <= rect.bottom
        ) {
          hoverScreen = { x: e.clientX - rect.left, y: e.clientY - rect.top };
          drawGraph(canvas, parseAllExpressions().items);
        }
      });

      window.addEventListener('mouseup', () => { isDragging = false; });

      canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        zoomViewport(e.deltaY > 0 ? 1.15 : 0.87);
        drawGraph(canvas, parseAllExpressions().items);
      }, { passive: false });
    }
  }

  window.GraphLab = {
    mount: function (targetOrId) {
      const container = typeof targetOrId === 'string' ? document.getElementById(targetOrId) : targetOrId;
      if (!container) return;

      if (sliderTimer) clearInterval(sliderTimer);
      renderApp(container);

      sliderTimer = setInterval(() => {
        if (!document.body.contains(container) || !container.querySelector('.glab-wrap')) {
          clearInterval(sliderTimer);
          return;
        }
        let changed = false;
        expressions.forEach((e) => {
          if (e.slider && e.slider.playing) {
            const parts = e.text.split('=');
            if (parts.length === 2) {
              const name = parts[0].trim();
              let val = parseFloat(parts[1]);
              if (isFinite(val)) {
                val += e.slider.step * e.slider.dir;
                if (val >= e.slider.max) { val = e.slider.max; e.slider.dir = -1; }
                if (val <= e.slider.min) { val = e.slider.min; e.slider.dir = 1; }
                e.text = `${name} = ${Number(val.toFixed(3))}`;
                const inp = container.querySelector(`[data-expr-input="${e.id}"]`);
                const rng = container.querySelector(`[data-range-slider="${e.id}"]`);
                if (inp) inp.value = e.text;
                if (rng) rng.value = val;
                changed = true;
              }
            }
          }
        });
        if (changed) {
          const canvas = container.querySelector('#glab-canvas');
          drawGraph(canvas, parseAllExpressions().items);
        }
      }, 60);
    }
  };
})();