// Chinese Mahjong Rummy (4-Player vs Bots | 2-Player vs Bot | 2-Player Local Pass & Play)
// Includes Family House Rule: Winds & Dragons act as Bonus Tiles (auto-expose & draw replacement)
// File: edu-games/chinese-mahjong.js

(function () {
  if (window.__vritinmumMahjongLoaded) return;
  window.__vritinmumMahjongLoaded = true;

  // =========================================================================
  // 1. 136-TILE STANDARD MAHJONG RUMMY DECK (Dots, Bamboo, Characters, Winds, Dragons)
  // =========================================================================
  const SUITS = {
    dots: {
      name: 'Dots',
      short: 'Dot',
      color: '#0284c7',
      order: 1,
      glyphs: ['🀙', '🀚', '🀛', '🀜', '🀝', '🀞', '🀟', '🀠', '🀡']
    },
    bamboo: {
      name: 'Bamboo',
      short: 'Bam',
      color: '#059669',
      order: 2,
      glyphs: ['🀐', '🀑', '🀒', '🀓', '🀔', '🀕', '🀖', '🀗', '🀘']
    },
    chars: {
      name: 'Characters',
      short: 'Char',
      color: '#dc2626',
      order: 3,
      glyphs: ['🀇', '🀈', '🀉', '🀊', '🀋', '🀌', '🀍', '🀎', '🀏']
    }
  };

  const HONORS = [
    { key: 'wind_1', suit: 'honor', rank: 1, glyph: '🀀', label: 'East', color: '#334155', order: 4 },
    { key: 'wind_2', suit: 'honor', rank: 2, glyph: '🀁', label: 'South', color: '#334155', order: 4 },
    { key: 'wind_3', suit: 'honor', rank: 3, glyph: '🀂', label: 'West', color: '#334155', order: 4 },
    { key: 'wind_4', suit: 'honor', rank: 4, glyph: '🀃', label: 'North', color: '#334155', order: 4 },
    { key: 'drag_5', suit: 'honor', rank: 5, glyph: '🀄', label: 'Red', color: '#dc2626', order: 5 },
    { key: 'drag_6', suit: 'honor', rank: 6, glyph: '🀅', label: 'Green', color: '#059669', order: 5 },
    { key: 'drag_7', suit: 'honor', rank: 7, glyph: '🀆', label: 'White', color: '#475569', order: 5 }
  ];

  function createShuffledWall() {
    const wall = [];
    let uid = 1;

    Object.entries(SUITS).forEach(([suitKey, info]) => {
      for (let rank = 1; rank <= 9; rank++) {
        for (let copy = 0; copy < 4; copy++) {
          wall.push({
            uid: uid++,
            key: `${suitKey}_${rank}`,
            suit: suitKey,
            rank,
            glyph: info.glyphs[rank - 1],
            label: `${rank} ${info.short}`,
            color: info.color,
            sortOrder: info.order * 100 + rank
          });
        }
      }
    });

    HONORS.forEach((h) => {
      for (let copy = 0; copy < 4; copy++) {
        wall.push({
          uid: uid++,
          key: h.key,
          suit: 'honor',
          rank: h.rank,
          glyph: h.glyph,
          label: h.label,
          color: h.color,
          sortOrder: h.order * 100 + h.rank
        });
      }
    });

    for (let i = wall.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [wall[i], wall[j]] = [wall[j], wall[i]];
    }
    return wall;
  }

  function sortTiles(list) {
    return [...list].sort((a, b) => a.sortOrder - b.sortOrder || a.uid - b.uid);
  }

  // =========================================================================
  // 2. MAHJONG RUMMY HAND EVALUATION (4 MELDS + 1 PAIR = HU)
  // =========================================================================
  function canFormMeldsOnly(countsMap) {
    const keys = Object.keys(countsMap).filter((k) => countsMap[k] > 0).sort();
    if (keys.length === 0) return true;

    const first = keys[0];
    const count = countsMap[first];

    // Option A: Form a Pung (3 identical tiles)
    if (count >= 3) {
      countsMap[first] -= 3;
      if (canFormMeldsOnly(countsMap)) {
        countsMap[first] += 3;
        return true;
      }
      countsMap[first] += 3;
    }

    // Option B: Form a Chow (3 consecutive numbers in same numbered suit)
    const [suit, rankStr] = first.split('_');
    const rank = Number(rankStr);
    if ((suit === 'dots' || suit === 'bamboo' || suit === 'chars') && rank <= 7) {
      const k2 = `${suit}_${rank + 1}`;
      const k3 = `${suit}_${rank + 2}`;
      if ((countsMap[k2] || 0) >= 1 && (countsMap[k3] || 0) >= 1) {
        countsMap[first] -= 1;
        countsMap[k2] -= 1;
        countsMap[k3] -= 1;
        if (canFormMeldsOnly(countsMap)) {
          countsMap[first] += 1;
          countsMap[k2] += 1;
          countsMap[k3] += 1;
          return true;
        }
        countsMap[first] += 1;
        countsMap[k2] += 1;
        countsMap[k3] += 1;
      }
    }

    return false;
  }

  function isWinningHand(concealedTiles, openMeldsCount) {
    const neededMelds = 4 - openMeldsCount;
    if (concealedTiles.length !== neededMelds * 3 + 2) return false;

    const counts = {};
    concealedTiles.forEach((t) => {
      counts[t.key] = (counts[t.key] || 0) + 1;
    });

    for (const pairKey of Object.keys(counts)) {
      if (counts[pairKey] >= 2) {
        counts[pairKey] -= 2;
        if (canFormMeldsOnly(counts)) {
          return true;
        }
        counts[pairKey] += 2;
      }
    }
    return false;
  }

  function countHeuristicMelds(concealedTiles) {
    const counts = {};
    concealedTiles.forEach((t) => {
      counts[t.key] = (counts[t.key] || 0) + 1;
    });
    let melds = 0;
    Object.keys(counts).sort().forEach((k) => {
      while (counts[k] >= 3) {
        counts[k] -= 3;
        melds++;
      }
    });
    Object.keys(counts).sort().forEach((k) => {
      const [suit, rStr] = k.split('_');
      const r = Number(rStr);
      if ((suit === 'dots' || suit === 'bamboo' || suit === 'chars') && r <= 7) {
        const k2 = `${suit}_${r + 1}`;
        const k3 = `${suit}_${r + 2}`;
        while ((counts[k] || 0) > 0 && (counts[k2] || 0) > 0 && (counts[k3] || 0) > 0) {
          counts[k]--;
          counts[k2]--;
          counts[k3]--;
          melds++;
        }
      }
    });
    return melds;
  }

  function chooseBotDiscard(hand) {
    const counts = {};
    hand.forEach((t) => {
      counts[t.key] = (counts[t.key] || 0) + 1;
    });

    let worstTile = hand[hand.length - 1];
    let lowestScore = Infinity;

    hand.forEach((t) => {
      let score = 0;
      const c = counts[t.key] || 0;
      if (c >= 3) score += 30;
      else if (c === 2) score += 14;

      if (t.suit !== 'honor') {
        if (counts[`${t.suit}_${t.rank - 1}`]) score += 9;
        if (counts[`${t.suit}_${t.rank + 1}`]) score += 9;
        if (counts[`${t.suit}_${t.rank - 2}`]) score += 4;
        if (counts[`${t.suit}_${t.rank + 2}`]) score += 4;
        if (t.rank === 1 || t.rank === 9) score -= 2;
      } else {
        if (c === 1) score -= 4;
      }

      if (score < lowestScore) {
        lowestScore = score;
        worstTile = t;
      }
    });

    return worstTile;
  }

  // =========================================================================
  // 3. STYLES
  // =========================================================================
  function injectStyles() {
    if (document.getElementById('vrit-mahjong-rummy-styles')) return;
    const style = document.createElement('style');
    style.id = 'vrit-mahjong-rummy-styles';
    style.textContent = `
      .mjr-root {
        width: 100%;
        max-width: 1140px;
        margin: 0 auto;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        color: var(--text, #f8fafc);
        user-select: none;
      }
      .mjr-topbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: var(--surface, rgba(15, 23, 42, 0.85));
        border: 1px solid var(--border, rgba(255, 255, 255, 0.2));
        border-radius: 16px;
        padding: 12px 16px;
      }
      .mjr-mode-bar {
        display: inline-flex;
        flex-wrap: wrap;
        gap: 4px;
        background: rgba(2, 6, 23, 0.55);
        border: 1px solid var(--border, rgba(255, 255, 255, 0.16));
        border-radius: 12px;
        padding: 4px;
      }
      .mjr-mode-btn {
        background: transparent;
        border: none;
        color: var(--muted, #94a3b8);
        border-radius: 8px;
        padding: 6px 11px;
        font-size: 0.78rem;
        font-weight: 800;
        cursor: pointer;
        transition: background 0.14s ease, color 0.14s ease;
      }
      .mjr-mode-btn:hover {
        color: #f8fafc;
      }
      .mjr-mode-btn.active {
        background: linear-gradient(135deg, #059669, #10b981);
        color: #fff;
        box-shadow: 0 2px 10px rgba(16, 185, 129, 0.35);
      }
      .mjr-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
      }
      .mjr-pill {
        background: var(--surface-2, rgba(30, 41, 59, 0.85));
        border: 1px solid var(--border, rgba(255, 255, 255, 0.16));
        border-radius: 10px;
        padding: 6px 11px;
        font-size: 0.8rem;
        font-weight: 800;
      }
      .mjr-btn {
        background: var(--surface-2, #1e293b);
        border: 1px solid var(--border, rgba(255, 255, 255, 0.22));
        color: var(--text, #f8fafc);
        border-radius: 10px;
        padding: 7px 12px;
        font-size: 0.8rem;
        font-weight: 800;
        cursor: pointer;
        transition: transform 0.14s ease, filter 0.14s ease;
      }
      .mjr-btn:hover:not(:disabled) {
        transform: translateY(-1px);
        filter: brightness(1.12);
      }
      .mjr-btn:disabled {
        opacity: 0.42;
        cursor: not-allowed;
      }
      .mjr-btn.bonus-on {
        background: rgba(245, 158, 11, 0.22);
        border-color: #f59e0b;
        color: #fde047;
      }
      .mjr-btn.primary {
        background: linear-gradient(135deg, #dc2626, #f59e0b);
        border: none;
        color: #fff;
      }
      .mjr-btn.call-hu {
        background: linear-gradient(135deg, #eab308, #ef4444);
        border: 2px solid #fef08a;
        color: #fff;
        animation: mjrPulse 0.7s infinite alternate;
      }
      .mjr-btn.call-claim {
        background: linear-gradient(135deg, #0284c7, #22c55e);
        border: 1px solid #86efac;
        color: #fff;
      }
      @keyframes mjrPulse {
        from { transform: scale(1); box-shadow: 0 0 8px rgba(250, 204, 21, 0.5); }
        to { transform: scale(1.06); box-shadow: 0 0 22px rgba(250, 204, 21, 0.95); }
      }

      /* FELT TABLE */
      .mjr-table {
        background: radial-gradient(circle at center, #065f46 0%, #064e3b 58%, #022c22 100%);
        border: 2px solid #10b981;
        border-radius: 22px;
        padding: 16px;
        display: grid;
        grid-template-rows: auto 1fr auto;
        gap: 12px;
        box-shadow: inset 0 0 50px rgba(0, 0, 0, 0.55);
        position: relative;
        min-height: 560px;
      }
      .mjr-seat-box {
        background: rgba(2, 20, 16, 0.62);
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 14px;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .mjr-seat-box.active-turn {
        border-color: #fde047;
        box-shadow: 0 0 18px rgba(250, 204, 21, 0.35);
      }
      .mjr-seat-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        font-size: 0.76rem;
        font-weight: 800;
        color: #a7f3d0;
      }
      .mjr-middle-row {
        display: grid;
        grid-template-columns: 165px 1fr 165px;
        gap: 12px;
        align-items: stretch;
      }
      .mjr-middle-row.two-player {
        grid-template-columns: 1fr;
      }
      @media (max-width: 820px) {
        .mjr-middle-row {
          grid-template-columns: 1fr;
        }
      }
      .mjr-river {
        background: rgba(2, 44, 34, 0.72);
        border: 1px dashed rgba(167, 243, 208, 0.32);
        border-radius: 16px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 10px;
      }
      .mjr-discard-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        align-content: flex-start;
        min-height: 150px;
        max-height: 220px;
        overflow-y: auto;
      }

      /* TILES */
      .mjr-tile {
        width: 48px;
        height: 64px;
        border-radius: 8px;
        background: linear-gradient(165deg, #fffdf9 0%, #f3ead8 85%, #e2d4b7 100%);
        border: 1.5px solid #cbd5e1;
        box-shadow: -2px 3px 0 #15803d, -3px 4px 8px rgba(0, 0, 0, 0.4);
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: transform 0.14s ease, box-shadow 0.14s ease;
        position: relative;
        flex-shrink: 0;
      }
      .mjr-tile:hover {
        transform: translateY(-7px);
        box-shadow: 0 8px 18px rgba(250, 204, 21, 0.55), -2px 3px 0 #15803d;
        z-index: 10;
      }
      .mjr-tile.just-drawn {
        margin-left: 10px;
        border-color: #38bdf8;
        box-shadow: 0 0 12px rgba(56, 189, 248, 0.65), -2px 3px 0 #0284c7;
      }
      .mjr-tile.mini {
        width: 34px;
        height: 46px;
        cursor: default;
        border-radius: 6px;
      }
      .mjr-tile.mini:hover {
        transform: none;
      }
      .mjr-tile.latest-discard {
        border: 2px solid #fde047;
        box-shadow: 0 0 14px rgba(250, 204, 21, 0.85);
      }
      .mjr-tile-back {
        width: 24px;
        height: 34px;
        border-radius: 5px;
        background: linear-gradient(145deg, #16a34a, #15803d);
        border: 1px solid #86efac;
        box-shadow: -1px 2px 0 #052e16;
      }
      .mjr-tile-back.large {
        width: 44px;
        height: 60px;
        border-radius: 8px;
      }
      .mjr-glyph {
        font-size: 2.05rem;
        line-height: 1;
        font-family: "Segoe UI Symbol", "Apple Color Emoji", "Noto Color Emoji", sans-serif;
      }
      .mjr-tile.mini .mjr-glyph {
        font-size: 1.45rem;
      }
      .mjr-sub {
        font-size: 0.54rem;
        font-weight: 900;
        text-transform: uppercase;
        margin-top: 2px;
      }
      .mjr-tile.mini .mjr-sub {
        font-size: 0.44rem;
        margin-top: 1px;
      }
      .mjr-action-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-height: 38px;
        background: rgba(15, 23, 42, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 12px;
        padding: 6px 12px;
      }
      .mjr-hand-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
        min-height: 70px;
      }
      .mjr-meld-group {
        display: inline-flex;
        gap: 2px;
        padding: 3px 5px;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(250, 204, 21, 0.4);
        border-radius: 8px;
        margin-right: 6px;
      }
      .mjr-bonus-strip {
        display: inline-flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 3px;
        padding: 2px 7px;
        background: rgba(245, 158, 11, 0.18);
        border: 1px solid rgba(251, 191, 36, 0.45);
        border-radius: 8px;
        font-size: 0.72rem;
        color: #fde047;
      }
      .mjr-modal {
        position: absolute;
        inset: 0;
        background: rgba(2, 6, 23, 0.88);
        backdrop-filter: blur(8px);
        border-radius: 22px;
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 24px;
        gap: 12px;
        z-index: 40;
      }
      .mjr-modal.open {
        display: flex;
      }
    `;
    document.head.appendChild(style);
  }

  // =========================================================================
  // 4. GAME CONTROLLER (4P Bots / 2P Bot / 2P Local Pass & Play)
  // =========================================================================
  function mountChineseMahjong(container) {
    const root = typeof container === 'string' ? document.querySelector(container) : container;
    if (!root) return;

    injectStyles();

    // Modes: '4p-bot' | '2p-bot' | '2p-local'
    let gameMode = '4p-bot';
    // Family house rule: Winds (East/South/West/North) & Dragons (Red/Green/White) auto-expose & draw a replacement tile
    let honorsAreBonus = true;

    let wall = [];
    let players = [];
    let discards = [];
    let turnSeat = 0;
    let activeViewerSeat = 0;
    let localPrivacyHidden = false;
    let phase = 'human_discard';
    let statusText = '';
    let lastDrawnUid = null;
    let pendingClaim = null;
    let botTimer = null;

    root.innerHTML = `
      <div class="mjr-root" data-game-active="true">
        <div class="mjr-topbar">
          <div>
            <div style="font-size:0.7rem; font-weight:800; color:#fde047; text-transform:uppercase; letter-spacing:0.06em;">Traditional Mahjong Rummy • 4 Melds + 1 Pair</div>
            <h2 style="margin:2px 0 0; font-size:1.15rem; font-weight:900;">🀄 Chinese Mahjong Rummy</h2>
          </div>

          <div class="mjr-mode-bar" role="group" aria-label="Game Mode">
            <button type="button" class="mjr-mode-btn active" data-mode="4p-bot">👥 4-Player (vs Bots)</button>
            <button type="button" class="mjr-mode-btn" data-mode="2p-bot">⚔️ 2-Player (vs Bot)</button>
            <button type="button" class="mjr-mode-btn" data-mode="2p-local">🤝 2-Player Local</button>
          </div>

          <div class="mjr-pills">
            <div class="mjr-pill">🧱 Wall: <span id="mjr-wall-count">83</span></div>
            <div class="mjr-pill">🏆 Melds: <span id="mjr-meld-count" style="color:#4ade80;">0 / 4</span></div>
            <div class="mjr-pill" id="mjr-turn-pill" style="color:#fde047;">Turn: South</div>
          </div>

          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="mjr-btn bonus-on" id="mjr-bonus-toggle" title="Winds (E/S/W/N) & Dragons (Red/Green/White) lay face-up as bonus tiles and draw a replacement">🌸 Winds/Dragons = Bonus: ON</button>
            <button type="button" class="mjr-btn" id="mjr-rules-btn">📖 Rules</button>
            <button type="button" class="mjr-btn" id="mjr-sort-btn">⇅ Sort</button>
            <button type="button" class="mjr-btn primary" id="mjr-new-btn">🀄 New Deal</button>
          </div>
        </div>

        <div class="mjr-table">
          <!-- TOP SEAT (NORTH) -->
          <div class="mjr-seat-box" id="mjr-seat-top">
            <div class="mjr-seat-header">
              <span id="mjr-name-top">🧭 North Bot</span>
              <div id="mjr-bonus-top" style="display:flex; gap:4px; align-items:center;"></div>
              <span id="mjr-info-top">13 Tiles</span>
            </div>
            <div id="mjr-hand-top" style="display:flex; flex-wrap:wrap; gap:4px; align-items:center;"></div>
          </div>

          <!-- MIDDLE ROW: WEST | DISCARD RIVER | EAST -->
          <div class="mjr-middle-row" id="mjr-middle-row">
            <div class="mjr-seat-box" id="mjr-seat-west">
              <div class="mjr-seat-header">
                <span>🧭 West Bot</span>
                <span id="mjr-info-west">13 Tiles</span>
              </div>
              <div id="mjr-bonus-west" style="display:flex; flex-wrap:wrap; gap:3px;"></div>
              <div id="mjr-hand-west" style="display:flex; flex-wrap:wrap; gap:3px; align-items:center;"></div>
            </div>

            <div class="mjr-river">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                <span style="font-size:0.74rem; font-weight:800; color:#a7f3d0; text-transform:uppercase;">Discard River</span>
                <span id="mjr-status" style="font-size:0.78rem; font-weight:700; color:#fde047;">Click any tile in your hand to discard</span>
              </div>
              <div class="mjr-discard-grid" id="mjr-discards"></div>
              <div class="mjr-action-bar" id="mjr-action-bar"></div>
            </div>

            <div class="mjr-seat-box" id="mjr-seat-east">
              <div class="mjr-seat-header">
                <span>🧭 East Bot</span>
                <span id="mjr-info-east">13 Tiles</span>
              </div>
              <div id="mjr-bonus-east" style="display:flex; flex-wrap:wrap; gap:3px;"></div>
              <div id="mjr-hand-east" style="display:flex; flex-wrap:wrap; gap:3px; align-items:center;"></div>
            </div>
          </div>

          <!-- BOTTOM SEAT (ACTIVE HUMAN HAND) -->
          <div class="mjr-seat-box" id="mjr-seat-bottom">
            <div class="mjr-seat-header">
              <span id="mjr-name-bottom">👤 South (Your Hand — Click a tile to discard)</span>
              <div id="mjr-bonus-bottom" style="display:flex; gap:4px; align-items:center; flex-wrap:wrap;"></div>
              <span id="mjr-info-bottom" style="color:#fde047;">14 Tiles</span>
            </div>
            <div class="mjr-hand-row" id="mjr-hand-bottom"></div>
          </div>

          <!-- END-OF-ROUND / RULES OVERLAY -->
          <div class="mjr-modal" id="mjr-modal">
            <h3 id="mjr-modal-title" style="font-size:1.55rem; font-weight:900; color:#fde047; margin:0;">🀄 Mahjong!</h3>
            <p id="mjr-modal-body" style="font-size:0.92rem; color:#e2e8f0; max-width:540px; line-height:1.55; margin:0;"></p>
            <div id="mjr-modal-win-tiles" style="display:flex; flex-wrap:wrap; justify-content:center; gap:4px; margin:6px 0;"></div>
            <div style="display:flex; gap:10px;">
              <button type="button" class="mjr-btn" id="mjr-modal-close" style="display:none;">Close</button>
              <button type="button" class="mjr-btn primary" id="mjr-modal-new">🀄 Deal Next Hand</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const modalEl = root.querySelector('#mjr-modal');
    const modalTitle = root.querySelector('#mjr-modal-title');
    const modalBody = root.querySelector('#mjr-modal-body');
    const modalWinTiles = root.querySelector('#mjr-modal-win-tiles');
    const modalCloseBtn = root.querySelector('#mjr-modal-close');
    const modalNewBtn = root.querySelector('#mjr-modal-new');

    function getSeatDefinitions() {
      if (gameMode === '4p-bot') {
        return [
          { idx: 0, name: 'South (You)', isBot: false },
          { idx: 1, name: 'East Bot', isBot: true },
          { idx: 2, name: 'North Bot', isBot: true },
          { idx: 3, name: 'West Bot', isBot: true }
        ];
      }
      if (gameMode === '2p-bot') {
        return [
          { idx: 0, name: 'South (You)', isBot: false },
          { idx: 1, name: 'North Bot', isBot: true }
        ];
      }
      return [
        { idx: 0, name: 'Player 1 (South)', isBot: false },
        { idx: 1, name: 'Player 2 (North)', isBot: false }
      ];
    }

    function nextSeatIndex(current) {
      return (current + 1) % players.length;
    }

    function isLeftNeighbor(discarderSeat, claimerSeat) {
      return nextSeatIndex(discarderSeat) === claimerSeat;
    }

    // Draws 1 playable tile for `player`, automatically exposing any Wind/Dragon tiles as Bonus tiles
    // and drawing replacement tiles until a numbered suit tile is drawn (or the wall runs out).
    function drawTileForPlayer(player) {
      const bonusRevealed = [];
      let finalTile = null;

      while (wall.length > 0) {
        const candidate = wall.pop();
        if (honorsAreBonus && candidate.suit === 'honor') {
          player.bonusTiles.push(candidate);
          bonusRevealed.push(candidate);
          continue;
        }
        finalTile = candidate;
        player.hand.push(candidate);
        break;
      }

      return { tile: finalTile, bonusRevealed };
    }

    // Replaces any Wind/Dragon tiles in a player's initial dealt hand with suited tiles
    function resolveInitialBonusTiles(player) {
      if (!honorsAreBonus) return;
      let hasHonor = true;
      while (hasHonor && wall.length > 0) {
        hasHonor = false;
        const nextHand = [];
        for (const t of player.hand) {
          if (t.suit === 'honor') {
            player.bonusTiles.push(t);
            hasHonor = true;
          } else {
            nextHand.push(t);
          }
        }
        player.hand = nextHand;
        while (player.hand.length < 13 && wall.length > 0) {
          const replacement = wall.pop();
          if (replacement.suit === 'honor') {
            player.bonusTiles.push(replacement);
          } else {
            player.hand.push(replacement);
          }
        }
      }
      player.hand = sortTiles(player.hand);
    }

    function startNewDeal() {
      clearTimeout(botTimer);
      modalEl.classList.remove('open');
      wall = createShuffledWall();
      discards = [];
      pendingClaim = null;
      lastDrawnUid = null;
      localPrivacyHidden = false;

      const defs = getSeatDefinitions();
      players = defs.map((d) => {
        const p = {
          seat: d.idx,
          name: d.name,
          isBot: d.isBot,
          hand: sortTiles(wall.splice(0, 13)),
          melds: [],
          bonusTiles: []
        };
        resolveInitialBonusTiles(p);
        return p;
      });

      // Seat 0 draws 14th starting tile
      const { tile: firstDraw, bonusRevealed } = drawTileForPlayer(players[0]);
      lastDrawnUid = firstDraw ? firstDraw.uid : null;
      turnSeat = 0;
      activeViewerSeat = 0;
      phase = 'human_discard';

      const bonusNote = bonusRevealed.length > 0
        ? ` (Bonus ${bonusRevealed.map((b) => b.label).join(', ')} → drew ${firstDraw ? firstDraw.label : ''})`
        : '';
      statusText = `${players[0].name}'s turn!${bonusNote} Click a tile to discard.`;
      render();
    }

    function evaluateHumanClaims(targetSeat, discardTile, fromSeat) {
      const p = players[targetSeat];
      const sameTiles = p.hand.filter((t) => t.key === discardTile.key);
      const canHu = isWinningHand([...p.hand, discardTile], p.melds.length);
      const canKong = sameTiles.length >= 3;
      const canPung = sameTiles.length >= 2;

      const chowOptions = [];
      if (isLeftNeighbor(fromSeat, targetSeat) && discardTile.suit !== 'honor') {
        const s = discardTile.suit;
        const r = discardTile.rank;
        const findRank = (targetRank) => p.hand.find((t) => t.suit === s && t.rank === targetRank);

        const m2 = findRank(r - 2);
        const m1 = findRank(r - 1);
        const p1 = findRank(r + 1);
        const p2 = findRank(r + 2);

        if (m2 && m1) chowOptions.push([m2, m1]);
        if (m1 && p1) chowOptions.push([m1, p1]);
        if (p1 && p2) chowOptions.push([p1, p2]);
      }

      if (canHu || canKong || canPung || chowOptions.length > 0) {
        return { targetSeat, tile: discardTile, fromSeat, canHu, canKong, canPung, chowOptions };
      }
      return null;
    }

    function finishWithWinner(seatIdx, winType, winningTile = null) {
      clearTimeout(botTimer);
      phase = 'game_over';
      localPrivacyHidden = false;
      const winner = players[seatIdx];
      const allTiles = [
        ...winner.melds.flatMap((m) => m.tiles),
        ...sortTiles(winner.hand),
        ...(winningTile ? [winningTile] : [])
      ];

      const isHumanWin = !winner.isBot;
      const bonusSummary = winner.bonusTiles.length > 0 ? ` (+${winner.bonusTiles.length} Bonus Flowers/Honors)` : '';
      modalTitle.textContent = isHumanWin
        ? `🎉 MAHJONG! ${winner.name} Won the Hand!`
        : `🀄 ${winner.name} Declared Mahjong!`;
      modalTitle.style.color = isHumanWin ? '#fde047' : '#fca5a5';
      modalBody.textContent = `${winner.name} completed 4 Melds + 1 Pair via ${winType}${bonusSummary}!`;
      modalWinTiles.innerHTML = allTiles
        .map(
          (t) => `
          <div class="mjr-tile mini" style="color:${t.color};">
            <div class="mjr-glyph">${t.glyph}</div>
            <div class="mjr-sub">${t.label}</div>
          </div>
        `
        )
        .join('');
      modalCloseBtn.style.display = 'none';
      modalNewBtn.style.display = 'inline-block';
      modalEl.classList.add('open');

      if (isHumanWin && window.PortalCoins && typeof window.PortalCoins.add === 'function') {
        window.PortalCoins.add(5, 'Mahjong Rummy Win');
      }
      render();
    }

    function finishWallDraw() {
      clearTimeout(botTimer);
      phase = 'game_over';
      localPrivacyHidden = false;
      modalTitle.textContent = '🧱 Exhaustive Draw (Wall Empty)';
      modalTitle.style.color = '#38bdf8';
      modalBody.textContent = 'All tiles in the wall were drawn with no Mahjong declared. Deal a fresh hand!';
      modalWinTiles.innerHTML = '';
      modalCloseBtn.style.display = 'none';
      modalNewBtn.style.display = 'inline-block';
      modalEl.classList.add('open');
      render();
    }

    function advanceToSeat(nextSeat) {
      if (wall.length === 0) {
        finishWallDraw();
        return;
      }

      turnSeat = nextSeat;
      const nextPlayer = players[nextSeat];
      const { tile: drawn, bonusRevealed } = drawTileForPlayer(nextPlayer);

      if (!drawn) {
        finishWallDraw();
        return;
      }

      lastDrawnUid = drawn.uid;
      const bonusLog = bonusRevealed.length > 0
        ? `🌸 Bonus ${bonusRevealed.map((b) => b.label).join('+')} → drew `
        : 'drew ';

      if (!nextPlayer.isBot) {
        phase = 'human_discard';
        if (gameMode === '2p-local' && activeViewerSeat !== nextSeat) {
          activeViewerSeat = nextSeat;
          localPrivacyHidden = true;
          statusText = `Pass device to ${nextPlayer.name}! Click "Ready" to view your tiles.`;
        } else {
          activeViewerSeat = nextSeat;
          localPrivacyHidden = false;
          statusText = isWinningHand(nextPlayer.hand, nextPlayer.melds.length)
            ? `🔥 SELF-DRAW MAHJONG AVAILABLE for ${nextPlayer.name}! Click "Declare HU" or discard.`
            : `${nextPlayer.name} ${bonusLog}${drawn.label}. Click a tile to discard.`;
        }
        render();
      } else {
        phase = 'bot_turn';
        statusText = bonusRevealed.length > 0
          ? `${nextPlayer.name} laid down Bonus ${bonusRevealed.map((b) => b.label).join(', ')} & drew a replacement...`
          : `${nextPlayer.name} is thinking...`;
        render();
        botTimer = setTimeout(() => runBotTurn(nextSeat), 620);
      }
    }

    function runBotTurn(seatIdx) {
      const bot = players[seatIdx];

      if (isWinningHand(bot.hand, bot.melds.length)) {
        finishWithWinner(seatIdx, 'Self-Draw (Zimo)');
        return;
      }

      const discardTile = chooseBotDiscard(bot.hand);
      bot.hand = sortTiles(bot.hand.filter((t) => t.uid !== discardTile.uid));
      discards.push({ tile: discardTile, fromSeat: seatIdx });

      // Check if human (seat 0) can claim this discard
      const claim = evaluateHumanClaims(0, discardTile, seatIdx);
      if (claim) {
        pendingClaim = claim;
        phase = 'human_claim';
        activeViewerSeat = 0;
        localPrivacyHidden = false;
        statusText = `${bot.name} discarded ${discardTile.label}! Claim it or Pass.`;
        render();
        return;
      }

      // Check if another bot wants to Pung (in 4-player mode)
      for (let step = 1; step < players.length; step++) {
        const otherSeat = (seatIdx + step) % players.length;
        const otherPlayer = players[otherSeat];
        if (!otherPlayer.isBot) continue;
        const matching = otherPlayer.hand.filter((t) => t.key === discardTile.key);
        if (matching.length >= 2) {
          discards.pop();
          const used = matching.slice(0, 2);
          otherPlayer.hand = sortTiles(otherPlayer.hand.filter((t) => !used.includes(t)));
          otherPlayer.melds.push({ type: 'PUNG', tiles: [...used, discardTile] });
          turnSeat = otherSeat;
          statusText = `${otherPlayer.name} called PUNG on ${discardTile.label}!`;
          render();
          botTimer = setTimeout(() => runBotTurn(otherSeat), 620);
          return;
        }
      }

      advanceToSeat(nextSeatIndex(seatIdx));
    }

    function humanDiscardTile(uid) {
      if (phase !== 'human_discard' || localPrivacyHidden) return;
      const p = players[turnSeat];
      if (!p || p.isBot) return;

      const idx = p.hand.findIndex((t) => t.uid === uid);
      if (idx === -1) return;

      const [discarded] = p.hand.splice(idx, 1);
      p.hand = sortTiles(p.hand);
      lastDrawnUid = null;
      discards.push({ tile: discarded, fromSeat: turnSeat });

      for (let step = 1; step < players.length; step++) {
        const oppSeat = (turnSeat + step) % players.length;
        const opp = players[oppSeat];

        if (opp.isBot) {
          if (isWinningHand([...opp.hand, discarded], opp.melds.length)) {
            discards.pop();
            finishWithWinner(oppSeat, `Claiming ${p.name}'s ${discarded.label}`, discarded);
            return;
          }
        } else {
          const claim = evaluateHumanClaims(oppSeat, discarded, turnSeat);
          if (claim) {
            pendingClaim = claim;
            phase = 'human_claim';
            activeViewerSeat = oppSeat;
            localPrivacyHidden = true;
            statusText = `${p.name} discarded ${discarded.label}! ${opp.name} has a claim option.`;
            render();
            return;
          }
        }
      }

      advanceToSeat(nextSeatIndex(turnSeat));
    }

    function executeHumanClaim(type, chowPair = null) {
      if (!pendingClaim || phase !== 'human_claim' || localPrivacyHidden) return;
      const { targetSeat, tile } = pendingClaim;
      const p = players[targetSeat];

      if (type === 'HU') {
        discards.pop();
        pendingClaim = null;
        finishWithWinner(targetSeat, `Claiming ${tile.label} (Ron)`, tile);
        return;
      }

      if (type === 'KONG') {
        discards.pop();
        const matches = p.hand.filter((t) => t.key === tile.key).slice(0, 3);
        p.hand = sortTiles(p.hand.filter((t) => !matches.includes(t)));
        p.melds.push({ type: 'KONG', tiles: [...matches, tile] });
        pendingClaim = null;
        const { tile: bonusDraw } = drawTileForPlayer(p);
        lastDrawnUid = bonusDraw ? bonusDraw.uid : null;
        turnSeat = targetSeat;
        activeViewerSeat = targetSeat;
        phase = 'human_discard';
        statusText = `${p.name} called KONG on ${tile.label} and drew a bonus tile! Discard 1 tile.`;
        render();
        return;
      }

      if (type === 'PUNG') {
        discards.pop();
        const matches = p.hand.filter((t) => t.key === tile.key).slice(0, 2);
        p.hand = sortTiles(p.hand.filter((t) => !matches.includes(t)));
        p.melds.push({ type: 'PUNG', tiles: [...matches, tile] });
        pendingClaim = null;
        turnSeat = targetSeat;
        activeViewerSeat = targetSeat;
        phase = 'human_discard';
        statusText = `${p.name} called PUNG on ${tile.label}! Discard 1 tile.`;
        render();
        return;
      }

      if (type === 'CHOW' && chowPair) {
        discards.pop();
        p.hand = sortTiles(p.hand.filter((t) => t.uid !== chowPair[0].uid && t.uid !== chowPair[1].uid));
        const meldTiles = sortTiles([chowPair[0], tile, chowPair[1]]);
        p.melds.push({ type: 'CHOW', tiles: meldTiles });
        pendingClaim = null;
        turnSeat = targetSeat;
        activeViewerSeat = targetSeat;
        phase = 'human_discard';
        statusText = `${p.name} called CHOW with ${tile.label}! Discard 1 tile.`;
        render();
      }
    }

    function passHumanClaim() {
      if (!pendingClaim || phase !== 'human_claim') return;
      const { fromSeat } = pendingClaim;
      pendingClaim = null;
      advanceToSeat(nextSeatIndex(fromSeat));
    }

    function renderMeldGroups(melds) {
      return melds
        .map(
          (m) => `
          <div class="mjr-meld-group" title="${m.type}">
            ${m.tiles
              .map(
                (t) => `
                <div class="mjr-tile mini" style="color:${t.color};">
                  <div class="mjr-glyph">${t.glyph}</div>
                  <div class="mjr-sub">${t.label}</div>
                </div>
              `
              )
              .join('')}
          </div>
        `
        )
        .join('');
    }

    function renderBonusBadge(bonusTiles) {
      if (!bonusTiles || bonusTiles.length === 0) return '';
      const glyphs = bonusTiles.map((b) => `<span title="${b.label}" style="font-size:1.05rem;">${b.glyph}</span>`).join('');
      return `<div class="mjr-bonus-strip">🌸 Bonus (${bonusTiles.length}): ${glyphs}</div>`;
    }

    function renderSeatPanel(seatIdx, nameEl, infoEl, bonusEl, handEl, boxEl) {
      const p = players[seatIdx];
      if (!p) return;
      boxEl.classList.toggle('active-turn', turnSeat === seatIdx && phase !== 'game_over');
      nameEl.textContent = p.isBot ? `🧭 ${p.name}` : `👤 ${p.name}`;
      infoEl.textContent = `${p.hand.length} hand • ${p.melds.length} melds`;
      if (bonusEl) bonusEl.innerHTML = renderBonusBadge(p.bonusTiles);
      const backs = Array.from({ length: p.hand.length })
        .map(() => `<div class="mjr-tile-back"></div>`)
        .join('');
      handEl.innerHTML = renderMeldGroups(p.melds) + backs;
    }

    function render() {
      root.querySelectorAll('.mjr-mode-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-mode') === gameMode);
      });

      const bonusBtn = root.querySelector('#mjr-bonus-toggle');
      if (bonusBtn) {
        bonusBtn.textContent = honorsAreBonus ? '🌸 Winds/Dragons = Bonus: ON' : '🀄 Winds/Dragons = Normal';
        bonusBtn.classList.toggle('bonus-on', honorsAreBonus);
      }

      const bottomSeatIdx = gameMode === '2p-local' ? activeViewerSeat : 0;
      const bottomPlayer = players[bottomSeatIdx];
      const totalMelds = bottomPlayer.melds.length + countHeuristicMelds(bottomPlayer.hand);

      root.querySelector('#mjr-wall-count').textContent = String(wall.length);
      root.querySelector('#mjr-meld-count').textContent = `${Math.min(4, totalMelds)} / 4`;
      root.querySelector('#mjr-turn-pill').textContent = `Turn: ${players[turnSeat].name}`;
      root.querySelector('#mjr-status').textContent = statusText;

      const middleRow = root.querySelector('#mjr-middle-row');
      const westBox = root.querySelector('#mjr-seat-west');
      const eastBox = root.querySelector('#mjr-seat-east');

      if (gameMode === '4p-bot') {
        middleRow.classList.remove('two-player');
        westBox.style.display = 'flex';
        eastBox.style.display = 'flex';
        renderSeatPanel(
          2,
          root.querySelector('#mjr-name-top'),
          root.querySelector('#mjr-info-top'),
          root.querySelector('#mjr-bonus-top'),
          root.querySelector('#mjr-hand-top'),
          root.querySelector('#mjr-seat-top')
        );
        renderSeatPanel(
          1,
          eastBox.querySelector('.mjr-seat-header span:first-child'),
          root.querySelector('#mjr-info-east'),
          root.querySelector('#mjr-bonus-east'),
          root.querySelector('#mjr-hand-east'),
          eastBox
        );
        renderSeatPanel(
          3,
          westBox.querySelector('.mjr-seat-header span:first-child'),
          root.querySelector('#mjr-info-west'),
          root.querySelector('#mjr-bonus-west'),
          root.querySelector('#mjr-hand-west'),
          westBox
        );
      } else {
        middleRow.classList.add('two-player');
        westBox.style.display = 'none';
        eastBox.style.display = 'none';
        const topSeatIdx = bottomSeatIdx === 0 ? 1 : 0;
        renderSeatPanel(
          topSeatIdx,
          root.querySelector('#mjr-name-top'),
          root.querySelector('#mjr-info-top'),
          root.querySelector('#mjr-bonus-top'),
          root.querySelector('#mjr-hand-top'),
          root.querySelector('#mjr-seat-top')
        );
      }

      // Render Discard River
      const discardsEl = root.querySelector('#mjr-discards');
      discardsEl.innerHTML = discards
        .map((d, idx) => {
          const isLatest = idx === discards.length - 1;
          const discarderName = players[d.fromSeat] ? players[d.fromSeat].name : '';
          return `
            <div class="mjr-tile mini ${isLatest ? 'latest-discard' : ''}" style="color:${d.tile.color};" title="${d.tile.label} (by ${discarderName})">
              <div class="mjr-glyph">${d.tile.glyph}</div>
              <div class="mjr-sub">${d.tile.label}</div>
            </div>
          `;
        })
        .join('');
      discardsEl.scrollTop = discardsEl.scrollHeight;

      // Render Action Bar
      const actionBar = root.querySelector('#mjr-action-bar');
      if (localPrivacyHidden && gameMode === '2p-local') {
        actionBar.innerHTML = `
          <span style="font-size:0.8rem; font-weight:800; color:#38bdf8;">🙈 Tiles hidden for local device handoff to <strong>${bottomPlayer.name}</strong></span>
          <button type="button" class="mjr-btn call-claim" id="mjr-reveal-hand-btn">👁️ I am ${bottomPlayer.name} — Reveal Hand</button>
        `;
        actionBar.querySelector('#mjr-reveal-hand-btn').addEventListener('click', () => {
          localPrivacyHidden = false;
          if (phase === 'human_claim' && pendingClaim) {
            statusText = `${bottomPlayer.name}: Claim ${pendingClaim.tile.label} or Pass!`;
          } else {
            statusText = isWinningHand(bottomPlayer.hand, bottomPlayer.melds.length)
              ? `🔥 SELF-DRAW MAHJONG AVAILABLE for ${bottomPlayer.name}! Click "Declare HU" or discard.`
              : `${bottomPlayer.name}'s turn! Click a tile in your hand to discard.`;
          }
          render();
        });
      } else if (phase === 'human_claim' && pendingClaim) {
        const { tile, canHu, canKong, canPung, chowOptions } = pendingClaim;
        let btns = `<span style="font-size:0.78rem; font-weight:800; color:#fde047;">${bottomPlayer.name}: Claim ${tile.label}?</span>`;
        if (canHu) {
          btns += `<button type="button" class="mjr-btn call-hu" data-act="HU">🏆 Declare HU (Win!)</button>`;
        }
        if (canKong) {
          btns += `<button type="button" class="mjr-btn call-claim" data-act="KONG">🀄 KONG (Quad)</button>`;
        }
        if (canPung) {
          btns += `<button type="button" class="mjr-btn call-claim" data-act="PUNG">✨ PUNG (Triplet)</button>`;
        }
        chowOptions.forEach((pair, idx) => {
          btns += `<button type="button" class="mjr-btn call-claim" data-act="CHOW" data-chow-idx="${idx}">🔗 CHOW (${pair[0].rank}-${tile.rank}-${pair[1].rank})</button>`;
        });
        btns += `<button type="button" class="mjr-btn" data-act="PASS">⏭ Pass</button>`;
        actionBar.innerHTML = btns;

        actionBar.querySelectorAll('[data-act]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const act = btn.getAttribute('data-act');
            if (act === 'PASS') passHumanClaim();
            else if (act === 'CHOW') {
              const cIdx = Number(btn.getAttribute('data-chow-idx'));
              executeHumanClaim('CHOW', chowOptions[cIdx]);
            } else {
              executeHumanClaim(act);
            }
          });
        });
      } else if (phase === 'human_discard' && turnSeat === bottomSeatIdx && isWinningHand(bottomPlayer.hand, bottomPlayer.melds.length)) {
        actionBar.innerHTML = `
          <button type="button" class="mjr-btn call-hu" id="mjr-zimo-btn">🏆 Declare Self-Draw HU (Mahjong!)</button>
        `;
        actionBar.querySelector('#mjr-zimo-btn').addEventListener('click', () => {
          finishWithWinner(bottomSeatIdx, 'Self-Draw (Zimo)');
        });
      } else {
        const counts = {};
        bottomPlayer.hand.forEach((t) => (counts[t.key] = (counts[t.key] || 0) + 1));
        const quadKey = phase === 'human_discard' && turnSeat === bottomSeatIdx
          ? Object.keys(counts).find((k) => counts[k] === 4)
          : null;

        if (quadKey) {
          actionBar.innerHTML = `
            <span style="font-size:0.78rem; color:#cbd5e1;">You hold 4 identical tiles!</span>
            <button type="button" class="mjr-btn call-claim" id="mjr-concealed-kong">🀄 Declare Concealed KONG</button>
          `;
          actionBar.querySelector('#mjr-concealed-kong').addEventListener('click', () => {
            const quadTiles = bottomPlayer.hand.filter((t) => t.key === quadKey);
            bottomPlayer.hand = sortTiles(bottomPlayer.hand.filter((t) => t.key !== quadKey));
            bottomPlayer.melds.push({ type: 'KONG', tiles: quadTiles });
            const { tile: extra } = drawTileForPlayer(bottomPlayer);
            lastDrawnUid = extra ? extra.uid : null;
            statusText = 'Concealed KONG declared! Drew replacement tile.';
            render();
          });
        } else {
          actionBar.innerHTML = honorsAreBonus
            ? `<span style="font-size:0.76rem; color:#a7f3d0;">🌸 <strong>Family Rule Active:</strong> Winds (E/S/W/N) &amp; Dragons (Red/Green/White) auto-expose &amp; draw a replacement tile!</span>`
            : `<span style="font-size:0.76rem; color:#a7f3d0;">Goal: Form <strong>4 Melds</strong> (3-of-a-kind or 3-in-a-row) + <strong>1 Pair</strong> (14 tiles total)</span>`;
        }
      }

      // Render Bottom Human Hand
      const bottomBox = root.querySelector('#mjr-seat-bottom');
      bottomBox.classList.toggle('active-turn', turnSeat === bottomSeatIdx && phase !== 'game_over');
      root.querySelector('#mjr-name-bottom').textContent = `👤 ${bottomPlayer.name} — Click a tile to discard`;
      root.querySelector('#mjr-bonus-bottom').innerHTML = renderBonusBadge(bottomPlayer.bonusTiles);
      root.querySelector('#mjr-info-bottom').textContent = `${bottomPlayer.hand.length} in hand • ${bottomPlayer.melds.length} open melds`;

      const handBottomEl = root.querySelector('#mjr-hand-bottom');
      const openMeldsHtml = renderMeldGroups(bottomPlayer.melds);

      if (localPrivacyHidden && gameMode === '2p-local') {
        const hiddenBacks = Array.from({ length: bottomPlayer.hand.length })
          .map(() => `<div class="mjr-tile-back large"></div>`)
          .join('');
        handBottomEl.innerHTML = openMeldsHtml + hiddenBacks;
      } else {
        const handTilesHtml = bottomPlayer.hand
          .map((t) => {
            const isNew = t.uid === lastDrawnUid && phase === 'human_discard' && turnSeat === bottomSeatIdx;
            return `
              <div class="mjr-tile ${isNew ? 'just-drawn' : ''}" data-uid="${t.uid}" style="color:${t.color};" title="Click to discard ${t.label}">
                <div class="mjr-glyph">${t.glyph}</div>
                <div class="mjr-sub">${t.label}</div>
              </div>
            `;
          })
          .join('');

        handBottomEl.innerHTML = openMeldsHtml + handTilesHtml;
        handBottomEl.querySelectorAll('.mjr-tile[data-uid]').forEach((el) => {
          el.addEventListener('click', () => {
            humanDiscardTile(Number(el.getAttribute('data-uid')));
          });
        });
      }
    }

    // Mode switcher buttons
    root.querySelectorAll('.mjr-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-mode');
        if (chosen && chosen !== gameMode) {
          gameMode = chosen;
          startNewDeal();
        }
      });
    });

    // Family Bonus Rule toggle
    root.querySelector('#mjr-bonus-toggle').addEventListener('click', () => {
      honorsAreBonus = !honorsAreBonus;
      startNewDeal();
    });

    // Toolbar controls
    root.querySelector('#mjr-sort-btn').addEventListener('click', () => {
      const bottomSeatIdx = gameMode === '2p-local' ? activeViewerSeat : 0;
      players[bottomSeatIdx].hand = sortTiles(players[bottomSeatIdx].hand);
      lastDrawnUid = null;
      render();
    });

    root.querySelector('#mjr-new-btn').addEventListener('click', startNewDeal);
    modalNewBtn.addEventListener('click', startNewDeal);
    modalCloseBtn.addEventListener('click', () => modalEl.classList.remove('open'));

    root.querySelector('#mjr-rules-btn').addEventListener('click', () => {
      modalTitle.textContent = '📖 Chinese Mahjong Rummy Rules';
      modalTitle.style.color = '#38bdf8';
      modalBody.innerHTML = `
        <strong>Objective:</strong> Be the first player to complete a 14-tile hand made of <strong>4 Melds + 1 Pair</strong>.<br><br>
        • <strong>🌸 Family Bonus Rule (ON):</strong> Drawing <strong>South, East, West, North, Red, Green, or White</strong> automatically places it in your Bonus Zone and draws you 1 replacement tile from the wall!<br>
        • <strong>Chow (Run):</strong> 3 consecutive tiles in the same suit (e.g., <em>4-5-6 Dots</em>). Claimed from the player to your left (or opponent in 2-Player).<br>
        • <strong>Pung (Triplet):</strong> 3 identical tiles. Can be claimed from any discard.<br>
        • <strong>Kong (Quad):</strong> 4 identical tiles + draws a replacement tile.<br>
        • <strong>Hu (Mahjong):</strong> Declare win on your own draw or by claiming a winning discard!
      `;
      modalWinTiles.innerHTML = '';
      modalNewBtn.style.display = 'none';
      modalCloseBtn.style.display = 'inline-block';
      modalEl.classList.add('open');
    });

    startNewDeal();
  }

  window.ChineseMahjong = {
    mount: mountChineseMahjong
  };

  function autoMount() {
    const target = document.querySelector('#chinese-mahjong-mount, [data-game="chinese-mahjong"]');
    if (target) mountChineseMahjong(target);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoMount);
  } else {
    autoMount();
  }
})();