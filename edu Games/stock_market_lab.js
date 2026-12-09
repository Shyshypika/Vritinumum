// Interactive Stock Market Graphing, Technical Analysis & Financial Literacy Lab (v2)
// File: edu Games/stock_market_lab.js

function mountStockMarketLab(targetOrId = document.body) {
  const container =
    typeof targetOrId === 'string'
      ? document.getElementById(targetOrId)
      : targetOrId || document.body;
  if (!container) return;

  if (window.__stockLabTimerId) {
    clearInterval(window.__stockLabTimerId);
    window.__stockLabTimerId = null;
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

  if (!document.getElementById('stock-lab-styles')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'stock-lab-styles';
    styleEl.textContent = `
      .stock-root {
        background-color: #080c14;
        color: #e2e8f0;
        font-family: 'Inter', sans-serif;
        border-radius: 12px;
        border: 1px solid #1e293b;
        overflow: hidden;
      }
      .stock-root * {
        box-sizing: border-box;
        user-select: none;
      }
      .stock-root .font-mono-tech {
        font-family: 'JetBrains Mono', monospace;
        font-variant-numeric: tabular-nums;
      }
      .stock-root .panel-bezel {
        background: linear-gradient(145deg, #111827 0%, #0b101b 100%);
        border: 1px solid #243044;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04), 0 6px 18px rgba(0, 0, 0, 0.5);
        border-radius: 10px;
      }
      .stock-root .ctrl-btn {
        background: #162032;
        border: 1px solid #334155;
        color: #cbd5e1;
        border-radius: 7px;
        transition: all 0.13s ease;
      }
      .stock-root .ctrl-btn:hover:not(:disabled) {
        border-color: #38bdf8;
        color: #ffffff;
      }
      .stock-root .ctrl-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .stock-root .ctrl-btn.active {
        background: #0284c7;
        border-color: #7dd3fc;
        color: #ffffff;
        font-weight: 700;
      }
    `;
    document.head.appendChild(styleEl);
  }

  container.innerHTML = `
<div class="stock-root flex flex-col">
  <!-- TOP HEADER -->
  <header class="bg-[#0b111e] border-b border-slate-800 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <div class="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]"></div>
      <h1 class="text-xs sm:text-sm font-extrabold tracking-wider uppercase text-slate-100">
        STOCK MARKET GRAPHING &amp; ECON LAB
      </h1>
      <span id="stk-ticker-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-700/60">
        SOLR • SolarGrid Energy
      </span>
      <span id="stk-day-badge" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
        DAY 60
      </span>
      <span id="stk-edu-xp" class="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/60">
        MASTERY: 0 / 6
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <button id="stk-play-btn" onclick="stkToggleSim()" class="ctrl-btn active px-2.5 py-1 text-[11px] font-mono-tech cursor-pointer">⏸ Pause</button>
      <button onclick="stkStepDay()" class="ctrl-btn px-2.5 py-1 text-[11px] font-mono-tech text-sky-300 cursor-pointer">⏭ +1 Day</button>
      <button onclick="stkResetLab()" class="ctrl-btn px-2.5 py-1 text-[11px] font-mono-tech text-amber-300 cursor-pointer">🔄 Reset</button>
    </div>
  </header>

  <!-- MAIN WORKSPACE -->
  <div class="p-2.5 grid grid-cols-1 xl:grid-cols-12 gap-2.5">

    <!-- LEFT COLUMN: TICKERS, MARKET REGIME & PAPER TRADING (4 cols) -->
    <div class="xl:col-span-4 flex flex-col gap-2.5">

      <!-- 1. ASSET SELECTOR & FUNDAMENTALS -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-sky-400">1. Select Asset &amp; Fundamentals</span>
          <span class="font-mono-tech text-[10px] text-slate-400">No Price Cheats</span>
        </div>
        <select id="stk-symbol-select" class="w-full bg-[#070b13] border border-slate-700 text-slate-100 text-xs rounded px-2.5 py-1.5 font-mono-tech">
          <option value="SOLR">SOLR — SolarGrid Clean Energy (Growth)</option>
          <option value="CHIP">CHIP — QuantumSilicon Foundry (Semiconductors)</option>
          <option value="HLTH">HLTH — BioGenix Therapeutics (High Beta)</option>
          <option value="INDX">INDX — Broad Market 500 ETF (Index Fund)</option>
        </select>

        <div class="bg-[#060a12] border border-slate-800 rounded p-2 font-mono-tech text-[11px] grid grid-cols-4 gap-1 text-center">
          <div>
            <div class="text-[9px] text-slate-400">P/E</div>
            <div id="stk-fund-pe" class="text-slate-100 font-bold">24.5x</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">DIV YIELD</div>
            <div id="stk-fund-div" class="text-emerald-300 font-bold">1.4%</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">BETA</div>
            <div id="stk-fund-beta" class="text-amber-300 font-bold">1.25</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">RSI (14)</div>
            <div id="stk-fund-rsi" class="text-cyan-300 font-bold">52.0</div>
          </div>
        </div>
      </section>

      <!-- 2. ORGANIC MARKET REGIME & QUARTERLY REPORTS -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-amber-400">2. Macro Environment &amp; Filings</span>
          <span id="stk-regime-badge" class="font-mono-tech text-[10px] text-emerald-300">EXPANSION CYCLE</span>
        </div>

        <div class="grid grid-cols-2 gap-1.5">
          <button id="stk-earnings-btn" onclick="stkRunQuarterlyEarnings()" class="ctrl-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold text-sky-300">📑 Quarterly Report</div>
            <div id="stk-earnings-sub" class="text-[9px] text-slate-400">Probabilistic Beat/Miss</div>
          </button>
          <button id="stk-fed-btn" onclick="stkToggleFedPolicy()" class="ctrl-btn p-2 text-left cursor-pointer">
            <div class="text-xs font-bold text-amber-300">🏦 Fed Policy: Neutral</div>
            <div class="text-[9px] text-slate-400">Toggle Tightening / Easing</div>
          </button>
        </div>

        <div id="stk-news-ticker" class="bg-[#060a12] border border-slate-800 rounded px-2 py-1.5 font-mono-tech text-[10px] text-cyan-300 leading-snug">
          📰 Market Wire: Institutional order flow balanced; RSI within normal range.
        </div>
      </section>

      <!-- 3. PORTFOLIO & ORDER EXECUTION -->
      <section class="panel-bezel p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-400">3. Virtual Portfolio ($10,000 Start)</span>
          <span id="stk-total-ret" class="font-mono-tech text-[10px] text-slate-300">+0.00% Total</span>
        </div>

        <div class="bg-[#060a12] border border-slate-800 rounded p-2 font-mono-tech text-[11px] grid grid-cols-2 gap-2">
          <div>
            <div class="text-[9px] text-slate-400">SETTLED CASH</div>
            <div id="stk-cash" class="text-slate-100 font-bold">$10,000.00</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">NET ACCOUNT VALUE</div>
            <div id="stk-networth" class="text-emerald-300 font-bold">$10,000.00</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">POSITION (<span id="stk-held-sym">SOLR</span>)</div>
            <div id="stk-shares" class="text-sky-300 font-bold">0 sh @ $0.00</div>
          </div>
          <div>
            <div class="text-[9px] text-slate-400">UNREALIZED P/L</div>
            <div id="stk-pnl" class="text-slate-300 font-bold">$0.00 (0.0%)</div>
          </div>
        </div>

        <div class="grid grid-cols-4 gap-1.5">
          <button onclick="stkTrade('buy', 1)" class="ctrl-btn py-1.5 text-[11px] font-mono-tech text-emerald-300 font-bold cursor-pointer">Buy 1</button>
          <button onclick="stkTrade('buy', 5)" class="ctrl-btn py-1.5 text-[11px] font-mono-tech text-emerald-300 font-bold cursor-pointer">Buy 5</button>
          <button onclick="stkTrade('sell', 1)" class="ctrl-btn py-1.5 text-[11px] font-mono-tech text-rose-300 font-bold cursor-pointer">Sell 1</button>
          <button onclick="stkTrade('sellAll', 0)" class="ctrl-btn py-1.5 text-[11px] font-mono-tech text-rose-300 font-bold cursor-pointer">Close All</button>
        </div>

        <!-- Recent Trade Log -->
        <div id="stk-trade-log" class="bg-[#05080f] border border-slate-800/80 rounded px-2 py-1 font-mono-tech text-[10px] text-slate-400 max-h-16 overflow-y-auto">
          No orders executed yet. Analyze SMA, RSI, and Support/Resistance before buying.
        </div>
      </section>
    </div>

    <!-- RIGHT COLUMN: MULTI-PANEL GRAPH CANVAS & FINANCIAL ACADEMY (8 cols) -->
    <div class="xl:col-span-8 flex flex-col gap-2.5">
      <div class="panel-bezel p-2 flex flex-col">
        <!-- Chart Overlays Bar -->
        <div class="flex flex-wrap items-center justify-between gap-2 px-1 pb-1.5 border-b border-slate-800">
          <div class="flex flex-wrap items-center gap-1.5">
            <button id="stk-mode-candle" onclick="stkSetChartType('candle')" class="ctrl-btn active px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">🕯️ OHLC Candles</button>
            <button id="stk-mode-line" onclick="stkSetChartType('line')" class="ctrl-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">📈 Close Line</button>
            <button id="stk-ind-sma" onclick="stkToggleIndicator('sma')" class="ctrl-btn active px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">〰️ SMA 10/25</button>
            <button id="stk-ind-bands" onclick="stkToggleIndicator('bands')" class="ctrl-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">📊 2σ Bands</button>
            <button id="stk-ind-sr" onclick="stkToggleIndicator('sr')" class="ctrl-btn active px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">📏 Support/Resist</button>
          </div>
          <div id="stk-live-price" class="font-mono-tech text-xs font-bold text-emerald-300">
            $120.00 (+0.00%)
          </div>
        </div>

        <!-- Multi-Pane Canvas (Price + Volume + RSI) -->
        <div class="relative w-full bg-[#05080f] rounded-lg mt-1.5 overflow-hidden border border-slate-800" style="aspect-ratio: 16 / 9;">
          <canvas id="stockLabCanvas" width="820" height="460" class="w-full h-full block cursor-crosshair"></canvas>
        </div>

        <!-- INTERACTIVE FINANCIAL LITERACY & GRAPHING ACADEMY -->
        <div class="mt-2 bg-[#080e1a] border border-slate-800 rounded-lg p-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-500/40 text-sky-300 font-mono-tech text-[10px] font-bold">
                MARKET &amp; GRAPHING LAB <span id="stk-lesson-num">1/6</span>
              </span>
              <span id="stk-lesson-title" class="text-xs font-bold text-slate-100">
                Reading Candlestick Charts (OHLC)
              </span>
            </div>
            <div class="flex items-center gap-1">
              <button onclick="stkChangeLesson(-1)" class="ctrl-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">← Prev</button>
              <button onclick="stkChangeLesson(1)" class="ctrl-btn px-2 py-0.5 text-[10px] font-mono-tech cursor-pointer">Next →</button>
            </div>
          </div>

          <p id="stk-lesson-body" class="text-[11px] text-slate-300 leading-relaxed mb-2">
            Each candlestick compresses one day of trading into four prices: Open, High, Low, and Close (OHLC). Green candles close higher than they open; red candles close lower. Long upper wicks signal sellers rejected higher prices.
          </p>

          <div class="bg-[#050811] border border-slate-800/90 rounded p-2 flex flex-wrap items-center justify-between gap-2">
            <span id="stk-quiz-q" class="text-[11px] font-semibold text-amber-300">
              Concept Check: What does a long upper wick on a candlestick suggest?
            </span>
            <div id="stk-quiz-opts" class="flex flex-wrap gap-1.5"></div>
          </div>
          <div id="stk-quiz-fb" class="font-mono-tech text-[10px] mt-1 text-emerald-300 hidden"></div>
        </div>
      </div>
    </div>

  </div>
</div>
`;

  const canvas = document.getElementById('stockLabCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const STOCKS = {
    SOLR: { name: 'SolarGrid Energy', start: 120, fairVal: 125, drift: 0.0008, vol: 0.021, pe: '24.5x', divRate: 0.014, beta: 1.25 },
    CHIP: { name: 'QuantumSilicon Foundry', start: 210, fairVal: 218, drift: 0.0011, vol: 0.027, pe: '34.2x', divRate: 0.006, beta: 1.45 },
    HLTH: { name: 'BioGenix Therapeutics', start: 78, fairVal: 80, drift: 0.0005, vol: 0.041, pe: '41.0x', divRate: 0.0, beta: 1.80 },
    INDX: { name: 'Broad Market 500 ETF', start: 450, fairVal: 460, drift: 0.0007, vol: 0.011, pe: '19.8x', divRate: 0.019, beta: 1.00 }
  };

  const LESSONS = [
    {
      title: 'Reading Candlestick Charts (OHLC)',
      body: 'Each candlestick compresses one day of trading into four prices: Open, High, Low, and Close (OHLC). Green candles close higher than they open; red candles close lower. Long upper wicks show that buyers pushed the price up intraday, but sellers pushed it back down before the close.',
      question: 'Concept Check: What does a long upper wick on a candlestick suggest?',
      options: ['Sellers rejected higher prices', 'Zero shares were traded', 'Guaranteed rally tomorrow'],
      answer: 0
    },
    {
      title: 'Relative Strength Index (RSI-14) & Mean Reversion',
      body: 'Look at the bottom RSI pane (0–100). When RSI climbs above 70, an asset is Overbought and prone to profit-taking pullbacks. When RSI drops below 30, it is Oversold and bargain buyers often step in.',
      question: 'Concept Check: What does an RSI reading above 70 typically warn of?',
      options: ['Overbought conditions / pullback risk', 'Company bankruptcy', 'Fixed dividend payout'],
      answer: 0
    },
    {
      title: 'Support & Resistance Price Levels',
      body: 'Toggle "Support/Resist" on the chart. Resistance (red dashed line) is a price ceiling where selling pressure repeatedly stalls rallies. Support (green dashed line) is a price floor where demand repeatedly absorbs dips.',
      question: 'Concept Check: What happens at a strong Support level?',
      options: ['Buying demand slows price drops', 'The stock is delisted', 'Volume drops to zero'],
      answer: 0
    },
    {
      title: 'Simple Moving Averages (SMA-10 vs. SMA-25)',
      body: 'Moving averages smooth short-term volatility to reveal underlying direction. Traders watch the 10-day SMA (cyan) relative to the 25-day SMA (amber) to see whether short-term momentum is accelerating or fading.',
      question: 'Concept Check: Why do analysts plot both a 10-day and 25-day SMA?',
      options: ['Compare short-term vs. medium-term trend', 'Eliminate market volatility', 'Predict exact earnings numbers'],
      answer: 0
    },
    {
      title: 'Beta, Volatility Bands & Risk Sizing',
      body: 'Beta measures how much a stock swings compared to the overall market (INDX = 1.00). HLTH has a Beta of 1.80, producing wide 2σ Volatility Bands and sharp drawdowns—requiring smaller position sizes.',
      question: 'Concept Check: If the market drops 2%, how much does a Beta 1.80 stock tend to move?',
      options: ['About -3.6% (1.8x market swing)', 'Exactly +2.0%', '0.0% (unchanged)'],
      answer: 0
    },
    {
      title: 'Dividends & Compound Total Return',
      body: 'Total return comes from two sources: price appreciation and cash dividends. Every 20 trading days in this lab, dividend-paying stocks credit cash directly to your settled balance per share held.',
      question: 'Concept Check: What are the two components of a stock’s total return?',
      options: ['Capital gains + Dividends', 'RSI + P/E Ratio', 'Open + Low price'],
      answer: 0
    }
  ];

  const state = {
    symbol: 'SOLR',
    running: true,
    chartType: 'candle',
    showSMA: true,
    showBands: false,
    showSR: true,
    dayCounter: 60,
    fedStance: 'neutral', // 'neutral' | 'hawkish' | 'dovish'
    earningsCooldown: 0,
    haltTicks: 0,
    series: {},
    fairValues: {},
    cash: 10000,
    holdings: {
      SOLR: { shares: 0, avgCost: 0 },
      CHIP: { shares: 0, avgCost: 0 },
      HLTH: { shares: 0, avgCost: 0 },
      INDX: { shares: 0, avgCost: 0 }
    },
    tradeLogs: [],
    hoverIdx: -1,
    lessonIdx: 0,
    completedLessons: new Set()
  };

  function generateInitialHistory() {
    Object.keys(STOCKS).forEach((sym) => {
      const cfg = STOCKS[sym];
      state.fairValues[sym] = cfg.fairVal;
      const arr = [];
      let price = cfg.start;
      for (let d = 1; d <= 60; d++) {
        const pullToFair = (cfg.fairVal - price) / cfg.fairVal * 0.03;
        const changePct = cfg.drift + pullToFair + (Math.random() - 0.5) * cfg.vol * 2;
        const open = price;
        const close = Math.max(5, +(open * (1 + changePct)).toFixed(2));
        const high = +(Math.max(open, close) * (1 + Math.random() * cfg.vol * 0.7)).toFixed(2);
        const low = +(Math.min(open, close) * (1 - Math.random() * cfg.vol * 0.7)).toFixed(2);
        const vol = Math.round((800 + Math.random() * 1400) * (1 + Math.abs(changePct) * 18));
        arr.push({ day: d, open, high, low, close, vol });
        price = close;
      }
      state.series[sym] = arr;
    });
  }

  function computeRSI(arr, period = 14) {
    return arr.map((_, idx) => {
      if (idx < period) return 50;
      let gains = 0;
      let losses = 0;
      for (let k = idx - period + 1; k <= idx; k++) {
        const diff = arr[k].close - arr[k - 1].close;
        if (diff >= 0) gains += diff;
        else losses -= diff;
      }
      if (losses === 0) return 100;
      const rs = gains / losses;
      return +(100 - 100 / (1 + rs)).toFixed(1);
    });
  }

  function advanceMarketDay() {
    if (state.haltTicks > 0) {
      state.haltTicks -= 1;
      document.getElementById('stk-news-ticker').textContent =
        `⏸️ SEC VOLATILITY HALT: Trading paused (${state.haltTicks} tick left) after >10% single-day swing.`;
      return;
    }

    state.dayCounter += 1;
    if (state.earningsCooldown > 0) state.earningsCooldown -= 1;

    const fedBias = state.fedStance === 'hawkish' ? -0.0014 : state.fedStance === 'dovish' ? 0.0011 : 0;

    Object.keys(STOCKS).forEach((sym) => {
      const cfg = STOCKS[sym];
      const arr = state.series[sym];
      const prev = arr[arr.length - 1];
      const rsiArr = computeRSI(arr, 14);
      const latestRsi = rsiArr[rsiArr.length - 1];

      // Organic drift of underlying intrinsic value
      state.fairValues[sym] *= 1 + cfg.drift * 0.8 + (Math.random() - 0.49) * 0.005;

      // Mean-reversion force prevents infinite artificial boosting
      const valuationGap = (state.fairValues[sym] - prev.close) / prev.close;
      const overboughtDrag = latestRsi > 72 ? -0.012 * ((latestRsi - 70) / 15) : latestRsi < 28 ? 0.012 * ((30 - latestRsi) / 15) : 0;

      let changePct =
        cfg.drift +
        fedBias * cfg.beta +
        valuationGap * 0.06 +
        overboughtDrag +
        (Math.random() - 0.5) * cfg.vol * 2;

      // Clamp extreme single-day moves and trigger circuit breaker if >10%
      if (Math.abs(changePct) > 0.105) {
        changePct = Math.sign(changePct) * 0.105;
        if (sym === state.symbol) state.haltTicks = 2;
      }

      const open = prev.close;
      const close = Math.max(4, +(open * (1 + changePct)).toFixed(2));
      const high = +(Math.max(open, close) * (1 + Math.random() * cfg.vol * 0.65)).toFixed(2);
      const low = +(Math.min(open, close) * (1 - Math.random() * cfg.vol * 0.65)).toFixed(2);
      const vol = Math.round((850 + Math.random() * 1500) * (1 + Math.abs(changePct) * 24));
      arr.push({ day: state.dayCounter, open, high, low, close, vol });
      if (arr.length > 75) arr.shift();
    });

    // Quarterly Dividend Distribution every 20 trading days
    if (state.dayCounter % 20 === 0) {
      let totalDiv = 0;
      Object.keys(state.holdings).forEach((sym) => {
        const sh = state.holdings[sym].shares;
        if (sh > 0 && STOCKS[sym].divRate > 0) {
          const quarterlyPayout = sh * getCurrentPrice(sym) * (STOCKS[sym].divRate / 4);
          totalDiv += quarterlyPayout;
        }
      });
      if (totalDiv > 0) {
        state.cash += totalDiv;
        logTrade(`DIVIDEND CREDIT: +$${totalDiv.toFixed(2)} deposited to cash`);
      }
    }

    updateUI();
  }

  function getCurrentPrice(sym = state.symbol) {
    const arr = state.series[sym];
    return arr[arr.length - 1].close;
  }

  function logTrade(msg) {
    state.tradeLogs.unshift(`Day ${state.dayCounter}: ${msg}`);
    if (state.tradeLogs.length > 8) state.tradeLogs.pop();
    const el = document.getElementById('stk-trade-log');
    el.innerHTML = state.tradeLogs.map((line) => `<div>${line}</div>`).join('');
  }

  function updateUI() {
    const sym = state.symbol;
    const cfg = STOCKS[sym];
    const arr = state.series[sym];
    const last = arr[arr.length - 1];
    const prev = arr[arr.length - 2] || last;
    const diff = last.close - prev.close;
    const pct = (diff / prev.close) * 100;

    const rsiVals = computeRSI(arr, 14);
    const curRsi = rsiVals[rsiVals.length - 1];

    document.getElementById('stk-ticker-badge').textContent = `${sym} • ${cfg.name}`;
    document.getElementById('stk-day-badge').textContent = `DAY ${state.dayCounter}`;
    document.getElementById('stk-fund-pe').textContent = cfg.pe;
    document.getElementById('stk-fund-div').textContent = `${(cfg.divRate * 100).toFixed(1)}%`;
    document.getElementById('stk-fund-beta').textContent = cfg.beta.toFixed(2);

    const rsiEl = document.getElementById('stk-fund-rsi');
    rsiEl.textContent = curRsi.toFixed(1);
    rsiEl.className = `font-bold ${curRsi >= 70 ? 'text-rose-400' : curRsi <= 30 ? 'text-emerald-300' : 'text-cyan-300'}`;

    const earnBtn = document.getElementById('stk-earnings-btn');
    const earnSub = document.getElementById('stk-earnings-sub');
    if (state.earningsCooldown > 0) {
      earnBtn.disabled = true;
      earnSub.textContent = `Next filing in ${state.earningsCooldown}d`;
    } else {
      earnBtn.disabled = false;
      earnSub.textContent = 'Probabilistic Beat/Miss';
    }

    const priceEl = document.getElementById('stk-live-price');
    priceEl.textContent = `$${last.close.toFixed(2)} (${diff >= 0 ? '+' : ''}${pct.toFixed(2)}%)`;
    priceEl.className = `font-mono-tech text-xs font-bold ${diff >= 0 ? 'text-emerald-300' : 'text-rose-400'}`;

    // Portfolio calculations
    let totalStockVal = 0;
    Object.keys(state.holdings).forEach((s) => {
      totalStockVal += state.holdings[s].shares * getCurrentPrice(s);
    });
    const netWorth = state.cash + totalStockVal;
    const totalRetPct = ((netWorth - 10000) / 10000) * 100;

    const h = state.holdings[sym];
    const posVal = h.shares * last.close;
    const costBasis = h.shares * h.avgCost;
    const pnl = posVal - costBasis;
    const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0;

    document.getElementById('stk-cash').textContent = `$${state.cash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById('stk-networth').textContent = `$${netWorth.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById('stk-total-ret').textContent = `${totalRetPct >= 0 ? '+' : ''}${totalRetPct.toFixed(2)}% Total`;
    document.getElementById('stk-held-sym').textContent = sym;
    document.getElementById('stk-shares').textContent = `${h.shares} sh @ $${h.avgCost.toFixed(2)}`;

    const pnlEl = document.getElementById('stk-pnl');
    pnlEl.textContent = `${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)} (${pnlPct.toFixed(1)}%)`;
    pnlEl.className = `font-bold ${pnl > 0 ? 'text-emerald-300' : pnl < 0 ? 'text-rose-400' : 'text-slate-300'}`;
  }

  function renderLesson() {
    const lesson = LESSONS[state.lessonIdx];
    document.getElementById('stk-lesson-num').textContent = `${state.lessonIdx + 1}/${LESSONS.length}`;
    document.getElementById('stk-lesson-title').textContent = lesson.title;
    document.getElementById('stk-lesson-body').textContent = lesson.body;
    document.getElementById('stk-quiz-q').textContent = lesson.question;

    const optsWrap = document.getElementById('stk-quiz-opts');
    const fbEl = document.getElementById('stk-quiz-fb');
    fbEl.classList.add('hidden');

    optsWrap.innerHTML = lesson.options
      .map(
        (opt, i) =>
          `<button data-qidx="${i}" class="ctrl-btn px-2 py-1 text-[10px] font-mono-tech cursor-pointer">${opt}</button>`
      )
      .join('');

    optsWrap.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = parseInt(btn.getAttribute('data-qidx'), 10);
        fbEl.classList.remove('hidden');
        if (chosen === lesson.answer) {
          state.completedLessons.add(state.lessonIdx);
          document.getElementById('stk-edu-xp').textContent = `MASTERY: ${state.completedLessons.size} / ${LESSONS.length}`;
          fbEl.textContent = '✓ Verified! Concept mastered.';
          fbEl.className = 'font-mono-tech text-[10px] mt-1 text-emerald-300 font-bold';
        } else {
          fbEl.textContent = '✗ Not quite — review the lesson note above and try again!';
          fbEl.className = 'font-mono-tech text-[10px] mt-1 text-rose-400';
        }
      });
    });
  }

  // Global Actions
  window.stkToggleSim = function() {
    state.running = !state.running;
    const btn = document.getElementById('stk-play-btn');
    btn.textContent = state.running ? '⏸ Pause' : '▶ Resume';
    btn.classList.toggle('active', state.running);
  };

  window.stkStepDay = function() {
    advanceMarketDay();
    drawChart();
  };

  window.stkResetLab = function() {
    state.cash = 10000;
    state.dayCounter = 60;
    state.earningsCooldown = 0;
    state.haltTicks = 0;
    state.fedStance = 'neutral';
    state.tradeLogs = [];
    document.getElementById('stk-trade-log').textContent = 'Portfolio reset to $10,000.00.';
    Object.keys(state.holdings).forEach((s) => {
      state.holdings[s] = { shares: 0, avgCost: 0 };
    });
    generateInitialHistory();
    updateUI();
    drawChart();
  };

  window.stkSetChartType = function(type) {
    state.chartType = type;
    document.getElementById('stk-mode-candle').classList.toggle('active', type === 'candle');
    document.getElementById('stk-mode-line').classList.toggle('active', type === 'line');
    drawChart();
  };

  window.stkToggleIndicator = function(ind) {
    if (ind === 'sma') {
      state.showSMA = !state.showSMA;
      document.getElementById('stk-ind-sma').classList.toggle('active', state.showSMA);
    } else if (ind === 'bands') {
      state.showBands = !state.showBands;
      document.getElementById('stk-ind-bands').classList.toggle('active', state.showBands);
    } else if (ind === 'sr') {
      state.showSR = !state.showSR;
      document.getElementById('stk-ind-sr').classList.toggle('active', state.showSR);
    }
    drawChart();
  };

  // Probabilistic Quarterly Earnings Report with 15-day cooldown (cannot be spammed to boost price)
  window.stkRunQuarterlyEarnings = function() {
    if (state.earningsCooldown > 0) return;
    state.earningsCooldown = 15;

    const sym = state.symbol;
    const arr = state.series[sym];
    const last = arr[arr.length - 1];
    const roll = Math.random();
    const ticker = document.getElementById('stk-news-ticker');

    let surprisePct = 0;
    if (roll < 0.42) {
      surprisePct = 0.035 + Math.random() * 0.035;
      state.fairValues[sym] *= 1 + surprisePct * 0.8;
      ticker.textContent = `📑 ${sym} Q-FILING: EPS beat consensus; guidance raised (+${(surprisePct * 100).toFixed(1)}%).`;
    } else if (roll < 0.78) {
      surprisePct = -(0.04 + Math.random() * 0.045);
      state.fairValues[sym] *= 1 + surprisePct * 0.8;
      ticker.textContent = `📉 ${sym} Q-FILING: Revenue missed estimates; margin compression (${(surprisePct * 100).toFixed(1)}%).`;
    } else {
      surprisePct = (Math.random() - 0.5) * 0.015;
      ticker.textContent = `⚖️ ${sym} Q-FILING: Results in-line with Wall Street consensus.`;
    }

    const close = Math.max(4, +(last.close * (1 + surprisePct)).toFixed(2));
    arr.push({
      day: ++state.dayCounter,
      open: last.close,
      high: Math.max(last.close, close) * 1.008,
      low: Math.min(last.close, close) * 0.992,
      close,
      vol: Math.round(last.vol * 2.3)
    });
    if (arr.length > 75) arr.shift();

    updateUI();
    drawChart();
  };

  window.stkToggleFedPolicy = function() {
    const order = ['neutral', 'hawkish', 'dovish'];
    state.fedStance = order[(order.indexOf(state.fedStance) + 1) % order.length];
    const btn = document.getElementById('stk-fed-btn');
    const regime = document.getElementById('stk-regime-badge');
    const ticker = document.getElementById('stk-news-ticker');

    if (state.fedStance === 'hawkish') {
      btn.querySelector('div').textContent = '🏦 Fed Policy: Hawkish';
      regime.textContent = 'RATE TIGHTENING';
      regime.className = 'font-mono-tech text-[10px] text-rose-400';
      ticker.textContent = '🏦 FOMC MINUTES: Higher interest rates weigh on high-Beta growth valuations.';
    } else if (state.fedStance === 'dovish') {
      btn.querySelector('div').textContent = '🏦 Fed Policy: Dovish';
      regime.textContent = 'MONETARY EASING';
      regime.className = 'font-mono-tech text-[10px] text-emerald-300';
      ticker.textContent = '🏦 FOMC MINUTES: Accommodative liquidity supports broader equity multiples.';
    } else {
      btn.querySelector('div').textContent = '🏦 Fed Policy: Neutral';
      regime.textContent = 'BALANCED CYCLE';
      regime.className = 'font-mono-tech text-[10px] text-sky-300';
      ticker.textContent = '🏦 FOMC MINUTES: Policy rate held steady; market driven by company fundamentals.';
    }
  };

  window.stkTrade = function(action, qty) {
    if (state.haltTicks > 0) return;
    const sym = state.symbol;
    const price = getCurrentPrice(sym);
    const h = state.holdings[sym];

    if (action === 'buy') {
      const cost = price * qty;
      if (state.cash >= cost) {
        const totalCost = h.shares * h.avgCost + cost;
        h.shares += qty;
        h.avgCost = totalCost / h.shares;
        state.cash -= cost;
        logTrade(`BUY ${qty} ${sym} @ $${price.toFixed(2)}`);
      }
    } else if (action === 'sell') {
      if (h.shares >= qty) {
        h.shares -= qty;
        state.cash += price * qty;
        logTrade(`SELL ${qty} ${sym} @ $${price.toFixed(2)}`);
        if (h.shares === 0) h.avgCost = 0;
      }
    } else if (action === 'sellAll') {
      if (h.shares > 0) {
        const sold = h.shares;
        state.cash += price * sold;
        h.shares = 0;
        h.avgCost = 0;
        logTrade(`CLOSE ALL (${sold} ${sym}) @ $${price.toFixed(2)}`);
      }
    }
    updateUI();
    drawChart();
  };

  window.stkChangeLesson = function(delta) {
    state.lessonIdx = (state.lessonIdx + delta + LESSONS.length) % LESSONS.length;
    renderLesson();
  };

  document.getElementById('stk-symbol-select').addEventListener('change', (e) => {
    state.symbol = e.target.value;
    updateUI();
    drawChart();
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (W / rect.width);
    const arr = state.series[state.symbol];
    const plotL = 56;
    const plotR = W - 24;
    if (mx >= plotL && mx <= plotR) {
      const ratio = (mx - plotL) / (plotR - plotL);
      state.hoverIdx = Math.min(arr.length - 1, Math.max(0, Math.floor(ratio * arr.length)));
    } else {
      state.hoverIdx = -1;
    }
    drawChart();
  });

  canvas.addEventListener('mouseleave', () => {
    state.hoverIdx = -1;
    drawChart();
  });

  function computeSMA(arr, period) {
    return arr.map((_, idx) => {
      if (idx < period - 1) return null;
      let sum = 0;
      for (let k = 0; k < period; k++) sum += arr[idx - k].close;
      return sum / period;
    });
  }

  function computeBands(arr, period = 15) {
    return arr.map((_, idx) => {
      if (idx < period - 1) return null;
      let sum = 0;
      for (let k = 0; k < period; k++) sum += arr[idx - k].close;
      const mean = sum / period;
      let sq = 0;
      for (let k = 0; k < period; k++) sq += Math.pow(arr[idx - k].close - mean, 2);
      const sd = Math.sqrt(sq / period);
      return { upper: mean + 2 * sd, lower: mean - 2 * sd };
    });
  }

  function drawChart() {
    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, 0, W, H);

    const arr = state.series[state.symbol];
    if (!arr || arr.length === 0) return;

    const plotL = 56;
    const plotR = W - 24;
    const plotT = 24;
    const priceB = 288;
    const volT = 298;
    const volB = 356;
    const rsiT = 368;
    const rsiB = 442;
    const plotW = plotR - plotL;

    let minP = Infinity;
    let maxP = -Infinity;
    let maxVol = 1;
    arr.forEach((d) => {
      if (d.low < minP) minP = d.low;
      if (d.high > maxP) maxP = d.high;
      if (d.vol > maxVol) maxVol = d.vol;
    });
    const pad = (maxP - minP) * 0.12 || 2;
    minP = Math.max(0, minP - pad);
    maxP += pad;

    const yForPrice = (p) => priceB - ((p - minP) / (maxP - minP)) * (priceB - plotT);
    const stepX = plotW / arr.length;

    // Price Gridlines
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    for (let g = 0; g <= 4; g++) {
      const pVal = minP + (g / 4) * (maxP - minP);
      const y = yForPrice(pVal);
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(plotL, y);
      ctx.lineTo(plotR, y);
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.fillText(`$${pVal.toFixed(0)}`, plotL - 8, y + 3);
    }

    // Auto Support & Resistance Levels (recent 30-day floor & ceiling)
    if (state.showSR && arr.length >= 20) {
      const recent = arr.slice(-30);
      const resist = Math.max(...recent.map((d) => d.high));
      const support = Math.min(...recent.map((d) => d.low));

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;

      const yRes = yForPrice(resist);
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.65)';
      ctx.beginPath(); ctx.moveTo(plotL, yRes); ctx.lineTo(plotR, yRes); ctx.stroke();

      const ySup = yForPrice(support);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
      ctx.beginPath(); ctx.moveTo(plotL, ySup); ctx.lineTo(plotR, ySup); ctx.stroke();
      ctx.restore();
    }

    // User Average Cost Line
    const holding = state.holdings[state.symbol];
    if (holding && holding.shares > 0 && holding.avgCost >= minP && holding.avgCost <= maxP) {
      const yAvg = yForPrice(holding.avgCost);
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(plotL, yAvg); ctx.lineTo(plotR, yAvg); ctx.stroke();
      ctx.restore();
    }

    // 2-Sigma Volatility Bands
    if (state.showBands) {
      const bands = computeBands(arr, 15);
      ctx.fillStyle = 'rgba(139, 92, 246, 0.11)';
      ctx.beginPath();
      let started = false;
      bands.forEach((b, i) => {
        if (!b) return;
        const x = plotL + (i + 0.5) * stepX;
        const y = yForPrice(b.upper);
        if (!started) { ctx.moveTo(x, y); started = true; }
        else ctx.lineTo(x, y);
      });
      for (let i = bands.length - 1; i >= 0; i--) {
        const b = bands[i];
        if (!b) continue;
        ctx.lineTo(plotL + (i + 0.5) * stepX, yForPrice(b.lower));
      }
      ctx.closePath();
      ctx.fill();
    }

    // Price Candles or Close Line
    if (state.chartType === 'candle') {
      const candleW = Math.max(3, stepX * 0.58);
      arr.forEach((d, i) => {
        const cx = plotL + (i + 0.5) * stepX;
        const isUp = d.close >= d.open;
        const col = isUp ? '#22c55e' : '#ef4444';

        ctx.strokeStyle = col;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, yForPrice(d.high));
        ctx.lineTo(cx, yForPrice(d.low));
        ctx.stroke();

        const topY = yForPrice(Math.max(d.open, d.close));
        const botY = yForPrice(Math.min(d.open, d.close));
        ctx.fillStyle = col;
        ctx.fillRect(cx - candleW * 0.5, topY, candleW, Math.max(2, botY - topY));
      });
    } else {
      const grad = ctx.createLinearGradient(0, plotT, 0, priceB);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.32)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

      ctx.beginPath();
      arr.forEach((d, i) => {
        const x = plotL + (i + 0.5) * stepX;
        const y = yForPrice(d.close);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.lineTo(plotL + (arr.length - 0.5) * stepX, priceB);
      ctx.lineTo(plotL + 0.5 * stepX, priceB);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // SMA-10 & SMA-25
    if (state.showSMA) {
      const drawLine = (vals, color) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        let active = false;
        vals.forEach((v, i) => {
          if (v === null) return;
          const x = plotL + (i + 0.5) * stepX;
          const y = yForPrice(v);
          if (!active) { ctx.moveTo(x, y); active = true; }
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      };
      drawLine(computeSMA(arr, 10), '#22d3ee');
      drawLine(computeSMA(arr, 25), '#f59e0b');
    }

    // Volume Pane
    ctx.strokeStyle = '#1e293b';
    ctx.beginPath(); ctx.moveTo(plotL, volT); ctx.lineTo(plotR, volT); ctx.stroke();

    arr.forEach((d, i) => {
      const cx = plotL + (i + 0.5) * stepX;
      const barH = (d.vol / maxVol) * (volB - volT - 4);
      ctx.fillStyle = d.close >= d.open ? 'rgba(34, 197, 94, 0.45)' : 'rgba(239, 68, 68, 0.45)';
      ctx.fillRect(cx - stepX * 0.32, volB - barH, Math.max(2, stepX * 0.64), barH);
    });

    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'left';
    ctx.fillText('VOLUME', plotL, volT + 11);

    // RSI (14) Oscillator Pane
    ctx.strokeStyle = '#1e293b';
    ctx.beginPath(); ctx.moveTo(plotL, rsiT); ctx.lineTo(plotR, rsiT); ctx.stroke();

    const yForRsi = (r) => rsiB - (r / 100) * (rsiB - rsiT);
    const y70 = yForRsi(70);
    const y30 = yForRsi(30);

    ctx.fillStyle = 'rgba(244, 63, 94, 0.08)';
    ctx.fillRect(plotL, rsiT, plotW, y70 - rsiT);
    ctx.fillStyle = 'rgba(52, 211, 153, 0.08)';
    ctx.fillRect(plotL, y30, plotW, rsiB - y30);

    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.beginPath();
    ctx.moveTo(plotL, y70); ctx.lineTo(plotR, y70);
    ctx.moveTo(plotL, y30); ctx.lineTo(plotR, y30);
    ctx.stroke();
    ctx.restore();

    const rsiVals = computeRSI(arr, 14);
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    rsiVals.forEach((r, i) => {
      const x = plotL + (i + 0.5) * stepX;
      const y = yForRsi(r);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.fillText('RSI (14) • Overbought >70 | Oversold <30', plotL, rsiT + 11);
    ctx.fillText('SMA-10 (Cyan) • SMA-25 (Amber) • Support/Resistance (Dashed)', plotL, 15);

    // Hover Crosshair & OHLC + RSI Readout
    if (state.hoverIdx >= 0 && arr[state.hoverIdx]) {
      const d = arr[state.hoverIdx];
      const rVal = rsiVals[state.hoverIdx];
      const hx = plotL + (state.hoverIdx + 0.5) * stepX;

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hx, plotT);
      ctx.lineTo(hx, rsiB);
      ctx.stroke();

      ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.fillRect(plotL + 6, plotT + 6, 390, 22);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(
        `Day ${d.day} | O:$${d.open.toFixed(2)} H:$${d.high.toFixed(2)} L:$${d.low.toFixed(2)} C:$${d.close.toFixed(2)} | RSI:${rVal}`,
        plotL + 12,
        plotT + 20
      );
    }
  }

  generateInitialHistory();
  updateUI();
  renderLesson();
  drawChart();

  window.__stockLabTimerId = setInterval(() => {
    if (!document.getElementById('stockLabCanvas')) {
      clearInterval(window.__stockLabTimerId);
      return;
    }
    if (state.running) {
      advanceMarketDay();
      drawChart();
    }
  }, 1500);
}

window.StockMarketLab = {
  mount: mountStockMarketLab
};