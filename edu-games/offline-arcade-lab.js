/**
 * Offline Arcade Lab — 30 Complete Upgraded Offline Mini-Games + Arcade Shop & HiDPI Crisp Rendering
 * File: edu-games/offline-arcade-lab.js
 * Mount: window.OfflineArcadeLab.mount(containerEl)
 */
(function () {
  if (window.__offlineArcadeLabLoaded) return;
  window.__offlineArcadeLabLoaded = true;

  // =========================================================================
  // 1. SYNTHESIZED OFFLINE AUDIO ENGINE (Rich Multi-Voice Web Audio)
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
    play(freq, dur = 0.1, type = 'triangle', vol = 0.12, delay = 0, slideTo = null) {
      try {
        const c = this.get();
        if (!c) return;
        const t = c.currentTime + delay;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, t);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
        g.gain.setValueAtTime(0.001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g);
        g.connect(c.destination);
        o.start(t);
        o.stop(t + dur + 0.02);
      } catch (e) {}
    },
    pop(n = 1) {
      this.play(Math.min(1150, 360 + n * 52), 0.09, 'triangle', 0.13);
    },
    laser() {
      this.play(880, 0.11, 'sawtooth', 0.08, 0, 220);
    },
    boom() {
      this.play(130, 0.25, 'sawtooth', 0.15, 0, 38);
      this.play(85, 0.3, 'square', 0.1, 0.02, 28);
    },
    merge(tier = 1) {
      this.play(320 + tier * 60, 0.12, 'sine', 0.15, 0);
      this.play(480 + tier * 75, 0.17, 'triangle', 0.15, 0.05);
    },
    combo(streak = 2) {
      const base = Math.min(900, 400 + streak * 55);
      this.play(base, 0.1, 'sine', 0.12, 0);
      this.play(base * 1.25, 0.14, 'triangle', 0.13, 0.05);
    },
    coin() {
      this.play(987.77, 0.08, 'sine', 0.13, 0);
      this.play(1318.51, 0.16, 'triangle', 0.14, 0.06);
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.play(f, 0.24, 'triangle', 0.14, i * 0.075));
    },
    lose() {
      this.play(210, 0.18, 'sawtooth', 0.11, 0, 150);
      this.play(145, 0.28, 'sawtooth', 0.12, 0.12, 75);
    }
  };

  // =========================================================================
  // 2. HiDPI CRISP CANVAS SETUP & VISUAL JUICE ENGINE
  // =========================================================================
  function setupCrispCanvas(cv, W, H) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.width = `${W}px`;
    cv.style.height = `${H}px`;
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    return ctx;
  }

  function createFX() {
    return {
      particles: [],
      texts: [],
      rings: [],
      shake: 0,
      burst(x, y, color = '#38bdf8', count = 14, speed = 3.5) {
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
          const sp = speed * (0.4 + Math.random() * 0.8);
          this.particles.push({
            x, y,
            vx: Math.cos(ang) * sp,
            vy: Math.sin(ang) * sp,
            life: 1,
            decay: 0.025 + Math.random() * 0.025,
            r: 2 + Math.random() * 3.2,
            color
          });
        }
      },
      ring(x, y, color = '#38bdf8', maxR = 44) {
        this.rings.push({ x, y, r: 4, maxR, color, life: 1 });
      },
      popup(x, y, text, color = '#fde047') {
        this.texts.push({ x, y, text, color, life: 1, vy: -1.15 });
      },
      addShake(amt = 5) {
        this.shake = Math.min(14, Math.max(this.shake, amt));
      },
      preRender(ctx) {
        if (this.shake > 0.2) {
          ctx.save();
          ctx.translate((Math.random() - 0.5) * this.shake * 2, (Math.random() - 0.5) * this.shake * 2);
          this.shake *= 0.85;
          return true;
        }
        this.shake = 0;
        return false;
      },
      postRender(ctx, didShake) {
        for (let i = this.rings.length - 1; i >= 0; i--) {
          const rg = this.rings[i];
          rg.r += (rg.maxR - rg.r) * 0.16;
          rg.life -= 0.045;
          if (rg.life <= 0) { this.rings.splice(i, 1); continue; }
          ctx.save();
          ctx.globalAlpha = Math.max(0, rg.life);
          ctx.strokeStyle = rg.color;
          ctx.lineWidth = 2.5 * rg.life;
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.life -= p.decay;
          if (p.life <= 0) { this.particles.splice(i, 1); continue; }
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        for (let i = this.texts.length - 1; i >= 0; i--) {
          const t = this.texts[i];
          t.y += t.vy;
          t.life -= 0.024;
          if (t.life <= 0) { this.texts.splice(i, 1); continue; }
          ctx.save();
          ctx.globalAlpha = Math.max(0, t.life);
          ctx.font = '900 13px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#090d16';
          ctx.fillText(t.text, t.x + 1, t.y + 1);
          ctx.fillStyle = t.color;
          ctx.fillText(t.text, t.x, t.y);
          ctx.restore();
        }
        if (didShake) ctx.restore();
      }
    };
  }

  function drawOverlay(ctx, W, H, title, subtitle, accent = '#38bdf8') {
    ctx.fillStyle = 'rgba(5, 8, 18, 0.84)';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(22, H / 2 - 48, W - 44, 96, 14);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 19px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, W / 2, H / 2 - 10);
    ctx.fillStyle = accent;
    ctx.font = '700 13px Inter, sans-serif';
    ctx.fillText(subtitle, W / 2, H / 2 + 18);
  }

  // =========================================================================
  // 3. PERSISTENT ARCADE STORE, COINS, INVENTORY & CRISP STYLES
  // =========================================================================
  const STORE_KEY = 'vrit_offline_arcade_v3';
  const SHOP_ITEMS = [
    { id: 'theme_cyber', cat: 'Cabinet Theme', icon: '🌌', name: 'Deep Cyber Cobalt', price: 0, desc: 'Signature sleek dark sapphire arcade cabinet.', bg: 'radial-gradient(circle at top right, rgba(30, 41, 59, 0.94), rgba(9, 13, 24, 0.97))', accent: '#38bdf8' },
    { id: 'theme_crimson', cat: 'Cabinet Theme', icon: '🔥', name: 'Crimson Overdrive', price: 120, desc: 'Fiery ruby & obsidian pro-gamer chassis.', bg: 'radial-gradient(circle at top right, rgba(88, 28, 45, 0.94), rgba(15, 7, 14, 0.97))', accent: '#fb7185' },
    { id: 'theme_emerald', cat: 'Cabinet Theme', icon: '🌿', name: 'Emerald Matrix', price: 220, desc: 'Bio-luminescent phosphor green terminal.', bg: 'radial-gradient(circle at top right, rgba(6, 78, 59, 0.94), rgba(5, 16, 14, 0.97))', accent: '#34d399' },
    { id: 'theme_royal', cat: 'Cabinet Theme', icon: '👑', name: 'Royal Gold Prestige', price: 450, desc: 'Championship gold & midnight velvet cabinet.', bg: 'radial-gradient(circle at top right, rgba(113, 63, 18, 0.94), rgba(14, 10, 5, 0.97))', accent: '#facc15' },

    { id: 'trail_cyan', cat: 'Blade & Orb FX', icon: '⚡', name: 'Plasma Cyan', price: 0, desc: 'Default electric cyan trails & highlights.', color: '#38bdf8' },
    { id: 'trail_solar', cat: 'Blade & Orb FX', icon: '☀️', name: 'Solar Flare Gold', price: 150, desc: 'Blazing golden-amber trails across action games.', color: '#facc15' },
    { id: 'trail_nebula', cat: 'Blade & Orb FX', icon: '🔮', name: 'Ultraviolet Nebula', price: 280, desc: 'Vibrant magenta-violet energy trails.', color: '#e879f9' },

    { id: 'perk_xp', cat: 'Arcade Upgrades', icon: '🚀', name: '2x Coin & XP Booster', price: 350, desc: 'Permanently doubles all Arcade Coins & XP earned!', passive: true },
    { id: 'perk_sonar', cat: 'Arcade Upgrades', icon: '📡', name: 'Battleship Recon Ping', price: 200, desc: 'Starts every Battleship game with 1 enemy tile revealed!', passive: true },
    { id: 'perk_fruit', cat: 'Arcade Upgrades', icon: '🍓', name: 'Fruit Juice Shaders', price: 180, desc: 'Upgrades Fruit Merge with juicy splash rings & combo bonus!', passive: true }
  ];

  let saveState = {
    xp: 0,
    coins: 100,
    bests: {},
    owned: ['theme_cyber', 'trail_cyan'],
    equipped: { theme: 'theme_cyber', trail: 'trail_cyan' }
  };

  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || localStorage.getItem('vrit_offline_arcade_v2') || localStorage.getItem('vrit_offline_arcade_v1'));
    if (raw && typeof raw === 'object') {
      saveState = {
        ...saveState,
        ...raw,
        owned: Array.isArray(raw.owned) ? Array.from(new Set(['theme_cyber', 'trail_cyan', ...raw.owned])) : saveState.owned,
        equipped: { theme: 'theme_cyber', trail: 'trail_cyan', ...(raw.equipped || {}) }
      };
    }
  } catch (e) {}

  function persistState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(saveState)); } catch (e) {}
  }

  function hasPerk(id) {
    return saveState.owned.includes(id);
  }

  function getEquippedTrailColor() {
    const item = SHOP_ITEMS.find((i) => i.id === saveState.equipped.trail);
    return item ? item.color : '#38bdf8';
  }

  function injectArcadeStyles() {
    if (document.getElementById('oal-styles')) return;
    const st = document.createElement('style');
    st.id = 'oal-styles';
    st.textContent = `
      .oal-root {
        font-family: 'Inter', system-ui, -apple-system, sans-serif;
        color: #f8fafc;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 22px;
        padding: 18px;
        display: flex;
        flex-direction: column;
        gap: 14px;
        box-sizing: border-box;
        box-shadow: 0 22px 55px rgba(0,0,0,0.5);
        -webkit-font-smoothing: antialiased;
      }
      .oal-topbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-bottom: 12px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.14);
      }
      .oal-chip {
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 999px;
        padding: 5px 12px;
        font-size: 0.76rem;
        font-weight: 800;
        color: #e2e8f0;
      }
      .oal-btn {
        background: rgba(30, 41, 59, 0.9);
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: #f8fafc;
        border-radius: 10px;
        padding: 6px 12px;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.12s ease, background 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
      }
      .oal-btn:hover { background: rgba(51, 65, 85, 0.98); border-color: rgba(255, 255, 255, 0.45); transform: translateY(-1px); }
      .oal-btn:active { transform: scale(0.96); }
      .oal-btn.primary { background: linear-gradient(135deg, #0284c7, #6366f1); border-color: rgba(255,255,255,0.38); color: #fff; box-shadow: 0 4px 14px rgba(56, 189, 248, 0.28); }
      .oal-btn.gold { background: linear-gradient(135deg, #d97706, #eab308); border-color: rgba(255,255,255,0.45); color: #090d16; font-weight: 900; }
      .oal-btn.active { background: #38bdf8; color: #090d16; border-color: #38bdf8; font-weight: 800; }

      .oal-filters { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
      .oal-search {
        background: rgba(15, 23, 42, 0.92);
        border: 1px solid rgba(255, 255, 255, 0.22);
        border-radius: 10px;
        padding: 6px 11px;
        color: #fff;
        font-size: 0.8rem;
        outline: none;
        min-width: 185px;
      }
      .oal-search:focus { border-color: #38bdf8; }
      .oal-catalog {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
        gap: 10px;
        max-height: 540px;
        overflow-y: auto;
        padding-right: 4px;
      }
      .oal-game-tile {
        background: rgba(15, 23, 42, 0.82);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 14px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 8px;
        cursor: pointer;
        text-align: left;
        transition: transform 0.16s ease, border-color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
      }
      .oal-game-tile:hover {
        transform: translateY(-2px);
        border-color: #38bdf8;
        background: rgba(30, 41, 59, 0.94);
        box-shadow: 0 8px 20px rgba(2, 132, 199, 0.22);
      }
      .oal-stage-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        background: rgba(7, 11, 22, 0.86);
        border: 1px solid rgba(255, 255, 255, 0.18);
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
        border: 1.5px solid rgba(56, 189, 248, 0.38);
        border-radius: 14px;
        max-width: 100%;
        touch-action: none;
        display: block;
        box-shadow: inset 0 0 24px rgba(0,0,0,0.65), 0 8px 24px rgba(0,0,0,0.45);
      }
      .oal-grid-board {
        display: grid;
        gap: 6px;
        background: rgba(15, 23, 42, 0.94);
        padding: 10px;
        border-radius: 14px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        box-shadow: 0 8px 24px rgba(0,0,0,0.35);
      }
      .oal-cell {
        display: grid;
        place-items: center;
        border-radius: 10px;
        font-weight: 900;
        cursor: pointer;
        user-select: none;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(30, 41, 59, 0.85);
        color: #fff;
        transition: transform 0.14s cubic-bezier(.2,1.4,.4,1), background 0.14s ease, box-shadow 0.14s ease;
      }
      .oal-cell:hover { background: rgba(51, 65, 85, 0.98); }
      .oal-cell:active { transform: scale(0.92); }
      @keyframes oalSlideIn {
        0% { transform: scale(0.68) translateY(-6px); opacity: 0.4; }
        70% { transform: scale(1.09) translateY(0); opacity: 1; }
        100% { transform: scale(1) translateY(0); opacity: 1; }
      }
      @keyframes oalDropDisc {
        0% { transform: translateY(-160px); }
        75% { transform: translateY(4px); }
        100% { transform: translateY(0); }
      }
      .oal-pop { animation: oalSlideIn 0.2s cubic-bezier(.18,1.35,.4,1); }
      .oal-disc-drop { animation: oalDropDisc 0.26s cubic-bezier(.25,.9,.35,1); }
      .oal-hud {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
        justify-content: center;
        font-size: 0.82rem;
        font-weight: 800;
      }
      .oal-hint {
        font-size: 0.73rem;
        color: #94a3b8;
        text-align: center;
      }
    `;
    document.head.appendChild(st);
  }

  // =========================================================================
  // 4. REALISTIC BOTANICAL FRUIT RENDERER (Used by Fruit Merge & Slicer)
  // =========================================================================
  const FRUITS_DATA = [
    { name: 'Cherry', kind: 'cherry', r: 15, c1: '#fb7185', c2: '#9f1239', pts: 4 },
    { name: 'Strawberry', kind: 'strawberry', r: 20, c1: '#f43f5e', c2: '#881337', pts: 8 },
    { name: 'Grape', kind: 'grape', r: 26, c1: '#c084fc', c2: '#581c87', pts: 16 },
    { name: 'Orange', kind: 'orange', r: 31, c1: '#fdba74', c2: '#c2410c', pts: 32 },
    { name: 'Apple', kind: 'apple', r: 37, c1: '#f87171', c2: '#991b1b', pts: 64 },
    { name: 'Banana', kind: 'banana', r: 43, c1: '#fef08a', c2: '#ca8a04', pts: 128 },
    { name: 'Peach', kind: 'peach', r: 49, c1: '#fbcfe8', c2: '#be185d', pts: 256 },
    { name: 'Pineapple', kind: 'pineapple', r: 57, c1: '#fde047', c2: '#a16207', pts: 512 },
    { name: 'Melon', kind: 'melon', r: 65, c1: '#86efac', c2: '#15803d', pts: 1024 },
    { name: 'Watermelon', kind: 'watermelon', r: 75, c1: '#34d399', c2: '#064e3b', pts: 2500 }
  ];

  function drawRealisticFruit(ctx, x, y, r, tier, rot = 0) {
    const f = FRUITS_DATA[tier];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    if (f.kind === 'grape') {
      // Cluster of individual purple grapes with stem & grape leaf
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = Math.max(2, r * 0.09);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.65);
      ctx.quadraticCurveTo(r * 0.1, -r * 1.05, r * 0.35, -r * 1.1);
      ctx.stroke();

      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.ellipse(-r * 0.28, -r * 0.85, r * 0.34, r * 0.18, -0.45, 0, Math.PI * 2);
      ctx.fill();

      const br = r * 0.29;
      const cluster = [
        [-0.52, -0.42], [0, -0.46], [0.52, -0.42],
        [-0.36, -0.02], [0.36, -0.02], [0, 0.02],
        [-0.22, 0.38], [0.22, 0.38],
        [0, 0.72]
      ];
      cluster.forEach(([ox, oy]) => {
        const gx = ox * r, gy = oy * r;
        const gGrad = ctx.createRadialGradient(gx - br * 0.3, gy - br * 0.3, br * 0.1, gx, gy, br);
        gGrad.addColorStop(0, '#f3e8ff');
        gGrad.addColorStop(0.3, '#a855f7');
        gGrad.addColorStop(1, '#4c1d95');
        ctx.fillStyle = gGrad;
        ctx.beginPath();
        ctx.arc(gx, gy, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    } else if (f.kind === 'cherry') {
      // Twin glossy cherries connected by curved green stems
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.34, r * 0.15);
      ctx.quadraticCurveTo(-r * 0.1, -r * 0.75, r * 0.15, -r * 0.92);
      ctx.quadraticCurveTo(r * 0.25, -r * 0.55, r * 0.36, r * 0.2);
      ctx.stroke();

      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(r * 0.34, -r * 0.84, r * 0.28, r * 0.14, -0.3, 0, Math.PI * 2);
      ctx.fill();

      const cr = r * 0.48;
      [[-r * 0.35, r * 0.22], [r * 0.35, r * 0.28]].forEach(([cx, cy]) => {
        const g = ctx.createRadialGradient(cx - cr * 0.3, cy - cr * 0.3, cr * 0.1, cx, cy, cr);
        g.addColorStop(0, '#ffe4e6');
        g.addColorStop(0.25, '#f43f5e');
        g.addColorStop(1, '#881337');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (f.kind === 'strawberry') {
      // Tapered heart-cone strawberry with leafy calyx & yellow achenes
      const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#fda4af');
      g.addColorStop(0.3, '#f43f5e');
      g.addColorStop(1, '#881337');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.95);
      ctx.bezierCurveTo(-r * 0.95, r * 0.45, -r * 0.95, -r * 0.55, 0, -r * 0.52);
      ctx.bezierCurveTo(r * 0.95, -r * 0.55, r * 0.95, r * 0.45, 0, r * 0.95);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      [[-0.35, -0.15], [0, -0.1], [0.35, -0.15], [-0.25, 0.22], [0.25, 0.22], [0, 0.52]].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.ellipse(sx * r, sy * r, 1.3, 2.1, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -r * 0.52);
      ctx.lineTo(-r * 0.2, -r * 0.34);
      ctx.lineTo(0, -r * 0.78);
      ctx.lineTo(r * 0.2, -r * 0.34);
      ctx.lineTo(r * 0.55, -r * 0.52);
      ctx.lineTo(0, -r * 0.18);
      ctx.closePath();
      ctx.fill();
    } else if (f.kind === 'apple') {
      // Indented apple lobes with woody stem & leaf
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.25, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#fecaca');
      g.addColorStop(0.28, '#ef4444');
      g.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.58);
      ctx.bezierCurveTo(-r * 0.65, -r * 0.95, -r * 1.05, -r * 0.1, -r * 0.72, r * 0.65);
      ctx.bezierCurveTo(-r * 0.4, r * 0.98, -r * 0.12, r * 0.85, 0, r * 0.78);
      ctx.bezierCurveTo(r * 0.12, r * 0.85, r * 0.4, r * 0.98, r * 0.72, r * 0.65);
      ctx.bezierCurveTo(r * 1.05, -r * 0.1, r * 0.65, -r * 0.95, 0, -r * 0.58);
      ctx.fill();

      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.55);
      ctx.quadraticCurveTo(r * 0.08, -r * 0.92, r * 0.18, -r * 0.98);
      ctx.stroke();

      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.ellipse(r * 0.34, -r * 0.82, r * 0.28, r * 0.14, -0.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.kind === 'banana') {
      // Golden crescent banana inside soft aura circle
      ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
      ctx.beginPath();
      ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createLinearGradient(-r * 0.6, -r * 0.6, r * 0.6, r * 0.6);
      g.addColorStop(0, '#fef9c3');
      g.addColorStop(0.5, '#facc15');
      g.addColorStop(1, '#ca8a04');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-r * 0.58, -r * 0.52);
      ctx.quadraticCurveTo(-r * 0.65, r * 0.68, r * 0.66, r * 0.48);
      ctx.quadraticCurveTo(r * 0.05, r * 0.18, -r * 0.36, -r * 0.6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#713f12';
      ctx.beginPath();
      ctx.arc(-r * 0.48, -r * 0.58, r * 0.09, 0, Math.PI * 2);
      ctx.arc(r * 0.68, r * 0.47, r * 0.07, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.kind === 'pineapple') {
      // Oval pineapple body with cross-hatch grid & spiky green crown
      const g = ctx.createRadialGradient(-r * 0.25, -r * 0.1, r * 0.1, 0, r * 0.1, r * 0.85);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.45, '#eab308');
      g.addColorStop(1, '#854d0e');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.16, r * 0.66, r * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.16, r * 0.65, r * 0.77, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = 'rgba(113, 63, 18, 0.38)';
      ctx.lineWidth = 1.5;
      for (let d = -r; d <= r; d += r * 0.34) {
        ctx.beginPath(); ctx.moveTo(d - r * 0.5, -r * 0.6); ctx.lineTo(d + r * 0.5, r); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(d + r * 0.5, -r * 0.6); ctx.lineTo(d - r * 0.5, r); ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = '#16a34a';
      [[-0.32, -0.52, -0.45, -0.95], [0, -0.56, 0, -1.04], [0.32, -0.52, 0.45, -0.95]].forEach(([bx, by, tx, ty]) => {
        ctx.beginPath();
        ctx.moveTo((bx - 0.16) * r, by * r);
        ctx.lineTo(tx * r, ty * r);
        ctx.lineTo((bx + 0.16) * r, by * r);
        ctx.closePath();
        ctx.fill();
      });
    } else {
      // Orange, Peach, Melon, Watermelon
      const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.08, 0, 0, r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.24, f.c1);
      grad.addColorStop(1, f.c2);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      if (f.kind === 'melon' || f.kind === 'watermelon') {
        ctx.save();
        ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, Math.PI * 2); ctx.clip();
        ctx.strokeStyle = f.kind === 'watermelon' ? '#022c22' : '#16a34a';
        ctx.lineWidth = Math.max(2.5, r * 0.11);
        for (const offset of [-0.52, 0, 0.52]) {
          ctx.beginPath();
          ctx.ellipse(offset * r, 0, r * 0.24, r * 0.96, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (f.kind === 'peach') {
        ctx.strokeStyle = 'rgba(157, 23, 77, 0.38)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(r * 0.16, 0, r * 0.64, Math.PI * 0.65, Math.PI * 1.35);
        ctx.stroke();
      }

      if (f.kind === 'orange' || f.kind === 'peach') {
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.ellipse(r * 0.22, -r * 0.92, r * 0.24, r * 0.12, -0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.3, -r * 0.3, r * 0.18, r * 0.1, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // =========================================================================
  // 5. ALL 30 UPGRADED OFFLINE GAME ENGINES
  // =========================================================================
  const GAMES_CATALOG = [
    // --- 1. FRUIT MERGE (SUIKA DELUXE — REAL BOTANICAL FRUITS + SLIDING AIM) ---
    {
      id: 'fruit_merge',
      num: 1,
      title: 'Fruit Merge (Suika)',
      cat: 'Merge & Puzzle',
      icon: '🍉',
      desc: 'Realistic botanical fruits (grape clusters, cherries, strawberries, apples & melons) with smooth sliding drop aim!',
      mount(host, ctrl) {
        const W = 340, H = 445, DANGER_Y = 80;
        const fx = createFX();
        host.innerHTML = `
          <div class="oal-hud">
            <span id="fm-score">Score: 0</span>
            <span id="fm-next">Next: Strawberry</span>
            <button class="oal-btn" id="fm-reset">↺ Restart</button>
          </div>
          <div style="display:flex; gap:4px; align-items:center; justify-content:center; flex-wrap:wrap; font-size:0.72rem; color:#cbd5e1;">
            <span>🍒›🍓›🍇›🍊›🍎›🍌›🍑›🍍›🍈›🍉</span>
          </div>
          <canvas class="oal-canvas" id="fm-cv" width="${W}" height="${H}"></canvas>
          <div class="oal-hint">Slide pointer or ◀ ▶ arrows to glide • Click/Space to drop!</div>
        `;
        const cv = host.querySelector('#fm-cv');
        const ctx = setupCrispCanvas(cv, W, H);
        const scoreEl = host.querySelector('#fm-score'), nextEl = host.querySelector('#fm-next');

        let balls = [], score = 0, targetX = W / 2, aimX = W / 2, curTier = 0, nextTier = 1;
        let dropCooldown = 0, gameOver = false, dangerFrames = 0, combo = 0, comboTimer = 0;

        function reset() {
          balls = []; score = 0; curTier = Math.floor(Math.random() * 3); nextTier = Math.floor(Math.random() * 4);
          gameOver = false; dangerFrames = 0; combo = 0; comboTimer = 0;
          scoreEl.textContent = 'Score: 0';
          nextEl.textContent = `Next: ${FRUITS_DATA[nextTier].name}`;
        }
        reset();
        host.querySelector('#fm-reset').onclick = reset;

        function spawnFruit() {
          if (gameOver || dropCooldown > 0) return;
          const f = FRUITS_DATA[curTier];
          const clampedX = Math.max(f.r + 6, Math.min(W - f.r - 6, aimX));
          balls.push({
            x: clampedX, y: 42,
            vx: (Math.random() - 0.5) * 0.25, vy: 1.8,
            rot: 0, tier: curTier, r: f.r, age: 0, scale: 1.25
          });
          SFX.pop(curTier + 1);
          curTier = nextTier;
          nextTier = Math.floor(Math.random() * 4);
          nextEl.textContent = `Next: ${FRUITS_DATA[nextTier].name}`;
          dropCooldown = 16;
        }

        cv.addEventListener('pointermove', (e) => {
          const rect = cv.getBoundingClientRect();
          targetX = ((e.clientX - rect.left) / rect.width) * W;
        });
        cv.addEventListener('pointerdown', (e) => {
          const rect = cv.getBoundingClientRect();
          targetX = ((e.clientX - rect.left) / rect.width) * W;
          aimX = targetX;
          spawnFruit();
        });
        ctrl.onKey = (e) => {
          if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) || ['ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
          if (e.key === 'ArrowLeft') targetX = Math.max(20, targetX - 24);
          if (e.key === 'ArrowRight') targetX = Math.min(W - 20, targetX + 24);
          if (e.code === 'Space' || e.key === 'ArrowDown') spawnFruit();
        };

        function step() {
          if (dropCooldown > 0) dropCooldown--;
          if (comboTimer > 0) comboTimer--; else combo = 0;
          aimX += (targetX - aimX) * 0.28;

          if (!gameOver) {
            for (let sub = 0; sub < 3; sub++) {
              for (let i = 0; i < balls.length; i++) {
                const b = balls[i];
                b.age++;
                b.scale += (1 - b.scale) * 0.14;
                b.vy += 0.16;
                b.vx *= 0.992;
                b.vy *= 0.995;
                b.x += b.vx;
                b.y += b.vy;
                b.rot += b.vx * 0.015;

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
                    if (a.tier === b.tier && a.tier < FRUITS_DATA.length - 1 && !mergedPair) {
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
                const nf = FRUITS_DATA[newTier];
                const mx = (a.x + b.x) * 0.5, my = (a.y + b.y) * 0.5;
                balls.splice(j, 1);
                balls.splice(i, 1);
                balls.push({ x: mx, y: my, vx: 0, vy: -1.4, rot: 0, tier: newTier, r: nf.r, age: 0, scale: 1.44 });
                combo++; comboTimer = 95;
                const juiceBonus = hasPerk('perk_fruit') ? 1.25 : 1;
                const gained = Math.round(nf.pts * Math.min(4, combo) * juiceBonus);
                score += gained;
                scoreEl.textContent = `Score: ${score}`;
                ctrl.reportScore(score, 8 + combo * 2);
                fx.burst(mx, my, nf.c1, hasPerk('perk_fruit') ? 26 : 16, 4.5);
                fx.ring(mx, my, nf.c1, nf.r * 1.6);
                fx.popup(mx, my - 10, combo > 1 ? `${nf.name}! +${gained} (${combo}x)` : `${nf.name}! +${gained}`, nf.c1);
                fx.addShake(Math.min(7, newTier));
                SFX.merge(newTier + combo);
              }
            }

            const aboveLine = balls.some((b) => b.age > 95 && b.y - b.r < DANGER_Y);
            if (aboveLine) {
              dangerFrames++;
              if (dangerFrames > 90) { gameOver = true; SFX.lose(); }
            } else {
              dangerFrames = Math.max(0, dangerFrames - 2);
            }
          }

          ctx.clearRect(0, 0, W, H);
          const didShake = fx.preRender(ctx);

          ctx.save();
          ctx.strokeStyle = dangerFrames > 0 ? '#ef4444' : 'rgba(248, 113, 113, 0.35)';
          ctx.lineWidth = dangerFrames > 0 ? 2.5 : 1.5;
          ctx.setLineDash([7, 6]);
          ctx.beginPath(); ctx.moveTo(0, DANGER_Y); ctx.lineTo(W, DANGER_Y); ctx.stroke();
          ctx.restore();

          if (!gameOver && dropCooldown === 0) {
            const hf = FRUITS_DATA[curTier];
            const gx = Math.max(hf.r + 6, Math.min(W - hf.r - 6, aimX));
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
            ctx.beginPath(); ctx.moveTo(gx, 42); ctx.lineTo(gx, H); ctx.stroke();
            drawRealisticFruit(ctx, gx, 42, hf.r, curTier, 0);
          }

          balls.forEach((b) => {
            drawRealisticFruit(ctx, b.x, b.y, b.r * b.scale, b.tier, b.rot);
          });

          fx.postRender(ctx, didShake);
          if (gameOver) drawOverlay(ctx, W, H, 'Basket Overflow!', `Final Score: ${score} • Click Restart`);
          ctrl.raf = requestAnimationFrame(step);
        }
        ctrl.raf = requestAnimationFrame(step);
      }
    },

    // --- 2. 2048 NEON SLIDE (TRUE 60FPS CANVAS TILE SLIDE ANIMATION + UNDO) ---
    {
      id: 'game_2048',
      num: 2,
      title: '2048 Neon Slide',
      cat: 'Merge & Puzzle',
      icon: '🔢',
      desc: 'Crisp 60fps interpolated tile sliding physics, swipe/arrow controls, & Undo!',
      mount(host, ctrl) {
        const SIZE = 296, PAD = 10, GAP = 8;
        const CELL = (SIZE - PAD * 2 - GAP * 3) / 4;
        const COLORS = {
          2: '#334155', 4: '#475569', 8: '#0284c7',
          16: '#2563eb', 32: '#7c3aed', 64: '#c026d3', 128: '#e11d48',
          256: '#ea580c', 512: '#d97706', 1024: '#16a34a', 2048: '#eab308'
        };
        const fx = createFX();

        host.innerHTML = `
          <div class="oal-hud">
            <span id="g2048-sc">Score: 0</span>
            <button class="oal-btn" id="g2048-undo" disabled style="opacity:0.45;">↩ Undo (0)</button>
            <button class="oal-btn" id="g2048-rst">↺ New</button>
          </div>
          <canvas class="oal-canvas" id="g2048-cv" width="${SIZE}" height="${SIZE}"></canvas>
          <div style="display:flex; gap:6px;">
            <button class="oal-btn" data-m="L">◀</button>
            <button class="oal-btn" data-m="U">▲</button>
            <button class="oal-btn" data-m="D">▼</button>
            <button class="oal-btn" data-m="R">▶</button>
          </div>
        `;
        const cv = host.querySelector('#g2048-cv');
        const ctx = setupCrispCanvas(cv, SIZE, SIZE);
        const scEl = host.querySelector('#g2048-sc');
        const undoBtn = host.querySelector('#g2048-undo');

        let grid = Array(16).fill(0), score = 0, history = [];
        let animTiles = [], animProgress = 1;

        function cellXY(idx) {
          const r = Math.floor(idx / 4), c = idx % 4;
          return { x: PAD + c * (CELL + GAP), y: PAD + r * (CELL + GAP) };
        }

        function syncHud() {
          scEl.textContent = `Score: ${score}`;
          undoBtn.textContent = `↩ Undo (${history.length})`;
          undoBtn.disabled = history.length === 0;
          undoBtn.style.opacity = history.length ? '1' : '0.45';
        }

        function addTile(spawnAnim = true) {
          const empty = grid.map((v, i) => (v === 0 ? i : -1)).filter((i) => i !== -1);
          if (empty.length) {
            const pick = empty[Math.floor(Math.random() * empty.length)];
            const val = Math.random() < 0.9 ? 2 : 4;
            grid[pick] = val;
            if (spawnAnim) {
              const p = cellXY(pick);
              animTiles.push({ val, sx: p.x, sy: p.y, tx: p.x, ty: p.y, scaleFrom: 0.1, isNew: true });
            }
          }
        }

        function move(dir) {
          const prevGrid = [...grid];
          const prevScore = score;
          let moved = false;
          let mergeCount = 0;
          const nextGrid = Array(16).fill(0);
          const nextAnims = [];

          for (let lineIdx = 0; lineIdx < 4; lineIdx++) {
            const indices = [];
            for (let step = 0; step < 4; step++) {
              const idx = dir === 'L' ? lineIdx * 4 + step
                : dir === 'R' ? lineIdx * 4 + (3 - step)
                : dir === 'U' ? step * 4 + lineIdx
                : (3 - step) * 4 + lineIdx;
              indices.push(idx);
            }

            const items = [];
            indices.forEach((idx) => {
              if (grid[idx] !== 0) items.push({ val: grid[idx], fromIdx: idx });
            });

            let targetPos = 0;
            for (let k = 0; k < items.length; k++) {
              const cur = items[k];
              const destIdx = indices[targetPos];
              const pFrom = cellXY(cur.fromIdx);
              const pTo = cellXY(destIdx);

              if (k + 1 < items.length && items[k + 1].val === cur.val) {
                const nextItem = items[k + 1];
                const pFrom2 = cellXY(nextItem.fromIdx);
                const mergedVal = cur.val * 2;
                nextGrid[destIdx] = mergedVal;
                score += mergedVal;
                mergeCount++;
                moved = true;
                nextAnims.push({ val: cur.val, sx: pFrom.x, sy: pFrom.y, tx: pTo.x, ty: pTo.y, scaleFrom: 1 });
                nextAnims.push({ val: cur.val, sx: pFrom2.x, sy: pFrom2.y, tx: pTo.x, ty: pTo.y, scaleFrom: 1 });
                nextAnims.push({ val: mergedVal, sx: pTo.x, sy: pTo.y, tx: pTo.x, ty: pTo.y, scaleFrom: 1.28, isMerge: true });
                fx.burst(pTo.x + CELL / 2, pTo.y + CELL / 2, COLORS[mergedVal] || '#38bdf8', 8, 2.5);
                k++;
              } else {
                nextGrid[destIdx] = cur.val;
                if (cur.fromIdx !== destIdx) moved = true;
                nextAnims.push({ val: cur.val, sx: pFrom.x, sy: pFrom.y, tx: pTo.x, ty: pTo.y, scaleFrom: 1 });
              }
              targetPos++;
            }
          }

          if (moved) {
            history.push({ grid: prevGrid, score: prevScore });
            if (history.length > 10) history.shift();
            grid = nextGrid;
            animTiles = nextAnims;
            animProgress = 0;
            addTile(true);
            SFX.pop(mergeCount > 0 ? 4 : 2);
            ctrl.reportScore(score, 4 + mergeCount * 2);
            syncHud();
          }
        }

        function undo() {
          if (!history.length) return;
          const last = history.pop();
          grid = last.grid; score = last.score;
          animTiles = []; animProgress = 1;
          SFX.pop(1); syncHud();
        }

        function reset() {
          grid = Array(16).fill(0); score = 0; history = []; animTiles = []; animProgress = 1;
          addTile(false); addTile(false); syncHud();
        }

        undoBtn.onclick = undo;
        host.querySelector('#g2048-rst').onclick = reset;
        host.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => move(b.dataset.m)));

        let sx = 0, sy = 0;
        cv.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
        cv.addEventListener('pointerup', (e) => {
          const dx = e.clientX - sx, dy = e.clientY - sy;
          if (Math.max(Math.abs(dx), Math.abs(dy)) > 22) {
            if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'R' : 'L');
            else move(dy > 0 ? 'D' : 'U');
          }
        });

        ctrl.onKey = (e) => {
          const k = e.key.toLowerCase();
          if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) e.preventDefault();
          if (k === 'arrowleft' || k === 'a') move('L');
          if (k === 'arrowright' || k === 'd') move('R');
          if (k === 'arrowup' || k === 'w') move('U');
          if (k === 'arrowdown' || k === 's') move('D');
          if (k === 'z') undo();
        };

        function drawTileBox(x, y, val, scale = 1) {
          const col = COLORS[val] || '#10b981';
          ctx.save();
          ctx.translate(x + CELL / 2, y + CELL / 2);
          ctx.scale(scale, scale);
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.roundRect(-CELL / 2, -CELL / 2, CELL, CELL, 10);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.25)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = `900 ${val >= 1024 ? 17 : val >= 128 ? 20 : 23}px Inter, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(val), 0, 1);
          ctx.restore();
        }

        function loop() {
          ctx.clearRect(0, 0, SIZE, SIZE);
          // Empty slot backgrounds
          for (let i = 0; i < 16; i++) {
            const p = cellXY(i);
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.roundRect(p.x, p.y, CELL, CELL, 10);
            ctx.fill();
          }

          if (animProgress < 1) {
            animProgress = Math.min(1, animProgress + 0.16);
            const ease = 1 - Math.pow(1 - animProgress, 3);
            animTiles.forEach((t) => {
              if (t.isNew || t.isMerge) {
                const sc = t.scaleFrom + (1 - t.scaleFrom) * ease;
                drawTileBox(t.tx, t.ty, t.val, sc);
              } else {
                const ix = t.sx + (t.tx - t.sx) * ease;
                const iy = t.sy + (t.ty - t.sy) * ease;
                drawTileBox(ix, iy, t.val, 1);
              }
            });
          } else {
            grid.forEach((val, idx) => {
              if (val !== 0) {
                const p = cellXY(idx);
                drawTileBox(p.x, p.y, val, 1);
              }
            });
          }

          fx.postRender(ctx, false);
          ctrl.raf = requestAnimationFrame(loop);
        }

        reset();
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 3. BLOCK STACKER (TETRIS WITH SMOOTH GLIDE, GHOST PIECE & HARD DROP) ---
    {
      id: 'block_stacker',
      num: 3,
      title: 'Block Stacker (Tetris)',
      cat: 'Merge & Puzzle',
      icon: '🧱',
      desc: 'Smooth sliding pieces, Ghost drop shadow, Next piece preview, & Hard Drop (Space)!',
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
        const fx = createFX();
        host.innerHTML = `
          <div class="oal-hud">
            <span id="tet-sc">Score: 0 • Lv.1</span>
            <span id="tet-nxt">Next: 🟦</span>
            <button class="oal-btn" id="tet-rst">↺ Reset</button>
          </div>
          <canvas class="oal-canvas" id="tet-cv" width="${COLS * SZ}" height="${ROWS * SZ}"></canvas>
          <div style="display:flex; gap:6px;">
            <button class="oal-btn" id="tet-l">◀</button>
            <button class="oal-btn" id="tet-rot">↻ Rotate</button>
            <button class="oal-btn" id="tet-r">▶</button>
            <button class="oal-btn primary" id="tet-hd">⏬ Hard Drop</button>
          </div>
        `;
        const cv = host.querySelector('#tet-cv');
        const ctx = setupCrispCanvas(cv, COLS * SZ, ROWS * SZ);
        const scEl = host.querySelector('#tet-sc'), nxtEl = host.querySelector('#tet-nxt');
        const ICONS = ['🟦', '🟨', '🟪', '🟧', '🔷', '🟥', '🟩'];

        let board, cur, nextIdx, score, linesTotal, over, tick = 0;

        function randIdx() { return Math.floor(Math.random() * SHAPES.length); }

        function newPiece() {
          const idx = nextIdx !== undefined ? nextIdx : randIdx();
          nextIdx = randIdx();
          nxtEl.textContent = `Next: ${ICONS[nextIdx]}`;
          cur = { m: SHAPES[idx].map((r) => [...r]), c: PAL[idx], x: 3, y: 0, rx: 3, ry: 0 };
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
          for (const kick of [0, -1, 1, -2, 2]) {
            if (!collide(rot, cur.x + kick, cur.y)) {
              cur.m = rot; cur.x += kick; SFX.pop(1); return;
            }
          }
        }

        function lock() {
          cur.m.forEach((r, y) => r.forEach((v, x) => { if (v && cur.y + y >= 0) board[cur.y + y][cur.x + x] = cur.c; }));
          let lines = 0;
          for (let y = ROWS - 1; y >= 0; y--) {
            if (board[y].every(Boolean)) {
              fx.burst((COLS * SZ) / 2, y * SZ + 10, '#38bdf8', 22, 4.5);
              board.splice(y, 1);
              board.unshift(Array(COLS).fill(null));
              lines++;
              y++;
            }
          }
          if (lines) {
            linesTotal += lines;
            const pts = [0, 100, 300, 500, 800][lines] || lines * 250;
            score += pts;
            const lv = Math.floor(linesTotal / 5) + 1;
            scEl.textContent = `Score: ${score} • Lv.${lv}`;
            fx.popup((COLS * SZ) / 2, cur.y * SZ, lines === 4 ? `TETRIS +${pts}!` : `+${pts}`, '#fde047');
            fx.addShake(lines * 2);
            ctrl.reportScore(score, 15 + lines * 5);
            SFX.merge(lines + 2);
          } else {
            SFX.pop(1);
          }
          newPiece();
        }

        function drop() {
          if (over) return;
          if (!collide(cur.m, cur.x, cur.y + 1)) cur.y++;
          else lock();
        }

        function hardDrop() {
          if (over) return;
          let dist = 0;
          while (!collide(cur.m, cur.x, cur.y + 1)) { cur.y++; dist++; }
          cur.ry = cur.y;
          score += dist * 2;
          scEl.textContent = `Score: ${score} • Lv.${Math.floor(linesTotal / 5) + 1}`;
          lock();
        }

        function reset() {
          board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
          score = 0; linesTotal = 0; over = false; nextIdx = randIdx();
          scEl.textContent = 'Score: 0 • Lv.1';
          newPiece();
        }
        reset();

        host.querySelector('#tet-rst').onclick = reset;
        host.querySelector('#tet-l').onclick = () => { if (!over && !collide(cur.m, cur.x - 1, cur.y)) cur.x--; };
        host.querySelector('#tet-r').onclick = () => { if (!over && !collide(cur.m, cur.x + 1, cur.y)) cur.x++; };
        host.querySelector('#tet-rot').onclick = rotate;
        host.querySelector('#tet-hd').onclick = hardDrop;

        ctrl.onKey = (e) => {
          if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code) || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
          if (e.key === 'ArrowLeft' && !collide(cur.m, cur.x - 1, cur.y)) cur.x--;
          if (e.key === 'ArrowRight' && !collide(cur.m, cur.x + 1, cur.y)) cur.x++;
          if (e.key === 'ArrowUp') rotate();
          if (e.key === 'ArrowDown') drop();
          if (e.code === 'Space') hardDrop();
        };

        function drawBlock(x, y, col, alpha = 1) {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.roundRect(x * SZ + 1, y * SZ + 1, SZ - 2, SZ - 2, 4);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.fillRect(x * SZ + 3, y * SZ + 2, SZ - 6, 3);
          ctx.restore();
        }

        function loop() {
          tick++;
          const speed = Math.max(7, 26 - Math.floor(linesTotal / 5) * 3);
          if (!over && tick % speed === 0) drop();

          ctx.clearRect(0, 0, COLS * SZ, ROWS * SZ);
          const didShake = fx.preRender(ctx);

          ctx.strokeStyle = 'rgba(255,255,255,0.04)';
          for (let x = 1; x < COLS; x++) { ctx.beginPath(); ctx.moveTo(x * SZ, 0); ctx.lineTo(x * SZ, ROWS * SZ); ctx.stroke(); }

          board.forEach((r, y) => r.forEach((c, x) => { if (c) drawBlock(x, y, c); }));

          if (cur && !over) {
            cur.rx += (cur.x - cur.rx) * 0.42;
            cur.ry += (cur.y - cur.ry) * 0.42;
            let ghostY = cur.y;
            while (!collide(cur.m, cur.x, ghostY + 1)) ghostY++;
            cur.m.forEach((r, y) => r.forEach((v, x) => { if (v) drawBlock(cur.x + x, ghostY + y, cur.c, 0.2); }));
            cur.m.forEach((r, y) => r.forEach((v, x) => { if (v) drawBlock(cur.rx + x, cur.ry + y, cur.c, 1); }));
          }

          fx.postRender(ctx, didShake);
          if (over) drawOverlay(ctx, COLS * SZ, ROWS * SZ, 'Stack Full!', `Score: ${score} • Click Reset`);
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 4. GEM MATCH-3 (SLIDING SWAP ANIMATION & CASCADE COMBOS) ---
    {
      id: 'gem_match',
      num: 4,
      title: 'Gem Match-3',
      cat: 'Merge & Puzzle',
      icon: '💎',
      desc: 'Smooth gem swap slides, 4-match ⚡ Blasters, & chain cascade multipliers!',
      mount(host, ctrl) {
        const GEMS = ['💎', '🔥', '🍀', '🔮', '🌟', '🍇'];
        const N = 6;
        let board = [], sel = null, score = 0, cascade = 0, busy = false;

        function randGem() { return GEMS[Math.floor(Math.random() * GEMS.length)]; }

        function clearMatches() {
          let hit = new Set();
          let spawnBombAt = null;
          for (let r = 0; r < N; r++) {
            for (let c = 0; c < N - 2; c++) {
              const g = board[r * N + c];
              if (g && g !== '⚡' && g === board[r * N + c + 1] && g === board[r * N + c + 2]) {
                hit.add(r * N + c); hit.add(r * N + c + 1); hit.add(r * N + c + 2);
                if (c + 3 < N && board[r * N + c + 3] === g) { hit.add(r * N + c + 3); spawnBombAt = r * N + c + 1; }
              }
            }
          }
          for (let c = 0; c < N; c++) {
            for (let r = 0; r < N - 2; r++) {
              const g = board[r * N + c];
              if (g && g !== '⚡' && g === board[(r + 1) * N + c] && g === board[(r + 2) * N + c]) {
                hit.add(r * N + c); hit.add((r + 1) * N + c); hit.add((r + 2) * N + c);
                if (r + 3 < N && board[(r + 3) * N + c] === g) { hit.add((r + 3) * N + c); spawnBombAt = (r + 1) * N + c; }
              }
            }
          }
          if (hit.size > 0) {
            cascade++;
            score += hit.size * 15 * cascade;
            ctrl.reportScore(score, 6 * cascade);
            SFX.combo(cascade + 1);
            hit.forEach((i) => (board[i] = null));
            if (spawnBombAt !== null) board[spawnBombAt] = '⚡';
            for (let c = 0; c < N; c++) {
              let col = [];
              for (let r = N - 1; r >= 0; r--) if (board[r * N + c]) col.push(board[r * N + c]);
              while (col.length < N) col.push(randGem());
              for (let r = N - 1; r >= 0; r--) board[r * N + c] = col[N - 1 - r];
            }
            clearMatches();
          }
        }

        function triggerBomb(idx) {
          const r = Math.floor(idx / N), c = idx % N;
          for (let k = 0; k < N; k++) { board[r * N + k] = null; board[k * N + c] = null; }
          score += 120; SFX.boom(); ctrl.reportScore(score, 15);
          for (let colI = 0; colI < N; colI++) {
            let col = [];
            for (let rowI = N - 1; rowI >= 0; rowI--) if (board[rowI * N + colI]) col.push(board[rowI * N + colI]);
            while (col.length < N) col.push(randGem());
            for (let rowI = N - 1; rowI >= 0; rowI--) board[rowI * N + colI] = col[N - 1 - rowI];
          }
          clearMatches();
        }

        function init() {
          board = Array.from({ length: N * N }, randGem);
          score = 0; sel = null; cascade = 0; busy = false;
          clearMatches();
          score = 0; cascade = 0;
          render();
        }

        function clickCell(i) {
          if (busy) return;
          if (board[i] === '⚡') { triggerBomb(i); sel = null; render(); return; }
          if (sel === null) { sel = i; render(); return; }
          const r1 = Math.floor(sel / N), c1 = sel % N;
          const r2 = Math.floor(i / N), c2 = i % N;
          if (Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1) {
            const elA = host.querySelector(`[data-i="${sel}"]`);
            const elB = host.querySelector(`[data-i="${i}"]`);
            if (elA && elB) {
              busy = true;
              const dx = (c2 - c1) * 50, dy = (r2 - r1) * 50;
              elA.style.transform = `translate(${dx}px, ${dy}px)`;
              elB.style.transform = `translate(${-dx}px, ${-dy}px)`;
              const a = sel, b = i;
              setTimeout(() => {
                [board[a], board[b]] = [board[b], board[a]];
                const prevScore = score;
                cascade = 0;
                clearMatches();
                if (score === prevScore) {
                  [board[a], board[b]] = [board[b], board[a]];
                  SFX.pop(1);
                }
                sel = null; busy = false; render();
              }, 160);
              return;
            }
          }
          sel = null; render();
        }

        function render() {
          host.innerHTML = `
            <div class="oal-hud">
              <span>Score: ${score} ${cascade > 1 ? `🔥 ${cascade}x Cascade!` : ''}</span>
              <button class="oal-btn" id="gm-rst">↺ Shuffle</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(${N}, 44px);">
              ${board.map((g, i) => `<button class="oal-cell oal-pop" data-i="${i}" style="width:44px; height:44px; font-size:1.3rem; transition:transform 0.16s ease; ${g === '⚡' ? 'background:#1d4ed8; box-shadow:0 0 12px #38bdf8;' : ''} ${sel === i ? 'border-color:#38bdf8; transform:scale(1.1);' : ''}">${g}</button>`).join('')}
            </div>
            <div class="oal-hint">Swap adjacent crystals • Click ⚡ Blasters to clear an entire row & column!</div>
          `;
          host.querySelector('#gm-rst').onclick = init;
          host.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => clickCell(Number(b.dataset.i))));
        }
        init();
      }
    },

    // --- 5. LIGHTS OUT GRID ---
    {
      id: 'lights_out',
      num: 5,
      title: 'Lights Out Grid',
      cat: 'Merge & Puzzle',
      icon: '💡',
      desc: 'Progress through escalating logic levels by turning every single light off!',
      mount(host, ctrl) {
        let grid = Array(25).fill(false), moves = 0, level = 1, par = 5;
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
              ctrl.reportScore(Math.max(100, 500 - moves * 15) + level * 50, 25);
            }
            render();
          }
        }
        function reset(nextLv = false) {
          if (nextLv) level++;
          grid = Array(25).fill(false);
          moves = 0;
          const taps = Math.min(14, 3 + level * 2);
          par = taps;
          const used = new Set();
          while (used.size < taps) {
            const p = Math.floor(Math.random() * 25);
            if (!used.has(p)) { used.add(p); toggle(p, true); }
          }
          if (grid.every((v) => !v)) toggle(12, true);
          render();
        }
        function render() {
          const solved = grid.every((v) => !v);
          host.innerHTML = `
            <div class="oal-hud">
              <span>Lv.${level} • ${solved ? `🎉 Cleared in ${moves}!` : `Moves: ${moves} (Par ≤${par})`}</span>
              ${solved ? `<button class="oal-btn primary" id="lo-nxt">Next Level ▶</button>` : ''}
              <button class="oal-btn" id="lo-rst">↺ Reset</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(5, 48px);">
              ${grid.map((on, i) => `<button class="oal-cell oal-pop" data-i="${i}" style="width:48px; height:48px; background:${on ? '#facc15' : '#0f172a'}; color:${on ? '#090d16' : '#475569'}; box-shadow:${on ? '0 0 14px rgba(250,204,21,0.55)' : 'none'};">${on ? '💡' : '•'}</button>`).join('')}
            </div>
          `;
          host.querySelector('#lo-rst').onclick = () => reset(false);
          if (solved) host.querySelector('#lo-nxt').onclick = () => reset(true);
          host.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => !solved && toggle(Number(b.dataset.i))));
        }
        reset(false);
      }
    },

    // --- 6. 15-TILE SLIDER (TRUE 60FPS CANVAS TILE SLIDE ANIMATION) ---
    {
      id: 'sliding_15',
      num: 6,
      title: '15-Tile Slider',
      cat: 'Merge & Puzzle',
      icon: '🧩',
      desc: 'Silky 60fps interpolated tile sliding physics — tiles glow emerald when locked in place!',
      mount(host, ctrl) {
        const SIZE = 276, PAD = 10, GAP = 7;
        const CELL = (SIZE - PAD * 2 - GAP * 3) / 4;
        host.innerHTML = `
          <div class="oal-hud">
            <span id="s15-sc">Moves: 0</span>
            <button class="oal-btn" id="s15-rst">↺ Shuffle</button>
          </div>
          <canvas class="oal-canvas" id="s15-cv" width="${SIZE}" height="${SIZE}"></canvas>
          <div class="oal-hint">Click/tap any tile next to the gap or use Arrow Keys to slide!</div>
        `;
        const cv = host.querySelector('#s15-cv');
        const ctx = setupCrispCanvas(cv, SIZE, SIZE);
        const scEl = host.querySelector('#s15-sc');

        let tiles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0], moves = 0;
        let sliding = null;

        function cellXY(idx) {
          const r = Math.floor(idx / 4), c = idx % 4;
          return { x: PAD + c * (CELL + GAP), y: PAD + r * (CELL + GAP) };
        }

        function updateHud() {
          const won = tiles.slice(0, 15).every((v, idx) => v === idx + 1);
          scEl.textContent = won ? `🏆 Cleared in ${moves} moves!` : `Moves: ${moves}`;
        }

        function shuffle() {
          tiles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
          moves = 0; sliding = null;
          for (let k = 0; k < 140; k++) {
            const z = tiles.indexOf(0);
            const r = Math.floor(z / 4), c = z % 4;
            const adj = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
              .filter(([nr, nc]) => nr >= 0 && nr < 4 && nc >= 0 && nc < 4)
              .map(([nr, nc]) => nr * 4 + nc);
            const pick = adj[Math.floor(Math.random() * adj.length)];
            [tiles[z], tiles[pick]] = [tiles[pick], tiles[z]];
          }
          updateHud();
        }

        function tap(i) {
          if (i < 0 || i >= 16) return;
          const z = tiles.indexOf(0);
          const r1 = Math.floor(i / 4), c1 = i % 4, r2 = Math.floor(z / 4), c2 = z % 4;
          if (Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1) {
            const pFrom = cellXY(i), pTo = cellXY(z);
            const val = tiles[i];
            [tiles[i], tiles[z]] = [tiles[z], tiles[i]];
            sliding = { destIdx: z, val, sx: pFrom.x, sy: pFrom.y, tx: pTo.x, ty: pTo.y, t: 0 };
            moves++;
            SFX.pop(val === z + 1 ? 4 : 1);
            if (tiles.slice(0, 15).every((v, idx) => v === idx + 1)) {
              SFX.win();
              ctrl.reportScore(Math.max(100, 600 - moves * 5), 30);
            }
            updateHud();
          }
        }

        host.querySelector('#s15-rst').onclick = shuffle;
        cv.addEventListener('pointerdown', (e) => {
          const rect = cv.getBoundingClientRect();
          const mx = ((e.clientX - rect.left) / rect.width) * SIZE;
          const my = ((e.clientY - rect.top) / rect.height) * SIZE;
          const c = Math.floor((mx - PAD) / (CELL + GAP));
          const r = Math.floor((my - PAD) / (CELL + GAP));
          if (r >= 0 && r < 4 && c >= 0 && c < 4) tap(r * 4 + c);
        });

        ctrl.onKey = (e) => {
          const z = tiles.indexOf(0), r = Math.floor(z / 4), c = z % 4;
          if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
          if (e.key === 'ArrowUp' && r < 3) tap((r + 1) * 4 + c);
          if (e.key === 'ArrowDown' && r > 0) tap((r - 1) * 4 + c);
          if (e.key === 'ArrowLeft' && c < 3) tap(r * 4 + (c + 1));
          if (e.key === 'ArrowRight' && c > 0) tap(r * 4 + (c - 1));
        };

        function drawTile(x, y, val, inPlace) {
          ctx.fillStyle = inPlace ? '#065f46' : '#1e3a8a';
          ctx.beginPath();
          ctx.roundRect(x, y, CELL, CELL, 10);
          ctx.fill();
          ctx.strokeStyle = inPlace ? '#34d399' : 'rgba(255,255,255,0.28)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 19px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(val), x + CELL / 2, y + CELL / 2 + 1);
        }

        function loop() {
          ctx.clearRect(0, 0, SIZE, SIZE);
          if (sliding && sliding.t < 1) {
            sliding.t = Math.min(1, sliding.t + 0.18);
          } else {
            sliding = null;
          }

          tiles.forEach((val, idx) => {
            if (val === 0) return;
            if (sliding && sliding.destIdx === idx) return;
            const p = cellXY(idx);
            drawTile(p.x, p.y, val, val === idx + 1);
          });

          if (sliding) {
            const ease = 1 - Math.pow(1 - sliding.t, 3);
            const ix = sliding.sx + (sliding.tx - sliding.sx) * ease;
            const iy = sliding.sy + (sliding.ty - sliding.sy) * ease;
            drawTile(ix, iy, sliding.val, sliding.val === sliding.destIdx + 1);
          }

          ctrl.raf = requestAnimationFrame(loop);
        }

        shuffle();
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 7. NEON BRICK BREAKER ---
    {
      id: 'brick_breaker',
      num: 7,
      title: 'Neon Brick Breaker',
      cat: 'Physics & Skill',
      icon: '🏓',
      desc: 'Catch falling power-ups (Wide Paddle & Multiball) and shatter armored neon bricks!',
      mount(host, ctrl) {
        const W = 360, H = 330;
        const fx = createFX();
        host.innerHTML = `
          <div class="oal-hud">
            <span id="bb-sc">Score: 0</span>
            <span id="bb-lv">❤️❤️❤️</span>
            <button class="oal-btn" id="bb-rst">↺ Restart</button>
          </div>
          <canvas class="oal-canvas" id="bb-cv" width="${W}" height="${H}"></canvas>
        `;
        const cv = host.querySelector('#bb-cv');
        const ctx = setupCrispCanvas(cv, W, H);
        const scEl = host.querySelector('#bb-sc'), lvEl = host.querySelector('#bb-lv');
        let px, pw, balls, bricks, powerups, score, lives, stage, over;

        function buildStage(st) {
          bricks = [];
          const rows = Math.min(6, 3 + st);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < 7; c++) {
              const hp = r === 0 && st > 1 ? 2 : 1;
              bricks.push({ x: 14 + c * 48, y: 24 + r * 21, w: 42, h: 15, hp, col: ['#38bdf8', '#a855f7', '#f43f5e', '#facc15', '#22c55e', '#fb923c'][r % 6] });
            }
          }
        }

        function resetBall() {
          balls = [{ x: W / 2, y: H - 55, vx: 2.5 * (Math.random() < 0.5 ? 1 : -1), vy: -3.0 }];
        }

        function init() {
          px = W / 2 - 42; pw = 84; score = 0; lives = 3; stage = 1; over = false; powerups = [];
          buildStage(stage); resetBall();
          scEl.textContent = 'Score: 0';
          lvEl.textContent = '❤️❤️❤️';
        }
        init();
        host.querySelector('#bb-rst').onclick = init;

        cv.addEventListener('pointermove', (e) => {
          const rect = cv.getBoundingClientRect();
          px = Math.max(0, Math.min(W - pw, ((e.clientX - rect.left) / rect.width) * W - pw / 2));
        });

        function loop() {
          if (!over) {
            for (let i = balls.length - 1; i >= 0; i--) {
              const b = balls[i];
              b.x += b.vx; b.y += b.vy;
              if (b.x < 7 || b.x > W - 7) b.vx *= -1;
              if (b.y < 7) b.vy *= -1;
              if (b.y > H - 24 && b.x > px - 4 && b.x < px + pw + 4 && b.vy > 0) {
                b.vy = -Math.abs(b.vy);
                b.vx = ((b.x - (px + pw / 2)) / (pw / 2)) * 3.8;
                SFX.pop(1);
              }
              if (b.y > H + 10) balls.splice(i, 1);

              bricks.forEach((br) => {
                if (br.hp > 0 && b.x > br.x - 4 && b.x < br.x + br.w + 4 && b.y > br.y - 4 && b.y < br.y + br.h + 4) {
                  br.hp--;
                  b.vy *= -1;
                  score += 25;
                  scEl.textContent = `Score: ${score}`;
                  ctrl.reportScore(score, 5);
                  fx.burst(br.x + br.w / 2, br.y + br.h / 2, br.col, 10, 3);
                  SFX.pop(br.hp === 0 ? 4 : 2);
                  if (br.hp === 0 && Math.random() < 0.22) {
                    powerups.push({ x: br.x + br.w / 2, y: br.y, type: Math.random() < 0.5 ? 'MULTI' : 'WIDE' });
                  }
                }
              });
            }

            powerups.forEach((p) => {
              p.y += 2.2;
              if (p.y > H - 26 && p.x > px && p.x < px + pw && !p.used) {
                p.used = true;
                SFX.merge(3);
                if (p.type === 'WIDE') { pw = Math.min(136, pw + 26); fx.popup(px + pw / 2, H - 30, 'WIDE PADDLE!', '#38bdf8'); }
                else if (balls.length) {
                  const ref = balls[0];
                  balls.push({ x: ref.x, y: ref.y, vx: -ref.vx, vy: ref.vy });
                  fx.popup(px + pw / 2, H - 30, 'MULTIBALL!', '#facc15');
                }
              }
            });
            powerups = powerups.filter((p) => !p.used && p.y < H + 20);

            if (balls.length === 0) {
              lives--;
              lvEl.textContent = '❤️'.repeat(Math.max(0, lives)) || '💀';
              fx.addShake(8);
              if (lives <= 0) { over = true; SFX.lose(); }
              else { pw = 84; resetBall(); SFX.lose(); }
            }

            if (bricks.every((b) => b.hp <= 0)) {
              stage++;
              SFX.win();
              fx.popup(W / 2, H / 2, `STAGE ${stage}!`, '#22c55e');
              buildStage(stage);
              resetBall();
            }
          }

          ctx.clearRect(0, 0, W, H);
          const didShake = fx.preRender(ctx);
          bricks.forEach((b) => {
            if (b.hp > 0) {
              ctx.fillStyle = b.col;
              ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 4); ctx.fill();
              if (b.hp > 1) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
            }
          });
          powerups.forEach((p) => {
            ctx.fillStyle = p.type === 'WIDE' ? '#38bdf8' : '#facc15';
            ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#090d16'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(p.type === 'WIDE' ? 'W' : 'M', p.x, p.y + 3);
          });
          ctx.fillStyle = getEquippedTrailColor();
          ctx.beginPath(); ctx.roundRect(px, H - 18, pw, 10, 5); ctx.fill();
          ctx.fillStyle = '#fff';
          balls.forEach((b) => { ctx.beginPath(); ctx.arc(b.x, b.y, 6.5, 0, Math.PI * 2); ctx.fill(); });

          fx.postRender(ctx, didShake);
          if (over) drawOverlay(ctx, W, H, 'Game Over!', `Final Score: ${score} • Click Restart`);
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 8. FLAPPY PLASMA ORB ---
    {
      id: 'flappy_orb',
      num: 8,
      title: 'Flappy Plasma Orb',
      cat: 'Physics & Skill',
      icon: '🛸',
      desc: 'Thread the plasma orb through shifting laser gates to earn Bronze, Silver, & Gold medals!',
      mount(host, ctrl) {
        const W = 340, H = 320;
        const fx = createFX();
        const stars = Array.from({ length: 28 }, () => ({ x: Math.random() * W, y: Math.random() * H, sp: 0.4 + Math.random() * 1.1 }));
        host.innerHTML = `
          <div class="oal-hud">
            <span id="fl-sc">Gates: 0</span>
            <button class="oal-btn" id="fl-rst">↺ Restart</button>
          </div>
          <canvas class="oal-canvas" id="fl-cv" width="${W}" height="${H}"></canvas>
        `;
        const cv = host.querySelector('#fl-cv');
        const ctx = setupCrispCanvas(cv, W, H);
        const scEl = host.querySelector('#fl-sc');
        let y, vy, pipes, score, over, frame, trail = [];
        function init() { y = H / 2; vy = 0; pipes = []; trail = []; score = 0; over = false; frame = 0; scEl.textContent = 'Gates: 0'; }
        function flap() {
          if (over) init();
          else { vy = -5.1; SFX.pop(2); fx.burst(62, y + 6, getEquippedTrailColor(), 6, 2); }
        }
        init();
        host.querySelector('#fl-rst').onclick = init;
        cv.addEventListener('pointerdown', flap);
        ctrl.onKey = (e) => { if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); flap(); } };

        function loop() {
          stars.forEach((s) => { s.x -= s.sp; if (s.x < 0) s.x = W; });
          if (!over) {
            frame++;
            vy += 0.25;
            y += vy;
            trail.push({ x: 70, y });
            if (trail.length > 14) trail.shift();
            if (frame % 92 === 0) pipes.push({ x: W, gapY: 60 + Math.random() * (H - 160), passed: false });
            pipes.forEach((p) => {
              p.x -= 2.45;
              if (!p.passed && p.x < 70) {
                p.passed = true; score++; scEl.textContent = `Gates: ${score}`;
                ctrl.reportScore(score, 10); SFX.merge(1); fx.popup(70, y - 20, '+1', '#4ade80');
              }
              if (70 + 10 > p.x && 70 - 10 < p.x + 38 && (y - 10 < p.gapY || y + 10 > p.gapY + 94)) {
                over = true; SFX.boom(); fx.burst(70, y, '#f43f5e', 20, 4); fx.addShake(8);
              }
            });
            pipes = pipes.filter((p) => p.x > -50);
            if (y < 10 || y > H - 10) { over = true; SFX.boom(); fx.addShake(8); }
          }

          ctx.clearRect(0, 0, W, H);
          const didShake = fx.preRender(ctx);
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          stars.forEach((s) => ctx.fillRect(s.x, s.y, 2, 2));

          pipes.forEach((p) => {
            ctx.fillStyle = '#16a34a';
            ctx.fillRect(p.x, 0, 38, p.gapY);
            ctx.fillRect(p.x, p.gapY + 94, 38, H - p.gapY - 94);
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(p.x - 3, p.gapY - 10, 44, 10);
            ctx.fillRect(p.x - 3, p.gapY + 94, 44, 10);
          });

          const orbCol = getEquippedTrailColor();
          trail.forEach((t, idx) => {
            ctx.globalAlpha = (idx / trail.length) * 0.45;
            ctx.fillStyle = orbCol;
            ctx.beginPath(); ctx.arc(t.x - (trail.length - idx) * 2.2, t.y, (idx / trail.length) * 10, 0, Math.PI * 2); ctx.fill();
          });
          ctx.globalAlpha = 1;

          ctx.fillStyle = orbCol;
          ctx.beginPath(); ctx.arc(70, y, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(74, y - 3, 4, 0, Math.PI * 2); ctx.fill();

          fx.postRender(ctx, didShake);
          if (over) {
            const medal = score >= 15 ? '🥇 Gold' : score >= 8 ? '🥈 Silver' : score >= 3 ? '🥉 Bronze' : 'No Medal';
            drawOverlay(ctx, W, H, `Crashed! Gates: ${score}`, `${medal} • Tap or Space to Retry`);
          }
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 9. COSMIC CYBER PONG ---
    {
      id: 'cosmic_pong',
      num: 9,
      title: 'Cosmic Cyber Pong',
      cat: 'Physics & Skill',
      icon: '🎾',
      desc: 'Slice the ball with paddle momentum in a high-speed neon cyber rally!',
      mount(host, ctrl) {
        const W = 360, H = 260;
        const fx = createFX();
        host.innerHTML = `
          <div class="oal-hud">
            <span id="pg-sc">You 0 : 0 AI</span>
            <button class="oal-btn" id="pg-rst">↺ Reset</button>
          </div>
          <canvas class="oal-canvas" id="pg-cv" width="${W}" height="${H}"></canvas>
        `;
        const cv = host.querySelector('#pg-cv');
        const ctx = setupCrispCanvas(cv, W, H);
        const scEl = host.querySelector('#pg-sc');
        let py = 100, prevPy = 100, ay = 100, bx = W / 2, by = H / 2, vx = 3.4, vy = 2.1, pScore = 0, aScore = 0, trail = [];
        cv.addEventListener('pointermove', (e) => {
          const r = cv.getBoundingClientRect();
          py = Math.max(0, Math.min(H - 56, ((e.clientY - r.top) / r.height) * H - 28));
        });
        host.querySelector('#pg-rst').onclick = () => { pScore = 0; aScore = 0; bx = W / 2; by = H / 2; vx = 3.4; scEl.textContent = 'You 0 : 0 AI'; };

        function loop() {
          const pVel = py - prevPy;
          prevPy = py;
          bx += vx; by += vy;
          trail.push({ x: bx, y: by });
          if (trail.length > 10) trail.shift();

          if (by < 6 || by > H - 6) { vy *= -1; fx.burst(bx, by, '#94a3b8', 5, 2); }
          ay += ((by - 28) - ay) * 0.095;

          const pCol = getEquippedTrailColor();
          if (bx < 22 && by > py - 4 && by < py + 60 && vx < 0) {
            vx = Math.min(7.5, Math.abs(vx) * 1.05);
            vy += pVel * 0.25;
            fx.burst(bx, by, pCol, 12, 3.5);
            SFX.pop(3);
          }
          if (bx > W - 22 && by > ay - 4 && by < ay + 60 && vx > 0) {
            vx = -Math.min(7.5, Math.abs(vx) * 1.05);
            fx.burst(bx, by, '#f43f5e', 12, 3.5);
            SFX.pop(2);
          }
          if (bx < 0) {
            aScore++; bx = W / 2; by = H / 2; vx = 3.4; vy = 2; trail = [];
            scEl.textContent = `You ${pScore} : ${aScore} AI`; fx.addShake(6); SFX.lose();
          }
          if (bx > W) {
            pScore++; bx = W / 2; by = H / 2; vx = -3.4; vy = -2; trail = [];
            scEl.textContent = `You ${pScore} : ${aScore} AI`; ctrl.reportScore(pScore, 12); SFX.win();
          }

          ctx.clearRect(0, 0, W, H);
          const didShake = fx.preRender(ctx);
          ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,0.16)';
          ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);

          trail.forEach((t, i) => {
            ctx.globalAlpha = (i / trail.length) * 0.45;
            ctx.fillStyle = pCol;
            ctx.beginPath(); ctx.arc(t.x, t.y, 5 * (i / trail.length), 0, Math.PI * 2); ctx.fill();
          });
          ctx.globalAlpha = 1;

          ctx.fillStyle = pCol; ctx.beginPath(); ctx.roundRect(10, py, 8, 56, 4); ctx.fill();
          ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.roundRect(W - 18, ay, 8, 56, 4); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
          fx.postRender(ctx, didShake);
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 10. SKY TOWER STACKER ---
    {
      id: 'tower_stack',
      num: 10,
      title: 'Sky Tower Stacker',
      cat: 'Physics & Skill',
      icon: '🏗️',
      desc: 'Hit 3+ PERFECT alignments in a row to expand your skyscraper platform back out!',
      mount(host, ctrl) {
        const W = 320, H = 340;
        const fx = createFX();
        host.innerHTML = `<div class="oal-hud"><span id="ts-sc">Floor: 0</span></div><canvas class="oal-canvas" id="ts-cv" width="${W}" height="${H}"></canvas>`;
        const cv = host.querySelector('#ts-cv');
        const ctx = setupCrispCanvas(cv, W, H);
        const scEl = host.querySelector('#ts-sc');
        let stack, cur, dir, over, streak;
        function init() {
          stack = [{ x: 90, w: 140, col: '#38bdf8' }];
          cur = { x: 0, w: 140, col: '#a855f7' };
          dir = 3.2; over = false; streak = 0; scEl.textContent = 'Floor: 0';
        }
        init();
        function dropSlab() {
          if (over) { init(); return; }
          const top = stack[stack.length - 1];
          const diff = Math.abs(cur.x - top.x);
          const visibleY = H - (Math.min(12, stack.length) + 1) * 22;

          if (diff <= 5) {
            streak++;
            const grow = streak >= 3 ? Math.min(160, top.w + 14) : top.w;
            const nx = Math.max(10, Math.min(W - grow - 10, top.x - (grow - top.w) / 2));
            const hue = (stack.length * 24) % 360;
            stack.push({ x: nx, w: grow, col: `hsl(${hue}, 85%, 62%)` });
            cur = { x: 0, w: grow, col: `hsl(${(hue + 24) % 360}, 85%, 62%)` };
            fx.burst(nx + grow / 2, visibleY, '#fde047', 18, 4);
            fx.popup(nx + grow / 2, visibleY - 8, streak >= 3 ? `PERFECT x${streak}! +WIDTH` : `PERFECT! x${streak}`, '#fde047');
            SFX.combo(streak + 1);
          } else {
            streak = 0;
            const overlapStart = Math.max(top.x, cur.x);
            const overlapEnd = Math.min(top.x + top.w, cur.x + cur.w);
            const newW = overlapEnd - overlapStart;
            if (newW <= 4) { over = true; SFX.lose(); fx.addShake(8); return; }
            const hue = (stack.length * 24) % 360;
            stack.push({ x: overlapStart, w: newW, col: `hsl(${hue}, 82%, 60%)` });
            cur = { x: 0, w: newW, col: `hsl(${(hue + 24) % 360}, 82%, 60%)` };
            SFX.pop(stack.length);
          }
          dir = (dir > 0 ? 1 : -1) * Math.min(7.2, 3.2 + stack.length * 0.15);
          scEl.textContent = `Floor: ${stack.length - 1}`;
          ctrl.reportScore(stack.length - 1, 8 + streak * 3);
        }
        cv.addEventListener('pointerdown', dropSlab);
        ctrl.onKey = (e) => { if (e.code === 'Space') { e.preventDefault(); dropSlab(); } };
        function loop() {
          if (!over) {
            cur.x += dir;
            if (cur.x < 0 || cur.x + cur.w > W) dir *= -1;
          }
          ctx.clearRect(0, 0, W, H);
          const didShake = fx.preRender(ctx);
          const visible = stack.slice(-12);
          visible.forEach((b, i) => {
            ctx.fillStyle = b.col;
            ctx.beginPath(); ctx.roundRect(b.x, H - (i + 1) * 22, b.w, 20, 4); ctx.fill();
          });
          if (!over) {
            ctx.fillStyle = cur.col;
            ctx.beginPath(); ctx.roundRect(cur.x, H - (visible.length + 1) * 22, cur.w, 20, 4); ctx.fill();
          }
          fx.postRender(ctx, didShake);
          if (over) drawOverlay(ctx, W, H, `Tower Height: ${stack.length - 1}`, 'Tap or Space to Retry');
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 11. GRAVITY LANDER ---
    {
      id: 'lunar_lander',
      num: 11,
      title: 'Gravity Lander',
      cat: 'Physics & Skill',
      icon: '🚀',
      desc: 'Control Main, Left, & Right thrusters to touch down gently on the landing pad!',
      mount(host, ctrl) {
        const W = 340, H = 300;
        const fx = createFX();
        host.innerHTML = `
          <div class="oal-hud">
            <span id="ll-st">Fuel: 100%</span>
            <button class="oal-btn" id="ll-rst">↺ Reset</button>
          </div>
          <canvas class="oal-canvas" id="ll-cv" width="${W}" height="${H}"></canvas>
          <div style="display:flex; gap:8px;">
            <button class="oal-btn" id="ll-l">◀ Left</button>
            <button class="oal-btn primary" id="ll-thr">🔥 Main Thrust</button>
            <button class="oal-btn" id="ll-r">Right ▶</button>
          </div>
        `;
        const cv = host.querySelector('#ll-cv');
        const ctx = setupCrispCanvas(cv, W, H);
        const stEl = host.querySelector('#ll-st');
        let x, y, vx, vy, fuel, thrusting, steer, padX, padDir, status;
        function init() {
          x = W / 2; y = 32; vx = 0; vy = 0; fuel = 100; thrusting = false; steer = 0;
          padX = W / 2 - 42; padDir = 0.85; status = 'flying';
        }
        init();
        host.querySelector('#ll-rst').onclick = init;
        const bindHold = (id, fnDown, fnUp) => {
          const el = host.querySelector(id);
          el.onpointerdown = fnDown;
          el.onpointerup = el.onpointerleave = fnUp;
        };
        bindHold('#ll-thr', () => (thrusting = true), () => (thrusting = false));
        bindHold('#ll-l', () => (steer = -1), () => (steer = 0));
        bindHold('#ll-r', () => (steer = 1), () => (steer = 0));
        ctrl.onKey = (e) => {
          if (['ArrowUp', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) || ['ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
          if (e.code === 'Space' || e.key === 'ArrowUp') { thrusting = true; setTimeout(() => (thrusting = false), 140); }
          if (e.key === 'ArrowLeft') { steer = -1; setTimeout(() => (steer = 0), 140); }
          if (e.key === 'ArrowRight') { steer = 1; setTimeout(() => (steer = 0), 140); }
        };

        function loop() {
          if (status === 'flying') {
            padX += padDir;
            if (padX < 16 || padX > W - 100) padDir *= -1;
            vy += 0.052;
            if (thrusting && fuel > 0) { vy -= 0.145; fuel = Math.max(0, fuel - 0.5); fx.burst(x, y + 14, '#fb923c', 2, 1.5); }
            if (steer !== 0 && fuel > 0) { vx += steer * 0.06; fuel = Math.max(0, fuel - 0.25); }
            vx *= 0.99; x += vx; y += vy;
            x = Math.max(16, Math.min(W - 16, x));
            stEl.textContent = `Fuel: ${Math.round(fuel)}% • V-Speed: ${vy.toFixed(1)}`;
            if (y >= H - 32) {
              const onPad = x > padX && x < padX + 84;
              if (onPad && vy <= 1.85 && Math.abs(vx) <= 1.2) {
                status = 'landed'; SFX.win(); fx.burst(x, y, '#22c55e', 24, 4); ctrl.reportScore(Math.round(fuel * 12), 30);
              } else {
                status = 'crashed'; SFX.boom(); fx.burst(x, y, '#ef4444', 28, 5); fx.addShake(10);
              }
            }
          }
          ctx.clearRect(0, 0, W, H);
          const didShake = fx.preRender(ctx);
          ctx.fillStyle = '#334155'; ctx.fillRect(0, H - 10, W, 10);
          ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.roundRect(padX, H - 15, 84, 11, 4); ctx.fill();
          ctx.font = '26px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(status === 'crashed' ? '💥' : '🚀', x, y);
          if (thrusting && fuel > 0 && status === 'flying') ctx.fillText('🔥', x, y + 22);
          fx.postRender(ctx, didShake);
          if (status !== 'flying') {
            drawOverlay(ctx, W, H, status === 'landed' ? '🎉 Soft Touchdown!' : '💥 Lander Destroyed!', status === 'landed' ? `Fuel Bonus: ${Math.round(fuel * 12)} pts` : 'Missed pad or landed too fast');
          }
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 12. POP SHOT DARTS ---
    {
      id: 'balloon_darts',
      num: 12,
      title: 'Pop Shot Darts',
      cat: 'Physics & Skill',
      icon: '🎯',
      desc: 'Snipe fast Golden Balloons (+5 pts) and build hit streaks without missing!',
      mount(host, ctrl) {
        const W = 340, H = 300;
        const fx = createFX();
        host.innerHTML = `<div class="oal-hud"><span id="bd-sc">Score: 0 • Streak: 0</span></div><canvas class="oal-canvas" id="bd-cv" width="${W}" height="${H}"></canvas>`;
        const cv = host.querySelector('#bd-cv');
        const ctx = setupCrispCanvas(cv, W, H);
        const scEl = host.querySelector('#bd-sc');
        let darts = [], balloons = [], score = 0, streak = 0, frame = 0;
        cv.addEventListener('pointerdown', (e) => {
          const r = cv.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * W;
          darts.push({ x, y: H - 20, hit: false });
          SFX.laser();
        });
        function loop() {
          frame++;
          if (frame % 44 === 0) {
            const gold = Math.random() < 0.22;
            balloons.push({ x: -20, y: 35 + Math.random() * 140, sp: gold ? 3.5 : 1.7 + Math.random() * 1.6, gold });
          }
          darts.forEach((d) => {
            d.y -= 7.5;
            if (d.y < -8 && !d.hit) { streak = 0; scEl.textContent = `Score: ${score} • Streak: 0`; }
          });
          balloons.forEach((b) => (b.x += b.sp));
          darts.forEach((d) => {
            balloons.forEach((b) => {
              if (!b.popped && Math.hypot(d.x - b.x, d.y - b.y) < 22) {
                b.popped = true; d.hit = true; d.y = -50; streak++;
                const pts = (b.gold ? 5 : 1) + Math.floor(streak / 3);
                score += pts;
                scEl.textContent = `Score: ${score} • Streak: ${streak}`;
                ctrl.reportScore(score, 6);
                fx.burst(b.x, b.y, b.gold ? '#facc15' : '#f43f5e', 14, 3.5);
                fx.popup(b.x, b.y, `+${pts}`, b.gold ? '#facc15' : '#38bdf8');
                SFX.pop(b.gold ? 6 : 3);
              }
            });
          });
          darts = darts.filter((d) => d.y > -10);
          balloons = balloons.filter((b) => !b.popped && b.x < W + 30);

          ctx.clearRect(0, 0, W, H);
          const didShake = fx.preRender(ctx);
          ctx.font = '24px sans-serif'; ctx.textAlign = 'center';
          balloons.forEach((b) => ctx.fillText(b.gold ? '🌟' : '🎈', b.x, b.y));
          ctx.fillStyle = getEquippedTrailColor();
          darts.forEach((d) => ctx.fillRect(d.x - 2, d.y - 10, 4, 16));
          fx.postRender(ctx, didShake);
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 13. NEON CYBER SNAKE (CONTINUOUS SMOOTH INTERPOLATION) ---
    {
      id: 'neon_snake',
      num: 13,
      title: 'Neon Cyber Snake',
      cat: 'Arcade Action',
      icon: '🐍',
      desc: 'Smooth continuous slither motion, buffered turn queue, & Golden Bonus Orbs!',
      mount(host, ctrl) {
        const SZ = 16, N = 19;
        const fx = createFX();
        host.innerHTML = `
          <div class="oal-hud">
            <span id="sn-sc">Score: 0 • Len: 3</span>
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
        const cv = host.querySelector('#sn-cv');
        const ctx = setupCrispCanvas(cv, SZ * N, SZ * N);
        const scEl = host.querySelector('#sn-sc');
        let snake, prevSnake, dir, turnQueue, food, bonus, score, over, tick = 0;

        function randCell() { return { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; }
        function placeFood() {
          do { food = randCell(); } while (snake.some((s) => s.x === food.x && s.y === food.y));
        }
        function queueDir(nx, ny) {
          const last = turnQueue.length ? turnQueue[turnQueue.length - 1] : dir;
          if (nx !== -last.x && ny !== -last.y && (nx !== last.x || ny !== last.y)) {
            if (turnQueue.length < 2) turnQueue.push({ x: nx, y: ny });
          }
        }
        function init() {
          snake = [{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }];
          prevSnake = snake.map((s) => ({ ...s }));
          dir = { x: 1, y: 0 }; turnQueue = []; bonus = null; score = 0; over = false; tick = 0;
          placeFood(); scEl.textContent = 'Score: 0 • Len: 3';
        }
        init();
        host.querySelector('#sn-rst').onclick = init;
        host.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => {
          const [nx, ny] = b.dataset.d.split(',').map(Number);
          queueDir(nx, ny);
        }));
        ctrl.onKey = (e) => {
          const k = e.key.toLowerCase();
          if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) e.preventDefault();
          if (k === 'arrowleft' || k === 'a') queueDir(-1, 0);
          if (k === 'arrowright' || k === 'd') queueDir(1, 0);
          if (k === 'arrowup' || k === 'w') queueDir(0, -1);
          if (k === 'arrowdown' || k === 's') queueDir(0, 1);
        };
        const STEP_FRAMES = 6;
        function loop() {
          tick++;
          if (bonus) { bonus.ttl--; if (bonus.ttl <= 0) bonus = null; }
          if (!over && tick % STEP_FRAMES === 0) {
            prevSnake = snake.map((s) => ({ ...s }));
            if (turnQueue.length) dir = turnQueue.shift();
            const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
            if (head.x < 0 || head.x >= N || head.y < 0 || head.y >= N || snake.some((s) => s.x === head.x && s.y === head.y)) {
              over = true; SFX.boom(); fx.addShake(8);
            } else {
              snake.unshift(head);
              if (head.x === food.x && head.y === food.y) {
                score += 10;
                fx.burst(food.x * SZ + 8, food.y * SZ + 8, '#f43f5e', 10, 3);
                placeFood();
                if (!bonus && Math.random() < 0.35) bonus = { ...randCell(), ttl: 55 };
                SFX.pop(3); scEl.textContent = `Score: ${score} • Len: ${snake.length}`; ctrl.reportScore(score, 8);
              } else if (bonus && head.x === bonus.x && head.y === bonus.y) {
                score += 40;
                fx.burst(bonus.x * SZ + 8, bonus.y * SZ + 8, '#facc15', 16, 4);
                fx.popup(bonus.x * SZ + 8, bonus.y * SZ, '+40 BONUS!', '#facc15');
                bonus = null;
                SFX.merge(3); scEl.textContent = `Score: ${score} • Len: ${snake.length}`; ctrl.reportScore(score, 15);
              } else {
                snake.pop();
              }
            }
          }
          const t = over ? 1 : (tick % STEP_FRAMES) / STEP_FRAMES;
          ctx.clearRect(0, 0, SZ * N, SZ * N);
          const didShake = fx.preRender(ctx);
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath(); ctx.arc(food.x * SZ + SZ / 2, food.y * SZ + SZ / 2, SZ * 0.38, 0, Math.PI * 2); ctx.fill();
          if (bonus) {
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.arc(bonus.x * SZ + SZ / 2, bonus.y * SZ + SZ / 2, SZ * 0.44, 0, Math.PI * 2); ctx.fill();
          }
          const headCol = getEquippedTrailColor();
          snake.forEach((s, i) => {
            const p = prevSnake[i] || s;
            const ix = p.x + (s.x - p.x) * t;
            const iy = p.y + (s.y - p.y) * t;
            ctx.fillStyle = i === 0 ? headCol : `hsl(${145 + i * 2}, 75%, 50%)`;
            ctx.beginPath();
            ctx.roundRect(ix * SZ + 1, iy * SZ + 1, SZ - 2, SZ - 2, 5);
            ctx.fill();
          });
          fx.postRender(ctx, didShake);
          if (over) drawOverlay(ctx, SZ * N, SZ * N, 'System Crash!', `Score: ${score} • Click Restart`);
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 14. STAR DEFENDER ---
    {
      id: 'space_invaders',
      num: 14,
      title: 'Star Defender',
      cat: 'Arcade Action',
      icon: '👾',
      desc: 'Defeat escalating alien waves, dodge plasma bolts, & collect Triple-Shot cores!',
      mount(host, ctrl) {
        const W = 340, H = 300;
        const fx = createFX();
        host.innerHTML = `
          <div class="oal-hud">
            <span id="si-sc">Score: 0 • Wave 1</span>
            <span id="si-hp">🛡️🛡️🛡️</span>
            <button class="oal-btn" id="si-rst">↺ Reset</button>
          </div>
          <canvas class="oal-canvas" id="si-cv" width="${W}" height="${H}"></canvas>
        `;
        const cv = host.querySelector('#si-cv');
        const ctx = setupCrispCanvas(cv, W, H);
        const scEl = host.querySelector('#si-sc'), hpEl = host.querySelector('#si-hp');
        let px, lasers, enemyLasers, aliens, dir, score, wave, hp, spreadTimer, over, frame;

        function spawnWave(w) {
          aliens = []; dir = 1.1 + w * 0.22;
          for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) {
            aliens.push({ x: 35 + c * 40, y: 28 + r * 28, alive: true, icon: ['🛸', '👾', '🐙'][r] });
          }
        }
        function init() {
          px = W / 2; lasers = []; enemyLasers = []; score = 0; wave = 1; hp = 3; spreadTimer = 0; over = false; frame = 0;
          scEl.textContent = 'Score: 0 • Wave 1'; hpEl.textContent = '🛡️🛡️🛡️';
          spawnWave(1);
        }
        init();
        host.querySelector('#si-rst').onclick = init;
        cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); px = Math.max(16, Math.min(W - 16, ((e.clientX - r.left) / r.width) * W)); });
        cv.addEventListener('pointerdown', () => {
          if (over) { init(); return; }
          if (spreadTimer > 0) {
            lasers.push({ x: px, y: H - 30, vx: -1.4 }, { x: px, y: H - 30, vx: 0 }, { x: px, y: H - 30, vx: 1.4 });
          } else {
            lasers.push({ x: px, y: H - 30, vx: 0 });
          }
          SFX.laser();
        });

        function loop() {
          if (!over) {
            frame++;
            if (spreadTimer > 0) spreadTimer--;
            let hitEdge = false;
            aliens.forEach((a) => { if (a.alive) { a.x += dir; if (a.x < 16 || a.x > W - 16) hitEdge = true; } });
            if (hitEdge) { dir *= -1; aliens.forEach((a) => (a.y += 10)); }

            if (frame % Math.max(24, 58 - wave * 6) === 0) {
              const live = aliens.filter((a) => a.alive);
              if (live.length) {
                const shooter = live[Math.floor(Math.random() * live.length)];
                enemyLasers.push({ x: shooter.x, y: shooter.y + 10 });
              }
            }

            lasers.forEach((l) => { l.x += l.vx; l.y -= 6.5; });
            enemyLasers.forEach((el) => {
              el.y += 3.6;
              if (Math.abs(el.x - px) < 14 && Math.abs(el.y - (H - 18)) < 14) {
                el.y = H + 50; hp--; hpEl.textContent = '🛡️'.repeat(Math.max(0, hp)) || '💥';
                fx.burst(px, H - 18, '#f43f5e', 16, 4); fx.addShake(7); SFX.boom();
                if (hp <= 0) over = true;
              }
            });

            lasers.forEach((l) => aliens.forEach((a) => {
              if (a.alive && Math.abs(l.x - a.x) < 16 && Math.abs(l.y - a.y) < 14) {
                a.alive = false; l.y = -20; score += 25;
                if (Math.random() < 0.14) { spreadTimer = 360; fx.popup(a.x, a.y, 'TRIPLE SHOT!', '#38bdf8'); }
                fx.burst(a.x, a.y, '#a855f7', 12, 3);
                scEl.textContent = `Score: ${score} • Wave ${wave}`; ctrl.reportScore(score, 6); SFX.pop(4);
              }
            }));
            lasers = lasers.filter((l) => l.y > 0);
            enemyLasers = enemyLasers.filter((el) => el.y < H + 20);
            if (aliens.every((a) => !a.alive)) { wave++; scEl.textContent = `Score: ${score} • Wave ${wave}`; SFX.win(); spawnWave(wave); }
          }

          ctx.clearRect(0, 0, W, H);
          const didShake = fx.preRender(ctx);
          ctx.font = '20px sans-serif'; ctx.textAlign = 'center';
          aliens.forEach((a) => { if (a.alive) ctx.fillText(a.icon, a.x, a.y); });
          ctx.fillText('🚀', px, H - 14);
          ctx.fillStyle = spreadTimer > 0 ? '#facc15' : getEquippedTrailColor();
          lasers.forEach((l) => ctx.fillRect(l.x - 2, l.y - 8, 4, 12));
          ctx.fillStyle = '#f43f5e';
          enemyLasers.forEach((el) => ctx.fillRect(el.x - 2, el.y, 4, 10));
          fx.postRender(ctx, didShake);
          if (over) drawOverlay(ctx, W, H, 'Starfighter Down!', `Score: ${score} • Tap to Retry`);
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 15. METEOR DODGE ---
    {
      id: 'asteroid_dodge',
      num: 15,
      title: 'Meteor Dodge',
      cat: 'Arcade Action',
      icon: '☄️',
      desc: 'Graze close to meteors for +5 Near-Miss points, or Click to trigger an EMP Shield!',
      mount(host, ctrl) {
        const W = 340, H = 300;
        const fx = createFX();
        host.innerHTML = `<div class="oal-hud"><span id="ad-sc">Score: 0</span><button class="oal-btn" id="ad-rst">↺ Retry</button></div><canvas class="oal-canvas" id="ad-cv" width="${W}" height="${H}"></canvas>`;
        const cv = host.querySelector('#ad-cv');
        const ctx = setupCrispCanvas(cv, W, H);
        const scEl = host.querySelector('#ad-sc');
        let px, rocks, score, shieldCd, over, f;
        function init() { px = W / 2; rocks = []; score = 0; shieldCd = 0; over = false; f = 0; }
        init();
        host.querySelector('#ad-rst').onclick = init;
        cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); px = Math.max(15, Math.min(W - 15, ((e.clientX - r.left) / r.width) * W)); });
        cv.addEventListener('pointerdown', () => {
          if (over) { init(); return; }
          if (shieldCd === 0) {
            shieldCd = 240;
            SFX.merge(3);
            fx.burst(px, H - 22, getEquippedTrailColor(), 24, 5);
            fx.ring(px, H - 22, getEquippedTrailColor(), 95);
            rocks = rocks.filter((r) => Math.hypot(r.x - px, r.y - (H - 22)) > 95);
          }
        });
        function loop() {
          if (!over) {
            f++;
            if (shieldCd > 0) shieldCd--;
            if (f % Math.max(8, 16 - Math.floor(score / 25)) === 0) {
              rocks.push({ x: Math.random() * W, y: -15, sp: 2.6 + Math.random() * 2.6 + score * 0.015, grazed: false });
            }
            if (f % 30 === 0) { score++; scEl.textContent = `Score: ${score} ${shieldCd === 0 ? '• 🛡️ Ready' : ''}`; ctrl.reportScore(score, 4); }
            rocks.forEach((r) => {
              r.y += r.sp;
              const dist = Math.hypot(r.x - px, r.y - (H - 25));
              if (!r.grazed && dist >= 18 && dist < 36) {
                r.grazed = true; score += 5;
                fx.popup(px, H - 45, 'GRAZE +5!', '#fde047'); SFX.pop(4);
              }
              if (dist < 17) { over = true; SFX.boom(); fx.burst(px, H - 22, '#ef4444', 24, 5); fx.addShake(9); }
            });
            rocks = rocks.filter((r) => r.y < H + 20);
          }
          ctx.clearRect(0, 0, W, H);
          const didShake = fx.preRender(ctx);
          if (shieldCd === 0 && !over) {
            ctx.strokeStyle = getEquippedTrailColor();
            ctx.beginPath(); ctx.arc(px, H - 22, 22, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
          rocks.forEach((r) => ctx.fillText('☄️', r.x, r.y));
          ctx.fillText('🛸', px, H - 22);
          fx.postRender(ctx, didShake);
          if (over) drawOverlay(ctx, W, H, `Hull Breached! Score: ${score}`, 'Click to Relaunch');
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 16. CYBER DINO JUMP (FORWARD-FACING CUSTOM VECTOR DINO + ANIMATED STRIDE) ---
    {
      id: 'cyber_runner',
      num: 16,
      title: 'Cyber Dino Jump',
      cat: 'Arcade Action',
      icon: '🦖',
      desc: 'Forward-running cyber T-Rex! Jump cacti (Up/Space) and duck drones (Down arrow)!',
      mount(host, ctrl) {
        const W = 360, H = 220;
        const fx = createFX();
        host.innerHTML = `
          <div class="oal-hud">
            <span id="cr-sc">Distance: 0m</span>
            <button class="oal-btn" id="cr-duck">⬇ Duck</button>
            <button class="oal-btn" id="cr-rst">↺ Retry</button>
          </div>
          <canvas class="oal-canvas" id="cr-cv" width="${W}" height="${H}"></canvas>
        `;
        const cv = host.querySelector('#cr-cv');
        const ctx = setupCrispCanvas(cv, W, H);
        const scEl = host.querySelector('#cr-sc');
        let py, vy, ducking, obs, dist, over, f;
        function init() { py = H - 36; vy = 0; ducking = false; obs = []; dist = 0; over = false; f = 0; }
        function jump() { if (over) init(); else if (py >= H - 37) { vy = -9.6; SFX.pop(2); fx.burst(54, H - 22, '#94a3b8', 6, 2); } }
        init();
        host.querySelector('#cr-rst').onclick = init;
        const duckBtn = host.querySelector('#cr-duck');
        duckBtn.onpointerdown = () => (ducking = true);
        duckBtn.onpointerup = duckBtn.onpointerleave = () => (ducking = false);
        cv.addEventListener('pointerdown', jump);
        ctrl.onKey = (e) => {
          if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code) || ['ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
          if (e.code === 'Space' || e.key === 'ArrowUp') jump();
          if (e.key === 'ArrowDown') { ducking = true; setTimeout(() => (ducking = false), 320); }
        };

        function drawForwardDino(ctx, x, footY, isDuck, frameCount, isDead) {
          const bodyCol = getEquippedTrailColor();
          ctx.save();
          ctx.translate(x, footY);

          if (isDuck) {
            // Streamlined forward-facing crouching sprint posture
            ctx.fillStyle = bodyCol;
            // Tail extending left (-X)
            ctx.beginPath();
            ctx.moveTo(-12, -14);
            ctx.lineTo(-28, -18);
            ctx.lineTo(-14, -7);
            ctx.closePath();
            ctx.fill();
            // Horizontal torso
            ctx.beginPath();
            ctx.roundRect(-14, -17, 26, 11, 5);
            ctx.fill();
            // Forward snout facing right (+X)
            ctx.beginPath();
            ctx.roundRect(10, -18, 15, 10, 4);
            ctx.fill();
            // Eye facing right
            ctx.fillStyle = '#090d16';
            ctx.fillRect(17, -16, 3, 3);
            // Animated running legs
            const stride = Math.sin(frameCount * 0.45) * 4;
            ctx.fillStyle = bodyCol;
            ctx.fillRect(-5 + stride, -6, 4, 6);
            ctx.fillRect(4 - stride, -6, 4, 6);
          } else {
            // Upright forward-facing Cyber T-Rex running right (+X)
            ctx.fillStyle = bodyCol;
            // Tail extending backward to the left (-X)
            ctx.beginPath();
            ctx.moveTo(-8, -16);
            ctx.lineTo(-24, -22);
            ctx.lineTo(-10, -9);
            ctx.closePath();
            ctx.fill();

            // Torso
            ctx.beginPath();
            ctx.roundRect(-10, -24, 18, 17, 6);
            ctx.fill();

            // Dorsal neon spine plates
            ctx.fillStyle = '#fde047';
            ctx.fillRect(-7, -27, 3, 3);
            ctx.fillRect(-2, -28, 3, 3);

            // Head & Snout facing forward right (+X)
            ctx.fillStyle = bodyCol;
            ctx.beginPath();
            ctx.roundRect(-1, -37, 21, 14, 5);
            ctx.fill();

            // Lower jaw facing right
            ctx.fillRect(4, -25, 13, 3);

            // Eye looking forward (+X)
            ctx.fillStyle = isDead ? '#ef4444' : '#090d16';
            ctx.beginPath();
            ctx.arc(11, -32, 2.3, 0, Math.PI * 2);
            ctx.fill();
            if (!isDead) {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(11.5, -33, 1.2, 1.2);
            }

            // Tiny T-Rex arm reaching forward (+X)
            ctx.fillStyle = bodyCol;
            ctx.fillRect(8, -18, 7, 3);
            ctx.fillRect(13, -18, 2, 5);

            // Animated striding legs
            const stride = py >= H - 37 ? Math.sin(frameCount * 0.42) * 4.5 : 3;
            ctx.fillRect(-5 + stride, -8, 4.5, 8);
            ctx.fillRect(2 - stride, -8, 4.5, 8);
          }

          ctx.restore();
        }

        function loop() {
          if (!over) {
            f++;
            vy += ducking ? 0.95 : 0.52;
            py = Math.min(H - 36, py + vy);
            if (f % 72 === 0) {
              const high = dist > 20 && Math.random() < 0.35;
              obs.push({ x: W + 10, high });
            }
            if (f % 8 === 0) { dist++; scEl.textContent = `Distance: ${dist}m`; ctrl.reportScore(dist, 3); }
            const sp = Math.min(7.5, 4.3 + dist * 0.012);
            obs.forEach((o) => {
              o.x -= sp;
              if (Math.abs(o.x - 54) < 15) {
                if (!o.high && py > H - 56) { over = true; SFX.lose(); fx.addShake(7); }
                if (o.high && !ducking && py > H - 68) { over = true; SFX.lose(); fx.addShake(7); }
              }
            });
            obs = obs.filter((o) => o.x > -20);
          }
          const night = Math.floor(dist / 60) % 2 === 1;
          ctx.fillStyle = night ? '#040711' : '#0f172a';
          ctx.fillRect(0, 0, W, H);
          const didShake = fx.preRender(ctx);
          ctx.strokeStyle = getEquippedTrailColor();
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(0, H - 20); ctx.lineTo(W, H - 20); ctx.stroke();

          drawForwardDino(ctx, 54, py + 16, ducking, f, over);

          ctx.font = '24px sans-serif'; ctx.textAlign = 'center';
          obs.forEach((o) => ctx.fillText(o.high ? '🦅' : '🌵', o.x, o.high ? H - 52 : H - 24));
          fx.postRender(ctx, didShake);
          if (over) drawOverlay(ctx, W, H, `Bonk! ${dist}m`, 'Tap or Space to Retry');
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 17. WHACK-A-BOT BLITZ ---
    {
      id: 'whack_bot',
      num: 17,
      title: 'Whack-a-Bot Blitz',
      cat: 'Arcade Action',
      icon: '🤖',
      desc: 'Smash 🤖 (+1) & 👑 Golden Bots (+3), but NEVER hit 💣 Bomb Bots (-2)!',
      mount(host, ctrl) {
        let activeIdx = -1, botType = '🤖', score = 0, left = 25;
        host.innerHTML = `
          <div class="oal-hud">
            <span id="wb-sc">Score: 0</span>
            <span id="wb-tm" style="color:#fde047;">25s</span>
          </div>
          <div class="oal-grid-board" style="grid-template-columns:repeat(3, 68px);">
            ${Array.from({ length: 9 }, (_, i) => `<button class="oal-cell" data-i="${i}" style="width:68px; height:68px; font-size:1.7rem;">🕳️</button>`).join('')}
          </div>
        `;
        const cells = host.querySelectorAll('[data-i]');
        const scEl = host.querySelector('#wb-sc'), tmEl = host.querySelector('#wb-tm');
        function popBot() {
          cells.forEach((c) => { c.textContent = '🕳️'; c.style.background = 'rgba(30,41,59,0.85)'; c.classList.remove('oal-pop'); });
          if (left <= 0) return;
          activeIdx = Math.floor(Math.random() * 9);
          const r = Math.random();
          botType = r < 0.2 ? '👑' : r < 0.38 ? '💣' : '🤖';
          cells[activeIdx].textContent = botType;
          cells[activeIdx].classList.add('oal-pop');
          cells[activeIdx].style.background = botType === '👑' ? '#854d0e' : botType === '💣' ? '#7f1d1d' : '#1e3a8a';
        }
        cells.forEach((c) => (c.onclick = () => {
          if (left > 0 && Number(c.dataset.i) === activeIdx) {
            activeIdx = -1;
            if (botType === '💣') {
              score = Math.max(0, score - 2); c.textContent = '💥'; SFX.boom();
            } else {
              const pts = botType === '👑' ? 3 : 1;
              score += pts; c.textContent = botType === '👑' ? '✨' : '⚡';
              ctrl.reportScore(score, 6 * pts); SFX.pop(botType === '👑' ? 6 : 3);
            }
            scEl.textContent = `Score: ${score}`;
          }
        }));
        popBot();
        const t1 = setInterval(popBot, 680);
        const t2 = setInterval(() => {
          left--;
          tmEl.textContent = left > 0 ? `${left}s` : 'Done!';
          if (left <= 0) { clearInterval(t1); clearInterval(t2); SFX.win(); }
        }, 1000);
        ctrl.intervals.push(t1, t2);
      }
    },

    // --- 18. NINJA FRUIT SLASH (REAL BOTANICAL FRUITS + KATANA TRAIL) ---
    {
      id: 'fruit_slicer',
      num: 18,
      title: 'Ninja Fruit Slash',
      cat: 'Arcade Action',
      icon: '🗡️',
      desc: 'Slice flying botanical fruit with a glowing katana trail — don’t drop 3 fruits or hit bombs!',
      mount(host, ctrl) {
        const W = 340, H = 300;
        const POOL = [0, 1, 2, 3, 4, 5, 6, 9, -1]; // Fruit tiers + -1 for bomb
        const fx = createFX();
        host.innerHTML = `
          <div class="oal-hud">
            <span id="fs-sc">Sliced: 0</span>
            <span id="fs-lf">❤️❤️❤️</span>
            <button class="oal-btn" id="fs-rst">↺ Reset</button>
          </div>
          <canvas class="oal-canvas" id="fs-cv" width="${W}" height="${H}"></canvas>
        `;
        const cv = host.querySelector('#fs-cv');
        const ctx = setupCrispCanvas(cv, W, H);
        const scEl = host.querySelector('#fs-sc'), lfEl = host.querySelector('#fs-lf');
        let objs = [], blade = [], score = 0, lives = 3, over = false, f = 0;

        function init() { objs = []; blade = []; score = 0; lives = 3; over = false; f = 0; scEl.textContent = 'Sliced: 0'; lfEl.textContent = '❤️❤️❤️'; }
        host.querySelector('#fs-rst').onclick = init;

        cv.addEventListener('pointermove', (e) => {
          if (over) return;
          const r = cv.getBoundingClientRect();
          const mx = ((e.clientX - r.left) / r.width) * W;
          const my = ((e.clientY - r.top) / r.height) * H;
          blade.push({ x: mx, y: my, life: 1 });
          if (blade.length > 14) blade.shift();
          objs.forEach((o) => {
            if (!o.hit && Math.hypot(mx - o.x, my - o.y) < 26) {
              o.hit = true;
              if (o.tier === -1) {
                lives = 0; over = true; lfEl.textContent = '💥';
                fx.burst(o.x, o.y, '#ef4444', 26, 5); fx.addShake(10); SFX.boom();
              } else {
                const fData = FRUITS_DATA[o.tier];
                score++; ctrl.reportScore(score, 5); SFX.pop(4);
                fx.burst(o.x, o.y, fData.c1, 14, 3.8);
                fx.popup(o.x, o.y, `${fData.name} +1`, '#4ade80');
                scEl.textContent = `Sliced: ${score}`;
              }
            }
          });
        });
        function loop() {
          if (!over) {
            f++;
            if (f % 36 === 0) {
              objs.push({
                x: 40 + Math.random() * (W - 80),
                y: H + 15,
                vx: (Math.random() - 0.5) * 2.3,
                vy: -(7.0 + Math.random() * 2.1),
                rot: Math.random() * Math.PI,
                vrot: (Math.random() - 0.5) * 0.08,
                tier: POOL[Math.floor(Math.random() * POOL.length)],
                hit: false
              });
            }
            objs.forEach((o) => {
              o.vy += 0.16; o.x += o.vx; o.y += o.vy; o.rot += o.vrot;
              if (!o.hit && o.vy > 0 && o.y > H + 30) {
                o.hit = true;
                if (o.tier !== -1) {
                  lives--; lfEl.textContent = '❤️'.repeat(Math.max(0, lives)) || '💀';
                  if (lives <= 0) { over = true; SFX.lose(); }
                }
              }
            });
            objs = objs.filter((o) => !o.hit && o.y < H + 40);
          }
          blade.forEach((b) => (b.life -= 0.08));
          blade = blade.filter((b) => b.life > 0);

          ctx.clearRect(0, 0, W, H);
          const didShake = fx.preRender(ctx);
          ctx.font = '28px sans-serif'; ctx.textAlign = 'center';
          objs.forEach((o) => {
            if (o.tier === -1) ctx.fillText('💣', o.x, o.y);
            else drawRealisticFruit(ctx, o.x, o.y, 20, o.tier, o.rot);
          });

          const bladeCol = getEquippedTrailColor();
          if (blade.length > 1) {
            for (let i = 1; i < blade.length; i++) {
              ctx.globalAlpha = blade[i].life;
              ctx.strokeStyle = bladeCol;
              ctx.lineWidth = blade[i].life * 6;
              ctx.beginPath(); ctx.moveTo(blade[i - 1].x, blade[i - 1].y); ctx.lineTo(blade[i].x, blade[i].y); ctx.stroke();
            }
            ctx.globalAlpha = 1;
          }
          fx.postRender(ctx, didShake);
          if (over) drawOverlay(ctx, W, H, 'Dojo Run Over!', `Fruit Sliced: ${score} • Click Reset`);
          ctrl.raf = requestAnimationFrame(loop);
        }
        ctrl.raf = requestAnimationFrame(loop);
      }
    },

    // --- 19. CONNECT 4 GRAVITY ---
    {
      id: 'connect_four',
      num: 19,
      title: 'Connect 4 Gravity',
      cat: 'Strategy & Board',
      icon: '🔴',
      desc: 'Animated falling discs + tactical AI that spots winning lines & blocks threats!',
      mount(host, ctrl) {
        const R = 6, C = 7;
        let board = Array.from({ length: R }, () => Array(C).fill(0)), over = false, winCells = new Set(), lastDrops = new Set(), msg = 'Your Turn (🔴)';
        function findWin(b, p) {
          for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
            const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]];
            for (const [dr, dc] of dirs) {
              const cells = [0, 1, 2, 3].map((k) => [r + dr * k, c + dc * k]);
              if (cells.every(([nr, nc]) => nr >= 0 && nr < R && nc >= 0 && nc < C && b[nr][nc] === p)) return cells;
            }
          }
          return null;
        }
        function dropCol(b, col, player) {
          for (let r = R - 1; r >= 0; r--) {
            if (b[r][col] === 0) { b[r][col] = player; return r; }
          }
          return -1;
        }
        function chooseAICol() {
          const valid = [0, 1, 2, 3, 4, 5, 6].filter((c) => board[0][c] === 0);
          for (const c of valid) { const copy = board.map((r) => [...r]); dropCol(copy, c, 2); if (findWin(copy, 2)) return c; }
          for (const c of valid) { const copy = board.map((r) => [...r]); dropCol(copy, c, 1); if (findWin(copy, 1)) return c; }
          const pref = [3, 2, 4, 1, 5, 0, 6].filter((c) => valid.includes(c));
          return pref[Math.floor(Math.random() * Math.min(3, pref.length))];
        }
        function play(col) {
          if (over) return;
          const pr = dropCol(board, col, 1);
          if (pr === -1) return;
          lastDrops = new Set([`${pr},${col}`]);
          SFX.pop(2);
          let w = findWin(board, 1);
          if (w) { over = true; w.forEach(([r, c]) => winCells.add(`${r},${c}`)); msg = '🎉 You Connected 4!'; SFX.win(); ctrl.reportScore(120, 35); render(); return; }
          const aiCol = chooseAICol();
          if (aiCol !== undefined) {
            const ar = dropCol(board, aiCol, 2);
            lastDrops.add(`${ar},${aiCol}`);
            w = findWin(board, 2);
            if (w) { over = true; w.forEach(([r, c]) => winCells.add(`${r},${c}`)); msg = '🤖 AI Connected 4!'; SFX.lose(); }
          }
          render();
        }
        function render() {
          host.innerHTML = `
            <div class="oal-hud">
              <span>${msg}</span>
              <button class="oal-btn" id="c4-rst">↺ New Game</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(7, 38px); background:#1e3a8a; overflow:hidden;">
              ${board.flatMap((row, r) => row.map((v, c) => {
                const key = `${r},${c}`;
                const isW = winCells.has(key);
                const isNew = lastDrops.has(key);
                return `<button class="oal-cell ${isNew ? 'oal-disc-drop' : ''}" data-c="${c}" style="width:38px; height:38px; border-radius:50%; background:${v === 1 ? 'radial-gradient(circle at 30% 30%, #f87171, #b91c1c)' : v === 2 ? 'radial-gradient(circle at 30% 30%, #fef08a, #ca8a04)' : '#090d16'}; ${isW ? 'box-shadow:0 0 14px #fff; border:2px solid #fff;' : ''}"></button>`;
              })).join('')}
            </div>
          `;
          host.querySelector('#c4-rst').onclick = () => { board = Array.from({ length: R }, () => Array(C).fill(0)); over = false; winCells = new Set(); lastDrops = new Set(); msg = 'Your Turn (🔴)'; render(); };
          host.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => play(Number(b.dataset.c))));
        }
        render();
      }
    },

    // --- 20. CYBER MINESWEEPER ---
    {
      id: 'minesweeper',
      num: 20,
      title: 'Cyber Minesweeper',
      cat: 'Strategy & Board',
      icon: '💣',
      desc: 'Guaranteed safe first click, Flag Mode (🚩) toggle, & classic numbered grid clues!',
      mount(host, ctrl) {
        const N = 8, MINES = 9;
        let mines, revealed, flags, flagMode, firstClick, over;
        function init() {
          mines = new Set(); revealed = new Set(); flags = new Set();
          flagMode = false; firstClick = true; over = false; render();
        }
        function placeMines(safeIdx) {
          while (mines.size < MINES) {
            const p = Math.floor(Math.random() * N * N);
            if (p !== safeIdx) mines.add(p);
          }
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
          if (flagMode) { toggleFlag(i); return; }
          if (flags.has(i)) return;
          if (firstClick) { placeMines(i); firstClick = false; }
          if (mines.has(i)) { over = true; SFX.boom(); render(); return; }
          revealed.add(i);
          SFX.pop(1);
          if (countAdj(i) === 0) {
            const r = Math.floor(i / N), c = i % N;
            for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < N && nc >= 0 && nc < N) open(nr * N + nc);
            }
          }
          if (revealed.size === N * N - MINES) { over = true; SFX.win(); ctrl.reportScore(150, 40); }
          render();
        }
        function toggleFlag(i) {
          if (over || revealed.has(i)) return;
          if (flags.has(i)) flags.delete(i); else flags.add(i);
          SFX.pop(2); render();
        }
        const NUM_COLS = ['', '#38bdf8', '#4ade80', '#f43f5e', '#c084fc', '#facc15', '#2dd4bf', '#fff', '#94a3b8'];
        function render() {
          const won = revealed.size === N * N - MINES;
          host.innerHTML = `
            <div class="oal-hud">
              <span>${won ? '🎉 Swept Clean!' : over ? '💥 Detonated!' : `Mines: ${MINES - flags.size}`}</span>
              <button class="oal-btn ${flagMode ? 'active' : ''}" id="ms-flg">🚩 Flag: ${flagMode ? 'ON' : 'OFF'}</button>
              <button class="oal-btn" id="ms-rst">↺ Reset</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(${N}, 34px);">
              ${Array.from({ length: N * N }, (_, i) => {
                const isOpen = revealed.has(i) || (over && mines.has(i));
                const n = countAdj(i);
                const txt = mines.has(i) && over ? '💣' : flags.has(i) && !isOpen ? '🚩' : revealed.has(i) ? (n || '') : '';
                return `<button class="oal-cell" data-i="${i}" style="width:34px; height:34px; font-size:0.88rem; color:${NUM_COLS[n] || '#fff'}; background:${isOpen ? '#0f172a' : '#334155'};">${txt}</button>`;
              }).join('')}
            </div>
          `;
          host.querySelector('#ms-rst').onclick = init;
          host.querySelector('#ms-flg').onclick = () => { flagMode = !flagMode; render(); };
          host.querySelectorAll('[data-i]').forEach((b) => {
            const idx = Number(b.dataset.i);
            b.onclick = () => open(idx);
            b.oncontextmenu = (e) => { e.preventDefault(); toggleFlag(idx); };
          });
        }
        init();
      }
    },

    // --- 21. TIC-TAC-TOE TACTICS ---
    {
      id: 'ttt_pro',
      num: 21,
      title: 'Tic-Tac-Toe Tactics',
      cat: 'Strategy & Board',
      icon: '⭕',
      desc: 'Switch between Casual and Unbeatable Minimax AI in this neon 3×3 duel!',
      mount(host, ctrl) {
        let b = Array(9).fill(''), over = false, hard = true;
        const W = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        const win = (arr) => W.find(([x,y,z]) => arr[x] && arr[x]===arr[y] && arr[x]===arr[z]);

        function minimax(arr, isMax) {
          const w = win(arr);
          if (w) return arr[w[0]] === 'O' ? 10 : -10;
          if (!arr.includes('')) return 0;
          let best = isMax ? -99 : 99;
          for (let i = 0; i < 9; i++) {
            if (!arr[i]) {
              arr[i] = isMax ? 'O' : 'X';
              const sc = minimax(arr, !isMax);
              arr[i] = '';
              best = isMax ? Math.max(best, sc) : Math.min(best, sc);
            }
          }
          return best;
        }

        function aiPick() {
          const emp = b.map((v, idx) => (v === '' ? idx : -1)).filter((idx) => idx !== -1);
          if (!hard) return emp[Math.floor(Math.random() * emp.length)];
          let bestSc = -99, bestMove = emp[0];
          for (const i of emp) {
            b[i] = 'O';
            const sc = minimax(b, false);
            b[i] = '';
            if (sc > bestSc) { bestSc = sc; bestMove = i; }
          }
          return bestMove;
        }

        function tap(i) {
          if (over || b[i]) return;
          b[i] = 'X'; SFX.pop(2);
          if (!win(b) && b.includes('')) b[aiPick()] = 'O';
          const w = win(b);
          if (w || !b.includes('')) {
            over = true;
            if (w && b[w[0]] === 'X') { SFX.win(); ctrl.reportScore(hard ? 150 : 50, 25); }
            else if (!w) { ctrl.reportScore(25, 10); }
          }
          render();
        }
        function render() {
          const w = win(b);
          host.innerHTML = `
            <div class="oal-hud">
              <span>${w ? `${b[w[0]]} Wins!` : !b.includes('') ? 'Draw!' : 'Your Move (X)'}</span>
              <button class="oal-btn ${hard ? 'active' : ''}" id="tt-ai">${hard ? '🧠 Hard AI' : '🎲 Casual AI'}</button>
              <button class="oal-btn" id="tt-rst">↺ Reset</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(3, 64px);">
              ${b.map((v, i) => `<button class="oal-cell ${v ? 'oal-pop' : ''}" data-i="${i}" style="width:64px; height:64px; font-size:1.55rem; color:${v === 'X' ? '#38bdf8' : '#f43f5e'}; ${w && w.includes(i) ? 'background:#065f46;' : ''}">${v}</button>`).join('')}
            </div>
          `;
          host.querySelector('#tt-rst').onclick = () => { b = Array(9).fill(''); over = false; render(); };
          host.querySelector('#tt-ai').onclick = () => { hard = !hard; b = Array(9).fill(''); over = false; render(); };
          host.querySelectorAll('[data-i]').forEach((el) => (el.onclick = () => tap(Number(el.dataset.i))));
        }
        render();
      }
    },

    // --- 22. MINI REVERSI FLIP ---
    {
      id: 'reversi_mini',
      num: 22,
      title: 'Mini Reversi Flip',
      cat: 'Strategy & Board',
      icon: '⚫',
      desc: 'Glowing dots mark legal outflank moves. Capture corners to dominate the board!',
      mount(host, ctrl) {
        const N = 6;
        let b = Array(N * N).fill(0), flippedSet = new Set();
        b[14] = 2; b[15] = 1; b[20] = 1; b[21] = 2;
        const CORNERS = new Set([0, 5, 30, 35]);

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
          flippedSet = new Set([idx, ...f]);
          b[idx] = 1; f.forEach((i) => (b[i] = 1)); SFX.pop(3);
          const aiMoves = b.map((_, i) => ({ i, f: flips(i, 2) })).filter((m) => m.f.length);
          if (aiMoves.length) {
            aiMoves.sort((a, z) => (CORNERS.has(z.i) ? 10 : z.f.length) - (CORNERS.has(a.i) ? 10 : a.f.length));
            const pick = aiMoves[0];
            b[pick.i] = 2; pick.f.forEach((i) => { b[i] = 2; flippedSet.add(i); });
            flippedSet.add(pick.i);
          }
          ctrl.reportScore(b.filter((v) => v === 1).length, 10);
          render();
        }
        function render() {
          const c1 = b.filter((v) => v === 1).length, c2 = b.filter((v) => v === 2).length;
          const valid = new Set(b.map((_, i) => (flips(i, 1).length ? i : -1)).filter((i) => i !== -1));
          host.innerHTML = `
            <div class="oal-hud">
              <span>🔵 You: ${c1} | 🟠 AI: ${c2}</span>
              <button class="oal-btn" id="rv-rst">↺ Reset</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(${N}, 42px); background:#065f46;">
              ${b.map((v, i) => `<button class="oal-cell ${flippedSet.has(i) ? 'oal-pop' : ''}" data-i="${i}" style="width:42px; height:42px; border-radius:50%; background:${v === 1 ? '#38bdf8' : v === 2 ? '#fb923c' : 'rgba(0,0,0,0.28)'}; color:rgba(255,255,255,0.45);">${v === 0 && valid.has(i) ? '•' : ''}</button>`).join('')}
            </div>
          `;
          host.querySelector('#rv-rst').onclick = () => { b = Array(N * N).fill(0); b[14] = 2; b[15] = 1; b[20] = 1; b[21] = 2; flippedSet = new Set(); render(); };
          host.querySelectorAll('[data-i]').forEach((el) => (el.onclick = () => move(Number(el.dataset.i))));
        }
        render();
      }
    },

    // --- 23. 21 STONES STRATEGY ---
    {
      id: 'nim_stones',
      num: 23,
      title: '21 Stones Strategy',
      cat: 'Strategy & Board',
      icon: '🪨',
      desc: 'Force the AI to take the final crystal! Toggle between Casual and Optimal AI.',
      mount(host, ctrl) {
        let stones = 21, msg = '21 Stones Left — Take 1 to 3', optimal = true;
        function take(n) {
          if (stones <= 0) return;
          stones = Math.max(0, stones - n);
          SFX.pop(n);
          if (stones === 0) { msg = '💥 You took the last stone! AI Wins'; SFX.lose(); render(); return; }
          const ai = optimal ? Math.min(stones, ((stones - 1) % 4) || 1) : Math.min(stones, 1 + Math.floor(Math.random() * 3));
          stones -= ai;
          if (stones === 0) { msg = `🎉 AI took ${ai} (last stone) — You Win!`; SFX.win(); ctrl.reportScore(120, 30); }
          else msg = `You took ${n} • AI took ${ai} • ${stones} Left`;
          render();
        }
        function render() {
          host.innerHTML = `
            <div class="oal-hud">
              <span>${msg}</span>
              <button class="oal-btn ${optimal ? 'active' : ''}" id="nm-ai">${optimal ? '🧠 Master AI' : '🎲 Casual AI'}</button>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center; max-width:290px; padding:12px;">
              ${Array.from({ length: stones }, () => `<span class="oal-pop" style="font-size:1.35rem;">💠</span>`).join('') || '<span>Empty!</span>'}
            </div>
            <div style="display:flex; gap:8px;">
              <button class="oal-btn primary" data-t="1">Take 1</button>
              <button class="oal-btn primary" data-t="2">Take 2</button>
              <button class="oal-btn primary" data-t="3">Take 3</button>
              <button class="oal-btn" id="nm-rst">↺ Reset</button>
            </div>
          `;
          host.querySelector('#nm-rst').onclick = () => { stones = 21; msg = '21 Stones Left — Take 1 to 3'; render(); };
          host.querySelector('#nm-ai').onclick = () => { optimal = !optimal; stones = 21; msg = '21 Stones Left — Take 1 to 3'; render(); };
          host.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => take(Number(b.dataset.t))));
        }
        render();
      }
    },

    // --- 24. BATTLESHIP: NAVAL FLEET COMMAND ---
    {
      id: 'battleship_blitz',
      num: 24,
      title: 'Battleship: Fleet Command',
      cat: 'Strategy & Board',
      icon: '🚢',
      desc: 'Full 2-Board Naval Battleship! Sink the Enemy Cruiser (3), Destroyer (2), & Sub (2) before the AI sinks yours!',
      mount(host, ctrl) {
        const N = 6;
        const FLEET_SIZES = [3, 2, 2];
        let enemyShips, playerShips, playerShots, enemyShots, aiTargets, statusMsg, over;

        function placeFleet() {
          const occupied = new Set();
          for (const len of FLEET_SIZES) {
            let placed = false;
            while (!placed) {
              const horiz = Math.random() < 0.5;
              const r = Math.floor(Math.random() * (horiz ? N : N - len + 1));
              const c = Math.floor(Math.random() * (horiz ? N - len + 1 : N));
              const cells = Array.from({ length: len }, (_, k) => (horiz ? r * N + (c + k) : (r + k) * N + c));
              if (cells.every((idx) => !occupied.has(idx))) {
                cells.forEach((idx) => occupied.add(idx));
                placed = true;
              }
            }
          }
          return occupied;
        }

        function init() {
          enemyShips = placeFleet();
          playerShips = placeFleet();
          playerShots = new Set();
          enemyShots = new Set();
          aiTargets = [];
          over = false;

          if (hasPerk('perk_sonar')) {
            const firstShip = [...enemyShips][0];
            playerShots.add(firstShip);
            statusMsg = '📡 Recon Perk revealed 1 Enemy Hull! Fire at Enemy Waters!';
          } else {
            statusMsg = '🎯 Tap Enemy Waters to Fire Torpedoes!';
          }
          render();
        }

        function aiTurn() {
          let target = null;
          while (aiTargets.length && target === null) {
            const cand = aiTargets.shift();
            if (!enemyShots.has(cand)) target = cand;
          }
          if (target === null) {
            const avail = Array.from({ length: N * N }, (_, i) => i).filter((i) => !enemyShots.has(i));
            target = avail[Math.floor(Math.random() * avail.length)];
          }
          enemyShots.add(target);
          if (playerShips.has(target)) {
            const r = Math.floor(target / N), c = target % N;
            [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([nr, nc]) => {
              if (nr >= 0 && nr < N && nc >= 0 && nc < N) aiTargets.push(nr * N + nc);
            });
            return true;
          }
          return false;
        }

        function fireAtEnemy(i) {
          if (over || playerShots.has(i)) return;
          playerShots.add(i);
          const pHit = enemyShips.has(i);
          if (pHit) {
            SFX.boom();
            const eHits = [...playerShots].filter((x) => enemyShips.has(x)).length;
            if (eHits === enemyShips.size) {
              over = true;
              statusMsg = `🏆 VICTORY! Enemy Fleet Sunk in ${playerShots.size} salvos!`;
              SFX.win();
              ctrl.reportScore(Math.max(100, 420 - playerShots.size * 12), 45);
              render();
              return;
            }
          } else {
            SFX.pop(1);
          }

          const aHit = aiTurn();
          const pHitsTaken = [...enemyShots].filter((x) => playerShips.has(x)).length;
          if (pHitsTaken === playerShips.size) {
            over = true;
            statusMsg = '💥 DEFEAT! The Enemy Fleet sank your ships!';
            SFX.lose();
          } else {
            statusMsg = `${pHit ? '🔥 You HIT!' : '🌊 You Missed'} • ${aHit ? '⚠️ Enemy HIT your hull!' : '🛡️ Enemy Missed'}`;
          }
          render();
        }

        function render() {
          const eSunk = [...playerShots].filter((x) => enemyShips.has(x)).length;
          const pSunk = [...enemyShots].filter((x) => playerShips.has(x)).length;

          host.innerHTML = `
            <div class="oal-hud">
              <span>${statusMsg}</span>
              <button class="oal-btn" id="bs-rst">↺ New Battle</button>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:16px; justify-content:center; align-items:flex-start;">
              <div style="display:flex; flex-direction:column; align-items:center; gap:5px;">
                <div style="font-size:0.75rem; font-weight:800; color:#38bdf8;">🎯 ENEMY WATERS (${eSunk}/${enemyShips.size} Hits)</div>
                <div class="oal-grid-board" style="grid-template-columns:repeat(${N}, 38px); background:#0c4a6e;">
                  ${Array.from({ length: N * N }, (_, i) => {
                    const shot = playerShots.has(i);
                    const isShip = enemyShips.has(i);
                    const showReveal = over && isShip && !shot;
                    const lbl = shot ? (isShip ? '🔥' : '•') : showReveal ? '🚢' : '';
                    const bg = shot ? (isShip ? '#991b1b' : '#082f49') : '#0369a1';
                    return `<button class="oal-cell ${shot ? 'oal-pop' : ''}" data-e="${i}" style="width:38px; height:38px; font-size:1rem; background:${bg};">${lbl}</button>`;
                  }).join('')}
                </div>
              </div>

              <div style="display:flex; flex-direction:column; align-items:center; gap:5px;">
                <div style="font-size:0.75rem; font-weight:800; color:#4ade80;">🛡️ YOUR FLEET (${playerShips.size - pSunk}/${playerShips.size} Hull HP)</div>
                <div class="oal-grid-board" style="grid-template-columns:repeat(${N}, 38px); background:#064e3b;">
                  ${Array.from({ length: N * N }, (_, i) => {
                    const shot = enemyShots.has(i);
                    const isShip = playerShips.has(i);
                    const lbl = shot ? (isShip ? '💥' : '•') : isShip ? '🚢' : '';
                    const bg = shot ? (isShip ? '#7f1d1d' : '#022c22') : isShip ? '#047857' : '#065f46';
                    return `<div class="oal-cell" style="width:38px; height:38px; font-size:1rem; cursor:default; background:${bg};">${lbl}</div>`;
                  }).join('')}
                </div>
              </div>
            </div>
            <div class="oal-hint">Fleet: 1 Cruiser (3) + 2 Destroyers (2) • Smart AI hunts adjacent cells after scoring a hit!</div>
          `;
          host.querySelector('#bs-rst').onclick = init;
          host.querySelectorAll('[data-e]').forEach((b) => (b.onclick = () => fireAtEnemy(Number(b.dataset.e))));
        }
        init();
      }
    },

    // --- 25. EMOJI MEMORY MATCH ---
    {
      id: 'memory_pairs',
      num: 25,
      title: 'Emoji Memory Match',
      cat: 'Speed & Memory',
      icon: '🃏',
      desc: '1.2-second opening X-Ray peek + consecutive match streak bonuses!',
      mount(host, ctrl) {
        const ICONS = ['🚀', '🍉', '⚡', '💎', '🛸', '🔥', '🌈', '🎮'];
        let cards, open, matched, moves, streak, peeking;
        function init() {
          cards = [...ICONS, ...ICONS].sort(() => Math.random() - 0.5);
          open = []; matched = new Set(); moves = 0; streak = 0; peeking = true;
          render();
          setTimeout(() => { peeking = false; render(); }, 1200);
        }
        function flip(i) {
          if (peeking || open.length === 2 || open.includes(i) || matched.has(i)) return;
          open.push(i); SFX.pop(2); render();
          if (open.length === 2) {
            moves++;
            const [a, b] = open;
            if (cards[a] === cards[b]) {
              streak++;
              matched.add(a); matched.add(b); open = []; SFX.combo(streak + 1);
              if (matched.size === 16) { SFX.win(); ctrl.reportScore(Math.max(50, 320 - moves * 10), 25); }
              render();
            } else {
              streak = 0;
              setTimeout(() => { open = []; render(); }, 500);
            }
          }
        }
        function render() {
          host.innerHTML = `
            <div class="oal-hud">
              <span>${peeking ? '👀 Memorize the board!' : matched.size === 16 ? `🎉 Cleared in ${moves} turns!` : `Pairs: ${matched.size / 2}/8 • Turns: ${moves}`}</span>
              <button class="oal-btn" id="mp-rst">↺ Shuffle</button>
            </div>
            <div class="oal-grid-board" style="grid-template-columns:repeat(4, 56px);">
              ${cards.map((em, i) => {
                const show = peeking || open.includes(i) || matched.has(i);
                return `<button class="oal-cell ${show ? 'oal-pop' : ''}" data-i="${i}" style="width:56px; height:56px; font-size:1.45rem; background:${matched.has(i) ? '#065f46' : show ? '#334155' : '#1e293b'};">${show ? em : '?'}</button>`;
              }).join('')}
            </div>
          `;
          host.querySelector('#mp-rst').onclick = init;
          host.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => flip(Number(b.dataset.i))));
        }
        init();
      }
    },

    // --- 26. NEON SIMON SEQUENCE ---
    {
      id: 'neon_simon',
      num: 26,
      title: 'Neon Simon Sequence',
      cat: 'Speed & Memory',
      icon: '🧠',
      desc: 'Click pads or press keys 1–4 to repeat increasingly fast light & synth sequences!',
      mount(host, ctrl) {
        const COLS = ['#0284c7', '#16a34a', '#d97706', '#e11d48'];
        const FREQS = [330, 392, 440, 523.25];
        let seq = [], step = 0, locked = true;
        host.innerHTML = `
          <div class="oal-hud">
            <span id="ns-msg">Press Start</span>
            <button class="oal-btn primary" id="ns-go">▶ Start</button>
          </div>
          <div class="oal-grid-board" style="grid-template-columns:repeat(2, 86px);">
            ${COLS.map((c, i) => `<button class="oal-cell" data-p="${i}" style="width:86px; height:74px; background:${c}; opacity:0.62; font-size:1rem;">${i + 1}</button>`).join('')}
          </div>
        `;
        const pads = host.querySelectorAll('[data-p]'), msgEl = host.querySelector('#ns-msg');
        function flash(i) {
          pads[i].style.opacity = '1'; pads[i].style.transform = 'scale(1.07)';
          pads[i].style.boxShadow = `0 0 18px ${COLS[i]}`;
          SFX.play(FREQS[i], 0.17, 'triangle', 0.14);
          setTimeout(() => { pads[i].style.opacity = '0.62'; pads[i].style.transform = 'scale(1)'; pads[i].style.boxShadow = 'none'; }, 200);
        }
        function nextRound() {
          locked = true; step = 0; seq.push(Math.floor(Math.random() * 4));
          const gap = Math.max(260, 440 - seq.length * 16);
          msgEl.textContent = `Round ${seq.length} — Watch`;
          seq.forEach((p, idx) => setTimeout(() => flash(p), 420 + idx * gap));
          setTimeout(() => { locked = false; msgEl.textContent = 'Your Turn!'; }, 440 + seq.length * gap);
        }
        function pressPad(id) {
          if (locked) return;
          flash(id);
          if (id !== seq[step]) { locked = true; msgEl.textContent = `💥 Missed at Round ${seq.length}!`; SFX.lose(); return; }
          step++;
          if (step === seq.length) { ctrl.reportScore(seq.length, 15); setTimeout(nextRound, 550); }
        }
        pads.forEach((p) => (p.onclick = () => pressPad(Number(p.dataset.p))));
        ctrl.onKey = (e) => { if (['1', '2', '3', '4'].includes(e.key)) pressPad(Number(e.key) - 1); };
        host.querySelector('#ns-go').onclick = () => { seq = []; nextRound(); };
      }
    },

    // --- 27. HYPER REFLEX TEST ---
    {
      id: 'reflex_dash',
      num: 27,
      title: 'Hyper Reflex Test',
      cat: 'Speed & Memory',
      icon: '⚡',
      desc: 'Test your reaction speed across a 5-round benchmark to earn your Reflex Tier!',
      mount(host, ctrl) {
        let phase = 'idle', t0 = 0, timer = null, times = [];
        host.innerHTML = `
          <div class="oal-hud"><span id="rx-avg">5-Round Benchmark (0/5)</span></div>
          <button id="rx-box" style="width:300px; height:190px; border-radius:18px; border:1px solid rgba(255,255,255,0.28); background:#0284c7; color:#fff; font-size:1.08rem; font-weight:900; cursor:pointer; padding:12px;">⚡ Tap to Start Round 1</button>
        `;
        const box = host.querySelector('#rx-box'), avgEl = host.querySelector('#rx-avg');
        box.onclick = () => {
          if (phase === 'idle') {
            if (times.length >= 5) times = [];
            phase = 'wait'; box.style.background = '#e11d48'; box.textContent = 'Hold Steady... Wait for Green';
            timer = setTimeout(() => { phase = 'go'; t0 = performance.now(); box.style.background = '#16a34a'; box.textContent = 'CLICK NOW!'; }, 900 + Math.random() * 2100);
          } else if (phase === 'wait') {
            clearTimeout(timer); phase = 'idle'; box.style.background = '#d97706'; box.textContent = 'False Start! Tap to Retry'; SFX.lose();
          } else {
            const ms = Math.round(performance.now() - t0);
            times.push(ms);
            const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
            phase = 'idle'; box.style.background = '#0284c7';
            avgEl.textContent = `5-Round Benchmark (${times.length}/5) • Avg: ${avg}ms`;
            if (times.length === 5) {
              const tier = avg < 210 ? '🏆 Pro Esports Reflexes!' : avg < 270 ? '⚡ Fast Fighter Pilot!' : '👍 Solid Human Speed!';
              box.textContent = `5-Round Avg: ${avg} ms\n${tier}\nTap to Run Again`;
              SFX.win();
            } else {
              box.textContent = `${ms} ms! • Tap for Round ${times.length + 1}`;
              SFX.pop(3);
            }
            ctrl.reportScore(Math.max(10, 500 - ms), 15);
          }
        };
      }
    },

    // --- 28. COLOR STROOP BRAIN ---
    {
      id: 'stroop_color',
      num: 28,
      title: 'Color Stroop Brain',
      cat: 'Speed & Memory',
      icon: '🎨',
      desc: 'Beat the 30-second clock! Match the INK COLOR (keys 1–4 or tap) to build combos.',
      mount(host, ctrl) {
        const LIST = [{ name: 'RED', hex: '#ef4444' }, { name: 'BLUE', hex: '#38bdf8' }, { name: 'GREEN', hex: '#22c55e' }, { name: 'GOLD', hex: '#facc15' }];
        let score = 0, streak = 0, left = 30, targetHex = '#ef4444', done = false;
        const t = setInterval(() => {
          left--;
          const tm = host.querySelector('#st-tm');
          if (tm) tm.textContent = left > 0 ? `${left}s` : 'Time!';
          if (left <= 0) { done = true; clearInterval(t); SFX.win(); renderEnd(); }
        }, 1000);
        ctrl.intervals.push(t);

        function pick(hex) {
          if (done) return;
          if (hex === targetHex) {
            streak++; score += 10 * Math.min(4, streak); SFX.combo(streak); ctrl.reportScore(score, 8);
          } else {
            streak = 0; SFX.lose();
          }
          next();
        }
        function renderEnd() {
          host.innerHTML = `<div style="font-weight:900; font-size:1.1rem;">⏰ Final Score: ${score}</div><button class="oal-btn primary" id="st-ag">↺ Play Again</button>`;
          host.querySelector('#st-ag').onclick = () => this.mount(host, ctrl);
        }
        function next() {
          if (done) return;
          const word = LIST[Math.floor(Math.random() * 4)];
          const ink = LIST[Math.floor(Math.random() * 4)];
          targetHex = ink.hex;
          host.innerHTML = `
            <div class="oal-hud">
              <span>Score: ${score} (${streak}x)</span>
              <span id="st-tm" style="color:#fde047;">${left}s</span>
            </div>
            <div class="oal-pop" style="font-size:2.5rem; font-weight:900; color:${ink.hex}; padding:12px 0;">${word.name}</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
              ${LIST.map((c, idx) => `<button class="oal-btn" data-h="${c.hex}">${idx + 1}. ${c.name}</button>`).join('')}
            </div>
          `;
          host.querySelectorAll('[data-h]').forEach((b) => (b.onclick = () => pick(b.dataset.h)));
        }
        ctrl.onKey = (e) => { if (['1', '2', '3', '4'].includes(e.key)) pick(LIST[Number(e.key) - 1].hex); };
        next();
      }
    },

    // --- 29. RAPID MATH BLITZ ---
    {
      id: 'math_blitz',
      num: 29,
      title: 'Rapid Math Blitz',
      cat: 'Speed & Memory',
      icon: '➕',
      desc: 'Solve rapid-fire +, −, and × equations against a 30-second countdown clock!',
      mount(host, ctrl) {
        let score = 0, streak = 0, left = 30, ans = 0, opts = [], done = false;
        const t = setInterval(() => {
          left--;
          const tm = host.querySelector('#mb-tm');
          if (tm) tm.textContent = left > 0 ? `${left}s` : 'Time!';
          if (left <= 0) { done = true; clearInterval(t); SFX.win(); renderEnd(); }
        }, 1000);
        ctrl.intervals.push(t);

        function answer(v) {
          if (done) return;
          if (v === ans) { streak++; score += 10 + streak * 2; SFX.combo(streak); ctrl.reportScore(score, 8); }
          else { streak = 0; SFX.lose(); }
          next();
        }
        function renderEnd() {
          host.innerHTML = `<div style="font-weight:900; font-size:1.1rem;">🧮 Final Math Score: ${score}</div><button class="oal-btn primary" id="mb-ag">↺ Play Again</button>`;
          host.querySelector('#mb-ag').onclick = () => this.mount(host, ctrl);
        }
        function next() {
          if (done) return;
          const op = ['+', '−', '×'][Math.floor(Math.random() * 3)];
          let a, b, expr;
          if (op === '+') { a = 4 + Math.floor(Math.random() * 18); b = 3 + Math.floor(Math.random() * 16); ans = a + b; expr = `${a} + ${b}`; }
          else if (op === '−') { a = 12 + Math.floor(Math.random() * 18); b = 2 + Math.floor(Math.random() * 11); ans = a - b; expr = `${a} − ${b}`; }
          else { a = 3 + Math.floor(Math.random() * 9); b = 3 + Math.floor(Math.random() * 9); ans = a * b; expr = `${a} × ${b}`; }
          const set = new Set([ans]);
          while (set.size < 4) set.add(Math.max(1, ans + [-4, -2, -1, 1, 2, 3, 5][Math.floor(Math.random() * 7)]));
          opts = [...set].sort(() => Math.random() - 0.5);
          host.innerHTML = `
            <div class="oal-hud">
              <span>Score: ${score} • Streak: ${streak}</span>
              <span id="mb-tm" style="color:#fde047;">${left}s</span>
            </div>
            <div class="oal-pop" style="font-size:2.2rem; font-weight:900; padding:10px 0;">${expr} = ?</div>
            <div style="display:flex; gap:8px;">
              ${opts.map((v) => `<button class="oal-btn primary" data-v="${v}" style="font-size:1rem; padding:8px 16px;">${v}</button>`).join('')}
            </div>
          `;
          host.querySelectorAll('[data-v]').forEach((btn) => (btn.onclick = () => answer(Number(btn.dataset.v))));
        }
        next();
      }
    },

    // --- 30. VAULT CODE BREAKER ---
    {
      id: 'code_breaker',
      num: 30,
      title: 'Vault Code Breaker',
      cat: 'Speed & Memory',
      icon: '🔐',
      desc: 'Deduce the 3-digit PIN using Mastermind clues: 🟢 Exact Spot & 🟡 Wrong Spot!',
      mount(host, ctrl) {
        let secret, log, solved;
        function genPin() {
          const digits = ['0','1','2','3','4','5','6','7','8','9'].sort(() => Math.random() - 0.5);
          return digits.slice(0, 3).join('');
        }
        function init() { secret = genPin(); log = []; solved = false; render(); }
        function evaluate(guess) {
          let exact = 0, partial = 0;
          for (let i = 0; i < 3; i++) {
            if (guess[i] === secret[i]) exact++;
            else if (secret.includes(guess[i])) partial++;
          }
          return { exact, partial };
        }
        function render() {
          host.innerHTML = `
            <div style="font-weight:800; font-size:0.86rem;">${solved ? `🔓 Vault Unlocked! PIN was ${secret}` : 'Crack the 3-Unique-Digit Vault PIN'}</div>
            <div style="display:flex; gap:8px; margin-top:4px;">
              <input id="cb-in" type="text" maxlength="3" inputmode="numeric" placeholder="e.g. 482" style="width:110px; padding:7px 10px; border-radius:10px; border:1px solid rgba(255,255,255,0.25); background:#0f172a; color:#fff; font-weight:800; text-align:center; letter-spacing:3px;" />
              <button class="oal-btn primary" id="cb-try">Test PIN</button>
              <button class="oal-btn" id="cb-rst">↺ New PIN</button>
            </div>
            <div style="display:flex; flex-direction:column; gap:4px; max-height:140px; overflow-y:auto; width:260px; font-size:0.78rem;">
              ${log.map((item, idx) => `<div style="display:flex; justify-content:space-between; background:rgba(30,41,59,0.7); padding:4px 10px; border-radius:8px;"><span>#${idx + 1}: <b>${item.g}</b></span><span>🟢 ${item.exact} Exact • 🟡 ${item.partial} Misplaced</span></div>`).join('')}
            </div>
          `;
          const inp = host.querySelector('#cb-in');
          const submit = () => {
            if (solved) return;
            const g = inp.value.replace(/\D/g, '').slice(0, 3);
            if (g.length !== 3) return;
            const res = evaluate(g);
            log.push({ g, ...res });
            if (res.exact === 3) { solved = true; SFX.win(); ctrl.reportScore(Math.max(60, 350 - log.length * 30), 35); }
            else SFX.pop(res.exact + 1);
            render();
          };
          host.querySelector('#cb-try').onclick = submit;
          inp.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
          host.querySelector('#cb-rst').onclick = init;
        }
        init();
      }
    }
  ];

  // =========================================================================
  // 6. LAB MOUNT CONTROLLER + ARCADE STORE VIEW
  // =========================================================================
  window.OfflineArcadeLab = {
    GAMES: GAMES_CATALOG,
    mount(container) {
      if (!container) return;
      injectArcadeStyles();

      let activeCat = 'All';
      let searchQ = '';
      let activeCtrl = null;

      function cleanupActive() {
        if (activeCtrl) {
          if (activeCtrl.raf) cancelAnimationFrame(activeCtrl.raf);
          if (activeCtrl.intervals) activeCtrl.intervals.forEach((id) => clearInterval(id));
          if (activeCtrl.keyListener) window.removeEventListener('keydown', activeCtrl.keyListener);
          activeCtrl = null;
        }
      }

      function applyCabinetTheme(rootEl) {
        const th = SHOP_ITEMS.find((i) => i.id === saveState.equipped.theme) || SHOP_ITEMS[0];
        if (rootEl) rootEl.style.background = th.bg;
      }

      function renderShell() {
        cleanupActive();
        const lvl = Math.floor(saveState.xp / 100) + 1;
        const cats = ['All', 'Merge & Puzzle', 'Physics & Skill', 'Arcade Action', 'Strategy & Board', 'Speed & Memory'];

        container.innerHTML = `
          <div class="oal-root" id="oal-root-box">
            <div class="oal-topbar">
              <div style="display:flex; align-items:center; gap:10px;">
                <span style="font-size:1.35rem;">🕹️</span>
                <div>
                  <div style="font-size:1rem; font-weight:900;">Offline Arcade Lab (30 Crisp Games)</div>
                  <div style="font-size:0.73rem; color:#94a3b8;">HiDPI Retina Graphics • Sliding Animations • Arcade Store & Upgrades</div>
                </div>
              </div>
              <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
                <span class="oal-chip" id="oal-coin-chip" style="color:#4ade80;">🪙 ${saveState.coins} Coins</span>
                <span class="oal-chip" id="oal-xp-chip" style="color:#fde047;">⭐ Lv.${lvl} • ${saveState.xp} XP</span>
                <button class="oal-btn gold" id="oal-store-btn">🏪 Arcade Store</button>
                <button class="oal-btn" id="oal-mute-btn">${SFX.muted ? '🔇 Muted' : '🔊 SFX On'}</button>
              </div>
            </div>
            <div id="oal-body"></div>
          </div>
        `;

        const rootBox = container.querySelector('#oal-root-box');
        applyCabinetTheme(rootBox);

        container.querySelector('#oal-mute-btn').onclick = (e) => {
          SFX.muted = !SFX.muted;
          e.target.textContent = SFX.muted ? '🔇 Muted' : '🔊 SFX On';
        };

        const bodyEl = container.querySelector('#oal-body');

        function showStore() {
          cleanupActive();
          const canConvert = saveState.coins >= 1000;
          const portalBal = window.PortalCoins ? window.PortalCoins.getCoins() : (() => {
            try { return JSON.parse(localStorage.getItem('vritinmum_coin_economy_v2'))?.coins || 0; } catch (e) { return 0; }
          })();

          bodyEl.innerHTML = `
            <div class="oal-stage-wrap" style="align-items:stretch;">
              <div class="oal-stage-hdr">
                <div style="display:flex; align-items:center; gap:8px;">
                  <button class="oal-btn" id="oal-store-back">← Back to 30 Games</button>
                  <span style="font-weight:900; font-size:1rem;">🏪 Arcade Store & Upgrades</span>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
                  <span class="oal-chip" style="color:#4ade80;">🕹️ Arcade: ${saveState.coins} Coins</span>
                  <span class="oal-chip" style="color:#fde047;">🪙 Realcoins: ${portalBal}</span>
                </div>
              </div>

              <!-- 1,000 ARCADE COINS -> 1 REALCOIN CONVERTER -->
              <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; background:linear-gradient(135deg, rgba(234,179,8,0.16), rgba(56,189,248,0.14)); border:1px solid rgba(250,204,21,0.42); border-radius:14px; padding:12px 14px;">
                <div>
                  <div style="font-size:0.9rem; font-weight:900; color:#fde047;">💱 Arcade Coin → Realcoin Exchange</div>
                  <div style="font-size:0.74rem; color:#cbd5e1; margin-top:2px;">Convert <b>1,000 Arcade Coins</b> into <b>1 Portal Realcoin</b> (used to unlock Portal Themes & Custom Theme Forge).</div>
                </div>
                <button class="oal-btn ${canConvert ? 'gold' : ''}" id="oal-convert-realcoin" ${canConvert ? '' : 'disabled'} style="${canConvert ? '' : 'opacity:0.48; cursor:not-allowed;'}">
                  ${canConvert ? '🔄 Convert 1,000 → 1 🪙 Realcoin' : `Need ${1000 - saveState.coins} more Arcade Coins`}
                </button>
              </div>

              <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:10px;">
                ${SHOP_ITEMS.map((item) => {
                  const owned = saveState.owned.includes(item.id);
                  const equipped = saveState.equipped.theme === item.id || saveState.equipped.trail === item.id;
                  return `
                    <div class="oal-game-tile" style="cursor:default;">
                      <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-size:1.5rem;">${item.icon}</span>
                        <span style="font-size:0.65rem; font-weight:800; padding:2px 8px; border-radius:999px; background:rgba(255,255,255,0.1); color:#cbd5e1;">${item.cat}</span>
                      </div>
                      <div>
                        <div style="font-size:0.88rem; font-weight:800; color:#fff;">${item.name}</div>
                        <div style="font-size:0.72rem; color:#94a3b8; margin-top:3px;">${item.desc}</div>
                      </div>
                      <button class="oal-btn ${equipped ? 'active' : owned ? '' : 'gold'}" data-buy="${item.id}" style="width:100%; margin-top:4px;">
                        ${equipped ? '✓ Equipped' : owned ? (item.passive ? '✓ Active Perk' : 'Equip') : `🪙 Buy (${item.price} Coins)`}
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
          bodyEl.querySelector('#oal-store-back').onclick = showCatalog;

          const convBtn = bodyEl.querySelector('#oal-convert-realcoin');
          if (convBtn) {
            convBtn.onclick = () => {
              if (saveState.coins < 1000) { SFX.lose(); return; }
              saveState.coins -= 1000;
              persistState();

              if (window.PortalCoins && typeof window.PortalCoins.add === 'function') {
                window.PortalCoins.add(1, '1,000 Arcade Coins Converted');
              } else {
                try {
                  const raw = JSON.parse(localStorage.getItem('vritinmum_coin_economy_v2')) || { coins: 0 };
                  raw.coins = (Number(raw.coins) || 0) + 1;
                  localStorage.setItem('vritinmum_coin_economy_v2', JSON.stringify(raw));
                } catch (e) {}
              }

              window.dispatchEvent(new CustomEvent('arcade:coins-updated'));
              SFX.win();
              const coinChip = container.querySelector('#oal-coin-chip');
              if (coinChip) coinChip.textContent = `🪙 ${saveState.coins} Coins`;
              showStore();
            };
          }

          bodyEl.querySelectorAll('[data-buy]').forEach((btn) => {
            btn.onclick = () => {
              const item = SHOP_ITEMS.find((i) => i.id === btn.dataset.buy);
              if (!item) return;
              const owned = saveState.owned.includes(item.id);
              if (!owned) {
                if (saveState.coins < item.price) { SFX.lose(); return; }
                saveState.coins -= item.price;
                saveState.owned.push(item.id);
                SFX.coin();
              }
              if (item.id.startsWith('theme_')) saveState.equipped.theme = item.id;
              if (item.id.startsWith('trail_')) saveState.equipped.trail = item.id;
              persistState();
              applyCabinetTheme(rootBox);
              const coinChip = container.querySelector('#oal-coin-chip');
              if (coinChip) coinChip.textContent = `🪙 ${saveState.coins} Coins`;
              showStore();
            };
          });
        }

        container.querySelector('#oal-store-btn').onclick = showStore;

        function showCatalog() {
          cleanupActive();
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
                <div style="display:flex; gap:6px; align-items:center;">
                  <button class="oal-btn primary" id="oal-rand-btn">🎲 Random</button>
                  <input class="oal-search" id="oal-search-in" placeholder="Search 30 offline games..." value="${searchQ}" />
                </div>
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
            b.onclick = () => { activeCat = b.dataset.cat; showCatalog(); };
          });
          bodyEl.querySelector('#oal-rand-btn').onclick = () => {
            launchGame(GAMES_CATALOG[Math.floor(Math.random() * GAMES_CATALOG.length)]);
          };
          const sIn = bodyEl.querySelector('#oal-search-in');
          sIn.oninput = () => { searchQ = sIn.value.trim().toLowerCase(); showCatalog(); };
          bodyEl.querySelectorAll('[data-gid]').forEach((tile) => {
            tile.onclick = () => {
              const g = GAMES_CATALOG.find((item) => item.id === tile.dataset.gid);
              if (g) launchGame(g);
            };
          });
        }

        function launchGame(g) {
          cleanupActive();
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
          const coinChip = container.querySelector('#oal-coin-chip');

          activeCtrl = {
            raf: null,
            intervals: [],
            onKey: null,
            keyListener: null,
            reportScore(val, xpGain = 5) {
              const mult = hasPerk('perk_xp') ? 2 : 1;
              const earnedXp = xpGain * mult;
              const earnedCoins = Math.max(1, Math.round(xpGain * 0.6)) * mult;
              saveState.xp += earnedXp;
              saveState.coins += earnedCoins;
              if (saveState.bests[g.id] === undefined || val > saveState.bests[g.id]) {
                saveState.bests[g.id] = val;
                if (bestChip) bestChip.textContent = `🏆 Best: ${val}`;
              }
              const newLvl = Math.floor(saveState.xp / 100) + 1;
              if (xpChip) xpChip.textContent = `⭐ Lv.${newLvl} • ${saveState.xp} XP`;
              if (coinChip) coinChip.textContent = `🪙 ${saveState.coins} Coins`;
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
