/**
 * Offline Arcade Lab — 30 Complete Offline Mini-Games (Fruit Merge, 2048, Block Stacker, Snake, Connect 4, Minesweeper & more)
 * File: edu-games/offline-arcade-lab.js
 * Mount: window.OfflineArcadeLab.mount(containerEl)
 */
(function () {
  if (window.__offlineArcadeLabLoaded) return;
  window.__offlineArcadeLabLoaded = true;

  // =========================================================================
  // 1. SYNTHESIZED OFFLINE AUDIO ENGINE (Zero External MP3s Required)
  // =========================================================================
  const SFX = {
    muted: false,
    ctx: null,
    get() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    },
    play(freq, dur = 0.1, type = 'triangle', vol = 0.12, delay = 0) {
      try {
        const c = this.get();
        if (!c) return;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, c.currentTime + delay);
        g.gain.setValueAtTime(0.001, c.currentTime + delay);
        g.gain.exponentialRampToValueAtTime(vol, c.currentTime + delay + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
        o.connect(g);
        g.connect(c.destination);
        o.start(c.currentTime + delay);
        o.stop(c.currentTime + delay + dur + 0.02);
      } catch (e) {}
    },
    pop(n = 1) { this.play(Math.min(1080, 380 + n * 55), 0.1, 'triangle', 0.13); },
    merge(tier = 1) {
      this.play(320 + tier * 65, 0.12, 'sine', 0.15, 0);
      this.play(480 + tier * 80, 0.16, 'triangle', 0.15, 0.05);
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.play(f, 0.22, 'triangle', 0.14, i * 0.07));
    },
    lose() {
      this.play(190, 0.18, 'sawtooth', 0.11, 0);
      this.play(135, 0.24, 'sawtooth', 0.11, 0.1);
    }
  };

  // =========================================================================
  // 2. PERSISTENT ARCADE STATS & STYLES
  // =========================================================================
  const STORE_KEY = 'vrit_offline_arcade_v1';
  let saveState = { xp: 0, bests: {}, played: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY));
    if (raw && typeof raw === 'object') saveState = { ...saveState, ...raw };
  } catch (e) {}

  function persistState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(saveState)); } catch (e) {}
  }

  function injectArcadeStyles() {
    if (document.getElementById('oal-styles')) return;
    const st = document.createElement('style');
    st.id = 'oal-styles';
    st.textContent = `
      .oal-root {
        font-family: 'Inter', system-ui, -apple-system, sans-serif;
        color: #f8fafc;
        background: rgba(10, 15, 29, 0.86);
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 22px;
        padding: 18px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        box-sizing: border-box;
      }
      .oal-topbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-bottom: 12px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      }
      .oal-chip {
        background: rgba(30, 41, 59, 0.8);
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 999px;
        padding: 5px 12px;
        font-size: 0.76rem;
        font-weight: 800;
        color: #e2e8f0;
      }
      .oal-btn {
        background: rgba(30, 41, 59, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #f8fafc;
        border-radius: 10px;
        padding: 6px 12px;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.14s ease, background 0.14s ease, border-color 0.14s ease;
      }
      .oal-btn:hover { background: rgba(51, 65, 85, 0.95); border-color: rgba(255, 255, 255, 0.42); transform: translateY(-1px); }
      .oal-btn.primary { background: linear-gradient(135deg, #0284c7, #6366f1); border-color: rgba(255,255,255,0.35); color: #fff; }
      .oal-btn.active { background: #38bdf8; color: #090d16; border-color: #38bdf8; font-weight: 800; }

      .oal-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
      }
      .oal-search {
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 10px;
        padding: 6px 11px;
        color: #fff;
        font-size: 0.8rem;
        outline: none;
        min-width: 185px;
      }
      .oal-catalog {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
        gap: 10px;
        max-height: 540px;
        overflow-y: auto;
        padding-right: 4px;
      }
      .oal-game-tile {
        background: rgba(15, 23, 42, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 14px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 8px;
        cursor: pointer;
        text-align: left;
        transition: transform 0.16s ease, border-color 0.16s ease, background 0.16s ease;
      }
      .oal-game-tile:hover {
        transform: translateY(-2px);
        border-color: #38bdf8;
        background: rgba(30, 41, 59, 0.88);
      }
      .oal-stage-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        background: rgba(7, 11, 22, 0.78);
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 18px;
        padding: 14px;
      }
      .oal-stage-hdr {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
      }
      .oal-canvas {
        background: #060a14;
        border: 1.5px solid rgba(255, 255, 255, 0.22);
        border-radius: 14px;
        max-width: 100%;
        touch-action: none;
        display: block;
      }
      .oal-grid-board {
        display: grid;
        gap: 6px;
        background: rgba(15, 23, 42, 0.9);
        padding: 10px;
        border-radius: 14px;
        border: 1px solid rgba(255, 255, 255, 0.18);
      }
      .oal-cell {
        display: grid;
        place-items: center;
        border-radius: 10px;
        font-weight: 900;
        cursor: pointer;
        user-select: none;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(30, 41, 59, 0.75);
        color: #fff;
        transition: transform 0.1s ease, background 0.12s ease;
      }
      .oal-cell:hover { background: rgba(51, 65, 85, 0.95); }
      .oal-dpad {
        display: none;
        gap: 6px;
        margin-top: 4px;
      }
      @media (max-width: 720px) {
        .oal-dpad { display: flex; }
      }
    `;
    document.head.appendChild(st);
  }

  // =========================================================================
  // 3. ALL 30 OFFLINE GAME ENGINES
  // =========================================================================
  const GAMES_CATALOG = [
    // --- MERGE & PUZZLE (1-6) ---
    {
      id: 'fruit_merge',
      num: 1,
      title: 'Fruit Merge (Suika)',
      cat: 'Merge & Puzzle',
      icon: '🍉',
      desc: 'Drop & collide matching fruits to evolve all the way to Watermelon!',
      mount(host, ctrl) {
        const FRUITS = [
          { name: 'Cherry', emoji: '🍒', r: 15, color: '#fb7185', pts: 4 },
          { name: 'Strawberry', emoji: '🍓', r: 20, color: '#f43f5e', pts: 8 },
          { name: 'Grape', emoji: '🍇', r: 25, color: '#a855f7', pts: 16 },
          { name: 'Orange', emoji: '🍊', r: 31, color: '#fb923c', pts: 32 },
          { name: 'Apple', emoji: '🍎', r: 37, color: '#ef4444', pts: 64 },
          { name: 'Pear', emoji: '🍐', r: 44, color: '#a3e635', pts: 128 },
          { name: 'Peach', emoji: '🍑', r: 51, color: '#f9a8d4', pts: 256 },
          { name: 'Pineapple', emoji: '🍍', r: 59, color: '#facc15', pts: 512 },
          { name: 'Melon', emoji: '🍈', r: 68, color: '#4ade80', pts: 1024 },
          { name: 'Watermelon', emoji: '🍉', r: 78, color: '#10b981', pts: 2500 }
        ];
        const W = 340, H = 440, DANGER_Y = 78;
        host.innerHTML = `
          <div style="display:flex; gap:10px; align-items:center; font-size:0.8rem; font-weight:800;">
            <span id="fm-score">Score: 0</span>
            <span id="fm-next">Next: 🍒</span>
            <button class="oal-btn" id="fm-reset">↺ Restart</button>
          </div>
          <canvas class="oal-canvas" id="fm-cv" width="${W}" height="${H}"></canvas>
          <div style="font-size:0.74rem; color:#94a3b8;">Move mouse/finger to aim • Click/Tap to drop fruit • Keep below red dashed line!</div>
        `;
        const cv = host.querySelector('#fm-cv');
        const ctx = cv.getContext('2d');
        const scoreEl = host.querySelector('#fm-score');
        const nextEl = host.querySelector('#fm-next');

        let balls = [];
        let score = 0;
        let aimX = W / 2;
        let curTier = 0;
        let nextTier = 1;
        let dropCooldown = 0;
        let gameOver = false;
        let dangerFrames = 0;

        function reset() {
          balls = [];
          score = 0;
          curTier = Math.floor(Math.random() * 3);
          nextTier = Math.floor(Math.random() * 4);
          gameOver = false;
          dangerFrames = 0;
          scoreEl.textContent = 'Score: 0';
          nextEl.textContent = `Next: ${FRUITS[nextTier].emoji}`;
        }
        reset();
        host.querySelector('#fm-reset').onclick = reset;

        function spawnFruit() {
          if (gameOver || dropCooldown > 0) return;
          const f = FRUITS[curTier];
          const clampedX = Math.max(f.r + 6, Math.min(W - f.r - 6, aimX));
          balls.push({ x: clampedX, y: 42, vx: (Math.random() - 0.5) * 0.4, vy: 1.5, tier: curTier, r: f.r, age: 0 });
          SFX.pop(curTier + 1);
          curTier = nextTier;
          nextTier = Math.floor(Math.random() * 4);
          nextEl.textContent = `Next: ${FRUITS[nextTier].emoji}`;
          dropCooldown = 18;
        }

        cv.addEventListener('pointermove', (e) => {
          const rect = cv.getBoundingClientRect();
          aimX = ((e.clientX - rect.left) / rect.width) * W;
        });
        cv.addEventListener('pointerdown', (e) => {
          const rect = cv.getBoundingClientRect();
          aimX = ((e.clientX - rect.left) / rect.width) * W;
          spawnFruit();
        });

        function step() {
          if (dropCooldown > 0) dropCooldown--;

          if (!gameOver) {
            for (let sub = 0; sub < 3; sub++) {
              for (let i = 0; i < balls.length; i++) {
                const b = balls[i];
                b.age++;
                b.vy += 0.16;
                b.vx *= 0.992;
                b.vy *= 0.995;
                b.x += b.vx;
                b.y += b.vy;

                if (b.x - b.r < 0) { b.x = b.r; b.vx *= -0.35; }
                if (b.x + b.r > W) { b.x = W - b.r; b.vx *= -0.35; }
                if (b.y + b.r > H) {
                  b.y = H - b.r;
                  b.vy *= -0.22;
                  b.vx *= 0.92;
                }
              }

              let mergedPair = null;
              for (let i = 0; i < balls.length; i++) {
                for (let j = i + 1; j < balls.length; j++) {
                  const a = balls[i], b = balls[j];
                  const dx = b.x - a.x, dy = b.y - a.y;
                  const dist = Math.hypot(dx, dy);
                  const minDist = a.r + b.r;
                  if (dist < minDist && dist > 0.001) {
                    if (a.tier === b.tier && a.tier < FRUITS.length - 1 && !mergedPair) {
                      mergedPair = [i, j];
                    } else {
                      const overlap = (minDist - dist) * 0.5;
                      const nx = dx / dist, ny = dy / dist;
                      a.x -= nx * overlap; a.y -= ny * overlap;
                      b.x += nx * overlap; b.y += ny * overlap;
                      const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
                      const velAlongNormal = rvx * nx + rvy * ny;
                      if (velAlongNormal < 0) {
                        const imp = -1.15 * velAlongNormal * 0.5;
                        a.vx -= imp * nx; a.vy -= imp * ny;
                        b.vx += imp * nx; b.vy += imp * ny;
                      }
                    }
                  }
                }
              }

              if (mergedPair) {
                const [i, j] = mergedPair;
                const a = balls[i], b = balls[j];
                const newTier = a.tier + 1;
                const nf = FRUITS[newTier];
                const mx = (a.x + b.x) * 0.5;
                const my = (a.y + b.y) * 0.5;
                balls.splice(j, 1);
                balls.splice(i, 1);
                balls.push({ x: mx, y: my, vx: 0, vy: -1.2, tier: newTier, r: nf.r, age: 0 });
                score += nf.pts;
                scoreEl.textContent = `Score: ${score}`;
                ctrl.reportScore(score, 8);
                SFX.merge(newTier);
              }
            }

            const aboveLine = balls.some((b) => b.age > 95 && b.y - b.r < DANGER_Y);
            if (aboveLine) {
              dangerFrames++;
              if (dangerFrames > 90) {
                gameOver = true;
                SFX.lose();
              }
            } else {
              dangerFrames = Math.max(0, dangerFrames - 2);
            }
          }

          ctx.clearRect(0, 0, W, H);
          ctx.save();
          ctx.strokeStyle = dangerFrames > 0 ? '#ef4444' : 'rgba(248, 113, 113, 0.35)';
          ctx.lineWidth = 2;
          ctx.setLineDash([7, 6]);
          ctx.beginPath();
          ctx.moveTo(0, DANGER_Y);
          ctx.lineTo(W, DANGER_Y);
          ctx.stroke();
          ctx.restore();

          if (!gameOver && dropCooldown === 0) {
            const hf = FRUITS[curTier];
            const gx = Math.max(hf.r + 6, Math.min(W - hf.r - 6, aimX));
            ctx.strokeStyle = 'rgba(255,255,255,0.16)';
            ctx.beginPath();
            ctx.moveTo(gx, 42);
            ctx.lineTo(gx, H);
            ctx.stroke();

            ctx.fillStyle = hf.color;
            ctx.beginPath();
            ctx.arc(gx, 42, hf.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = `${Math.round(hf.r * 1.15)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(hf.emoji, gx, 43);
          }

          balls.forEach((b) => {
            const f = FRUITS[b.tier];
            ctx.fillStyle = f.color;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.35)';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.font = `${Math.round(b.r * 1.18)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(f.emoji, b.x, b.y + 1);
          });

          if (gameOver) {
            ctx.fillStyle = 'rgba(5, 8, 18, 0.8)';
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#fff';
            ctx.font = '800 24px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Basket Overflow!', W / 2, H / 2 - 14);
            ctx.font = '700 16px sans-serif';
            ctx.fillStyle = '#38bdf8';
            ctx.fillText(`Final Score: ${score}`, W / 2, H / 2 + 16);
          }

          ctrl.raf = requestAnimationFrame(step);
        }
        ctrl.raf = requestAnimationFrame(step);
      }
    },
    {
      id: 'game_2048',
      num: 2,
      title: '2048 Neon Slide',
      cat: 'Merge & Puzzle',
      icon: '🔢',
      desc: 'Combine matching number tiles using Arrow Keys or buttons to reach 2048.',
      mount(host, ctrl) {
        let grid = Array(16).fill(0);
        let score = 0;
        const COLORS = {
          0: '#1e293b', 2: '#334155', 4: '#475569', 8: '#0284c7',
          16: '#2563eb', 32: '#7c3aed', 64: '#c026d3', 128: '#e11d48',
          256: '#ea580c', 512: '#d97706', 1024: '#16a34a', 2048: '#eab308'
        };

        function addTile() {
          const empty = grid.map((v, i) => (v === 0 ? i : -1)).filter((i) => i !== -1);
          if (empty.length) grid[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < 0.9 ? 2 : 4;
        }

        function slideRow(row) {
          let arr = row.filter((v) => v !== 0);
          for (let i = 0; i < arr.length - 1; i++) {
            if (arr[i] === arr[i + 1]) {
              arr[i] *= 2;
              score += arr[i];
              arr[i + 1] = 0;
            }
          }
          arr = arr.filter((v) => v !== 0);
          while (arr.length < 4) arr.push(0);
          return arr;
        }

        function move(dir) {
          const prev = grid.join(',');
          for (let i = 0; i < 4; i++) {
            let line = [];
            for (let j = 0; j < 4; j++) {
              const idx = dir === 'L' ? i * 4 + j : dir === 'R' ? i * 4 + (3 - j) : dir === 'U' ? j * 4 + i : (3 - j) * 4 + i;
              line.push(grid[idx]);
            }
            const merged = slideRow(line);
            for (let j = 0; j < 4; j++) {
              const idx = dir === 'L' ? i * 4 + j : dir === 'R' ? i * 4 + (3 - j) : dir === 'U' ? j * 4 + i : (3 - j) * 4 + i;
              grid[idx] = merged[j];
            }
          }
          if (grid.join(',') !== prev) {
            addTile();
            SFX.pop(2);
            ctrl.reportScore(score, 4);
            render();
          }
        }

        function reset() {
          grid = Array(16).fill(0);
          score = 0;
          addTile();
          addTile();
          render();
        }

        function render() {
          host.innerHTML = `
            <div style="display:flex; gap:12px; align-items:center; font-weight:800; font-size:0.85rem;">
              <span>Score: ${score}</span>
              <button class="oal-btn" id="g2048-rst">↺ New Board</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(4, 62px);">
              ${grid.map((v) => `<div class="oal-cell" style="width:62px; height:62px; font-size:1.15rem; background:${COLORS[v] || '#10b981'};">${v || ''}</div>`).join('')}
            </div>
            <div style="display:flex; gap:6px;">
              <button class="oal-btn" data-m="L">◀</button>
              <button class="oal-btn" data-m="U">▲</button>
              <button class="oal-btn" data-m="D">▼</button>
              <button class="oal-btn" data-m="R">▶</button>
            </div>
          `;
          host.querySelector('#g2048-rst').onclick = reset;
          host.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => move(b.dataset.m)));
        }

        ctrl.onKey = (e) => {
          if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
          if (e.key === 'ArrowLeft') move('L');
          if (e.key === 'ArrowRight') move('R');
          if (e.key === 'ArrowUp') move('U');
          if (e.key === 'ArrowDown') move('D');
        };
        reset();
      }
    },
    {
      id: 'block_stacker',
      num: 3,
      title: 'Block Stacker (Tetris)',
      cat: 'Merge & Puzzle',
      icon: '🧱',
      desc: 'Rotate and clear horizontal lines of falling tetromino blocks.',
      mount(host, ctrl) {
        const COLS = 10, ROWS = 18, SZ = 20;
        const SHAPES = [
          [[1, 1, 1, 1]],
          [[1, 1], [1, 1]],
          [[0, 1, 0], [1, 1, 1]],
          [[1, 0, 0], [1, 1, 1]],
          [[0, 0, 1], [1, 1, 1]],
          [[1, 1, 0], [0, 1, 1]],
          [[0, 1, 1], [1, 1, 0]]
        ];
        const PAL = ['#38bdf8', '#facc15', '#a855f7', '#fb923c', '#3b82f6', '#ef4444', '#22c55e'];
        host.innerHTML = `
          <div style="display:flex; gap:12px; align-items:center; font-weight:800; font-size:0.82rem;">
            <span id="tet-sc">Score: 0</span>
            <button class="oal-btn" id="tet-rst">↺ Reset</button>
          </div>
          <canvas class="oal-canvas" id="tet-cv" width="${COLS * SZ}" height="${ROWS * SZ}"></canvas>
          <div style="display:flex; gap:6px;">
            <button class="oal-btn" id="tet-l">◀</button>
            <button class="oal-btn" id="tet-rot">↻ Rotate</button>
            <button class="oal-btn" id="tet-r">▶</button>
            <button class="oal-btn" id="tet-d">▼ Drop</button>
          </div>
        `;
        const cv = host.querySelector('#tet-cv');
        const ctx = cv.getContext('2d');
        const scEl = host.querySelector('#tet-sc');

        let board, cur, score, over, tick = 0;

        function newPiece() {
          const idx = Math.floor(Math.random() * SHAPES.length);
          cur = { m: SHAPES[idx].map((r) => [...r]), c: PAL[idx], x: 3, y: 0 };
          if (collide(cur.m, cur.x, cur.y)) { over = true; SFX.lose(); }
        }

        function collide(m, ox, oy) {
          for (let y = 0; y < m.length; y++) {
            for (let x = 0; x < m[y].length; x++) {
              if (!m[y][x]) continue;
              const nx = ox + x, ny = oy + y;
              if (nx < 0 || nx >= COLS || ny >= ROWS || (ny >= 0 && board[ny][nx])) return true;
            }
          }
          return false;
        }

        function rotate() {
          if (over) return;
          const rot = cur.m[0].map((_, i) => cur.m.map((r) => r[i]).reverse());
          if (!collide(rot, cur.x, cur.y)) { cur.m = rot; SFX.pop(1); }
        }

        function lock() {
          cur.m.forEach((r, y) => r.forEach((v, x) => { if (v && cur.y + y >= 0) board[cur.y + y][cur.x + x] = cur.c; }));
          let lines = 0;
          for (let y = ROWS - 1; y >= 0; y--) {
            if (board[y].every(Boolean)) {
              board.splice(y, 1);
              board.unshift(Array(COLS).fill(null));
              lines++;
              y++;
            }
          }
          if (lines) {
            score += lines * 100 * lines;
            scEl.textContent = `Score: ${score}`;
            ctrl.reportScore(score, 15);
            SFX.merge(lines + 1);
          }
          newPiece();
        }

        function drop() {
          if (over) return;
          if (!collide(cur.m, cur.x, cur.y + 1)) cur.y++;
          else lock();
        }

        function reset() {
          board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
          score = 0;
          over = false;
          scEl.textContent = 'Score: 0';
          newPiece();
        }
        reset();

        host.querySelector('#tet-rst').onclick = reset;
        host.querySelector('#tet-l').onclick = () => { if (!over && !collide(cur.m, cur.x - 1, cur.y)) cur.x--; };
        host.querySelector('#tet-r').onclick = () => { if (!over && !collide(cur.m, cur.x + 1, cur.y)) cur.x++; };
        host.querySelector('#tet-rot').onclick = rotate;
        host.querySelector('#tet-d').onclick = drop;

        ctrl.onKey = (e) => {
          if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
          if (e.key === 'ArrowLeft' && !collide(cur.m, cur.x - 1, cur.y)) cur.x--;
          if (e.key === 'ArrowRight' && !collide(cur.m, cur.x + 1, cur.y)) cur.x++;
          if (e.key === 'ArrowUp') rotate();
          if (e.key === 'ArrowDown') drop();
        };

        function loop() {
          tick++;
          if (!over && tick % 26 === 0) drop();
          ctx.clearRect(0, 0, cv.width, cv.height);
          board.forEach((r, y) => r.forEach((c, x) => {
            if (c) { ctx.fillStyle = c; ctx.fillRect(x * SZ + 1, y * SZ + 1, SZ - 2, SZ - 2); }
          }));
          if (cur) {
            ctx.fillStyle = cur.c;
            cur.m.forEach((r, y) => r.forEach((v, x) => {
              if (v) ctx.fillRect((cur.x + x) * SZ + 1, (cur.y + y) * SZ + 1, SZ - 2, SZ - 2);
            }));
          }
          if (over) {
            ctx.fillStyle = 'rgba(0,0,0,0.75)';
            ctx.fillRect(0, 0, cv.width, cv.height);
            ctx.fillStyle = '#fff';
            ctx.font = '800 18px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Stack Full!', cv.width / 2, cv.height / 2);
          }
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },
    {
      id: 'gem_match',
      num: 4,
      title: 'Gem Match-3',
      cat: 'Merge & Puzzle',
      icon: '💎',
      desc: 'Swap adjacent crystals to match 3 or more in a row.',
      mount(host, ctrl) {
        const GEMS = ['💎', '🔥', '🍀', '⚡', '🔮', '🌟'];
        const N = 6;
        let board = [], sel = null, score = 0;

        function randGem() { return GEMS[Math.floor(Math.random() * GEMS.length)]; }

        function clearMatches() {
          let hit = new Set();
          for (let r = 0; r < N; r++) {
            for (let c = 0; c < N - 2; c++) {
              const g = board[r * N + c];
              if (g && g === board[r * N + c + 1] && g === board[r * N + c + 2]) {
                hit.add(r * N + c); hit.add(r * N + c + 1); hit.add(r * N + c + 2);
              }
            }
          }
          for (let c = 0; c < N; c++) {
            for (let r = 0; r < N - 2; r++) {
              const g = board[r * N + c];
              if (g && g === board[(r + 1) * N + c] && g === board[(r + 2) * N + c]) {
                hit.add(r * N + c); hit.add((r + 1) * N + c); hit.add((r + 2) * N + c);
              }
            }
          }
          if (hit.size > 0) {
            score += hit.size * 15;
            ctrl.reportScore(score, 6);
            SFX.merge(2);
            hit.forEach((i) => (board[i] = null));
            for (let c = 0; c < N; c++) {
              let col = [];
              for (let r = N - 1; r >= 0; r--) if (board[r * N + c]) col.push(board[r * N + c]);
              while (col.length < N) col.push(randGem());
              for (let r = N - 1; r >= 0; r--) board[r * N + c] = col[N - 1 - r];
            }
            clearMatches();
          }
        }

        function init() {
          board = Array.from({ length: N * N }, randGem);
          score = 0;
          sel = null;
          clearMatches();
          score = 0;
          render();
        }

        function clickCell(i) {
          if (sel === null) { sel = i; render(); return; }
          const r1 = Math.floor(sel / N), c1 = sel % N;
          const r2 = Math.floor(i / N), c2 = i % N;
          if (Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1) {
            [board[sel], board[i]] = [board[i], board[sel]];
            const prevScore = score;
            clearMatches();
            if (score === prevScore) [board[sel], board[i]] = [board[i], board[sel]];
          }
          sel = null;
          render();
        }

        function render() {
          host.innerHTML = `
            <div style="display:flex; gap:12px; align-items:center; font-weight:800; font-size:0.84rem;">
              <span>Score: ${score}</span>
              <button class="oal-btn" id="gm-rst">↺ Shuffle</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(${N}, 42px);">
              ${board.map((g, i) => `<button class="oal-cell" data-i="${i}" style="width:42px; height:42px; font-size:1.25rem; ${sel === i ? 'border-color:#38bdf8; transform:scale(1.08);' : ''}">${g}</button>`).join('')}
            </div>
          `;
          host.querySelector('#gm-rst').onclick = init;
          host.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => clickCell(Number(b.dataset.i))));
        }
        init();
      }
    },
    {
      id: 'lights_out',
      num: 5,
      title: 'Lights Out Grid',
      cat: 'Merge & Puzzle',
      icon: '💡',
      desc: 'Toggling a tile flips its neighbors. Turn every single light off!',
      mount(host, ctrl) {
        let grid = Array(25).fill(false), moves = 0;
        function toggle(idx, silent = false) {
          const r = Math.floor(idx / 5), c = idx % 5;
          [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([nr, nc]) => {
            if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) grid[nr * 5 + nc] = !grid[nr * 5 + nc];
          });
          if (!silent) {
            moves++;
            SFX.pop(2);
            if (grid.every((v) => !v)) {
              SFX.win();
              ctrl.reportScore(Math.max(100, 500 - moves * 15), 25);
            }
            render();
          }
        }
        function reset() {
          grid = Array(25).fill(false);
          moves = 0;
          for (let i = 0; i < 9; i++) toggle(Math.floor(Math.random() * 25), true);
          if (grid.every((v) => !v)) toggle(12, true);
          render();
        }
        function render() {
          const solved = grid.every((v) => !v);
          host.innerHTML = `
            <div style="display:flex; gap:12px; align-items:center; font-weight:800; font-size:0.84rem;">
              <span>${solved ? `🎉 Solved in ${moves} moves!` : `Moves: ${moves}`}</span>
              <button class="oal-btn" id="lo-rst">↺ New Puzzle</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(5, 46px);">
              ${grid.map((on, i) => `<button class="oal-cell" data-i="${i}" style="width:46px; height:46px; background:${on ? '#facc15' : '#0f172a'}; color:${on ? '#090d16' : '#475569'};">${on ? '💡' : '•'}</button>`).join('')}
            </div>
          `;
          host.querySelector('#lo-rst').onclick = reset;
          host.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => toggle(Number(b.dataset.i))));
        }
        reset();
      }
    },
    {
      id: 'sliding_15',
      num: 6,
      title: '15-Tile Slider',
      cat: 'Merge & Puzzle',
      icon: '🧩',
      desc: 'Slide numbered tiles into 1–15 order using the empty space.',
      mount(host, ctrl) {
        let tiles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0], moves = 0;
        function shuffle() {
          tiles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
          moves = 0;
          for (let k = 0; k < 120; k++) {
            const z = tiles.indexOf(0);
            const r = Math.floor(z / 4), c = z % 4;
            const adj = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
              .filter(([nr, nc]) => nr >= 0 && nr < 4 && nc >= 0 && nc < 4)
              .map(([nr, nc]) => nr * 4 + nc);
            const pick = adj[Math.floor(Math.random() * adj.length)];
            [tiles[z], tiles[pick]] = [tiles[pick], tiles[z]];
          }
          render();
        }
        function tap(i) {
          const z = tiles.indexOf(0);
          const r1 = Math.floor(i / 4), c1 = i % 4, r2 = Math.floor(z / 4), c2 = z % 4;
          if (Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1) {
            [tiles[i], tiles[z]] = [tiles[z], tiles[i]];
            moves++;
            SFX.pop(1);
            if (tiles.slice(0, 15).every((v, idx) => v === idx + 1)) {
              SFX.win();
              ctrl.reportScore(Math.max(100, 600 - moves * 5), 30);
            }
            render();
          }
        }
        function render() {
          const won = tiles.slice(0, 15).every((v, idx) => v === idx + 1);
          host.innerHTML = `
            <div style="display:flex; gap:12px; align-items:center; font-weight:800; font-size:0.84rem;">
              <span>${won ? `🏆 Cleared in ${moves}!` : `Moves: ${moves}`}</span>
              <button class="oal-btn" id="s15-rst">↺ Shuffle</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(4, 54px);">
              ${tiles.map((v, i) => `<button class="oal-cell" data-i="${i}" style="width:54px; height:54px; font-size:1.1rem; ${v === 0 ? 'opacity:0.15;' : 'background:#1e3a8a;'}">${v || ''}</button>`).join('')}
            </div>
          `;
          host.querySelector('#s15-rst').onclick = shuffle;
          host.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => tap(Number(b.dataset.i))));
        }
        shuffle();
      }
    },

    // --- PHYSICS & SKILL (7-12) ---
    {
      id: 'brick_breaker',
      num: 7,
      title: 'Neon Brick Breaker',
      cat: 'Physics & Skill',
      icon: '🏓',
      desc: 'Bounce the energy orb to shatter all neon brick rows.',
      mount(host, ctrl) {
        const W = 360, H = 320;
        host.innerHTML = `
          <div style="display:flex; gap:12px; align-items:center; font-weight:800; font-size:0.82rem;">
            <span id="bb-sc">Score: 0</span>
            <button class="oal-btn" id="bb-rst">↺ Restart</button>
          </div>
          <canvas class="oal-canvas" id="bb-cv" width="${W}" height="${H}"></canvas>
        `;
        const cv = host.querySelector('#bb-cv');
        const ctx = cv.getContext('2d');
        const scEl = host.querySelector('#bb-sc');
        let px = W / 2 - 40, bx, by, vx, vy, bricks, score, over;

        function init() {
          bx = W / 2; by = H - 55; vx = 2.6; vy = -2.8; score = 0; over = false;
          bricks = [];
          for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 7; c++) {
              bricks.push({ x: 14 + c * 48, y: 24 + r * 22, w: 42, h: 15, alive: true, col: ['#38bdf8', '#a855f7', '#f43f5e', '#facc15'][r] });
            }
          }
          scEl.textContent = 'Score: 0';
        }
        init();
        host.querySelector('#bb-rst').onclick = init;
        cv.addEventListener('pointermove', (e) => {
          const rect = cv.getBoundingClientRect();
          px = Math.max(0, Math.min(W - 80, ((e.clientX - rect.left) / rect.width) * W - 40));
        });

        function loop() {
          if (!over) {
            bx += vx; by += vy;
            if (bx < 7 || bx > W - 7) vx *= -1;
            if (by < 7) vy *= -1;
            if (by > H - 24 && bx > px && bx < px + 80 && vy > 0) {
              vy = -Math.abs(vy);
              vx = ((bx - (px + 40)) / 40) * 3.6;
              SFX.pop(1);
            }
            if (by > H) { over = true; SFX.lose(); }
            bricks.forEach((b) => {
              if (b.alive && bx > b.x && bx < b.x + b.w && by > b.y && by < b.y + b.h) {
                b.alive = false;
                vy *= -1;
                score += 20;
                scEl.textContent = `Score: ${score}`;
                ctrl.reportScore(score, 5);
                SFX.pop(3);
              }
            });
            if (bricks.every((b) => !b.alive)) { over = true; SFX.win(); }
          }
          ctx.clearRect(0, 0, W, H);
          bricks.forEach((b) => { if (b.alive) { ctx.fillStyle = b.col; ctx.fillRect(b.x, b.y, b.w, b.h); } });
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(px, H - 18, 80, 10);
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
          if (over) {
            ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#fff'; ctx.font = '800 20px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(bricks.every((b) => !b.alive) ? '🎉 Stage Cleared!' : 'Orb Lost!', W / 2, H / 2);
          }
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },
    {
      id: 'flappy_orb',
      num: 8,
      title: 'Flappy Plasma Orb',
      cat: 'Physics & Skill',
      icon: '🛸',
      desc: 'Tap or press Space to thread the plasma orb through laser gates.',
      mount(host, ctrl) {
        const W = 340, H = 320;
        host.innerHTML = `
          <div style="display:flex; gap:12px; align-items:center; font-weight:800; font-size:0.82rem;">
            <span id="fl-sc">Gates: 0</span>
            <button class="oal-btn" id="fl-rst">↺ Restart</button>
          </div>
          <canvas class="oal-canvas" id="fl-cv" width="${W}" height="${H}"></canvas>
        `;
        const cv = host.querySelector('#fl-cv'), ctx = cv.getContext('2d'), scEl = host.querySelector('#fl-sc');
        let y, vy, pipes, score, over, frame;
        function init() { y = H / 2; vy = 0; pipes = []; score = 0; over = false; frame = 0; scEl.textContent = 'Gates: 0'; }
        function flap() { if (over) init(); else { vy = -5.2; SFX.pop(2); } }
        init();
        host.querySelector('#fl-rst').onclick = init;
        cv.addEventListener('pointerdown', flap);
        ctrl.onKey = (e) => { if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); flap(); } };

        function loop() {
          if (!over) {
            frame++;
            vy += 0.26;
            y += vy;
            if (frame % 95 === 0) pipes.push({ x: W, gapY: 65 + Math.random() * (H - 165), passed: false });
            pipes.forEach((p) => {
              p.x -= 2.4;
              if (!p.passed && p.x < 70) { p.passed = true; score++; scEl.textContent = `Gates: ${score}`; ctrl.reportScore(score, 10); SFX.merge(1); }
              if (70 + 11 > p.x && 70 - 11 < p.x + 38 && (y - 11 < p.gapY || y + 11 > p.gapY + 96)) { over = true; SFX.lose(); }
            });
            pipes = pipes.filter((p) => p.x > -50);
            if (y < 10 || y > H - 10) { over = true; SFX.lose(); }
          }
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#22c55e';
          pipes.forEach((p) => {
            ctx.fillRect(p.x, 0, 38, p.gapY);
            ctx.fillRect(p.x, p.gapY + 96, 38, H - p.gapY - 96);
          });
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(70, y, 12, 0, Math.PI * 2); ctx.fill();
          if (over) {
            ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#fff'; ctx.font = '800 19px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(`Crashed! Score: ${score} (Tap to Retry)`, W / 2, H / 2);
          }
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },
    {
      id: 'cosmic_pong',
      num: 9,
      title: 'Cosmic Cyber Pong',
      cat: 'Physics & Skill',
      icon: '🎾',
      desc: 'Outscore the AI paddle in high-speed neon rally pong.',
      mount(host, ctrl) {
        const W = 360, H = 260;
        host.innerHTML = `<div style="font-weight:800; font-size:0.84rem;" id="pg-sc">You 0 : 0 AI</div><canvas class="oal-canvas" id="pg-cv" width="${W}" height="${H}"></canvas>`;
        const cv = host.querySelector('#pg-cv'), ctx = cv.getContext('2d'), scEl = host.querySelector('#pg-sc');
        let py = 100, ay = 100, bx = W / 2, by = H / 2, vx = 3.2, vy = 2.2, pScore = 0, aScore = 0;
        cv.addEventListener('pointermove', (e) => {
          const r = cv.getBoundingClientRect();
          py = Math.max(0, Math.min(H - 56, ((e.clientY - r.top) / r.height) * H - 28));
        });
        function loop() {
          bx += vx; by += vy;
          if (by < 6 || by > H - 6) vy *= -1;
          ay += ((by - 28) - ay) * 0.085;
          if (bx < 22 && by > py && by < py + 56 && vx < 0) { vx = Math.abs(vx) * 1.04; SFX.pop(2); }
          if (bx > W - 22 && by > ay && by < ay + 56 && vx > 0) { vx = -Math.abs(vx) * 1.04; SFX.pop(1); }
          if (bx < 0) { aScore++; bx = W / 2; by = H / 2; vx = 3.2; scEl.textContent = `You ${pScore} : ${aScore} AI`; }
          if (bx > W) { pScore++; bx = W / 2; by = H / 2; vx = -3.2; scEl.textContent = `You ${pScore} : ${aScore} AI`; ctrl.reportScore(pScore, 12); SFX.win(); }

          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#38bdf8'; ctx.fillRect(10, py, 8, 56);
          ctx.fillStyle = '#f43f5e'; ctx.fillRect(W - 18, ay, 8, 56);
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },
    {
      id: 'tower_stack',
      num: 10,
      title: 'Sky Tower Stacker',
      cat: 'Physics & Skill',
      icon: '🏗️',
      desc: 'Drop sliding slabs with pinpoint timing to build the tallest skyscraper.',
      mount(host, ctrl) {
        const W = 320, H = 340;
        host.innerHTML = `<div style="font-weight:800; font-size:0.84rem;" id="ts-sc">Floor: 0</div><canvas class="oal-canvas" id="ts-cv" width="${W}" height="${H}"></canvas>`;
        const cv = host.querySelector('#ts-cv'), ctx = cv.getContext('2d'), scEl = host.querySelector('#ts-sc');
        let stack, cur, dir, over;
        function init() {
          stack = [{ x: 90, w: 140, col: '#38bdf8' }];
          cur = { x: 0, w: 140, col: '#a855f7' };
          dir = 3.2; over = false; scEl.textContent = 'Floor: 0';
        }
        init();
        function dropSlab() {
          if (over) { init(); return; }
          const top = stack[stack.length - 1];
          const overlapStart = Math.max(top.x, cur.x);
          const overlapEnd = Math.min(top.x + top.w, cur.x + cur.w);
          const newW = overlapEnd - overlapStart;
          if (newW <= 4) { over = true; SFX.lose(); return; }
          const hue = (stack.length * 24) % 360;
          stack.push({ x: overlapStart, w: newW, col: `hsl(${hue}, 82%, 60%)` });
          cur = { x: 0, w: newW, col: `hsl(${(hue + 24) % 360}, 82%, 60%)` };
          dir = (dir > 0 ? 1 : -1) * Math.min(7, 3.2 + stack.length * 0.16);
          scEl.textContent = `Floor: ${stack.length - 1}`;
          ctrl.reportScore(stack.length - 1, 8);
          SFX.pop(stack.length);
        }
        cv.addEventListener('pointerdown', dropSlab);
        ctrl.onKey = (e) => { if (e.code === 'Space') { e.preventDefault(); dropSlab(); } };
        function loop() {
          if (!over) {
            cur.x += dir;
            if (cur.x < 0 || cur.x + cur.w > W) dir *= -1;
          }
          ctx.clearRect(0, 0, W, H);
          const visible = stack.slice(-12);
          visible.forEach((b, i) => {
            ctx.fillStyle = b.col;
            ctx.fillRect(b.x, H - (i + 1) * 22, b.w, 20);
          });
          if (!over) {
            ctx.fillStyle = cur.col;
            ctx.fillRect(cur.x, H - (visible.length + 1) * 22, cur.w, 20);
          } else {
            ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#fff'; ctx.font = '800 18px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(`Tower Height: ${stack.length - 1} (Tap to Retry)`, W / 2, H / 2);
          }
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },
    {
      id: 'lunar_lander',
      num: 11,
      title: 'Gravity Lander',
      cat: 'Physics & Skill',
      icon: '🚀',
      desc: 'Hold Thrust to softly land your rocket on the glowing pad without crashing.',
      mount(host, ctrl) {
        const W = 340, H = 300;
        host.innerHTML = `
          <div style="display:flex; gap:10px; align-items:center; font-weight:800; font-size:0.82rem;">
            <span id="ll-st">Fuel: 100%</span>
            <button class="oal-btn primary" id="ll-thr">🔥 Hold Thrust</button>
            <button class="oal-btn" id="ll-rst">↺ Reset</button>
          </div>
          <canvas class="oal-canvas" id="ll-cv" width="${W}" height="${H}"></canvas>
        `;
        const cv = host.querySelector('#ll-cv'), ctx = cv.getContext('2d'), stEl = host.querySelector('#ll-st');
        let y, vy, fuel, thrusting, status;
        function init() { y = 32; vy = 0; fuel = 100; thrusting = false; status = 'flying'; }
        init();
        host.querySelector('#ll-rst').onclick = init;
        const thrBtn = host.querySelector('#ll-thr');
        thrBtn.onpointerdown = () => (thrusting = true);
        thrBtn.onpointerup = thrBtn.onpointerleave = () => (thrusting = false);
        ctrl.onKey = (e) => { if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); thrusting = true; setTimeout(() => (thrusting = false), 140); } };

        function loop() {
          if (status === 'flying') {
            vy += 0.055;
            if (thrusting && fuel > 0) { vy -= 0.14; fuel = Math.max(0, fuel - 0.55); }
            y += vy;
            stEl.textContent = `Fuel: ${Math.round(fuel)}% • Speed: ${vy.toFixed(1)}`;
            if (y >= H - 34) {
              if (vy <= 1.8) { status = 'landed'; SFX.win(); ctrl.reportScore(Math.round(fuel * 10), 25); }
              else { status = 'crashed'; SFX.lose(); }
            }
          }
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = '#22c55e'; ctx.fillRect(W / 2 - 45, H - 14, 90, 10);
          ctx.font = '26px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(status === 'crashed' ? '💥' : '🚀', W / 2, y);
          if (thrusting && fuel > 0 && status === 'flying') ctx.fillText('🔥', W / 2, y + 22);
          if (status !== 'flying') {
            ctx.fillStyle = '#fff'; ctx.font = '800 18px sans-serif';
            ctx.fillText(status === 'landed' ? '🎉 Soft Touchdown!' : '💥 Too Fast! Try Again', W / 2, H / 2);
          }
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },
    {
      id: 'balloon_darts',
      num: 12,
      title: 'Pop Shot Darts',
      cat: 'Physics & Skill',
      icon: '🎯',
      desc: 'Click to fire darts upward and pop moving balloons.',
      mount(host, ctrl) {
        const W = 340, H = 300;
        host.innerHTML = `<div style="font-weight:800; font-size:0.84rem;" id="bd-sc">Popped: 0</div><canvas class="oal-canvas" id="bd-cv" width="${W}" height="${H}"></canvas>`;
        const cv = host.querySelector('#bd-cv'), ctx = cv.getContext('2d'), scEl = host.querySelector('#bd-sc');
        let darts = [], balloons = [], score = 0, frame = 0;
        cv.addEventListener('pointerdown', (e) => {
          const r = cv.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * W;
          darts.push({ x, y: H - 20 });
          SFX.pop(1);
        });
        function loop() {
          frame++;
          if (frame % 48 === 0) balloons.push({ x: -20, y: 35 + Math.random() * 140, sp: 1.6 + Math.random() * 1.8 });
          darts.forEach((d) => (d.y -= 7));
          balloons.forEach((b) => (b.x += b.sp));
          darts.forEach((d) => {
            balloons.forEach((b) => {
              if (!b.popped && Math.hypot(d.x - b.x, d.y - b.y) < 22) {
                b.popped = true; d.y = -50; score++;
                scEl.textContent = `Popped: ${score}`;
                ctrl.reportScore(score, 6);
                SFX.pop(4);
              }
            });
          });
          darts = darts.filter((d) => d.y > -10);
          balloons = balloons.filter((b) => !b.popped && b.x < W + 30);

          ctx.clearRect(0, 0, W, H);
          ctx.font = '24px sans-serif'; ctx.textAlign = 'center';
          balloons.forEach((b) => ctx.fillText('🎈', b.x, b.y));
          ctx.fillStyle = '#38bdf8';
          darts.forEach((d) => ctx.fillRect(d.x - 2, d.y - 10, 4, 16));
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- ARCADE ACTION (13-18) ---
    {
      id: 'neon_snake',
      num: 13,
      title: 'Neon Cyber Snake',
      cat: 'Arcade Action',
      icon: '🐍',
      desc: 'Eat glowing energy cells to grow longer without hitting walls or your tail.',
      mount(host, ctrl) {
        const SZ = 16, N = 19;
        host.innerHTML = `
          <div style="display:flex; gap:12px; align-items:center; font-weight:800; font-size:0.84rem;">
            <span id="sn-sc">Length: 3</span>
            <button class="oal-btn" id="sn-rst">↺ Restart</button>
          </div>
          <canvas class="oal-canvas" id="sn-cv" width="${SZ * N}" height="${SZ * N}"></canvas>
          <div style="display:flex; gap:6px;">
            <button class="oal-btn" data-d="-1,0">◀</button>
            <button class="oal-btn" data-d="0,-1">▲</button>
            <button class="oal-btn" data-d="0,1">▼</button>
            <button class="oal-btn" data-d="1,0">▶</button>
          </div>
        `;
        const cv = host.querySelector('#sn-cv'), ctx = cv.getContext('2d'), scEl = host.querySelector('#sn-sc');
        let snake, dir, food, over, tick = 0;
        function placeFood() { food = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; }
        function init() { snake = [{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }]; dir = { x: 1, y: 0 }; over = false; placeFood(); scEl.textContent = 'Length: 3'; }
        init();
        host.querySelector('#sn-rst').onclick = init;
        host.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => {
          const [nx, ny] = b.dataset.d.split(',').map(Number);
          if (nx !== -dir.x || ny !== -dir.y) dir = { x: nx, y: ny };
        }));
        ctrl.onKey = (e) => {
          if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
          if (e.key === 'ArrowLeft' && dir.x !== 1) dir = { x: -1, y: 0 };
          if (e.key === 'ArrowRight' && dir.x !== -1) dir = { x: 1, y: 0 };
          if (e.key === 'ArrowUp' && dir.y !== 1) dir = { x: 0, y: -1 };
          if (e.key === 'ArrowDown' && dir.y !== -1) dir = { x: 0, y: 1 };
        };
        function loop() {
          tick++;
          if (!over && tick % 7 === 0) {
            const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
            if (head.x < 0 || head.x >= N || head.y < 0 || head.y >= N || snake.some((s) => s.x === head.x && s.y === head.y)) {
              over = true; SFX.lose();
            } else {
              snake.unshift(head);
              if (head.x === food.x && head.y === food.y) {
                placeFood(); SFX.pop(3); scEl.textContent = `Length: ${snake.length}`; ctrl.reportScore(snake.length, 8);
              } else snake.pop();
            }
          }
          ctx.clearRect(0, 0, cv.width, cv.height);
          ctx.fillStyle = '#f43f5e'; ctx.fillRect(food.x * SZ + 2, food.y * SZ + 2, SZ - 4, SZ - 4);
          snake.forEach((s, i) => {
            ctx.fillStyle = i === 0 ? '#38bdf8' : '#22c55e';
            ctx.fillRect(s.x * SZ + 1, s.y * SZ + 1, SZ - 2, SZ - 2);
          });
          if (over) {
            ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, 0, cv.width, cv.height);
            ctx.fillStyle = '#fff'; ctx.font = '800 18px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('Game Over!', cv.width / 2, cv.height / 2);
          }
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },
    {
      id: 'space_invaders',
      num: 14,
      title: 'Star Defender',
      cat: 'Arcade Action',
      icon: '👾',
      desc: 'Move your starfighter and blast descending alien fleets.',
      mount(host, ctrl) {
        const W = 340, H = 300;
        host.innerHTML = `<div style="display:flex; gap:10px; font-weight:800; font-size:0.82rem;"><span id="si-sc">Score: 0</span><button class="oal-btn" id="si-rst">↺ Reset</button></div><canvas class="oal-canvas" id="si-cv" width="${W}" height="${H}"></canvas>`;
        const cv = host.querySelector('#si-cv'), ctx = cv.getContext('2d'), scEl = host.querySelector('#si-sc');
        let px = W / 2, lasers = [], aliens = [], dir = 1.2, score = 0;
        function init() {
          lasers = []; aliens = []; score = 0; dir = 1.2; scEl.textContent = 'Score: 0';
          for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) aliens.push({ x: 35 + c * 40, y: 28 + r * 28, alive: true });
        }
        init();
        host.querySelector('#si-rst').onclick = init;
        cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); px = ((e.clientX - r.left) / r.width) * W; });
        cv.addEventListener('pointerdown', () => { lasers.push({ x: px, y: H - 30 }); SFX.pop(2); });
        function loop() {
          let hitEdge = false;
          aliens.forEach((a) => { if (a.alive) { a.x += dir; if (a.x < 16 || a.x > W - 16) hitEdge = true; } });
          if (hitEdge) { dir *= -1; aliens.forEach((a) => (a.y += 10)); }
          lasers.forEach((l) => (l.y -= 6));
          lasers.forEach((l) => aliens.forEach((a) => {
            if (a.alive && Math.abs(l.x - a.x) < 16 && Math.abs(l.y - a.y) < 14) {
              a.alive = false; l.y = -20; score += 25; scEl.textContent = `Score: ${score}`; ctrl.reportScore(score, 6); SFX.pop(4);
            }
          }));
          lasers = lasers.filter((l) => l.y > 0);
          if (aliens.every((a) => !a.alive)) init();

          ctx.clearRect(0, 0, W, H);
          ctx.font = '20px sans-serif'; ctx.textAlign = 'center';
          aliens.forEach((a) => { if (a.alive) ctx.fillText('👾', a.x, a.y); });
          ctx.fillText('🚀', px, H - 14);
          ctx.fillStyle = '#38bdf8';
          lasers.forEach((l) => ctx.fillRect(l.x - 2, l.y - 8, 4, 12));
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },
    {
      id: 'asteroid_dodge',
      num: 15,
      title: 'Meteor Dodge',
      cat: 'Arcade Action',
      icon: '☄️',
      desc: 'Steer your ship through an endless storm of falling meteors.',
      mount(host, ctrl) {
        const W = 340, H = 300;
        host.innerHTML = `<div style="display:flex; gap:10px; font-weight:800; font-size:0.82rem;"><span id="ad-sc">Survived: 0</span><button class="oal-btn" id="ad-rst">↺ Retry</button></div><canvas class="oal-canvas" id="ad-cv" width="${W}" height="${H}"></canvas>`;
        const cv = host.querySelector('#ad-cv'), ctx = cv.getContext('2d'), scEl = host.querySelector('#ad-sc');
        let px = W / 2, rocks = [], score = 0, over = false, f = 0;
        function init() { px = W / 2; rocks = []; score = 0; over = false; f = 0; }
        init();
        host.querySelector('#ad-rst').onclick = init;
        cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); px = Math.max(15, Math.min(W - 15, ((e.clientX - r.left) / r.width) * W)); });
        function loop() {
          if (!over) {
            f++;
            if (f % 16 === 0) rocks.push({ x: Math.random() * W, y: -15, sp: 2.5 + Math.random() * 2.5 });
            if (f % 30 === 0) { score++; scEl.textContent = `Survived: ${score}s`; ctrl.reportScore(score, 4); }
            rocks.forEach((r) => {
              r.y += r.sp;
              if (Math.hypot(r.x - px, r.y - (H - 25)) < 18) { over = true; SFX.lose(); }
            });
            rocks = rocks.filter((r) => r.y < H + 20);
          }
          ctx.clearRect(0, 0, W, H);
          ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
          rocks.forEach((r) => ctx.fillText('☄️', r.x, r.y));
          ctx.fillText('🛸', px, H - 22);
          if (over) {
            ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#fff'; ctx.font = '800 18px sans-serif'; ctx.fillText(`Hit! Survived ${score}s`, W / 2, H / 2);
          }
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },
    {
      id: 'cyber_runner',
      num: 16,
      title: 'Cyber Dino Jump',
      cat: 'Arcade Action',
      icon: '🦖',
      desc: 'Tap or press Space to leap over incoming cyber cacti.',
      mount(host, ctrl) {
        const W = 360, H = 220;
        host.innerHTML = `<div style="display:flex; gap:10px; font-weight:800; font-size:0.82rem;"><span id="cr-sc">Distance: 0</span><button class="oal-btn" id="cr-rst">↺ Retry</button></div><canvas class="oal-canvas" id="cr-cv" width="${W}" height="${H}"></canvas>`;
        const cv = host.querySelector('#cr-cv'), ctx = cv.getContext('2d'), scEl = host.querySelector('#cr-sc');
        let py, vy, obs, dist, over, f;
        function init() { py = H - 36; vy = 0; obs = []; dist = 0; over = false; f = 0; }
        function jump() { if (over) init(); else if (py >= H - 37) { vy = -9.5; SFX.pop(2); } }
        init();
        host.querySelector('#cr-rst').onclick = init;
        cv.addEventListener('pointerdown', jump);
        ctrl.onKey = (e) => { if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); jump(); } };
        function loop() {
          if (!over) {
            f++;
            vy += 0.52;
            py = Math.min(H - 36, py + vy);
            if (f % 75 === 0) obs.push({ x: W + 10 });
            if (f % 10 === 0) { dist++; scEl.textContent = `Distance: ${dist}m`; ctrl.reportScore(dist, 3); }
            obs.forEach((o) => {
              o.x -= 4.2;
              if (Math.abs(o.x - 54) < 16 && py > H - 56) { over = true; SFX.lose(); }
            });
            obs = obs.filter((o) => o.x > -20);
          }
          ctx.clearRect(0, 0, W, H);
          ctx.strokeStyle = '#334155'; ctx.beginPath(); ctx.moveTo(0, H - 20); ctx.lineTo(W, H - 20); ctx.stroke();
          ctx.font = '26px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('🦖', 54, py + 12);
          obs.forEach((o) => ctx.fillText('🌵', o.x, H - 24));
          if (over) {
            ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#fff'; ctx.font = '800 18px sans-serif'; ctx.fillText(`Bonk! ${dist}m (Tap to Retry)`, W / 2, H / 2);
          }
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },
    {
      id: 'whack_bot',
      num: 17,
      title: 'Whack-a-Bot Blitz',
      cat: 'Arcade Action',
      icon: '🤖',
      desc: 'Bonk rogue robots as fast as they pop out of the 3×3 grid!',
      mount(host, ctrl) {
        let activeIdx = -1, score = 0, left = 20;
        host.innerHTML = `
          <div style="display:flex; gap:12px; font-weight:800; font-size:0.84rem;">
            <span id="wb-sc">Bonks: 0</span>
            <span id="wb-tm" style="color:#fde047;">20s</span>
          </div>
          <div class="oal-grid-board" style="grid-template-columns:repeat(3, 66px);">
            ${Array.from({ length: 9 }, (_, i) => `<button class="oal-cell" data-i="${i}" style="width:66px; height:66px; font-size:1.6rem;">🕳️</button>`).join('')}
          </div>
        `;
        const cells = host.querySelectorAll('[data-i]');
        const scEl = host.querySelector('#wb-sc'), tmEl = host.querySelector('#wb-tm');
        function popBot() {
          cells.forEach((c) => (c.textContent = '🕳️'));
          if (left <= 0) return;
          activeIdx = Math.floor(Math.random() * 9);
          cells[activeIdx].textContent = '🤖';
        }
        cells.forEach((c) => (c.onclick = () => {
          if (left > 0 && Number(c.dataset.i) === activeIdx) {
            score++; activeIdx = -1; c.textContent = '💥';
            scEl.textContent = `Bonks: ${score}`;
            ctrl.reportScore(score, 6);
            SFX.pop(3);
          }
        }));
        popBot();
        const t1 = setInterval(popBot, 720);
        const t2 = setInterval(() => {
          left--;
          tmEl.textContent = left > 0 ? `${left}s` : 'Done!';
          if (left <= 0) { clearInterval(t1); clearInterval(t2); SFX.win(); }
        }, 1000);
        ctrl.intervals.push(t1, t2);
      }
    },
    {
      id: 'fruit_slicer',
      num: 18,
      title: 'Ninja Fruit Slash',
      cat: 'Arcade Action',
      icon: '🗡️',
      desc: 'Swipe or move your pointer across flying fruit — avoid bombs!',
      mount(host, ctrl) {
        const W = 340, H = 300;
        const ITEMS = ['🍉', '🍊', '🍎', '🍍', '🍓', '💣'];
        host.innerHTML = `<div style="font-weight:800; font-size:0.84rem;" id="fs-sc">Sliced: 0</div><canvas class="oal-canvas" id="fs-cv" width="${W}" height="${H}"></canvas>`;
        const cv = host.querySelector('#fs-cv'), ctx = cv.getContext('2d'), scEl = host.querySelector('#fs-sc');
        let objs = [], score = 0, f = 0;
        cv.addEventListener('pointermove', (e) => {
          const r = cv.getBoundingClientRect();
          const mx = ((e.clientX - r.left) / r.width) * W;
          const my = ((e.clientY - r.top) / r.height) * H;
          objs.forEach((o) => {
            if (!o.hit && Math.hypot(mx - o.x, my - o.y) < 26) {
              o.hit = true;
              if (o.emoji === '💣') { score = Math.max(0, score - 5); SFX.lose(); }
              else { score++; ctrl.reportScore(score, 5); SFX.pop(3); }
              scEl.textContent = `Sliced: ${score}`;
            }
          });
        });
        function loop() {
          f++;
          if (f % 36 === 0) {
            objs.push({
              x: 40 + Math.random() * (W - 80),
              y: H + 15,
              vx: (Math.random() - 0.5) * 2.4,
              vy: -(6.8 + Math.random() * 2.2),
              emoji: ITEMS[Math.floor(Math.random() * ITEMS.length)],
              hit: false
            });
          }
          objs.forEach((o) => { o.vy += 0.16; o.x += o.vx; o.y += o.vy; });
          objs = objs.filter((o) => !o.hit && o.y < H + 40);
          ctx.clearRect(0, 0, W, H);
          ctx.font = '28px sans-serif'; ctx.textAlign = 'center';
          objs.forEach((o) => ctx.fillText(o.emoji, o.x, o.y));
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- STRATEGY & BOARD (19-24) ---
    {
      id: 'connect_four',
      num: 19,
      title: 'Connect 4 Gravity',
      cat: 'Strategy & Board',
      icon: '🔴',
      desc: 'Drop discs into 7 columns to align 4 in a row before the AI does.',
      mount(host, ctrl) {
        const R = 6, C = 7;
        let board = Array.from({ length: R }, () => Array(C).fill(0)), over = false, msg = 'Your Turn (🔴)';
        function checkWin(b, p) {
          for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
            if (c + 3 < C && [0, 1, 2, 3].every((k) => b[r][c + k] === p)) return true;
            if (r + 3 < R && [0, 1, 2, 3].every((k) => b[r + k][c] === p)) return true;
            if (r + 3 < R && c + 3 < C && [0, 1, 2, 3].every((k) => b[r + k][c + k] === p)) return true;
            if (r - 3 >= 0 && c + 3 < C && [0, 1, 2, 3].every((k) => b[r - k][c + k] === p)) return true;
          }
          return false;
        }
        function dropCol(col, player) {
          for (let r = R - 1; r >= 0; r--) {
            if (board[r][col] === 0) { board[r][col] = player; return true; }
          }
          return false;
        }
        function play(col) {
          if (over || !dropCol(col, 1)) return;
          SFX.pop(2);
          if (checkWin(board, 1)) { over = true; msg = '🎉 You Connected 4!'; SFX.win(); ctrl.reportScore(100, 35); render(); return; }
          const valid = [0, 1, 2, 3, 4, 5, 6].filter((c) => board[0][c] === 0);
          if (valid.length) {
            const aiCol = valid[Math.floor(Math.random() * valid.length)];
            dropCol(aiCol, 2);
            if (checkWin(board, 2)) { over = true; msg = '🤖 AI Connected 4!'; SFX.lose(); }
          }
          render();
        }
        function render() {
          host.innerHTML = `
            <div style="display:flex; gap:12px; font-weight:800; font-size:0.84rem;">
              <span>${msg}</span>
              <button class="oal-btn" id="c4-rst">↺ New Game</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(7, 38px); background:#1e3a8a;">
              ${board.flatMap((row, r) => row.map((v, c) => `<button class="oal-cell" data-c="${c}" style="width:38px; height:38px; border-radius:50%; background:${v === 1 ? '#ef4444' : v === 2 ? '#facc15' : '#090d16'};"></button>`)).join('')}
            </div>
          `;
          host.querySelector('#c4-rst').onclick = () => { board = Array.from({ length: R }, () => Array(C).fill(0)); over = false; msg = 'Your Turn (🔴)'; render(); };
          host.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => play(Number(b.dataset.c))));
        }
        render();
      }
    },
    {
      id: 'minesweeper',
      num: 20,
      title: 'Cyber Minesweeper',
      cat: 'Strategy & Board',
      icon: '💣',
      desc: 'Clear all safe tiles using number clues without detonating a mine.',
      mount(host, ctrl) {
        const N = 7, MINES = 7;
        let mines, revealed, over;
        function init() {
          mines = new Set();
          while (mines.size < MINES) mines.add(Math.floor(Math.random() * N * N));
          revealed = new Set();
          over = false;
          render();
        }
        function countAdj(i) {
          const r = Math.floor(i / N), c = i % N;
          let cnt = 0;
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < N && nc >= 0 && nc < N && mines.has(nr * N + nc)) cnt++;
          }
          return cnt;
        }
        function open(i) {
          if (over || revealed.has(i)) return;
          if (mines.has(i)) { over = true; SFX.lose(); render(); return; }
          revealed.add(i);
          SFX.pop(1);
          if (countAdj(i) === 0) {
            const r = Math.floor(i / N), c = i % N;
            for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < N && nc >= 0 && nc < N) open(nr * N + nc);
            }
          }
          if (revealed.size === N * N - MINES) { over = true; SFX.win(); ctrl.reportScore(100, 35); }
          render();
        }
        function render() {
          const won = revealed.size === N * N - MINES;
          host.innerHTML = `
            <div style="display:flex; gap:12px; font-weight:800; font-size:0.84rem;">
              <span>${won ? '🎉 Swept Clean!' : over ? '💥 Boom!' : `Safe Left: ${N * N - MINES - revealed.size}`}</span>
              <button class="oal-btn" id="ms-rst">↺ Reset</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(${N}, 36px);">
              ${Array.from({ length: N * N }, (_, i) => {
                const isOpen = revealed.has(i) || (over && mines.has(i));
                const txt = mines.has(i) && over ? '💣' : revealed.has(i) ? (countAdj(i) || '') : '';
                return `<button class="oal-cell" data-i="${i}" style="width:36px; height:36px; font-size:0.9rem; background:${isOpen ? '#0f172a' : '#334155'};">${txt}</button>`;
              }).join('')}
            </div>
          `;
          host.querySelector('#ms-rst').onclick = init;
          host.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => open(Number(b.dataset.i))));
        }
        init();
      }
    },
    {
      id: 'ttt_pro',
      num: 21,
      title: 'Tic-Tac-Toe Tactics',
      cat: 'Strategy & Board',
      icon: '⭕',
      desc: 'Classic 3×3 strategy duel against an intelligent blocking AI.',
      mount(host, ctrl) {
        let b = Array(9).fill(''), over = false;
        const W = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        const win = (arr) => W.find(([x,y,z]) => arr[x] && arr[x]===arr[y] && arr[x]===arr[z]);
        function tap(i) {
          if (over || b[i]) return;
          b[i] = 'X'; SFX.pop(2);
          if (!win(b) && b.includes('')) {
            const emp = b.map((v, idx) => (v === '' ? idx : -1)).filter((idx) => idx !== -1);
            b[emp[Math.floor(Math.random() * emp.length)]] = 'O';
          }
          const w = win(b);
          if (w || !b.includes('')) { over = true; if (w && b[w[0]] === 'X') { SFX.win(); ctrl.reportScore(50, 20); } }
          render();
        }
        function render() {
          const w = win(b);
          host.innerHTML = `
            <div style="display:flex; gap:12px; font-weight:800; font-size:0.84rem;">
              <span>${w ? `${b[w[0]]} Wins!` : !b.includes('') ? 'Draw!' : 'Your Move (X)'}</span>
              <button class="oal-btn" id="tt-rst">↺ Reset</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(3, 62px);">
              ${b.map((v, i) => `<button class="oal-cell" data-i="${i}" style="width:62px; height:62px; font-size:1.5rem;">${v}</button>`).join('')}
            </div>
          `;
          host.querySelector('#tt-rst').onclick = () => { b = Array(9).fill(''); over = false; render(); };
          host.querySelectorAll('[data-i]').forEach((el) => (el.onclick = () => tap(Number(el.dataset.i))));
        }
        render();
      }
    },
    {
      id: 'reversi_mini',
      num: 22,
      title: 'Mini Reversi Flip',
      cat: 'Strategy & Board',
      icon: '⚫',
      desc: 'Sandwich opponent discs horizontally, vertically, or diagonally to flip them.',
      mount(host, ctrl) {
        const N = 6;
        let b = Array(N * N).fill(0);
        b[14] = 2; b[15] = 1; b[20] = 1; b[21] = 2;
        function flips(idx, p) {
          if (b[idx] !== 0) return [];
          const r = Math.floor(idx / N), c = idx % N, out = [];
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            if (!dr && !dc) continue;
            let nr = r + dr, nc = c + dc, line = [];
            while (nr >= 0 && nr < N && nc >= 0 && nc < N && b[nr * N + nc] === 3 - p) {
              line.push(nr * N + nc); nr += dr; nc += dc;
            }
            if (line.length && nr >= 0 && nr < N && nc >= 0 && nc < N && b[nr * N + nc] === p) out.push(...line);
          }
          return out;
        }
        function move(idx) {
          const f = flips(idx, 1);
          if (!f.length) return;
          b[idx] = 1; f.forEach((i) => (b[i] = 1)); SFX.pop(3);
          const aiMoves = b.map((_, i) => ({ i, f: flips(i, 2) })).filter((m) => m.f.length);
          if (aiMoves.length) {
            const pick = aiMoves[Math.floor(Math.random() * aiMoves.length)];
            b[pick.i] = 2; pick.f.forEach((i) => (b[i] = 2));
          }
          ctrl.reportScore(b.filter((v) => v === 1).length, 10);
          render();
        }
        function render() {
          const c1 = b.filter((v) => v === 1).length, c2 = b.filter((v) => v === 2).length;
          host.innerHTML = `
            <div style="display:flex; gap:12px; font-weight:800; font-size:0.84rem;">
              <span>🔵 You: ${c1} | 🟠 AI: ${c2}</span>
              <button class="oal-btn" id="rv-rst">↺ Reset</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(${N}, 42px); background:#065f46;">
              ${b.map((v, i) => `<button class="oal-cell" data-i="${i}" style="width:42px; height:42px; border-radius:50%; background:${v === 1 ? '#38bdf8' : v === 2 ? '#fb923c' : 'rgba(0,0,0,0.28)'};"></button>`).join('')}
            </div>
          `;
          host.querySelector('#rv-rst').onclick = () => { b = Array(N * N).fill(0); b[14] = 2; b[15] = 1; b[20] = 1; b[21] = 2; render(); };
          host.querySelectorAll('[data-i]').forEach((el) => (el.onclick = () => move(Number(el.dataset.i))));
        }
        render();
      }
    },
    {
      id: 'nim_stones',
      num: 23,
      title: '21 Stones Strategy',
      cat: 'Strategy & Board',
      icon: '🪨',
      desc: 'Take 1, 2, or 3 energy stones per turn. Force the AI to take the last stone!',
      mount(host, ctrl) {
        let stones = 21, msg = '21 Stones Left — Take 1 to 3';
        function take(n) {
          if (stones <= 0) return;
          stones = Math.max(0, stones - n);
          SFX.pop(n);
          if (stones === 0) { msg = '💥 You took the last stone! AI Wins'; SFX.lose(); render(); return; }
          const ai = Math.min(stones, ((stones - 1) % 4) || 1);
          stones -= ai;
          if (stones === 0) { msg = `🎉 AI took ${ai} (last stone) — You Win!`; SFX.win(); ctrl.reportScore(100, 25); }
          else msg = `AI took ${ai} • ${stones} Stones Left`;
          render();
        }
        function render() {
          host.innerHTML = `
            <div style="font-weight:800; font-size:0.86rem;">${msg}</div>
            <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center; max-width:280px; padding:12px;">
              ${Array.from({ length: stones }, () => `<span style="font-size:1.35rem;">💠</span>`).join('') || '<span>Empty!</span>'}
            </div>
            <div style="display:flex; gap:8px;">
              <button class="oal-btn primary" data-t="1">Take 1</button>
              <button class="oal-btn primary" data-t="2">Take 2</button>
              <button class="oal-btn primary" data-t="3">Take 3</button>
              <button class="oal-btn" id="nm-rst">↺ Reset</button>
            </div>
          `;
          host.querySelector('#nm-rst').onclick = () => { stones = 21; msg = '21 Stones Left — Take 1 to 3'; render(); };
          host.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => take(Number(b.dataset.t))));
        }
        render();
      }
    },
    {
      id: 'battleship_blitz',
      num: 24,
      title: 'Sonar Fleet Hunt',
      cat: 'Strategy & Board',
      icon: '🚢',
      desc: 'Fire sonar torpedoes into the 5×5 ocean grid to sink all 6 hidden ship cells.',
      mount(host, ctrl) {
        let ships, hits, shots;
        function init() {
          ships = new Set();
          while (ships.size < 6) ships.add(Math.floor(Math.random() * 25));
          hits = new Set(); shots = new Set(); render();
        }
        function fire(i) {
          if (shots.has(i) || hits.size === 6) return;
          shots.add(i);
          if (ships.has(i)) { hits.add(i); SFX.merge(3); if (hits.size === 6) { SFX.win(); ctrl.reportScore(Math.max(50, 250 - shots.size * 10), 30); } }
          else SFX.pop(1);
          render();
        }
        function render() {
          host.innerHTML = `
            <div style="display:flex; gap:12px; font-weight:800; font-size:0.84rem;">
              <span>${hits.size === 6 ? `🎉 Fleet Sunk in ${shots.size} shots!` : `Hits: ${hits.size}/6 • Shots: ${shots.size}`}</span>
              <button class="oal-btn" id="bs-rst">↺ New Radar</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(5, 46px); background:#0c4a6e;">
              ${Array.from({ length: 25 }, (_, i) => {
                const lbl = hits.has(i) ? '🔥' : shots.has(i) ? '🌊' : '•';
                return `<button class="oal-cell" data-i="${i}" style="width:46px; height:46px;">${lbl}</button>`;
              }).join('')}
            </div>
          `;
          host.querySelector('#bs-rst').onclick = init;
          host.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => fire(Number(b.dataset.i))));
        }
        init();
      }
    },

    // --- SPEED & MEMORY (25-30) ---
    {
      id: 'memory_pairs',
      num: 25,
      title: 'Emoji Memory Match',
      cat: 'Speed & Memory',
      icon: '🃏',
      desc: 'Flip cards and pair all 8 matching emoji symbols in as few turns as possible.',
      mount(host, ctrl) {
        const ICONS = ['🚀', '🍉', '⚡', '💎', '🛸', '🔥', '🌈', '🎮'];
        let cards, open, matched, moves;
        function init() {
          cards = [...ICONS, ...ICONS].sort(() => Math.random() - 0.5);
          open = []; matched = new Set(); moves = 0; render();
        }
        function flip(i) {
          if (open.length === 2 || open.includes(i) || matched.has(i)) return;
          open.push(i); SFX.pop(2); render();
          if (open.length === 2) {
            moves++;
            const [a, b] = open;
            if (cards[a] === cards[b]) {
              matched.add(a); matched.add(b); open = []; SFX.merge(2);
              if (matched.size === 16) { SFX.win(); ctrl.reportScore(Math.max(50, 300 - moves * 10), 25); }
              render();
            } else {
              setTimeout(() => { open = []; render(); }, 550);
            }
          }
        }
        function render() {
          host.innerHTML = `
            <div style="display:flex; gap:12px; font-weight:800; font-size:0.84rem;">
              <span>${matched.size === 16 ? `🎉 Cleared in ${moves} turns!` : `Pairs: ${matched.size / 2}/8 • Turns: ${moves}`}</span>
              <button class="oal-btn" id="mp-rst">↺ Shuffle</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(4, 54px);">
              ${cards.map((em, i) => {
                const show = open.includes(i) || matched.has(i);
                return `<button class="oal-cell" data-i="${i}" style="width:54px; height:54px; font-size:1.4rem; background:${matched.has(i) ? '#065f46' : '#1e293b'};">${show ? em : '?'}</button>`;
              }).join('')}
            </div>
          `;
          host.querySelector('#mp-rst').onclick = init;
          host.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => flip(Number(b.dataset.i))));
        }
        init();
      }
    },
    {
      id: 'neon_simon',
      num: 26,
      title: 'Neon Simon Sequence',
      cat: 'Speed & Memory',
      icon: '🧠',
      desc: 'Watch the glowing color sequence and repeat it back as it grows.',
      mount(host, ctrl) {
        const COLS = ['#0284c7', '#16a34a', '#d97706', '#e11d48'];
        const FREQS = [330, 392, 440, 523];
        let seq = [], step = 0, locked = true;
        host.innerHTML = `
          <div style="display:flex; gap:12px; font-weight:800; font-size:0.84rem;">
            <span id="ns-msg">Press Start</span>
            <button class="oal-btn primary" id="ns-go">▶ Start</button>
          </div>
          <div class="oal-grid-board" style="grid-template-columns:repeat(2, 82px);">
            ${COLS.map((c, i) => `<button class="oal-cell" data-p="${i}" style="width:82px; height:72px; background:${c}; opacity:0.65;"></button>`).join('')}
          </div>
        `;
        const pads = host.querySelectorAll('[data-p]'), msgEl = host.querySelector('#ns-msg');
        function flash(i) {
          pads[i].style.opacity = '1'; pads[i].style.transform = 'scale(1.06)';
          SFX.play(FREQS[i], 0.18, 'triangle', 0.14);
          setTimeout(() => { pads[i].style.opacity = '0.65'; pads[i].style.transform = 'scale(1)'; }, 220);
        }
        function nextRound() {
          locked = true; step = 0; seq.push(Math.floor(Math.random() * 4));
          msgEl.textContent = `Round ${seq.length} — Watch`;
          seq.forEach((p, idx) => setTimeout(() => flash(p), 450 + idx * 450));
          setTimeout(() => { locked = false; msgEl.textContent = 'Your Turn!'; }, 480 + seq.length * 450);
        }
        pads.forEach((p) => (p.onclick = () => {
          if (locked) return;
          const id = Number(p.dataset.p); flash(id);
          if (id !== seq[step]) { locked = true; msgEl.textContent = `💥 Missed at Round ${seq.length}!`; SFX.lose(); return; }
          step++;
          if (step === seq.length) { ctrl.reportScore(seq.length, 15); setTimeout(nextRound, 600); }
        }));
        host.querySelector('#ns-go').onclick = () => { seq = []; nextRound(); };
      }
    },
    {
      id: 'reflex_dash',
      num: 27,
      title: 'Hyper Reflex Test',
      cat: 'Speed & Memory',
      icon: '⚡',
      desc: 'Click the instant the panel flashes neon green to measure your millisecond speed.',
      mount(host, ctrl) {
        let phase = 'idle', t0 = 0, timer = null, best = null;
        host.innerHTML = `<button id="rx-box" style="width:290px; height:190px; border-radius:18px; border:1px solid rgba(255,255,255,0.28); background:#0284c7; color:#fff; font-size:1.1rem; font-weight:900; cursor:pointer;">⚡ Tap to Start</button>`;
        const box = host.querySelector('#rx-box');
        box.onclick = () => {
          if (phase === 'idle') {
            phase = 'wait'; box.style.background = '#e11d48'; box.textContent = 'Wait for Green...';
            timer = setTimeout(() => { phase = 'go'; t0 = performance.now(); box.style.background = '#16a34a'; box.textContent = 'CLICK NOW!'; }, 1000 + Math.random() * 2000);
          } else if (phase === 'wait') {
            clearTimeout(timer); phase = 'idle'; box.style.background = '#d97706'; box.textContent = 'Too Early! Tap Again'; SFX.lose();
          } else {
            const ms = Math.round(performance.now() - t0);
            best = best === null ? ms : Math.min(best, ms);
            phase = 'idle'; box.style.background = '#0284c7';
            box.textContent = `${ms} ms (Best: ${best} ms)\nTap Again`;
            SFX.pop(3); ctrl.reportScore(Math.max(10, 500 - ms), 15);
          }
        };
      }
    },
    {
      id: 'stroop_color',
      num: 28,
      title: 'Color Stroop Brain',
      cat: 'Speed & Memory',
      icon: '🎨',
      desc: 'Click the INK COLOR of the word—ignore what the word spells!',
      mount(host, ctrl) {
        const LIST = [{ name: 'RED', hex: '#ef4444' }, { name: 'BLUE', hex: '#38bdf8' }, { name: 'GREEN', hex: '#22c55e' }, { name: 'GOLD', hex: '#facc15' }];
        let score = 0, targetHex = '#ef4444';
        function next() {
          const word = LIST[Math.floor(Math.random() * 4)];
          const ink = LIST[Math.floor(Math.random() * 4)];
          targetHex = ink.hex;
          host.innerHTML = `
            <div style="font-weight:800; font-size:0.84rem;">Streak: ${score} (Pick the INK color!)</div>
            <div style="font-size:2.4rem; font-weight:900; color:${ink.hex}; padding:14px 0;">${word.name}</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
              ${LIST.map((c) => `<button class="oal-btn" data-h="${c.hex}">${c.name}</button>`).join('')}
            </div>
          `;
          host.querySelectorAll('[data-h]').forEach((b) => (b.onclick = () => {
            if (b.dataset.h === targetHex) { score++; SFX.pop(3); ctrl.reportScore(score, 8); }
            else { score = 0; SFX.lose(); }
            next();
          }));
        }
        next();
      }
    },
    {
      id: 'math_blitz',
      num: 29,
      title: 'Rapid Math Blitz',
      cat: 'Speed & Memory',
      icon: '➕',
      desc: 'Solve rapid-fire mental arithmetic equations under pressure.',
      mount(host, ctrl) {
        let score = 0;
        function next() {
          const a = 3 + Math.floor(Math.random() * 14), b = 2 + Math.floor(Math.random() * 12);
          const ans = a + b;
          const opts = [ans, ans + 2, ans - 1, ans + 5].sort(() => Math.random() - 0.5);
          host.innerHTML = `
            <div style="font-weight:800; font-size:0.84rem;">Solved: ${score}</div>
            <div style="font-size:2.1rem; font-weight:900; padding:12px 0;">${a} + ${b} = ?</div>
            <div style="display:flex; gap:8px;">
              ${opts.map((v) => `<button class="oal-btn primary" data-v="${v}" style="font-size:1rem; padding:8px 16px;">${v}</button>`).join('')}
            </div>
          `;
          host.querySelectorAll('[data-v]').forEach((btn) => (btn.onclick = () => {
            if (Number(btn.dataset.v) === ans) { score++; SFX.pop(3); ctrl.reportScore(score, 8); }
            else { score = 0; SFX.lose(); }
            next();
          }));
        }
        next();
      }
    },
    {
      id: 'code_breaker',
      num: 30,
      title: 'Vault Code Breaker',
      cat: 'Speed & Memory',
      icon: '🔐',
      desc: 'Crack the secret 3-digit vault PIN using High / Low / Exact feedback.',
      mount(host, ctrl) {
        let secret = String(100 + Math.floor(Math.random() * 900)), tries = 0, hint = 'Guess the 3-digit PIN (100–999)';
        function render() {
          host.innerHTML = `
            <div style="font-weight:800; font-size:0.86rem;">${hint}</div>
            <div style="font-size:0.76rem; color:#94a3b8;">Attempts: ${tries}</div>
            <div style="display:flex; gap:8px; margin-top:6px;">
              <input id="cb-in" type="number" min="100" max="999" placeholder="e.g. 542" style="width:110px; padding:7px 10px; border-radius:10px; border:1px solid rgba(255,255,255,0.25); background:#0f172a; color:#fff; font-weight:800; text-align:center;" />
              <button class="oal-btn primary" id="cb-try">Unlock</button>
              <button class="oal-btn" id="cb-rst">↺ New PIN</button>
            </div>
          `;
          const inp = host.querySelector('#cb-in');
          host.querySelector('#cb-try').onclick = () => {
            const g = inp.value.trim();
            if (g.length !== 3) return;
            tries++;
            if (g === secret) { hint = `🔓 Unlocked ${secret} in ${tries} tries!`; SFX.win(); ctrl.reportScore(Math.max(50, 300 - tries * 25), 30); }
            else if (Number(g) < Number(secret)) { hint = `⬆️ ${g} is TOO LOW`; SFX.pop(1); }
            else { hint = `⬇️ ${g} is TOO HIGH`; SFX.pop(1); }
            render();
          };
          host.querySelector('#cb-rst').onclick = () => { secret = String(100 + Math.floor(Math.random() * 900)); tries = 0; hint = 'New 3-digit PIN generated!'; render(); };
        }
        render();
      }
    }
  ];

  // =========================================================================
  // 4. LAB MOUNT CONTROLLER
  // =========================================================================
  window.OfflineArcadeLab = {
    GAMES: GAMES_CATALOG,
    mount(container) {
      if (!container) return;
      injectArcadeStyles();

      let activeCat = 'All';
      let searchQ = '';
      let activeGame = null;
      let activeCtrl = null;

      function cleanupActive() {
        if (activeCtrl) {
          if (activeCtrl.raf) cancelAnimationFrame(activeCtrl.raf);
          if (activeCtrl.intervals) activeCtrl.intervals.forEach((id) => clearInterval(id));
          if (activeCtrl.keyListener) window.removeEventListener('keydown', activeCtrl.keyListener);
          activeCtrl = null;
        }
      }

      function renderShell() {
        cleanupActive();
        const lvl = Math.floor(saveState.xp / 100) + 1;
        const cats = ['All', 'Merge & Puzzle', 'Physics & Skill', 'Arcade Action', 'Strategy & Board', 'Speed & Memory'];

        container.innerHTML = `
          <div class="oal-root">
            <div class="oal-topbar">
              <div style="display:flex; align-items:center; gap:10px;">
                <span style="font-size:1.35rem;">🕹️</span>
                <div>
                  <div style="font-size:1rem; font-weight:900;">Offline Arcade Lab (30 Games)</div>
                  <div style="font-size:0.73rem; color:#94a3b8;">100% Offline • Zero Internet Required • Auto-Saved High Scores</div>
                </div>
              </div>
              <div style="display:flex; gap:8px; align-items:center;">
                <span class="oal-chip" id="oal-xp-chip" style="color:#fde047;">⭐ Lv.${lvl} • ${saveState.xp} XP</span>
                <button class="oal-btn" id="oal-mute-btn">${SFX.muted ? '🔇 Muted' : '🔊 SFX On'}</button>
              </div>
            </div>

            <div id="oal-body"></div>
          </div>
        `;

        container.querySelector('#oal-mute-btn').onclick = (e) => {
          SFX.muted = !SFX.muted;
          e.target.textContent = SFX.muted ? '🔇 Muted' : '🔊 SFX On';
        };

        const bodyEl = container.querySelector('#oal-body');

        function showCatalog() {
          cleanupActive();
          activeGame = null;
          const filtered = GAMES_CATALOG.filter((g) => {
            const catOk = activeCat === 'All' || g.cat === activeCat;
            const qOk = !searchQ || g.title.toLowerCase().includes(searchQ) || g.desc.toLowerCase().includes(searchQ);
            return catOk && qOk;
          });

          bodyEl.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:8px; align-items:center;">
                <div class="oal-filters">
                  ${cats.map((c) => `<button class="oal-btn ${activeCat === c ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
                </div>
                <input class="oal-search" id="oal-search-in" placeholder="Search 30 offline games..." value="${searchQ}" />
              </div>

              <div class="oal-catalog">
                ${filtered
                  .map((g) => {
                    const best = saveState.bests[g.id];
                    return `
                    <button class="oal-game-tile" data-gid="${g.id}">
                      <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-size:1.55rem;">${g.icon}</span>
                        <span style="font-size:0.65rem; font-weight:800; padding:2px 7px; border-radius:999px; background:rgba(56,189,248,0.16); color:#7dd3fc;">#${g.num} • ${g.cat.split(' ')[0]}</span>
                      </div>
                      <div>
                        <div style="font-size:0.86rem; font-weight:800; color:#fff;">${g.title}</div>
                        <div style="font-size:0.71rem; color:#94a3b8; margin-top:3px; line-height:1.35;">${g.desc}</div>
                      </div>
                      <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.68rem; color:#fde047; font-weight:700; border-top:1px solid rgba(255,255,255,0.08); padding-top:6px;">
                        <span>${best !== undefined ? `🏆 Best: ${best}` : '▶ Play Offline'}</span>
                        <span style="color:#38bdf8;">Launch →</span>
                      </div>
                    </button>
                  `;
                  })
                  .join('')}
              </div>
            </div>
          `;

          bodyEl.querySelectorAll('[data-cat]').forEach((b) => {
            b.onclick = () => {
              activeCat = b.dataset.cat;
              showCatalog();
            };
          });

          const sIn = bodyEl.querySelector('#oal-search-in');
          sIn.oninput = () => {
            searchQ = sIn.value.trim().toLowerCase();
            showCatalog();
          };

          bodyEl.querySelectorAll('[data-gid]').forEach((tile) => {
            tile.onclick = () => {
              const g = GAMES_CATALOG.find((item) => item.id === tile.dataset.gid);
              if (g) launchGame(g);
            };
          });
        }

        function launchGame(g) {
          cleanupActive();
          activeGame = g;
          const idx = GAMES_CATALOG.findIndex((item) => item.id === g.id);

          bodyEl.innerHTML = `
            <div class="oal-stage-wrap">
              <div class="oal-stage-hdr">
                <div style="display:flex; align-items:center; gap:8px;">
                  <button class="oal-btn" id="oal-back-btn">← All 30 Games</button>
                  <span style="font-weight:900; font-size:0.98rem;">${g.icon} #${g.num} ${g.title}</span>
                </div>
                <div style="display:flex; align-items:center; gap:8px;">
                  <span class="oal-chip" id="oal-best-chip">🏆 Best: ${saveState.bests[g.id] ?? 0}</span>
                  <button class="oal-btn" id="oal-prev-g">◀ Prev</button>
                  <button class="oal-btn" id="oal-next-g">Next ▶</button>
                </div>
              </div>
              <div id="oal-game-mount" style="display:flex; flex-direction:column; align-items:center; gap:10px; width:100%;"></div>
            </div>
          `;

          bodyEl.querySelector('#oal-back-btn').onclick = showCatalog;
          bodyEl.querySelector('#oal-prev-g').onclick = () => launchGame(GAMES_CATALOG[(idx - 1 + GAMES_CATALOG.length) % GAMES_CATALOG.length]);
          bodyEl.querySelector('#oal-next-g').onclick = () => launchGame(GAMES_CATALOG[(idx + 1) % GAMES_CATALOG.length]);

          const mountEl = bodyEl.querySelector('#oal-game-mount');
          const bestChip = bodyEl.querySelector('#oal-best-chip');
          const xpChip = container.querySelector('#oal-xp-chip');

          activeCtrl = {
            raf: null,
            intervals: [],
            onKey: null,
            keyListener: null,
            reportScore(val, xpGain = 5) {
              saveState.xp += xpGain;
              if (saveState.bests[g.id] === undefined || val > saveState.bests[g.id]) {
                saveState.bests[g.id] = val;
                if (bestChip) bestChip.textContent = `🏆 Best: ${val}`;
              }
              const newLvl = Math.floor(saveState.xp / 100) + 1;
              if (xpChip) xpChip.textContent = `⭐ Lv.${newLvl} • ${saveState.xp} XP`;
              persistState();
            }
          };

          g.mount(mountEl, activeCtrl);
          if (activeCtrl.onKey) {
            activeCtrl.keyListener = (e) => activeCtrl.onKey(e);
            window.addEventListener('keydown', activeCtrl.keyListener);
          }
        }

        showCatalog();
      }

      renderShell();
    }
  };
})();