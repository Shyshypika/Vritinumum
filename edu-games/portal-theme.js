// Centralized CDN Loader, Liquid Logic Button Physics, Quests, Custom Theme Builder, Hero Customizer, Wi-Fi Tester & GX Music Player
// File: edu-games/portal-theme.js

(function () {
  if (window.__vritinmumThemeLoaded) return;
  window.__vritinmumThemeLoaded = true;

  // =========================================================================
  // 1. CENTRALIZED CDN LOADER (Zero unpkg — jsDelivr + cdnjs fallback)
  // =========================================================================
  function ensureHeadAsset(id, tagName, attrs, fallbackAttrs) {
    if (document.getElementById(id)) return;
    const el = document.createElement(tagName);
    el.id = id;
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'textContent') el.textContent = v;
      else el.setAttribute(k, v);
    });
    if (fallbackAttrs) {
      el.onerror = function () {
        const fb = document.createElement(tagName);
        fb.id = id + '-fallback';
        Object.entries(fallbackAttrs).forEach(([fk, fv]) => fb.setAttribute(fk, fv));
        document.head.appendChild(fb);
      };
    }
    document.head.appendChild(el);
  }

  // Tailwind CSS (used by Blackjack & Fun Poker Club)
  if (!window.tailwind) {
    ensureHeadAsset('pwr-tailwind-cdn', 'script', {
      src: 'https://cdn.tailwindcss.com'
    });
  }

  // Portal & Game Google Fonts
  ensureHeadAsset('pwr-google-fonts', 'link', {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;600;700&family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;600;700&family=Merriweather:wght@400;700;900&family=Outfit:wght@400;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;600;700;800;900&family=Space+Grotesk:wght@400;600;700&display=swap'
  });

  // Lucide Icons
  if (!window.lucide) {
    ensureHeadAsset(
      'vrit-lucide-cdn',
      'script',
      { src: 'https://cdn.jsdelivr.net/npm/lucide@0.469.0/dist/umd/lucide.min.js' },
      { src: 'https://cdnjs.cloudflare.com/ajax/libs/lucide/0.469.0/umd/lucide.min.js' }
    );
  }

  // Font Awesome 6 Icons (used by Fun Poker Club)
  ensureHeadAsset(
    'vrit-fontawesome-cdn',
    'link',
    {
      rel: 'stylesheet',
      href: 'https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.7.2/css/all.min.css'
    },
    {
      rel: 'stylesheet',
      href: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css'
    }
  );

  // Matter.js 2D Physics Engine (used by Coin Dropper)
  if (!window.Matter) {
    ensureHeadAsset(
      'vrit-matter-cdn',
      'script',
      { src: 'https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js' },
      { src: 'https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.20.0/matter.min.js' }
    );
  }

  // Canvas Confetti (used by Fun Poker Club)
  if (!window.confetti) {
    ensureHeadAsset(
      'vrit-confetti-cdn',
      'script',
      { src: 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.min.js' },
      { src: 'https://cdnjs.cloudflare.com/ajax/libs/canvas-confetti/1.9.4/confetti.browser.min.js' }
    );
  }

  // =========================================================================
  // 2. COIN ECONOMY, QUESTS & PLAYTIME TRACKER (1 Coin / 5 Mins Across All Games)
  // =========================================================================
  const ECONOMY_KEY = 'vritinmum_coin_economy_v2';
  const FIVE_MINS_SEC = 300;
  const CUSTOM_THEME_COST = 4;

  const DEFAULT_UNLOCKED = [
    'liquid_glass',
    'midnight',
    'daylight_glass',
    'emerald_matrix',
    'royal_nebula',
    'crimson_reactor'
  ];

  const QUEST_DEFS = [
    {
      id: 'q_play_5m',
      title: 'Warm-Up Session',
      desc: 'Play any game or quest for 5 minutes',
      target: 300,
      reward: 2,
      getProgress: (eco) => eco.totalPlaySeconds
    },
    {
      id: 'q_explorer_3',
      title: 'Arcade Explorer',
      desc: 'Launch 3 different games or quests',
      target: 3,
      reward: 3,
      getProgress: (eco) => eco.gamesPlayed.length
    },
    {
      id: 'q_play_15m',
      title: 'Marathon Scholar',
      desc: 'Reach 15 minutes of active play',
      target: 900,
      reward: 5,
      getProgress: (eco) => eco.totalPlaySeconds
    },
    {
      id: 'q_stylist',
      title: 'Theme Creator',
      desc: 'Unlock a theme or forge a Custom Theme',
      target: 1,
      reward: 2,
      getProgress: (eco) =>
        Math.max(0, eco.unlockedThemes.length - DEFAULT_UNLOCKED.length) +
        Object.keys(eco.customThemes).length
    }
  ];

  let economy = {
    coins: 0,
    playSeconds: 0,
    totalPlaySeconds: 0,
    gamesPlayed: [],
    unlockedThemes: [...DEFAULT_UNLOCKED],
    customThemes: {},
    claimedQuests: {},
    rewardedQuests: {}
  };

  try {
    const rawEco = JSON.parse(localStorage.getItem(ECONOMY_KEY));
    if (rawEco && typeof rawEco === 'object') {
      economy = { ...economy, ...rawEco };
      economy.unlockedThemes = Array.from(
        new Set([...DEFAULT_UNLOCKED, ...(Array.isArray(economy.unlockedThemes) ? economy.unlockedThemes : [])])
      );
      if (!Array.isArray(economy.gamesPlayed)) economy.gamesPlayed = [];
      if (!economy.customThemes || typeof economy.customThemes !== 'object') economy.customThemes = {};
      if (!economy.claimedQuests || typeof economy.claimedQuests !== 'object') economy.claimedQuests = {};
      if (!economy.rewardedQuests || typeof economy.rewardedQuests !== 'object') economy.rewardedQuests = {};
    }
  } catch (e) {}

  function saveEconomy() {
    try {
      localStorage.setItem(ECONOMY_KEY, JSON.stringify(economy));
    } catch (e) {}
  }

  function showCoinToast(msg) {
    const el = document.createElement('div');
    el.textContent = msg;
    Object.assign(el.style, {
      position: 'fixed',
      bottom: '84px',
      right: '18px',
      zIndex: '99999',
      background: 'rgba(12, 19, 34, 0.95)',
      backdropFilter: 'blur(14px)',
      color: '#fde047',
      border: '1px solid rgba(250, 204, 21, 0.48)',
      borderRadius: '12px',
      padding: '10px 15px',
      fontWeight: '800',
      fontSize: '0.82rem',
      boxShadow: '0 10px 28px rgba(0, 0, 0, 0.5)',
      transition: 'opacity 0.25s ease'
    });
    document.body.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 260);
    }, 3000);
  }

  function getActiveGameSlug() {
    const h = (window.location.hash || '').trim();
    if (h && h !== '#/' && h !== '#') return h.toLowerCase();
    const p = (window.location.pathname || '').toLowerCase();
    if (p.includes('/play/') || p.includes('quest') || p.includes('game')) return p;
    return '';
  }

  function isPlayingGameOrQuest() {
    const h = (window.location.hash || '').toLowerCase();
    const p = (window.location.pathname || '').toLowerCase();
    const activeStage = Boolean(
      document.querySelector(
        '#oal-game-mount, #play-container, .quest-stage, [data-game-active="true"], #game-mount canvas'
      )
    );
    return (
      h.includes('/play/') ||
      h.includes('quest') ||
      h.includes('game') ||
      p.includes('/play/') ||
      activeStage
    );
  }

  function recordCurrentGameSession() {
    if (!isPlayingGameOrQuest()) return;
    const slug = getActiveGameSlug() || 'active_stage';
    if (!economy.gamesPlayed.includes(slug)) {
      economy.gamesPlayed.push(slug);
      saveEconomy();
    }
  }

  function syncCoinUI() {
    const pillCount = document.getElementById('vrit-coin-pill-count');
    const pillTimer = document.getElementById('vrit-coin-pill-timer');
    const drawerCoins = document.getElementById('vrit-drawer-coins');
    const drawerTimer = document.getElementById('vrit-drawer-coin-timer');

    const rem = Math.max(0, FIVE_MINS_SEC - economy.playSeconds);
    const m = Math.floor(rem / 60);
    const s = String(rem % 60).padStart(2, '0');
    const timeStr = `${m}:${s}`;

    if (pillCount) pillCount.textContent = `🪙 ${economy.coins}`;
    if (pillTimer) pillTimer.textContent = timeStr;
    if (drawerCoins) drawerCoins.textContent = `🪙 ${economy.coins} Coins`;
    if (drawerTimer) drawerTimer.textContent = `Next coin in ${timeStr} of play`;
  }

  setInterval(() => {
    if (document.hidden) return;
    if (!isPlayingGameOrQuest()) return;

    recordCurrentGameSession();
    economy.playSeconds += 1;
    economy.totalPlaySeconds += 1;

    if (economy.playSeconds >= FIVE_MINS_SEC) {
      const gained = Math.floor(economy.playSeconds / FIVE_MINS_SEC);
      economy.playSeconds %= FIVE_MINS_SEC;
      economy.coins += gained;
      showCoinToast(`🪙 +${gained} Coin earned for 5 mins of play!`);
    }
    saveEconomy();
    syncCoinUI();
    if (typeof syncQuestsUI === 'function') syncQuestsUI();
  }, 1000);

  window.addEventListener('hashchange', recordCurrentGameSession);

  window.PortalCoins = {
    getCoins: () => economy.coins,
    add(amount, reason = '') {
      const n = Math.max(0, Math.floor(Number(amount) || 0));
      if (!n) return;
      economy.coins += n;
      saveEconomy();
      syncCoinUI();
      if (typeof syncSettingsDrawerUI === 'function') syncSettingsDrawerUI();
      showCoinToast(`🪙 +${n} Coin${n > 1 ? 's' : ''}${reason ? ` • ${reason}` : ''}!`);
    },
    spend(amount) {
      const n = Math.max(0, Math.floor(Number(amount) || 0));
      if (!n || economy.coins < n) return false;
      economy.coins -= n;
      saveEconomy();
      syncCoinUI();
      if (typeof syncSettingsDrawerUI === 'function') syncSettingsDrawerUI();
      return true;
    },
    completeQuest(questId, bonusCoins = 2) {
      const qid = String(questId || window.location.hash || '').trim();
      if (!qid || economy.rewardedQuests[qid]) return;
      economy.rewardedQuests[qid] = true;
      this.add(bonusCoins, 'Quest Cleared');
    }
  };

  window.addEventListener('arcade:coins-updated', () => {
    syncCoinUI();
    if (typeof syncSettingsDrawerUI === 'function') syncSettingsDrawerUI();
  });

  window.addEventListener('quest:completed', (e) => {
    const id = e.detail?.id || window.location.hash;
    window.PortalCoins.completeQuest(id, e.detail?.coins || 2);
  });

  // =========================================================================
  // 3. BUILT-IN + CUSTOM THEMES, FONTS & PERSISTENT SETTINGS
  // =========================================================================
  const STORAGE_KEY = 'vritinmum_ui_settings_v2';

  const FONTS = {
    inter: { name: 'Inter (Clean UI)', stack: "'Inter', system-ui, -apple-system, sans-serif" },
    space: { name: 'Space Grotesk (Sci-Fi)', stack: "'Space Grotesk', 'Inter', sans-serif" },
    outfit: { name: 'Outfit (Modern Geometric)', stack: "'Outfit', 'Inter', sans-serif" },
    jetbrains: { name: 'JetBrains Mono (Code)', stack: "'JetBrains Mono', monospace" },
    fira: { name: 'Fira Code (Terminal)', stack: "'Fira Code', monospace" },
    merriweather: { name: 'Merriweather (Editorial)', stack: "'Merriweather', Georgia, serif" }
  };

  const BUILTIN_THEMES = {
    liquid_glass: {
      name: 'Liquid Logic Glass',
      badge: 'LIQUID',
      cost: 0,
      bg: '#060a14',
      bgGrad: 'radial-gradient(circle at 15% 15%, rgba(56, 189, 248, 0.26) 0%, transparent 45%), radial-gradient(circle at 85% 20%, rgba(168, 85, 247, 0.26) 0%, transparent 45%), radial-gradient(circle at 50% 85%, rgba(16, 185, 129, 0.2) 0%, transparent 50%), #050811',
      surface: 'rgba(18, 27, 46, 0.56)',
      surface2: 'rgba(30, 44, 72, 0.64)',
      headerBg: 'rgba(18, 27, 46, 0.56)',
      border: 'rgba(255, 255, 255, 0.22)',
      text: '#f8fafc',
      muted: '#cbd5e1',
      accent: '#38bdf8',
      accent2: '#c084fc',
      forceGlass: true
    },
    midnight: {
      name: 'Midnight Cyber',
      badge: 'DARK',
      cost: 0,
      bg: '#070b14',
      bgGrad: 'radial-gradient(circle at top, #0f172a 0%, #070b14 60%)',
      surface: '#0f172a',
      surface2: '#1e293b',
      headerBg: '#0f172a',
      border: '#334155',
      text: '#f8fafc',
      muted: '#94a3b8',
      accent: '#38bdf8',
      accent2: '#818cf8',
      forceGlass: false
    },
    daylight_glass: {
      name: 'Frosted Daylight',
      badge: 'LIGHT',
      cost: 0,
      bg: '#e2e8f0',
      bgGrad: 'radial-gradient(circle at 12% 18%, rgba(56, 189, 248, 0.35) 0%, transparent 48%), radial-gradient(circle at 88% 22%, rgba(236, 72, 153, 0.24) 0%, transparent 48%), linear-gradient(135deg, #f1f5f9 0%, #dbeafe 100%)',
      surface: 'rgba(255, 255, 255, 0.82)',
      surface2: 'rgba(241, 245, 249, 0.94)',
      headerBg: 'rgba(255, 255, 255, 0.82)',
      border: 'rgba(15, 23, 42, 0.16)',
      text: '#0f172a',
      muted: '#334155',
      accent: '#0284c7',
      accent2: '#7c3aed',
      forceGlass: true
    },
    emerald_matrix: {
      name: 'Emerald Bio-Lab',
      badge: 'BIO',
      cost: 0,
      bg: '#030b08',
      bgGrad: 'radial-gradient(circle at top, #062419 0%, #030b08 65%)',
      surface: '#071912',
      surface2: '#0d2b20',
      headerBg: '#071912',
      border: '#134e3a',
      text: '#ecfdf5',
      muted: '#6ee7b7',
      accent: '#10b981',
      accent2: '#2dd4bf',
      forceGlass: false
    },
    royal_nebula: {
      name: 'Royal Nebula',
      badge: 'COSMIC',
      cost: 0,
      bg: '#0d071c',
      bgGrad: 'radial-gradient(circle at 20% 15%, rgba(139, 92, 246, 0.32) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(59, 130, 246, 0.24) 0%, transparent 50%), #090514',
      surface: 'rgba(24, 15, 51, 0.74)',
      surface2: 'rgba(39, 25, 82, 0.82)',
      headerBg: 'rgba(24, 15, 51, 0.74)',
      border: 'rgba(167, 139, 250, 0.3)',
      text: '#f5f3ff',
      muted: '#c4b5fd',
      accent: '#a78bfa',
      accent2: '#60a5fa',
      forceGlass: true
    },
    crimson_reactor: {
      name: 'Crimson Reactor',
      badge: 'CORE',
      cost: 0,
      bg: '#120508',
      bgGrad: 'radial-gradient(circle at 50% 0%, rgba(239, 68, 68, 0.28) 0%, transparent 55%), #0c0305',
      surface: 'rgba(36, 10, 16, 0.78)',
      surface2: 'rgba(58, 16, 26, 0.84)',
      headerBg: 'rgba(36, 10, 16, 0.78)',
      border: 'rgba(248, 113, 113, 0.28)',
      text: '#fef2f2',
      muted: '#fca5a5',
      accent: '#f87171',
      accent2: '#fb923c',
      forceGlass: false
    },
    solar_amber: {
      name: 'Solar Foundry Gold',
      badge: 'WARM',
      cost: 3,
      bg: '#0e0905',
      bgGrad: 'radial-gradient(circle at top, #271508 0%, #0e0905 65%)',
      surface: '#191009',
      surface2: '#291a0e',
      headerBg: '#191009',
      border: '#573419',
      text: '#fffbeb',
      muted: '#fcd34d',
      accent: '#f59e0b',
      accent2: '#fb7185',
      forceGlass: false
    },
    oled_pitch: {
      name: 'OLED Pitch Black',
      badge: 'OLED',
      cost: 5,
      bg: '#000000',
      bgGrad: '#000000',
      surface: '#09090b',
      surface2: '#18181b',
      headerBg: '#09090b',
      border: '#27272a',
      text: '#fafafa',
      muted: '#a1a1aa',
      accent: '#38bdf8',
      accent2: '#a855f7',
      forceGlass: false
    },
    synthwave_rose: {
      name: 'Synthwave Cyber-Rose',
      badge: 'NEON',
      cost: 8,
      bg: '#13051d',
      bgGrad: 'radial-gradient(circle at 20% 20%, rgba(244, 63, 94, 0.32) 0%, transparent 48%), radial-gradient(circle at 80% 15%, rgba(168, 85, 247, 0.34) 0%, transparent 48%), #0c0414',
      surface: 'rgba(38, 12, 56, 0.68)',
      surface2: 'rgba(62, 18, 88, 0.78)',
      headerBg: 'rgba(38, 12, 56, 0.68)',
      border: 'rgba(244, 114, 182, 0.34)',
      text: '#fdf2f8',
      muted: '#f9a8d4',
      accent: '#fb7185',
      accent2: '#e879f9',
      forceGlass: true
    },
    arctic_holo: {
      name: 'Arctic Holo Frost',
      badge: 'HOLO',
      cost: 10,
      bg: '#04131f',
      bgGrad: 'radial-gradient(circle at 50% 0%, rgba(34, 211, 238, 0.32) 0%, transparent 52%), radial-gradient(circle at 85% 85%, rgba(56, 189, 248, 0.24) 0%, transparent 50%), #030e17',
      surface: 'rgba(8, 47, 73, 0.62)',
      surface2: 'rgba(14, 74, 110, 0.72)',
      headerBg: 'rgba(8, 47, 73, 0.62)',
      border: 'rgba(103, 232, 249, 0.34)',
      text: '#ecfeff',
      muted: '#a5f3fc',
      accent: '#22d3ee',
      accent2: '#818cf8',
      forceGlass: true
    },
    cobalt_abyss: {
      name: 'Cobalt Deep-Sea',
      badge: 'ABYSS',
      cost: 12,
      bg: '#030919',
      bgGrad: 'radial-gradient(circle at 25% 15%, rgba(37, 99, 235, 0.35) 0%, transparent 50%), radial-gradient(circle at 80% 85%, rgba(6, 182, 212, 0.25) 0%, transparent 50%), #020612',
      surface: 'rgba(10, 25, 62, 0.68)',
      surface2: 'rgba(16, 40, 96, 0.78)',
      headerBg: 'rgba(10, 25, 62, 0.68)',
      border: 'rgba(96, 165, 250, 0.32)',
      text: '#eff6ff',
      muted: '#93c5fd',
      accent: '#3b82f6',
      accent2: '#06b6d4',
      forceGlass: true
    },
    sakura_vapor: {
      name: 'Sakura Vaporwave',
      badge: 'VAPOR',
      cost: 15,
      bg: '#16091c',
      bgGrad: 'radial-gradient(circle at 15% 20%, rgba(244, 114, 182, 0.32) 0%, transparent 50%), radial-gradient(circle at 85% 75%, rgba(45, 212, 191, 0.26) 0%, transparent 50%), #100614',
      surface: 'rgba(42, 16, 52, 0.68)',
      surface2: 'rgba(66, 26, 82, 0.78)',
      headerBg: 'rgba(42, 16, 52, 0.68)',
      border: 'rgba(249, 168, 212, 0.34)',
      text: '#fdf2f8',
      muted: '#f5d0fe',
      accent: '#f472b6',
      accent2: '#2dd4bf',
      forceGlass: true
    }
  };

  function getAllThemes() {
    return { ...BUILTIN_THEMES, ...economy.customThemes };
  }

  function hexToRgba(hex, alpha) {
    const clean = String(hex || '#0f172a').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return `rgba(15, 23, 42, ${alpha})`;
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function buildCustomThemeObject(name, bgHex, accentHex, accent2Hex, textHex = '#f8fafc', mutedHex = '#cbd5e1', cardBgHex = '') {
    const resolvedCardHex = cardBgHex || bgHex;
    const cardSurface = hexToRgba(resolvedCardHex, 0.76);
    return {
      name: name || 'Custom Studio Theme',
      badge: 'CUSTOM',
      cost: 0,
      isCustom: true,
      bg: bgHex,
      bgGrad: `radial-gradient(circle at 18% 15%, ${hexToRgba(accentHex, 0.3)} 0%, transparent 48%), radial-gradient(circle at 82% 80%, ${hexToRgba(accent2Hex, 0.28)} 0%, transparent 50%), ${bgHex}`,
      surface: cardSurface,
      surface2: hexToRgba(resolvedCardHex, 0.9),
      cardBg: resolvedCardHex,
      headerBg: cardSurface,
      border: hexToRgba(accentHex, 0.38),
      text: textHex || '#f8fafc',
      muted: mutedHex || '#cbd5e1',
      accent: accentHex,
      accent2: accent2Hex,
      forceGlass: true
    };
  }

  // Hero Banner Style Presets
  const HERO_PRESETS = {
    match_theme: { name: 'Match Active Theme (Auto)' },
    frosted_daylight: {
      name: 'Frosted Light Glass',
      bg: 'linear-gradient(135deg, rgba(255,255,255,0.88), rgba(240,249,255,0.82))',
      border: 'rgba(2, 132, 199, 0.28)',
      title: '#0284c7',
      desc: '#1e293b'
    },
    cyber_navy: {
      name: 'Deep Cyber Navy',
      bg: 'linear-gradient(145deg, rgba(30, 41, 59, 0.92), rgba(15, 23, 42, 0.96))',
      border: 'rgba(56, 189, 248, 0.35)',
      title: '#38bdf8',
      desc: '#e2e8f0'
    },
    royal_nebula: {
      name: 'Royal Nebula Glass',
      bg: 'linear-gradient(135deg, rgba(46, 16, 101, 0.85), rgba(30, 27, 75, 0.9))',
      border: 'rgba(192, 132, 252, 0.42)',
      title: '#e879f9',
      desc: '#f3e8ff'
    },
    emerald_lab: {
      name: 'Emerald Bio-Lab',
      bg: 'linear-gradient(135deg, rgba(6, 78, 59, 0.86), rgba(2, 44, 34, 0.92))',
      border: 'rgba(52, 211, 153, 0.4)',
      title: '#34d399',
      desc: '#ecfdf5'
    },
    custom: { name: 'Custom Hero Colors' }
  };

  const DEFAULT_SETTINGS = {
    theme: 'liquid_glass',
    liquidLogic: true,
    glassBlur: 22,
    specularSheen: true,
    ambientOrbs: true,
    fontFamily: 'inter',
    customTextColor: '',
    customMutedColor: '',
    customCardBgColor: '',
    fontWeightBoldness: '800',
    uiScale: 100,
    compactCards: false,
    heroPreset: 'match_theme',
    heroCustomBg: '#162238',
    heroCustomTitle: '#38bdf8',
    heroCustomDesc: '#e2e8f0',
    heroChipStyle: 'gradient'
  };

  let previewThemeObj = null;

  let settings = { ...DEFAULT_SETTINGS };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === 'object') {
      settings = { ...DEFAULT_SETTINGS, ...saved };
    }
  } catch (e) {}

  const allInitialThemes = getAllThemes();
  if (!allInitialThemes[settings.theme] || !economy.unlockedThemes.includes(settings.theme)) {
    settings.theme = 'liquid_glass';
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {}
  }

  // =========================================================================
  // 4. LIQUID LOGIC BUTTON PHYSICS, HERO BANNER & TOP BAR CSS ENGINE
  // =========================================================================
  ensureHeadAsset('vrit-theme-engine-styles', 'style', {
    textContent: `
      :root {
        --glass-blur: 22px;
        --glass-highlight: rgba(255, 255, 255, 0.28);
        --glass-shadow: 0 18px 42px rgba(0, 0, 0, 0.38);
        --vrit-font-stack: 'Inter', system-ui, -apple-system, sans-serif;
        --vrit-heading-weight: 800;
        --vrit-hero-bg: var(--surface);
        --vrit-hero-border: var(--border);
        --vrit-hero-title: var(--accent);
        --vrit-hero-desc: var(--text);
      }

      body, button, input, select, textarea,
      .rr-root, .weld-root, .pp-root {
        font-family: var(--vrit-font-stack) !important;
        color: var(--text);
      }

      h1, h2, h3, .card-title, .logo-title {
        font-weight: var(--vrit-heading-weight) !important;
      }

      /* TOP BAR MATCHES CARD COLOR (--surface) WITH HIGH CONTRAST */
      header, .top-bar {
        background: var(--surface) !important;
        border-bottom: 1px solid var(--border) !important;
        color: var(--text) !important;
      }
      .nav-inner {
        color: var(--text) !important;
      }
      header h1, header .logo-title, header .brand-title, .nav-inner h1, .nav-inner .logo-title {
        color: var(--text) !important;
        -webkit-text-fill-color: var(--text) !important;
        text-shadow: none !important;
      }
      header p, header .logo-sub, header .brand-sub, header small {
        color: var(--muted) !important;
        opacity: 1 !important;
      }

      /* HERO BANNER CARD & QUICK-LAUNCH BUTTONS THEME ENGINE */
      .hero, section.hero, .hero-card, .hero-banner {
        background: var(--vrit-hero-bg) !important;
        border: 1px solid var(--vrit-hero-border) !important;
        transition: background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
      }
      .hero h1, .hero h2, .hero-title, .hero-banner h1, .hero-banner h2 {
        color: var(--vrit-hero-title) !important;
        -webkit-text-fill-color: var(--vrit-hero-title) !important;
      }
      .hero p, .hero-desc, .hero-subtitle, .hero-banner p {
        color: var(--vrit-hero-desc) !important;
        -webkit-text-fill-color: var(--vrit-hero-desc) !important;
        opacity: 0.94 !important;
      }

      /* Quick-Launch Chip Styles inside Hero Banner */
      body.vrit-hero-chips-glass .hero .hero-cta,
      body.vrit-hero-chips-glass .hero a[class*="cta"],
      body.vrit-hero-chips-glass .hero button:not(#vrit-hero-theme-shortcut) {
        background: linear-gradient(135deg, var(--accent), var(--accent-2)) !important;
        color: #ffffff !important;
        border: 1px solid rgba(255, 255, 255, 0.3) !important;
      }
      body.vrit-hero-chips-outline .hero .hero-cta,
      body.vrit-hero-chips-outline .hero a[class*="cta"],
      body.vrit-hero-chips-outline .hero button:not(#vrit-hero-theme-shortcut) {
        background: rgba(15, 23, 42, 0.28) !important;
        color: var(--vrit-hero-desc) !important;
        border: 1.5px solid var(--vrit-hero-title) !important;
      }

      .hero {
        position: relative;
      }
      #vrit-hero-theme-shortcut {
        position: absolute;
        top: 14px;
        right: 14px;
        z-index: 5;
        background: rgba(15, 23, 42, 0.65) !important;
        color: #f8fafc !important;
        border: 1px solid rgba(255, 255, 255, 0.24) !important;
        border-radius: 999px !important;
        padding: 5px 11px !important;
        font-size: 0.72rem !important;
        font-weight: 800 !important;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        opacity: 0.82;
        transition: opacity 0.2s ease, transform 0.2s ease;
      }
      #vrit-hero-theme-shortcut:hover {
        opacity: 1;
        transform: translateY(-1px);
      }

      #vrit-ambient-orbs {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 0;
        overflow: hidden;
        transition: opacity 0.35s ease;
      }
      .vrit-orb {
        position: absolute;
        border-radius: 9999px;
        filter: blur(85px);
        opacity: 0.44;
        animation: vritFloatOrb 18s ease-in-out infinite alternate;
      }
      .vrit-orb.one { width: 420px; height: 420px; background: #0ea5e9; top: -80px; left: -60px; }
      .vrit-orb.two { width: 460px; height: 460px; background: #8b5cf6; top: 22%; right: -90px; animation-delay: -6s; }
      .vrit-orb.three { width: 380px; height: 380px; background: #10b981; bottom: -90px; left: 28%; animation-delay: -12s; }
      @keyframes vritFloatOrb {
        0% { transform: translate(0px, 0px) scale(1); }
        100% { transform: translate(36px, -28px) scale(1.12); }
      }

      /* LIQUID LOGIC SURFACES */
      body.vrit-liquid-logic header,
      body.vrit-liquid-logic .hero,
      body.vrit-liquid-logic .game-card,
      body.vrit-liquid-logic .modal-box,
      body.vrit-liquid-logic .search-box,
      body.vrit-liquid-logic .panel-bezel {
        backdrop-filter: blur(var(--glass-blur)) saturate(180%) !important;
        -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(180%) !important;
      }

      body.vrit-liquid-logic.vrit-specular .hero,
      body.vrit-liquid-logic.vrit-specular .game-card,
      body.vrit-liquid-logic.vrit-specular .modal-box,
      body.vrit-liquid-logic.vrit-specular .panel-bezel {
        box-shadow:
          inset 0 1.5px 1px rgba(255, 255, 255, 0.34),
          inset 0 -1px 1px rgba(255, 255, 255, 0.08),
          var(--glass-shadow) !important;
        border: 1px solid var(--vrit-hero-border) !important;
      }

      /* LIQUID LOGIC INTERACTIVE BUTTONS */
      body.vrit-liquid-logic button:not([class^="ss-"]):not([class*=" ss-"]):not([class^="gx-"]):not(#gx-music-fab):not(#gx-close-panel),
      body.vrit-liquid-logic .hero-cta,
      body.vrit-liquid-logic .pill-btn,
      body.vrit-liquid-logic .card-btn,
      body.vrit-liquid-logic .back-btn,
      body.vrit-liquid-logic .bm-btn,
      body.vrit-liquid-logic .ctrl-btn,
      body.vrit-liquid-logic .vrit-settings-btn {
        position: relative;
        overflow: hidden;
        backdrop-filter: blur(calc(var(--glass-blur) * 0.75)) saturate(190%) !important;
        -webkit-backdrop-filter: blur(calc(var(--glass-blur) * 0.75)) saturate(190%) !important;
        border: 1px solid rgba(255, 255, 255, 0.28) !important;
        box-shadow:
          inset 0 1px 1px rgba(255, 255, 255, 0.42),
          inset 0 -2px 4px rgba(0, 0, 0, 0.22),
          0 6px 16px rgba(0, 0, 0, 0.25) !important;
        transition:
          transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1),
          box-shadow 0.22s ease,
          border-color 0.22s ease,
          filter 0.22s ease !important;
      }

      body.vrit-liquid-logic button:not([class^="ss-"]):not([class*=" ss-"]):not([class^="gx-"]):not(#gx-music-fab):not(#gx-close-panel)::after,
      body.vrit-liquid-logic .hero-cta::after,
      body.vrit-liquid-logic .pill-btn::after,
      body.vrit-liquid-logic .card-btn::after,
      body.vrit-liquid-logic .back-btn::after,
      body.vrit-liquid-logic .ctrl-btn::after,
      body.vrit-liquid-logic .vrit-settings-btn::after {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        background: radial-gradient(
          circle 64px at var(--mx, 50%) var(--my, 20%),
          rgba(255, 255, 255, 0.36),
          rgba(255, 255, 255, 0.08) 45%,
          transparent 75%
        );
        opacity: 0;
        transition: opacity 0.2s ease;
      }

      body.vrit-liquid-logic button:not([class^="ss-"]):not([class*=" ss-"]):not([class^="gx-"]):not(#gx-music-fab):not(#gx-close-panel):hover::after,
      body.vrit-liquid-logic .hero-cta:hover::after,
      body.vrit-liquid-logic .pill-btn:hover::after,
      body.vrit-liquid-logic .card-btn:hover::after,
      body.vrit-liquid-logic .back-btn:hover::after,
      body.vrit-liquid-logic .ctrl-btn:hover::after,
      body.vrit-liquid-logic .vrit-settings-btn:hover::after {
        opacity: 1;
      }

      body.vrit-liquid-logic button:not([class^="ss-"]):not([class*=" ss-"]):not([class^="gx-"]):not(#gx-music-fab):not(#gx-close-panel):hover,
      body.vrit-liquid-logic .hero-cta:hover,
      body.vrit-liquid-logic .pill-btn:hover,
      body.vrit-liquid-logic .card-btn:hover,
      body.vrit-liquid-logic .back-btn:hover,
      body.vrit-liquid-logic .ctrl-btn:hover,
      body.vrit-liquid-logic .vrit-settings-btn:hover {
        transform: translateY(-2px) scale(1.025) !important;
        border-color: rgba(255, 255, 255, 0.52) !important;
        box-shadow:
          inset 0 1.5px 2px rgba(255, 255, 255, 0.58),
          0 10px 24px rgba(0, 0, 0, 0.36),
          0 0 16px rgba(56, 189, 248, 0.28) !important;
      }

      body.vrit-liquid-logic button:not([class^="ss-"]):not([class*=" ss-"]):not([class^="gx-"]):not(#gx-music-fab):not(#gx-close-panel):active,
      body.vrit-liquid-logic .hero-cta:active,
      body.vrit-liquid-logic .pill-btn:active,
      body.vrit-liquid-logic .card-btn:active,
      body.vrit-liquid-logic .back-btn:active,
      body.vrit-liquid-logic .ctrl-btn:active,
      body.vrit-liquid-logic .vrit-settings-btn:active {
        transform: translateY(1px) scale(0.965) !important;
        filter: brightness(1.12);
      }

      /* THEME-AWARE LAUNCH CARDS, THUMBNAILS & LAUNCH BUTTONS */
      .game-card, .app-card, .quest-card, [data-game-card] {
        background: var(--surface) !important;
        border-color: var(--border) !important;
        color: var(--text) !important;
      }
      .game-card .card-body, .game-card .card-footer, .game-card .card-meta {
        background: transparent !important;
        color: var(--text) !important;
      }
      .game-card p, .game-card .card-desc, .game-card .card-sub {
        color: var(--muted) !important;
      }
      .thumb-wrap, .card-thumb, .game-thumb {
        background: var(--surface-2) !important;
        border-bottom: 1px solid var(--border) !important;
      }
      .card-btn, .launch-btn, a.card-btn, button.card-btn {
        background: linear-gradient(135deg, var(--accent), var(--accent-2)) !important;
        color: var(--text) !important;
        border-color: var(--border) !important;
      }
      body.vrit-liquid-logic .thumb-wrap { background: var(--surface-2) !important; }
      body.vrit-compact .games-grid { grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)) !important; gap: 14px !important; }
      body.vrit-compact .thumb-wrap { height: 118px !important; }

      .vrit-settings-btn {
        background: var(--surface-2);
        border: 1px solid var(--border);
        color: var(--text);
        padding: 8px 13px;
        border-radius: 11px;
        font-size: 0.82rem;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      #vrit-settings-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(2, 6, 23, 0.65);
        backdrop-filter: blur(6px);
        z-index: 80;
        display: none;
        justify-content: flex-end;
      }
      #vrit-settings-backdrop.open { display: flex; }

      #vrit-settings-drawer {
        width: 100%;
        max-width: 420px;
        height: 100%;
        background: rgba(12, 19, 34, 0.9);
        backdrop-filter: blur(28px) saturate(185%);
        -webkit-backdrop-filter: blur(28px) saturate(185%);
        border-left: 1px solid rgba(255, 255, 255, 0.22);
        box-shadow: -16px 0 48px rgba(0, 0, 0, 0.55);
        color: #f8fafc;
        padding: 20px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .vrit-theme-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .vrit-theme-card {
        background: rgba(30, 41, 59, 0.55);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 12px;
        padding: 9px 10px;
        text-align: left;
        color: #f8fafc;
        cursor: pointer;
        transition: opacity 0.18s ease, border-color 0.18s ease;
      }
      .vrit-theme-card.active {
        border-color: #38bdf8 !important;
        background: rgba(37, 99, 235, 0.35) !important;
      }
      .vrit-theme-card.locked {
        opacity: 0.78;
        border-style: dashed;
      }

      .vrit-quest-card {
        background: rgba(15, 23, 42, 0.65);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 11px;
        padding: 9px 11px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .vrit-quest-bar {
        width: 100%;
        height: 6px;
        border-radius: 99px;
        background: rgba(255, 255, 255, 0.12);
        overflow: hidden;
      }
      .vrit-quest-fill {
        height: 100%;
        background: linear-gradient(90deg, #38bdf8, #facc15);
        border-radius: 99px;
        transition: width 0.25s ease;
      }

      .vrit-toggle-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 9px 12px;
        background: rgba(15, 23, 42, 0.55);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 10px;
        font-size: 0.82rem;
        font-weight: 600;
        color: #f8fafc;
      }

      /* WI-FI & NETWORK DIAGNOSTIC TESTER MODAL */
      #vrit-wifi-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(2, 6, 23, 0.68);
        backdrop-filter: blur(8px);
        z-index: 9600;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      #vrit-wifi-backdrop.open { display: flex; animation: gxPopIn 0.18s ease-out; }
      #vrit-wifi-modal {
        width: 100%;
        max-width: 440px;
        background: rgba(12, 19, 34, 0.94);
        backdrop-filter: blur(26px) saturate(185%);
        -webkit-backdrop-filter: blur(26px) saturate(185%);
        border: 1px solid rgba(56, 189, 248, 0.35);
        border-radius: 20px;
        padding: 20px;
        color: #f8fafc;
        box-shadow: 0 24px 56px rgba(0, 0, 0, 0.68);
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .vrit-wifi-metrics {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }
      .vrit-wifi-stat {
        background: rgba(30, 41, 59, 0.58);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 12px;
        padding: 10px 8px;
        text-align: center;
      }
      .vrit-wifi-stat-val {
        font-size: 1.05rem;
        font-weight: 900;
        color: #38bdf8;
        font-variant-numeric: tabular-nums;
      }
      .vrit-wifi-stat-lbl {
        font-size: 0.68rem;
        font-weight: 700;
        color: #94a3b8;
        text-transform: uppercase;
        margin-top: 2px;
      }
      .vrit-wifi-bar-wrap {
        width: 100%;
        height: 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.1);
        overflow: hidden;
      }
      .vrit-wifi-bar-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #38bdf8, #22c55e);
        border-radius: 999px;
        transition: width 0.25s ease;
      }

      /* OPERA GX-STYLE CORNER BACKGROUND MUSIC PLAYER */
      #gx-music-dock {
        position: fixed;
        bottom: 18px;
        right: 18px;
        z-index: 9500;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 10px;
      }
      #gx-music-fab {
        width: 54px;
        height: 54px;
        border-radius: 16px !important;
        background: linear-gradient(145deg, rgba(15, 23, 42, 0.94), rgba(30, 41, 59, 0.94)) !important;
        backdrop-filter: blur(16px) !important;
        -webkit-backdrop-filter: blur(16px) !important;
        border: 1.5px solid var(--gx-accent, #fa1e4e) !important;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55), 0 0 18px rgba(250, 30, 78, 0.35) !important;
        color: #f8fafc !important;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease;
      }
      #gx-music-fab:hover { transform: translateY(-2px) scale(1.06); }
      .gx-eq-bars { display: flex; align-items: flex-end; gap: 3px; height: 20px; }
      .gx-eq-bar { width: 3.5px; height: 6px; border-radius: 2px; background: var(--gx-accent, #fa1e4e); transition: height 0.15s ease; }
      #gx-music-dock.is-playing .gx-eq-bar:nth-child(1) { animation: gxEq1 0.65s ease-in-out infinite alternate; }
      #gx-music-dock.is-playing .gx-eq-bar:nth-child(2) { animation: gxEq2 0.48s ease-in-out infinite alternate; }
      #gx-music-dock.is-playing .gx-eq-bar:nth-child(3) { animation: gxEq3 0.72s ease-in-out infinite alternate; }
      #gx-music-dock.is-playing .gx-eq-bar:nth-child(4) { animation: gxEq2 0.54s ease-in-out infinite alternate; }
      @keyframes gxEq1 { 0% { height: 5px; } 100% { height: 19px; } }
      @keyframes gxEq2 { 0% { height: 17px; } 100% { height: 6px; } }
      @keyframes gxEq3 { 0% { height: 8px; } 100% { height: 20px; } }
      #gx-music-panel {
        width: 320px;
        background: rgba(11, 16, 29, 0.94);
        backdrop-filter: blur(24px) saturate(185%);
        -webkit-backdrop-filter: blur(24px) saturate(185%);
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-top: 2.5px solid var(--gx-accent, #fa1e4e);
        border-radius: 18px;
        padding: 15px;
        color: #f8fafc;
        box-shadow: 0 22px 52px rgba(0, 0, 0, 0.7);
        display: none;
        flex-direction: column;
        gap: 11px;
      }
      #gx-music-panel.open { display: flex; animation: gxPopIn 0.18s ease-out; }
      @keyframes gxPopIn { from { opacity: 0; transform: translateY(10px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
      .gx-header { display: flex; justify-content: space-between; align-items: center; }
      .gx-badge { font-size: 0.66rem; font-weight: 900; letter-spacing: 0.08em; text-transform: uppercase; color: var(--gx-accent, #fa1e4e); display: flex; align-items: center; gap: 6px; }
      .gx-now-playing { background: rgba(30, 41, 59, 0.55); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 12px; padding: 10px 12px; }
      .gx-track-title { font-size: 0.95rem; font-weight: 800; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .gx-track-sub { font-size: 0.74rem; color: #94a3b8; margin-top: 2px; }
      .gx-seek-wrap { display: flex; flex-direction: column; gap: 4px; }
      .gx-range { width: 100%; height: 5px; border-radius: 999px; accent-color: var(--gx-accent, #fa1e4e); cursor: pointer; }
      .gx-time-row { display: flex; justify-content: space-between; font-size: 0.7rem; color: #94a3b8; font-variant-numeric: tabular-nums; }
      .gx-controls { display: flex; align-items: center; justify-content: center; gap: 10px; }
      .gx-btn { background: rgba(30, 41, 59, 0.78) !important; border: 1px solid rgba(255, 255, 255, 0.16) !important; color: #f8fafc !important; border-radius: 10px !important; padding: 7px 10px !important; font-size: 0.82rem !important; font-weight: 700 !important; cursor: pointer; }
      .gx-btn.active { border-color: var(--gx-accent, #fa1e4e) !important; color: var(--gx-accent, #fa1e4e) !important; }
      .gx-btn.play-main { width: 42px; height: 42px; border-radius: 50% !important; background: var(--gx-accent, #fa1e4e) !important; border: none !important; color: #090d16 !important; font-size: 1rem !important; font-weight: 900 !important; display: flex; align-items: center; justify-content: center; }
      .gx-vol-row { display: flex; align-items: center; gap: 8px; font-size: 0.76rem; color: #cbd5e1; }
      .gx-playlist { display: flex; flex-direction: column; gap: 4px; max-height: 162px; overflow-y: auto; border-top: 1px solid rgba(255, 255, 255, 0.1); padding-top: 8px; }
      .gx-song-item { display: flex; align-items: center; justify-content: space-between; padding: 7px 9px; border-radius: 9px; background: rgba(15, 23, 42, 0.55); border: 1px solid transparent; color: #cbd5e1; font-size: 0.78rem; font-weight: 600; cursor: pointer; text-align: left; }
      .gx-song-item:hover { background: rgba(30, 41, 59, 0.85); color: #fff; }
      .gx-song-item.active { background: rgba(56, 189, 248, 0.16); border-color: var(--gx-accent, #38bdf8); color: #ffffff; font-weight: 800; }
    `
  });

  document.addEventListener('pointermove', (e) => {
    if (!settings.liquidLogic) return;
    const btn = e.target.closest('button, .hero-cta, .pill-btn, .card-btn, .back-btn, .ctrl-btn, .vrit-settings-btn');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    btn.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    btn.style.setProperty('--my', `${e.clientY - rect.top}px`);
  });

  function applyHeroBannerTheme(t, activeText, activeSurface) {
    const root = document.documentElement;
    const presetKey = settings.heroPreset || 'match_theme';
    const preset = HERO_PRESETS[presetKey];

    if (presetKey === 'custom') {
      root.style.setProperty('--vrit-hero-bg', hexToRgba(settings.heroCustomBg || '#162238', 0.9));
      root.style.setProperty('--vrit-hero-border', hexToRgba(settings.heroCustomTitle || '#38bdf8', 0.42));
      root.style.setProperty('--vrit-hero-title', settings.heroCustomTitle || '#38bdf8');
      root.style.setProperty('--vrit-hero-desc', settings.heroCustomDesc || '#e2e8f0');
    } else if (preset && presetKey !== 'match_theme') {
      root.style.setProperty('--vrit-hero-bg', preset.bg);
      root.style.setProperty('--vrit-hero-border', preset.border);
      root.style.setProperty('--vrit-hero-title', preset.title);
      root.style.setProperty('--vrit-hero-desc', preset.desc);
    } else {
      root.style.setProperty('--vrit-hero-bg', activeSurface);
      root.style.setProperty('--vrit-hero-border', t.border);
      root.style.setProperty('--vrit-hero-title', t.accent);
      root.style.setProperty('--vrit-hero-desc', activeText);
    }

    document.body.classList.remove('vrit-hero-chips-glass', 'vrit-hero-chips-outline');
    if (settings.heroChipStyle === 'glass') {
      document.body.classList.add('vrit-hero-chips-glass');
    } else if (settings.heroChipStyle === 'outline') {
      document.body.classList.add('vrit-hero-chips-outline');
    }
  }

  function applyThemeAndSettings() {
    const allThemes = getAllThemes();
    const baseTheme = allThemes[settings.theme] || BUILTIN_THEMES.liquid_glass;
    const t = previewThemeObj || baseTheme;
    const f = FONTS[settings.fontFamily] || FONTS.inter;
    const root = document.documentElement;

    const activeText = previewThemeObj ? t.text : (settings.customTextColor || t.text);
    const activeMuted = previewThemeObj ? t.muted : (settings.customMutedColor || t.muted);
    const customCardBg = !previewThemeObj && settings.customCardBgColor ? settings.customCardBgColor : '';
    const activeSurface = customCardBg ? hexToRgba(customCardBg, 0.76) : t.surface;
    const activeSurface2 = customCardBg ? hexToRgba(customCardBg, 0.9) : t.surface2;

    root.style.setProperty('--bg', t.bg);
    root.style.setProperty('--surface', activeSurface);
    root.style.setProperty('--surface-2', activeSurface2);
    root.style.setProperty('--border', t.border);
    root.style.setProperty('--text', activeText);
    root.style.setProperty('--muted', activeMuted);
    root.style.setProperty('--accent', t.accent);
    root.style.setProperty('--accent-2', t.accent2);
    root.style.setProperty('--glass-blur', `${settings.glassBlur}px`);
    root.style.setProperty('--vrit-font-stack', f.stack);
    root.style.setProperty('--vrit-heading-weight', settings.fontWeightBoldness || '800');

    applyHeroBannerTheme(t, activeText, activeSurface);

    document.body.style.background = t.bgGrad;
    document.body.style.color = activeText;
    document.documentElement.style.fontSize = `${settings.uiScale}%`;

    // Sync top bar background directly with the card surface color
    const headerEl = document.querySelector('header, .top-bar');
    if (headerEl) {
      headerEl.style.background = activeSurface;
      headerEl.style.borderBottomColor = t.border;
    }

    const orb1 = document.querySelector('.vrit-orb.one');
    const orb2 = document.querySelector('.vrit-orb.two');
    if (orb1) orb1.style.background = t.accent;
    if (orb2) orb2.style.background = t.accent2;

    document.body.classList.toggle('vrit-liquid-logic', Boolean(settings.liquidLogic));
    document.body.classList.toggle('vrit-specular', Boolean(settings.specularSheen));
    document.body.classList.toggle('vrit-compact', Boolean(settings.compactCards));

    const orbsEl = document.getElementById('vrit-ambient-orbs');
    if (orbsEl) {
      orbsEl.style.opacity = settings.ambientOrbs && settings.liquidLogic ? '1' : '0';
    }

    const previewBanner = document.getElementById('vrit-preview-banner');
    if (previewBanner) {
      previewBanner.style.display = previewThemeObj ? 'flex' : 'none';
      const pName = document.getElementById('vrit-preview-banner-name');
      if (pName && previewThemeObj) pName.textContent = previewThemeObj.name;
    }

    if (!previewThemeObj) {
      saveSettings();
    }
    syncSettingsDrawerUI();
  }

  // =========================================================================
  // 5. WI-FI & NETWORK DIAGNOSTIC TESTER
  // =========================================================================
  function initWifiTester() {
    if (document.getElementById('vrit-wifi-backdrop')) return;

    const backdrop = document.createElement('div');
    backdrop.id = 'vrit-wifi-backdrop';
    backdrop.innerHTML = `
      <div id="vrit-wifi-modal" role="dialog" aria-label="Wi-Fi and Network Speed Tester">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.14); padding-bottom:10px;">
          <div>
            <div style="font-size:0.68rem; font-weight:800; color:#38bdf8; text-transform:uppercase; letter-spacing:0.06em;">Network Diagnostics</div>
            <h3 style="margin:2px 0 0; font-size:1.08rem; font-weight:900; color:#fff;">📶 Wi-Fi &amp; Connection Tester</h3>
          </div>
          <button type="button" id="vrit-wifi-close" style="background:rgba(30,41,59,0.75); border:1px solid rgba(255,255,255,0.2); color:#fff; width:32px; height:32px; border-radius:9px; font-size:1.15rem; cursor:pointer;">&times;</button>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(15,23,42,0.65); border:1px solid rgba(255,255,255,0.14); border-radius:12px; padding:10px 12px;">
          <div>
            <div id="vrit-wifi-status" style="font-size:0.86rem; font-weight:800; color:#86efac;">● Online &amp; Ready</div>
            <div id="vrit-wifi-grade" style="font-size:0.72rem; color:#94a3b8;">Click "Run Wi-Fi Test" to measure ping, jitter &amp; speed</div>
          </div>
          <span id="vrit-wifi-nettype" style="font-size:0.7rem; font-weight:800; color:#38bdf8; background:rgba(56,189,248,0.16); border:1px solid rgba(56,189,248,0.35); padding:4px 8px; border-radius:8px;">WIFI / AUTO</span>
        </div>

        <div class="vrit-wifi-metrics">
          <div class="vrit-wifi-stat">
            <div class="vrit-wifi-stat-val" id="vrit-wifi-ping">-- ms</div>
            <div class="vrit-wifi-stat-lbl">Avg Ping</div>
          </div>
          <div class="vrit-wifi-stat">
            <div class="vrit-wifi-stat-val" id="vrit-wifi-jitter">-- ms</div>
            <div class="vrit-wifi-stat-lbl">Jitter</div>
          </div>
          <div class="vrit-wifi-stat">
            <div class="vrit-wifi-stat-val" id="vrit-wifi-down">-- Mbps</div>
            <div class="vrit-wifi-stat-lbl">Download</div>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:5px;">
          <div style="display:flex; justify-content:space-between; font-size:0.72rem; color:#cbd5e1;">
            <span id="vrit-wifi-step">Idle</span>
            <span id="vrit-wifi-loss">Packet Loss: 0%</span>
          </div>
          <div class="vrit-wifi-bar-wrap"><div class="vrit-wifi-bar-fill" id="vrit-wifi-progress"></div></div>
        </div>

        <div id="vrit-wifi-log" style="background:rgba(7,11,20,0.75); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:9px 11px; font-family:'JetBrains Mono',monospace; font-size:0.71rem; color:#cbd5e1; max-height:110px; overflow-y:auto; line-height:1.45;">
          Ready for diagnostic check...
        </div>

        <button type="button" id="vrit-wifi-run-btn" style="background:linear-gradient(135deg,#0284c7,#2563eb); border:none; color:#fff; padding:10px 14px; border-radius:11px; font-size:0.84rem; font-weight:800; cursor:pointer;">
          🚀 Run Wi-Fi Speed &amp; Ping Test
        </button>
      </div>
    `;

    document.body.appendChild(backdrop);

    const statusEl = backdrop.querySelector('#vrit-wifi-status');
    const gradeEl = backdrop.querySelector('#vrit-wifi-grade');
    const netTypeEl = backdrop.querySelector('#vrit-wifi-nettype');
    const pingEl = backdrop.querySelector('#vrit-wifi-ping');
    const jitterEl = backdrop.querySelector('#vrit-wifi-jitter');
    const downEl = backdrop.querySelector('#vrit-wifi-down');
    const stepEl = backdrop.querySelector('#vrit-wifi-step');
    const lossEl = backdrop.querySelector('#vrit-wifi-loss');
    const progEl = backdrop.querySelector('#vrit-wifi-progress');
    const logEl = backdrop.querySelector('#vrit-wifi-log');
    const runBtn = backdrop.querySelector('#vrit-wifi-run-btn');

    let isRunning = false;

    function updateConnectionMeta() {
      const online = navigator.onLine;
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (!online) {
        statusEl.textContent = '● Offline (No Internet)';
        statusEl.style.color = '#f87171';
        netTypeEl.textContent = 'OFFLINE';
      } else {
        statusEl.textContent = '● Connected';
        statusEl.style.color = '#86efac';
        const eff = conn?.effectiveType ? conn.effectiveType.toUpperCase() : 'ONLINE';
        const est = conn?.downlink ? ` • ~${conn.downlink} Mbps` : '';
        netTypeEl.textContent = `${eff}${est}`;
      }
    }

    function appendLog(line) {
      logEl.innerHTML += `<div>${line}</div>`;
      logEl.scrollTop = logEl.scrollHeight;
    }

    async function measureSinglePing() {
      const probeUrl = `${window.location.href.split('#')[0]}?wifi_ping=${Date.now()}_${Math.random()}`;
      const t0 = performance.now();
      try {
        await fetch(probeUrl, { cache: 'no-store', mode: 'same-origin' });
        return performance.now() - t0;
      } catch (e) {
        const t1 = performance.now();
        await fetch(`https://cdn.jsdelivr.net/npm/lucide@0.469.0/package.json?t=${Date.now()}`, { cache: 'no-store' });
        return performance.now() - t1;
      }
    }

    async function measureDownloadMbps() {
      const testUrls = [
        `https://cdn.jsdelivr.net/npm/lucide@0.469.0/dist/umd/lucide.min.js?bw=${Date.now()}`,
        `${window.location.href.split('#')[0]}?bw=${Date.now()}`
      ];
      for (const url of testUrls) {
        try {
          const t0 = performance.now();
          const res = await fetch(url, { cache: 'no-store' });
          const buf = await res.arrayBuffer();
          const sec = Math.max(0.005, (performance.now() - t0) / 1000);
          const bits = buf.byteLength * 8;
          if (bits > 0) {
            return (bits / sec) / 1_000_000;
          }
        } catch (e) {}
      }
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      return conn?.downlink || 0;
    }

    async function runWifiTest() {
      if (isRunning) return;
      isRunning = true;
      runBtn.disabled = true;
      runBtn.textContent = '⏳ Testing Connection...';
      logEl.innerHTML = '';
      progEl.style.width = '8%';
      updateConnectionMeta();

      if (!navigator.onLine) {
        statusEl.textContent = '● Offline';
        statusEl.style.color = '#f87171';
        gradeEl.textContent = 'Check your Wi-Fi router or airplane mode.';
        appendLog('ERROR: Browser reports navigator.onLine = false');
        isRunning = false;
        runBtn.disabled = false;
        runBtn.textContent = '🚀 Run Wi-Fi Speed & Ping Test';
        return;
      }

      const samples = [];
      let failed = 0;
      const totalPings = 5;

      for (let i = 1; i <= totalPings; i++) {
        stepEl.textContent = `Ping sample ${i} of ${totalPings}...`;
        progEl.style.width = `${12 + i * 12}%`;
        try {
          const ms = await measureSinglePing();
          samples.push(ms);
          appendLog(`Ping #${i}: ${ms.toFixed(1)} ms`);
        } catch (err) {
          failed++;
          appendLog(`Ping #${i}: TIMEOUT`);
        }
      }

      const lossPct = Math.round((failed / totalPings) * 100);
      lossEl.textContent = `Packet Loss: ${lossPct}%`;

      if (samples.length > 0) {
        const avgPing = samples.reduce((a, b) => a + b, 0) / samples.length;
        const diffs = samples.slice(1).map((v, idx) => Math.abs(v - samples[idx]));
        const jitter = diffs.length ? diffs.reduce((a, b) => a + b, 0) / diffs.length : 0;

        pingEl.textContent = `${Math.round(avgPing)} ms`;
        jitterEl.textContent = `${jitter.toFixed(1)} ms`;

        const pillPing = document.getElementById('vrit-wifi-pill-ping');
        if (pillPing) pillPing.textContent = `${Math.round(avgPing)} ms`;

        stepEl.textContent = 'Measuring download bandwidth...';
        progEl.style.width = '84%';
        const mbps = await measureDownloadMbps();
        downEl.textContent = mbps > 0 ? `${mbps.toFixed(1)} Mbps` : 'N/A';
        appendLog(`Download Throughput: ${mbps > 0 ? mbps.toFixed(2) + ' Mbps' : 'Local / Cached'}`);

        let quality = 'Excellent for Gaming & AI';
        let color = '#86efac';
        if (avgPing > 140 || lossPct > 0) {
          quality = 'Weak / High Latency Signal';
          color = '#fca5a5';
        } else if (avgPing > 65) {
          quality = 'Good for Browsing & Sims';
          color = '#fde047';
        }
        statusEl.textContent = `● ${quality}`;
        statusEl.style.color = color;
        gradeEl.textContent = `Avg ${Math.round(avgPing)} ms • Jitter ${jitter.toFixed(1)} ms • Loss ${lossPct}%`;
      } else {
        pingEl.textContent = 'ERR';
        jitterEl.textContent = 'ERR';
        downEl.textContent = '0 Mbps';
        statusEl.textContent = '● Unreachable';
        statusEl.style.color = '#f87171';
        gradeEl.textContent = 'All ping probes failed. Check Wi-Fi connection.';
      }

      stepEl.textContent = 'Test complete';
      progEl.style.width = '100%';
      isRunning = false;
      runBtn.disabled = false;
      runBtn.textContent = '🔄 Run Test Again';
    }

    backdrop.addEventListener('click', (e) => {
      if (e.target.id === 'vrit-wifi-backdrop') backdrop.classList.remove('open');
    });
    backdrop.querySelector('#vrit-wifi-close').addEventListener('click', () => {
      backdrop.classList.remove('open');
    });
    runBtn.addEventListener('click', runWifiTest);
    window.addEventListener('online', updateConnectionMeta);
    window.addEventListener('offline', updateConnectionMeta);

    window.VritinmumWifi = {
      open: (autoStart = true) => {
        updateConnectionMeta();
        backdrop.classList.add('open');
        if (autoStart) runWifiTest();
      },
      close: () => backdrop.classList.remove('open'),
      runTest: runWifiTest
    };
  }

  // =========================================================================
  // 6. OPERA GX-STYLE BACKGROUND MUSIC PLAYER
  // =========================================================================
  const GX_TRACKS = [
    { title: 'Restoration', subtitle: 'Ambient Synth Suite', file: 'Restoration.mp3', accent: '#38bdf8' },
    { title: 'SOLARIS', subtitle: 'Deep Space Electronic', file: 'SOLARIS.mp3', accent: '#fa1e4e' },
    { title: 'Wet Hands (Orchestral)', subtitle: 'Orchestral Arrangement', file: 'wet_hands_orchestral.mp3', accent: '#22c55e' },
    { title: 'Sweden (Orchestral)', subtitle: 'Orchestral Arrangement', file: 'sweden_orchestral.mp3', accent: '#a855f7' },
    { title: 'Mice on Venus (Orchestral)', subtitle: 'Orchestral Arrangement', file: 'mice_on_venus_orchestral.mp3', accent: '#f59e0b' }
  ];

  const GX_BASE_PATHS = [
    'Assets/MUSIC/',
    'assets/music/',
    'edu-games/Assets/MUSIC/',
    'edu-games/assets/music/',
    'Vritinumum-main/Assets/MUSIC/'
  ];

  function initGXMusicPlayer() {
    if (document.getElementById('gx-music-dock')) return;

    const MUSIC_KEY = 'vritinmum_gx_music_v1';
    let mState = { trackIdx: 0, volume: 0.75, loopMode: 'all', shuffle: false };
    try {
      const raw = JSON.parse(localStorage.getItem(MUSIC_KEY));
      if (raw && typeof raw === 'object') mState = { ...mState, ...raw };
    } catch (e) {}

    function saveMusicState() {
      try { localStorage.setItem(MUSIC_KEY, JSON.stringify(mState)); } catch (e) {}
    }

    function fmtTime(sec) {
      if (!Number.isFinite(sec) || sec < 0) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${String(s).padStart(2, '0')}`;
    }

    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = mState.volume;

    let currentIdx = Math.min(Math.max(0, mState.trackIdx), GX_TRACKS.length - 1);
    let pathAttemptIdx = 0;
    let isPanelOpen = false;

    const dock = document.createElement('div');
    dock.id = 'gx-music-dock';
    dock.innerHTML = `
      <div id="gx-music-panel" role="dialog" aria-label="GX Background Music Player">
        <div class="gx-header">
          <span class="gx-badge"><span>🎧</span> GX SOUNDTRACK</span>
          <button type="button" id="gx-close-panel" style="background:none; border:none; color:#94a3b8; font-size:1.2rem; cursor:pointer; padding:0 4px;">&times;</button>
        </div>
        <div class="gx-now-playing">
          <div class="gx-track-title" id="gx-title">Loading...</div>
          <div class="gx-track-sub" id="gx-sub">Assets/MUSIC</div>
        </div>
        <div class="gx-seek-wrap">
          <input type="range" id="gx-seek" class="gx-range" min="0" max="100" value="0" step="0.1" />
          <div class="gx-time-row">
            <span id="gx-cur-time">0:00</span>
            <span id="gx-dur-time">0:00</span>
          </div>
        </div>
        <div class="gx-controls">
          <button type="button" class="gx-btn" id="gx-shuffle-btn" title="Shuffle">🔀</button>
          <button type="button" class="gx-btn" id="gx-prev-btn" title="Previous Track">⏮</button>
          <button type="button" class="gx-btn play-main" id="gx-play-btn" title="Play / Pause">▶</button>
          <button type="button" class="gx-btn" id="gx-next-btn" title="Next Track">⏭</button>
          <button type="button" class="gx-btn" id="gx-loop-btn" title="Repeat Mode">🔁</button>
        </div>
        <div class="gx-vol-row">
          <span id="gx-vol-icon">🔊</span>
          <input type="range" id="gx-vol" class="gx-range" min="0" max="1" step="0.02" value="${mState.volume}" />
        </div>
        <div class="gx-playlist" id="gx-playlist">
          ${GX_TRACKS.map((t, idx) => `
            <button type="button" class="gx-song-item" data-gx-idx="${idx}">
              <span>${idx + 1}. ${t.title}</span>
              <span style="font-size:0.68rem; opacity:0.75;">MP3</span>
            </button>
          `).join('')}
        </div>
      </div>
      <button type="button" id="gx-music-fab" title="Background Music Player (Opera GX Style)">
        <div class="gx-eq-bars">
          <span class="gx-eq-bar"></span><span class="gx-eq-bar"></span>
          <span class="gx-eq-bar"></span><span class="gx-eq-bar"></span>
        </div>
      </button>
    `;

    document.body.appendChild(dock);

    const panelEl = dock.querySelector('#gx-music-panel');
    const fabBtn = dock.querySelector('#gx-music-fab');
    const titleEl = dock.querySelector('#gx-title');
    const subEl = dock.querySelector('#gx-sub');
    const seekEl = dock.querySelector('#gx-seek');
    const curTimeEl = dock.querySelector('#gx-cur-time');
    const durTimeEl = dock.querySelector('#gx-dur-time');
    const playBtn = dock.querySelector('#gx-play-btn');
    const shuffleBtn = dock.querySelector('#gx-shuffle-btn');
    const loopBtn = dock.querySelector('#gx-loop-btn');
    const volEl = dock.querySelector('#gx-vol');
    const volIconEl = dock.querySelector('#gx-vol-icon');

    function syncMusicUI() {
      const tr = GX_TRACKS[currentIdx];
      dock.style.setProperty('--gx-accent', tr.accent);
      titleEl.textContent = tr.title;
      subEl.textContent = tr.subtitle;
      playBtn.textContent = audio.paused ? '▶' : '⏸';
      dock.classList.toggle('is-playing', !audio.paused);
      shuffleBtn.classList.toggle('active', mState.shuffle);
      loopBtn.classList.toggle('active', mState.loopMode !== 'off');
      loopBtn.textContent = mState.loopMode === 'one' ? '🔂' : '🔁';

      dock.querySelectorAll('[data-gx-idx]').forEach((item) => {
        item.classList.toggle('active', Number(item.getAttribute('data-gx-idx')) === currentIdx);
      });

      const drawerTrackLabel = document.getElementById('vrit-drawer-track-label');
      const drawerPlayBtn = document.getElementById('vrit-drawer-music-play');
      if (drawerTrackLabel) drawerTrackLabel.textContent = `${tr.title} (${audio.paused ? 'Paused' : 'Playing'})`;
      if (drawerPlayBtn) drawerPlayBtn.textContent = audio.paused ? '▶ Play' : '⏸ Pause';
    }

    function loadTrack(idx, autoPlay = false) {
      currentIdx = (idx + GX_TRACKS.length) % GX_TRACKS.length;
      mState.trackIdx = currentIdx;
      saveMusicState();
      pathAttemptIdx = 0;
      audio.src = GX_BASE_PATHS[pathAttemptIdx] + GX_TRACKS[currentIdx].file;
      seekEl.value = 0;
      curTimeEl.textContent = '0:00';
      durTimeEl.textContent = '0:00';
      syncMusicUI();
      if (autoPlay) {
        audio.play().then(syncMusicUI).catch((err) => {
          subEl.textContent = `Playback notice: ${err.message}`;
          syncMusicUI();
        });
      }
    }

    audio.addEventListener('error', () => {
      pathAttemptIdx++;
      if (pathAttemptIdx < GX_BASE_PATHS.length) {
        audio.src = GX_BASE_PATHS[pathAttemptIdx] + GX_TRACKS[currentIdx].file;
        audio.play().then(syncMusicUI).catch(() => {});
      } else {
        subEl.textContent = `Missing file: ${GX_TRACKS[currentIdx].file}`;
        syncMusicUI();
      }
    });

    function togglePlay() {
      if (!audio.src) { loadTrack(currentIdx, true); return; }
      if (audio.paused) { audio.play().then(syncMusicUI).catch(() => {}); }
      else { audio.pause(); syncMusicUI(); }
    }

    function playNext() {
      if (mState.shuffle && GX_TRACKS.length > 1) {
        let next = currentIdx;
        while (next === currentIdx) next = Math.floor(Math.random() * GX_TRACKS.length);
        loadTrack(next, true);
      } else {
        loadTrack(currentIdx + 1, true);
      }
    }

    function togglePanel(forceState) {
      isPanelOpen = typeof forceState === 'boolean' ? forceState : !isPanelOpen;
      panelEl.classList.toggle('open', isPanelOpen);
    }

    fabBtn.addEventListener('click', () => togglePanel());
    dock.querySelector('#gx-close-panel').addEventListener('click', () => togglePanel(false));
    playBtn.addEventListener('click', togglePlay);
    dock.querySelector('#gx-prev-btn').addEventListener('click', () => loadTrack(currentIdx - 1, true));
    dock.querySelector('#gx-next-btn').addEventListener('click', playNext);

    shuffleBtn.addEventListener('click', () => { mState.shuffle = !mState.shuffle; saveMusicState(); syncMusicUI(); });
    loopBtn.addEventListener('click', () => {
      mState.loopMode = mState.loopMode === 'all' ? 'one' : mState.loopMode === 'one' ? 'off' : 'all';
      saveMusicState();
      syncMusicUI();
    });

    volEl.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      audio.volume = v;
      mState.volume = v;
      volIconEl.textContent = v === 0 ? '🔇' : v < 0.45 ? '🔉' : '🔊';
      saveMusicState();
    });

    seekEl.addEventListener('input', (e) => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
      }
    });

    audio.addEventListener('timeupdate', () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        seekEl.value = (audio.currentTime / audio.duration) * 100;
        curTimeEl.textContent = fmtTime(audio.currentTime);
        durTimeEl.textContent = fmtTime(audio.duration);
      }
    });

    audio.addEventListener('play', syncMusicUI);
    audio.addEventListener('pause', syncMusicUI);
    audio.addEventListener('ended', () => {
      if (mState.loopMode === 'one') { audio.currentTime = 0; audio.play().catch(() => {}); }
      else if (mState.loopMode === 'all' || currentIdx < GX_TRACKS.length - 1) playNext();
      else syncMusicUI();
    });

    dock.querySelectorAll('[data-gx-idx]').forEach((btn) => {
      btn.addEventListener('click', () => loadTrack(Number(btn.getAttribute('data-gx-idx')), true));
    });

    loadTrack(currentIdx, false);

    window.VritinmumMusic = {
      open: () => togglePanel(true),
      close: () => togglePanel(false),
      toggle: () => togglePanel(),
      togglePlay,
      next: playNext,
      prev: () => loadTrack(currentIdx - 1, true),
      playTrack: (idx) => loadTrack(idx, true)
    };
  }

  // =========================================================================
  // 7. SETTINGS DRAWER, QUESTS, HERO BANNER STUDIO & CUSTOM THEME BUILDER
  // =========================================================================
  function injectAmbientOrbs() {
    if (document.getElementById('vrit-ambient-orbs')) return;
    const orbs = document.createElement('div');
    orbs.id = 'vrit-ambient-orbs';
    orbs.innerHTML = `
      <div class="vrit-orb one"></div>
      <div class="vrit-orb two"></div>
      <div class="vrit-orb three"></div>
    `;
    document.body.prepend(orbs);

    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.style.position = 'relative';
      mainEl.style.zIndex = '1';
    }
  }

  function injectHeroThemeShortcut() {
    const heroEl = document.querySelector('.hero, section.hero, .hero-card, .hero-banner');
    if (!heroEl || document.getElementById('vrit-hero-theme-shortcut')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'vrit-hero-theme-shortcut';
    btn.title = 'Customize & Theme this Hero Banner Box';
    btn.innerHTML = `<span>🎨</span><span>Theme Banner</span>`;
    btn.addEventListener('click', () => {
      const backdrop = document.getElementById('vrit-settings-backdrop');
      if (backdrop) {
        backdrop.classList.add('open');
        const heroSec = document.getElementById('vrit-hero-customizer-section');
        if (heroSec) heroSec.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    heroEl.appendChild(btn);
  }

  function injectHeaderSettingsButton() {
    const navInner = document.querySelector('.nav-inner');
    if (!navInner || document.getElementById('vrit-open-settings-btn')) return;

    const wrap = document.createElement('div');
    wrap.style.display = 'inline-flex';
    wrap.style.alignItems = 'center';
    wrap.style.gap = '8px';

    const wifiBtn = document.createElement('button');
    wifiBtn.id = 'vrit-wifi-pill-btn';
    wifiBtn.className = 'vrit-settings-btn';
    wifiBtn.title = 'Open Wi-Fi & Network Speed Tester';
    wifiBtn.innerHTML = `
      <span>📶</span>
      <span id="vrit-wifi-pill-ping" style="color:#38bdf8;">Wi-Fi</span>
    `;
    wifiBtn.addEventListener('click', () => {
      if (window.VritinmumWifi) window.VritinmumWifi.open(true);
    });

    const coinBtn = document.createElement('button');
    coinBtn.id = 'vrit-coin-pill-btn';
    coinBtn.className = 'vrit-settings-btn';
    coinBtn.title = 'Earn 1 Coin every 5 mins playing any game or quest! Click to open Quests & Theme Shop.';
    coinBtn.innerHTML = `
      <span id="vrit-coin-pill-count" style="color:#fde047;">🪙 ${economy.coins}</span>
      <span id="vrit-coin-pill-timer" style="font-size:0.72rem; opacity:0.78;">5:00</span>
    `;
    coinBtn.addEventListener('click', () => {
      document.getElementById('vrit-settings-backdrop').classList.add('open');
    });

    const btn = document.createElement('button');
    btn.id = 'vrit-open-settings-btn';
    btn.className = 'vrit-settings-btn';
    btn.innerHTML = `<span>🫧</span><span>Quests &amp; Themes</span>`;
    btn.addEventListener('click', () => {
      document.getElementById('vrit-settings-backdrop').classList.add('open');
    });

    wrap.appendChild(wifiBtn);
    wrap.appendChild(coinBtn);
    wrap.appendChild(btn);
    navInner.appendChild(wrap);
    syncCoinUI();
  }

  function renderThemeCards() {
    const container = document.getElementById('vrit-theme-cards');
    if (!container) return;
    const allThemes = getAllThemes();

    container.innerHTML = Object.entries(allThemes)
      .map(([key, th]) => {
        const isUnlocked = th.cost === 0 || economy.unlockedThemes.includes(key) || th.isCustom;
        const isActive = !previewThemeObj && key === settings.theme;
        const isPreviewing = previewThemeObj && previewThemeObj._previewKey === key;
        let badgeText = th.badge;
        let badgeStyle = 'background:rgba(255,255,255,0.12); color:#f8fafc;';

        if (isPreviewing) {
          badgeText = '👁️ PREVIEW';
          badgeStyle = 'background:rgba(192,132,252,0.32); color:#e9d5ff;';
        } else if (isActive) {
          badgeText = '✓ ACTIVE';
          badgeStyle = 'background:rgba(34,197,94,0.28); color:#86efac;';
        } else if (!isUnlocked) {
          badgeText = `🔒 ${th.cost} 🪙`;
          badgeStyle = 'background:rgba(250,204,21,0.18); color:#fde047;';
        }

        return `
          <div class="vrit-theme-card ${isActive || isPreviewing ? 'active' : ''} ${!isUnlocked ? 'locked' : ''}" data-vrittheme="${key}" style="display:flex; flex-direction:column; justify-content:space-between; gap:6px;">
            <div>
              <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:5px;">
                <span style="display:inline-flex; gap:4px;">
                  <span style="width:10px; height:10px; border-radius:99px; background:${th.accent};"></span>
                  <span style="width:10px; height:10px; border-radius:99px; background:${th.accent2};"></span>
                  <span style="width:10px; height:10px; border-radius:99px; background:${th.text}; border:1px solid rgba(255,255,255,0.3);"></span>
                </span>
                <span style="font-size:0.62rem; font-weight:800; padding:2px 6px; border-radius:99px; ${badgeStyle}">${badgeText}</span>
              </div>
              <div style="font-size:0.78rem; font-weight:800; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${th.name}</div>
            </div>
            ${!isUnlocked ? `
              <div style="display:flex; gap:4px; margin-top:2px;">
                <button type="button" data-preview-theme="${key}" style="flex:1; background:rgba(139,92,246,0.28); border:1px solid rgba(192,132,252,0.45); color:#e9d5ff; border-radius:6px; padding:3px 5px; font-size:0.66rem; font-weight:800; cursor:pointer;">
                  👁️ Preview
                </button>
                <button type="button" data-buy-theme="${key}" style="flex:1; background:rgba(250,204,21,0.22); border:1px solid rgba(250,204,21,0.45); color:#fde047; border-radius:6px; padding:3px 5px; font-size:0.66rem; font-weight:800; cursor:pointer;">
                  Buy ${th.cost} 🪙
                </button>
              </div>
            ` : ''}
          </div>
        `;
      })
      .join('');

    container.querySelectorAll('[data-preview-theme]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = btn.getAttribute('data-preview-theme');
        const th = getAllThemes()[key];
        if (!th) return;
        previewThemeObj = { ...th, _previewKey: key };
        if (th.forceGlass) settings.liquidLogic = true;
        applyThemeAndSettings();
        showCoinToast(`👁️ Previewing "${th.name}" (Unsaved)`);
      });
    });

    container.querySelectorAll('[data-vrittheme]').forEach((card) => {
      card.addEventListener('click', () => {
        const key = card.getAttribute('data-vrittheme');
        const th = getAllThemes()[key];
        if (!th) return;

        const isUnlocked = th.cost === 0 || economy.unlockedThemes.includes(key) || th.isCustom;
        if (!isUnlocked) {
          if (economy.coins < th.cost) {
            showCoinToast(`🔒 Need ${th.cost - economy.coins} more 🪙! Use 👁️ Preview to try it first.`);
            return;
          }
          economy.coins -= th.cost;
          economy.unlockedThemes.push(key);
          saveEconomy();
          syncCoinUI();
          showCoinToast(`🎉 Unlocked ${th.name}!`);
        }

        previewThemeObj = null;
        settings.theme = key;
        settings.customTextColor = '';
        settings.customMutedColor = '';
        settings.customCardBgColor = '';
        if (th.forceGlass) settings.liquidLogic = true;
        applyThemeAndSettings();
      });
    });
  }

  function syncQuestsUI() {
    const listEl = document.getElementById('vrit-quests-list');
    if (!listEl) return;

    listEl.innerHTML = QUEST_DEFS.map((q) => {
      const rawProg = Math.min(q.target, Math.floor(q.getProgress(economy)));
      const pct = Math.min(100, Math.round((rawProg / q.target) * 100));
      const done = rawProg >= q.target;
      const claimed = Boolean(economy.claimedQuests[q.id]);

      const progLabel = q.id.startsWith('q_play_')
        ? `${Math.floor(rawProg / 60)}m / ${Math.floor(q.target / 60)}m`
        : `${rawProg} / ${q.target}`;

      return `
        <div class="vrit-quest-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div>
              <div style="font-size:0.8rem; font-weight:800; color:#fff;">${q.title}</div>
              <div style="font-size:0.7rem; color:#94a3b8;">${q.desc} (${progLabel})</div>
            </div>
            <button data-claim-quest="${q.id}" style="padding:5px 9px; border-radius:8px; border:none; font-size:0.72rem; font-weight:800; cursor:pointer; background:${claimed ? 'rgba(34,197,94,0.22)' : done ? '#fde047' : 'rgba(255,255,255,0.1)'}; color:${claimed ? '#86efac' : done ? '#090d16' : '#94a3b8'};">
              ${claimed ? '✓ Claimed' : done ? `Claim +${q.reward} 🪙` : `+${q.reward} 🪙`}
            </button>
          </div>
          <div class="vrit-quest-bar"><div class="vrit-quest-fill" style="width:${pct}%;"></div></div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-claim-quest]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qid = btn.getAttribute('data-claim-quest');
        const q = QUEST_DEFS.find((item) => item.id === qid);
        if (!q || economy.claimedQuests[qid]) return;
        const prog = q.getProgress(economy);
        if (prog < q.target) {
          showCoinToast(`Keep playing to complete "${q.title}"!`);
          return;
        }
        economy.claimedQuests[qid] = true;
        window.PortalCoins.add(q.reward, q.title);
        syncQuestsUI();
      });
    });
  }

  function injectSettingsDrawer() {
    if (document.getElementById('vrit-settings-backdrop')) return;

    const backdrop = document.createElement('div');
    backdrop.id = 'vrit-settings-backdrop';
    backdrop.innerHTML = `
      <aside id="vrit-settings-drawer" aria-label="Quests, Custom Themes & Font Settings">
        <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.14); padding-bottom:12px;">
          <div>
            <div style="font-size:0.7rem; font-weight:800; color:#38bdf8; text-transform:uppercase; letter-spacing:0.06em;">vritinmum Portal Studio</div>
            <h2 style="margin:2px 0 0; font-size:1.12rem; font-weight:900; color:#fff;">Quests, Themes &amp; Customizer</h2>
          </div>
          <button id="vrit-close-settings-btn" style="background:rgba(30,41,59,0.7); border:1px solid rgba(255,255,255,0.2); color:#fff; width:34px; height:34px; border-radius:10px; font-size:1.2rem; cursor:pointer;">&times;</button>
        </div>

        <!-- LIVE PREVIEW BANNER -->
        <div id="vrit-preview-banner" style="display:none; justify-content:space-between; align-items:center; gap:8px; background:rgba(168,85,247,0.22); border:1px solid rgba(192,132,252,0.55); border-radius:12px; padding:9px 12px;">
          <div style="font-size:0.76rem; color:#f3e8ff;">
            👁️ Previewing: <strong id="vrit-preview-banner-name">Theme</strong>
          </div>
          <button type="button" id="vrit-exit-preview-btn" style="background:rgba(15,23,42,0.85); border:1px solid rgba(255,255,255,0.25); color:#fff; padding:4px 9px; border-radius:7px; font-size:0.7rem; font-weight:800; cursor:pointer;">
            Exit Preview
          </button>
        </div>

        <!-- COIN WALLET BANNER -->
        <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(250,204,21,0.12); border:1px solid rgba(250,204,21,0.35); border-radius:12px; padding:10px 12px;">
          <div>
            <div id="vrit-drawer-coins" style="font-size:0.92rem; font-weight:900; color:#fde047;">🪙 ${economy.coins} Coins</div>
            <div id="vrit-drawer-coin-timer" style="font-size:0.72rem; color:#cbd5e1;">Next coin in 5:00 of play</div>
          </div>
          <span style="font-size:0.68rem; font-weight:800; color:#fde047; background:rgba(0,0,0,0.35); padding:4px 8px; border-radius:8px;">1 🪙 / 5m Play</span>
        </div>

        <!-- 1. ACTIVE QUESTS -->
        <div style="display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:0.74rem; font-weight:800; color:#38bdf8; text-transform:uppercase;">1. Portal Quests (Earn Bonus Coins)</span>
          </div>
          <div id="vrit-quests-list" style="display:flex; flex-direction:column; gap:7px;"></div>
        </div>

        <!-- 2. THEME SHOP -->
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span style="font-size:0.74rem; font-weight:800; color:#fde047; text-transform:uppercase;">2. Theme Collection</span>
            <span style="font-size:0.68rem; color:#94a3b8;">Preview Free • Buy w/ 🪙</span>
          </div>
          <div class="vrit-theme-grid" id="vrit-theme-cards"></div>
        </div>

        <!-- 3. HERO BANNER CUSTOMIZER -->
        <div id="vrit-hero-customizer-section" style="display:flex; flex-direction:column; gap:8px; background:rgba(56,189,248,0.12); border:1px solid rgba(56,189,248,0.38); border-radius:12px; padding:11px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:0.74rem; font-weight:800; color:#38bdf8; text-transform:uppercase;">3. Hero Banner Card Theme</span>
            <span style="font-size:0.68rem; font-weight:800; color:#7dd3fc;">FREE</span>
          </div>
          <div class="vrit-toggle-row" style="flex-direction:column; align-items:stretch; gap:5px;">
            <span style="font-size:0.76rem; color:#cbd5e1;">Hero Banner Box Style</span>
            <select id="vrit-sel-hero-preset" style="background:#0f172a; border:1px solid rgba(255,255,255,0.22); color:#fff; border-radius:8px; padding:6px 9px; font-size:0.8rem; font-weight:700;">
              ${Object.entries(HERO_PRESETS).map(([k, p]) => `<option value="${k}">${p.name}</option>`).join('')}
            </select>
          </div>
          <div id="vrit-hero-custom-pickers" style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
            <label style="display:flex; flex-direction:column; align-items:center; gap:3px; font-size:0.68rem; color:#cbd5e1; background:rgba(15,23,42,0.6); padding:6px; border-radius:8px; cursor:pointer;">
              <span>Card Box</span>
              <input type="color" id="vrit-col-hero-bg" value="#162238" style="width:100%; height:22px; border:none; background:transparent; cursor:pointer;" />
            </label>
            <label style="display:flex; flex-direction:column; align-items:center; gap:3px; font-size:0.68rem; color:#cbd5e1; background:rgba(15,23,42,0.6); padding:6px; border-radius:8px; cursor:pointer;">
              <span>Title Text</span>
              <input type="color" id="vrit-col-hero-title" value="#38bdf8" style="width:100%; height:22px; border:none; background:transparent; cursor:pointer;" />
            </label>
            <label style="display:flex; flex-direction:column; align-items:center; gap:3px; font-size:0.68rem; color:#cbd5e1; background:rgba(15,23,42,0.6); padding:6px; border-radius:8px; cursor:pointer;">
              <span>Body Text</span>
              <input type="color" id="vrit-col-hero-desc" value="#e2e8f0" style="width:100%; height:22px; border:none; background:transparent; cursor:pointer;" />
            </label>
          </div>
          <div class="vrit-toggle-row" style="flex-direction:column; align-items:stretch; gap:5px;">
            <span style="font-size:0.76rem; color:#cbd5e1;">App Buttons Inside Hero Banner</span>
            <select id="vrit-sel-hero-chips" style="background:#0f172a; border:1px solid rgba(255,255,255,0.22); color:#fff; border-radius:8px; padding:6px 9px; font-size:0.8rem; font-weight:700;">
              <option value="gradient">Multi-Color App Badges (Default)</option>
              <option value="glass">Theme Accent Glass Buttons</option>
              <option value="outline">Minimal Glass Outline</option>
            </select>
          </div>
        </div>

        <!-- 4. CUSTOM THEME BUILDER -->
        <div style="display:flex; flex-direction:column; gap:8px; background:rgba(30,41,59,0.45); border:1px solid rgba(255,255,255,0.15); border-radius:12px; padding:11px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:0.74rem; font-weight:800; color:#c084fc; text-transform:uppercase;">4. Custom Theme Forge</span>
            <span style="font-size:0.68rem; font-weight:800; color:#fde047;">${CUSTOM_THEME_COST} 🪙</span>
          </div>
          <input type="text" id="vrit-custom-theme-name" placeholder="Theme Name (e.g. Cyber Lime)" maxlength="24" style="background:#0f172a; border:1px solid rgba(255,255,255,0.2); color:#fff; border-radius:8px; padding:7px 10px; font-size:0.8rem;" />
          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
            <label style="display:flex; flex-direction:column; align-items:center; gap:3px; font-size:0.68rem; color:#cbd5e1; background:rgba(15,23,42,0.6); padding:6px; border-radius:8px; cursor:pointer;">
              <span>Backdrop</span>
              <input type="color" id="vrit-custom-bg" value="#090d16" style="width:100%; height:22px; border:none; background:transparent; cursor:pointer;" />
            </label>
            <label style="display:flex; flex-direction:column; align-items:center; gap:3px; font-size:0.68rem; color:#cbd5e1; background:rgba(15,23,42,0.6); padding:6px; border-radius:8px; cursor:pointer;">
              <span>Accent 1</span>
              <input type="color" id="vrit-custom-acc1" value="#22c55e" style="width:100%; height:22px; border:none; background:transparent; cursor:pointer;" />
            </label>
            <label style="display:flex; flex-direction:column; align-items:center; gap:3px; font-size:0.68rem; color:#cbd5e1; background:rgba(15,23,42,0.6); padding:6px; border-radius:8px; cursor:pointer;">
              <span>Accent 2</span>
              <input type="color" id="vrit-custom-acc2" value="#38bdf8" style="width:100%; height:22px; border:none; background:transparent; cursor:pointer;" />
            </label>
            <label style="display:flex; flex-direction:column; align-items:center; gap:3px; font-size:0.68rem; color:#cbd5e1; background:rgba(15,23,42,0.6); padding:6px; border-radius:8px; cursor:pointer;">
              <span>Font Color</span>
              <input type="color" id="vrit-custom-text" value="#f8fafc" style="width:100%; height:22px; border:none; background:transparent; cursor:pointer;" />
            </label>
            <label style="display:flex; flex-direction:column; align-items:center; gap:3px; font-size:0.68rem; color:#cbd5e1; background:rgba(15,23,42,0.6); padding:6px; border-radius:8px; cursor:pointer;">
              <span>Muted Font</span>
              <input type="color" id="vrit-custom-muted" value="#cbd5e1" style="width:100%; height:22px; border:none; background:transparent; cursor:pointer;" />
            </label>
            <label style="display:flex; flex-direction:column; align-items:center; gap:3px; font-size:0.68rem; color:#cbd5e1; background:rgba(15,23,42,0.6); padding:6px; border-radius:8px; cursor:pointer;">
              <span>Top &amp; Cards</span>
              <input type="color" id="vrit-custom-cardbg" value="#131c31" style="width:100%; height:22px; border:none; background:transparent; cursor:pointer;" />
            </label>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1.6fr; gap:6px;">
            <button type="button" id="vrit-preview-custom-theme-btn" style="background:rgba(56,189,248,0.2); border:1px solid rgba(56,189,248,0.45); color:#7dd3fc; padding:8px 6px; border-radius:9px; font-size:0.75rem; font-weight:800; cursor:pointer;">
              👁️ Live Preview
            </button>
            <button type="button" id="vrit-create-custom-theme-btn" style="background:linear-gradient(135deg,#8b5cf6,#ec4899); border:none; color:#fff; padding:8px; border-radius:9px; font-size:0.75rem; font-weight:800; cursor:pointer;">
              ✨ Buy &amp; Equip (${CUSTOM_THEME_COST} 🪙)
            </button>
          </div>
        </div>

        <!-- GX SOUNDTRACK MINI BAR IN STUDIO -->
        <div style="display:flex; flex-direction:column; gap:8px; background:rgba(250,30,78,0.12); border:1px solid rgba(250,30,78,0.35); border-radius:12px; padding:11px 12px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:0.72rem; font-weight:800; color:#fda4af; text-transform:uppercase;">🎧 GX Background Music</span>
            <button id="vrit-drawer-open-player" style="background:rgba(30,41,59,0.8); border:1px solid rgba(255,255,255,0.2); color:#fff; padding:4px 9px; border-radius:8px; font-size:0.72rem; font-weight:700; cursor:pointer;">Open Player</button>
          </div>
          <div id="vrit-drawer-track-label" style="font-size:0.82rem; font-weight:800; color:#fff;">Restoration (Paused)</div>
          <div style="display:flex; gap:6px;">
            <button id="vrit-drawer-music-prev" style="flex:1; background:rgba(15,23,42,0.75); border:1px solid rgba(255,255,255,0.16); color:#fff; padding:6px; border-radius:8px; font-size:0.76rem; font-weight:700; cursor:pointer;">⏮ Prev</button>
            <button id="vrit-drawer-music-play" style="flex:1.4; background:#fa1e4e; border:none; color:#fff; padding:6px; border-radius:8px; font-size:0.76rem; font-weight:800; cursor:pointer;">▶ Play</button>
            <button id="vrit-drawer-music-next" style="flex:1; background:rgba(15,23,42,0.75); border:1px solid rgba(255,255,255,0.16); color:#fff; padding:6px; border-radius:8px; font-size:0.76rem; font-weight:700; cursor:pointer;">Next ⏭</button>
          </div>
        </div>

        <!-- 5. LIQUID LOGIC & BUTTON PHYSICS -->
        <div style="display:flex; flex-direction:column; gap:8px;">
          <div style="font-size:0.74rem; font-weight:800; color:#38bdf8; text-transform:uppercase;">5. Liquid Logic &amp; Button Refraction</div>
          <label class="vrit-toggle-row" style="cursor:pointer;">
            <span>🫧 Liquid Logic (All Buttons + Glass)</span>
            <input type="checkbox" id="vrit-chk-liquid" style="width:18px; height:18px; accent-color:#38bdf8;" />
          </label>
          <div class="vrit-toggle-row" style="flex-direction:column; align-items:stretch; gap:6px;">
            <div style="display:flex; justify-content:space-between; font-size:0.8rem;">
              <span>Backdrop Refraction Blur</span>
              <span id="vrit-blur-val" style="color:#38bdf8; font-weight:800;">22px</span>
            </div>
            <input type="range" id="vrit-rng-blur" min="4" max="42" step="2" value="22" style="width:100%; accent-color:#38bdf8;" />
          </div>
          <label class="vrit-toggle-row" style="cursor:pointer;">
            <span>✨ Specular Rim &amp; Cursor Sheen</span>
            <input type="checkbox" id="vrit-chk-specular" style="width:18px; height:18px; accent-color:#38bdf8;" />
          </label>
          <label class="vrit-toggle-row" style="cursor:pointer;">
            <span>🌈 Ambient Floating Color Orbs</span>
            <input type="checkbox" id="vrit-chk-orbs" style="width:18px; height:18px; accent-color:#38bdf8;" />
          </label>
        </div>

        <!-- 6. TYPOGRAPHY, FONT COLOR & CARD BACKDROP STUDIO -->
        <div style="display:flex; flex-direction:column; gap:8px;">
          <div style="font-size:0.74rem; font-weight:800; color:#c084fc; text-transform:uppercase;">6. Font Family, Text &amp; Card Colors</div>
          <div class="vrit-toggle-row" style="flex-direction:column; align-items:stretch; gap:6px;">
            <span style="font-size:0.78rem; color:#cbd5e1;">Active Portal &amp; Lab Font</span>
            <select id="vrit-sel-font" style="background:#0f172a; border:1px solid rgba(255,255,255,0.22); color:#fff; border-radius:8px; padding:7px 10px; font-size:0.82rem; font-weight:700;">
              ${Object.entries(FONTS).map(([key, fo]) => `<option value="${key}">${fo.name}</option>`).join('')}
            </select>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
            <label class="vrit-toggle-row" style="cursor:pointer; padding:7px 8px; flex-direction:column; align-items:center; gap:4px;">
              <span style="font-size:0.7rem;">Primary Font</span>
              <input type="color" id="vrit-col-text" value="#f8fafc" style="width:100%; height:22px; border:none; background:transparent; cursor:pointer;" />
            </label>
            <label class="vrit-toggle-row" style="cursor:pointer; padding:7px 8px; flex-direction:column; align-items:center; gap:4px;">
              <span style="font-size:0.7rem;">Muted Font</span>
              <input type="color" id="vrit-col-muted" value="#cbd5e1" style="width:100%; height:22px; border:none; background:transparent; cursor:pointer;" />
            </label>
            <label class="vrit-toggle-row" style="cursor:pointer; padding:7px 8px; flex-direction:column; align-items:center; gap:4px;">
              <span style="font-size:0.7rem;">Top &amp; Cards</span>
              <input type="color" id="vrit-col-cardbg" value="#131c31" style="width:100%; height:22px; border:none; background:transparent; cursor:pointer;" />
            </label>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <div class="vrit-toggle-row" style="flex-direction:column; align-items:stretch; gap:4px; padding:8px 10px;">
              <span style="font-size:0.74rem; color:#cbd5e1;">Heading Weight</span>
              <select id="vrit-sel-weight" style="background:#0f172a; border:1px solid rgba(255,255,255,0.2); color:#fff; border-radius:6px; padding:4px 6px; font-size:0.78rem;">
                <option value="600">Semi-Bold (600)</option>
                <option value="700">Bold (700)</option>
                <option value="800" selected>Extra-Bold (800)</option>
                <option value="900">Heavy Black (900)</option>
              </select>
            </div>
            <button id="vrit-reset-fontcol-btn" style="background:rgba(30,41,59,0.75); border:1px solid rgba(255,255,255,0.18); color:#e2e8f0; border-radius:10px; font-size:0.75rem; font-weight:700; cursor:pointer; padding:8px;">
              ↺ Reset Custom Colors
            </button>
          </div>
        </div>

        <!-- 7. LAYOUT & SCALE -->
        <div style="display:flex; flex-direction:column; gap:8px;">
          <div style="font-size:0.74rem; font-weight:800; color:#94a3b8; text-transform:uppercase;">7. Scale &amp; Card Density</div>
          <div class="vrit-toggle-row" style="flex-direction:column; align-items:stretch; gap:6px;">
            <div style="display:flex; justify-content:space-between; font-size:0.8rem;">
              <span>Global Font &amp; UI Scale</span>
              <span id="vrit-scale-val" style="color:#38bdf8; font-weight:800;">100%</span>
            </div>
            <input type="range" id="vrit-rng-scale" min="85" max="115" step="5" value="100" style="width:100%; accent-color:#38bdf8;" />
          </div>
          <label class="vrit-toggle-row" style="cursor:pointer;">
            <span>📐 Compact App Grid Cards</span>
            <input type="checkbox" id="vrit-chk-compact" style="width:18px; height:18px; accent-color:#38bdf8;" />
          </label>
        </div>

        <!-- 8. WI-FI DIAGNOSTICS -->
        <div style="display:flex; flex-direction:column; gap:8px;">
          <div style="font-size:0.74rem; font-weight:800; color:#38bdf8; text-transform:uppercase;">8. Network &amp; Wi-Fi Diagnostics</div>
          <button type="button" id="vrit-drawer-open-wifi" style="background:linear-gradient(135deg,#0284c7,#2563eb); border:none; color:#fff; padding:9px 12px; border-radius:10px; font-weight:800; font-size:0.8rem; cursor:pointer;">
            📶 Launch Wi-Fi Speed &amp; Ping Tester
          </button>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:auto; padding-top:12px; border-top:1px solid rgba(255,255,255,0.14);">
          <button id="vrit-reset-ui-btn" style="background:rgba(30,41,59,0.8); border:1px solid rgba(255,255,255,0.18); color:#e2e8f0; padding:9px; border-radius:10px; font-weight:700; font-size:0.78rem; cursor:pointer;">
            🔄 Reset All Defaults
          </button>
          <button id="vrit-clear-bm-btn" style="background:rgba(127,29,29,0.55); border:1px solid rgba(248,113,113,0.4); color:#fecaca; padding:9px; border-radius:10px; font-weight:700; font-size:0.78rem; cursor:pointer;">
            ★ Clear Bookmarks
          </button>
        </div>
      </aside>
    `;

    document.body.appendChild(backdrop);

    document.getElementById('vrit-drawer-open-wifi').addEventListener('click', () => {
      backdrop.classList.remove('open');
      if (window.VritinmumWifi) window.VritinmumWifi.open(true);
    });

    document.getElementById('vrit-sel-hero-preset').addEventListener('change', (e) => {
      settings.heroPreset = e.target.value;
      applyThemeAndSettings();
    });
    document.getElementById('vrit-col-hero-bg').addEventListener('input', (e) => {
      settings.heroPreset = 'custom';
      settings.heroCustomBg = e.target.value;
      applyThemeAndSettings();
    });
    document.getElementById('vrit-col-hero-title').addEventListener('input', (e) => {
      settings.heroPreset = 'custom';
      settings.heroCustomTitle = e.target.value;
      applyThemeAndSettings();
    });
    document.getElementById('vrit-col-hero-desc').addEventListener('input', (e) => {
      settings.heroPreset = 'custom';
      settings.heroCustomDesc = e.target.value;
      applyThemeAndSettings();
    });
    document.getElementById('vrit-sel-hero-chips').addEventListener('change', (e) => {
      settings.heroChipStyle = e.target.value;
      applyThemeAndSettings();
    });

    function exitThemePreview(silent = false) {
      if (!previewThemeObj) return;
      previewThemeObj = null;
      applyThemeAndSettings();
      if (!silent) showCoinToast('Exited theme preview');
    }

    backdrop.addEventListener('click', (e) => {
      if (e.target.id === 'vrit-settings-backdrop') {
        exitThemePreview(true);
        backdrop.classList.remove('open');
      }
    });
    document.getElementById('vrit-close-settings-btn').addEventListener('click', () => {
      exitThemePreview(true);
      backdrop.classList.remove('open');
    });
    document.getElementById('vrit-exit-preview-btn').addEventListener('click', () => {
      exitThemePreview(false);
    });

    function readForgeInputs() {
      const rawName = (document.getElementById('vrit-custom-theme-name').value || '').trim();
      const name = rawName || `Custom #${Object.keys(economy.customThemes).length + 1}`;
      const bgHex = document.getElementById('vrit-custom-bg').value || '#090d16';
      const acc1Hex = document.getElementById('vrit-custom-acc1').value || '#22c55e';
      const acc2Hex = document.getElementById('vrit-custom-acc2').value || '#38bdf8';
      const textHex = document.getElementById('vrit-custom-text').value || '#f8fafc';
      const mutedHex = document.getElementById('vrit-custom-muted').value || '#cbd5e1';
      const cardBgHex = document.getElementById('vrit-custom-cardbg').value || '#131c31';
      return { name, bgHex, acc1Hex, acc2Hex, textHex, mutedHex, cardBgHex };
    }

    function updateForgeLivePreview(notify = false) {
      const { name, bgHex, acc1Hex, acc2Hex, textHex, mutedHex, cardBgHex } = readForgeInputs();
      previewThemeObj = {
        ...buildCustomThemeObject(name, bgHex, acc1Hex, acc2Hex, textHex, mutedHex, cardBgHex),
        _previewKey: 'custom_forge_preview'
      };
      settings.liquidLogic = true;
      applyThemeAndSettings();
      if (notify) showCoinToast(`👁️ Previewing "${name}" before buying!`);
    }

    document.getElementById('vrit-preview-custom-theme-btn').addEventListener('click', () => {
      updateForgeLivePreview(true);
    });

    ['vrit-custom-theme-name', 'vrit-custom-bg', 'vrit-custom-acc1', 'vrit-custom-acc2', 'vrit-custom-text', 'vrit-custom-muted', 'vrit-custom-cardbg'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => {
          if (previewThemeObj && previewThemeObj._previewKey === 'custom_forge_preview') {
            updateForgeLivePreview(false);
          }
        });
      }
    });

    document.getElementById('vrit-create-custom-theme-btn').addEventListener('click', () => {
      if (economy.coins < CUSTOM_THEME_COST) {
        showCoinToast(`🔒 Need ${CUSTOM_THEME_COST - economy.coins} more 🪙! Use 👁️ Live Preview to test it first.`);
        return;
      }
      const { name, bgHex, acc1Hex, acc2Hex, textHex, mutedHex, cardBgHex } = readForgeInputs();

      const customKey = 'custom_' + Date.now();
      economy.coins -= CUSTOM_THEME_COST;
      economy.customThemes[customKey] = buildCustomThemeObject(name, bgHex, acc1Hex, acc2Hex, textHex, mutedHex, cardBgHex);
      economy.unlockedThemes.push(customKey);
      saveEconomy();

      previewThemeObj = null;
      document.getElementById('vrit-custom-theme-name').value = '';
      settings.theme = customKey;
      settings.customTextColor = '';
      settings.customMutedColor = '';
      settings.customCardBgColor = '';
      settings.liquidLogic = true;
      applyThemeAndSettings();
      showCoinToast(`✨ Forged & equipped "${name}"!`);
    });

    document.getElementById('vrit-drawer-open-player').addEventListener('click', () => {
      backdrop.classList.remove('open');
      if (window.VritinmumMusic) window.VritinmumMusic.open();
    });
    document.getElementById('vrit-drawer-music-prev').addEventListener('click', () => { if (window.VritinmumMusic) window.VritinmumMusic.prev(); });
    document.getElementById('vrit-drawer-music-play').addEventListener('click', () => { if (window.VritinmumMusic) window.VritinmumMusic.togglePlay(); });
    document.getElementById('vrit-drawer-music-next').addEventListener('click', () => { if (window.VritinmumMusic) window.VritinmumMusic.next(); });

    document.getElementById('vrit-chk-liquid').addEventListener('change', (e) => { settings.liquidLogic = e.target.checked; applyThemeAndSettings(); });
    document.getElementById('vrit-rng-blur').addEventListener('input', (e) => { settings.glassBlur = Number(e.target.value); applyThemeAndSettings(); });
    document.getElementById('vrit-chk-specular').addEventListener('change', (e) => { settings.specularSheen = e.target.checked; applyThemeAndSettings(); });
    document.getElementById('vrit-chk-orbs').addEventListener('change', (e) => { settings.ambientOrbs = e.target.checked; applyThemeAndSettings(); });
    document.getElementById('vrit-sel-font').addEventListener('change', (e) => { settings.fontFamily = e.target.value; applyThemeAndSettings(); });
    document.getElementById('vrit-col-text').addEventListener('input', (e) => { previewThemeObj = null; settings.customTextColor = e.target.value; applyThemeAndSettings(); });
    document.getElementById('vrit-col-muted').addEventListener('input', (e) => { previewThemeObj = null; settings.customMutedColor = e.target.value; applyThemeAndSettings(); });
    document.getElementById('vrit-col-cardbg').addEventListener('input', (e) => { previewThemeObj = null; settings.customCardBgColor = e.target.value; applyThemeAndSettings(); });
    document.getElementById('vrit-sel-weight').addEventListener('change', (e) => { settings.fontWeightBoldness = e.target.value; applyThemeAndSettings(); });
    document.getElementById('vrit-reset-fontcol-btn').addEventListener('click', () => { previewThemeObj = null; settings.customTextColor = ''; settings.customMutedColor = ''; settings.customCardBgColor = ''; applyThemeAndSettings(); });
    document.getElementById('vrit-rng-scale').addEventListener('input', (e) => { settings.uiScale = Number(e.target.value); applyThemeAndSettings(); });
    document.getElementById('vrit-chk-compact').addEventListener('change', (e) => { settings.compactCards = e.target.checked; applyThemeAndSettings(); });
    document.getElementById('vrit-reset-ui-btn').addEventListener('click', () => { settings = { ...DEFAULT_SETTINGS }; applyThemeAndSettings(); });
    document.getElementById('vrit-clear-bm-btn').addEventListener('click', () => { localStorage.removeItem('vritinmum_bookmarks_v1'); window.location.reload(); });
  }

  function syncSettingsDrawerUI() {
    const backdrop = document.getElementById('vrit-settings-backdrop');
    if (!backdrop) return;
    const allThemes = getAllThemes();
    const t = allThemes[settings.theme] || BUILTIN_THEMES.liquid_glass;

    renderThemeCards();
    syncQuestsUI();
    syncCoinUI();

    const selHeroPreset = document.getElementById('vrit-sel-hero-preset');
    const colHeroBg = document.getElementById('vrit-col-hero-bg');
    const colHeroTitle = document.getElementById('vrit-col-hero-title');
    const colHeroDesc = document.getElementById('vrit-col-hero-desc');
    const selHeroChips = document.getElementById('vrit-sel-hero-chips');

    if (selHeroPreset) selHeroPreset.value = settings.heroPreset || 'match_theme';
    if (colHeroBg) colHeroBg.value = settings.heroCustomBg || '#162238';
    if (colHeroTitle) colHeroTitle.value = settings.heroCustomTitle || '#38bdf8';
    if (colHeroDesc) colHeroDesc.value = settings.heroCustomDesc || '#e2e8f0';
    if (selHeroChips) selHeroChips.value = settings.heroChipStyle || 'gradient';

    const chkLiquid = document.getElementById('vrit-chk-liquid');
    const rngBlur = document.getElementById('vrit-rng-blur');
    const blurVal = document.getElementById('vrit-blur-val');
    const chkSpec = document.getElementById('vrit-chk-specular');
    const chkOrbs = document.getElementById('vrit-chk-orbs');
    const selFont = document.getElementById('vrit-sel-font');
    const colText = document.getElementById('vrit-col-text');
    const colMuted = document.getElementById('vrit-col-muted');
    const colCardBg = document.getElementById('vrit-col-cardbg');
    const selWeight = document.getElementById('vrit-sel-weight');
    const rngScale = document.getElementById('vrit-rng-scale');
    const scaleVal = document.getElementById('vrit-scale-val');
    const chkCompact = document.getElementById('vrit-chk-compact');

    if (chkLiquid) chkLiquid.checked = Boolean(settings.liquidLogic);
    if (rngBlur) rngBlur.value = settings.glassBlur;
    if (blurVal) blurVal.textContent = `${settings.glassBlur}px`;
    if (chkSpec) chkSpec.checked = Boolean(settings.specularSheen);
    if (chkOrbs) chkOrbs.checked = Boolean(settings.ambientOrbs);
    if (selFont) selFont.value = settings.fontFamily;
    if (colText) colText.value = settings.customTextColor || t.text;
    if (colMuted) colMuted.value = settings.customMutedColor || t.muted;
    if (colCardBg) colCardBg.value = settings.customCardBgColor || t.cardBg || t.bg || '#131c31';
    if (selWeight) selWeight.value = settings.fontWeightBoldness || '800';
    if (rngScale) rngScale.value = settings.uiScale;
    if (scaleVal) scaleVal.textContent = `${settings.uiScale}%`;
    if (chkCompact) chkCompact.checked = Boolean(settings.compactCards);
  }

  function initPortalThemeSystem() {
    recordCurrentGameSession();
    injectAmbientOrbs();
    injectHeroThemeShortcut();
    injectHeaderSettingsButton();
    injectSettingsDrawer();
    initWifiTester();
    initGXMusicPlayer();
    applyThemeAndSettings();
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPortalThemeSystem);
  } else {
    initPortalThemeSystem();
  }

  window.VritinmumTheme = {
    setTheme(key) {
      const th = getAllThemes()[key];
      if (!th) return;
      if (th.cost > 0 && !economy.unlockedThemes.includes(key) && !th.isCustom) {
        showCoinToast(`🔒 Unlock ${th.name} for ${th.cost} 🪙 in Quests & Themes!`);
        return;
      }
      settings.theme = key;
      applyThemeAndSettings();
    },
    setHeroPreset(presetKey) {
      if (HERO_PRESETS[presetKey]) {
        settings.heroPreset = presetKey;
        applyThemeAndSettings();
      }
    },
    toggleLiquidLogic(enabled) {
      settings.liquidLogic = typeof enabled === 'boolean' ? enabled : !settings.liquidLogic;
      applyThemeAndSettings();
    },
    setFont(fontKey) {
      if (FONTS[fontKey]) {
        settings.fontFamily = fontKey;
        applyThemeAndSettings();
      }
    },
    openSettings() {
      const el = document.getElementById('vrit-settings-backdrop');
      if (el) el.classList.add('open');
    },
    openWifiTester(autoStart = true) {
      if (window.VritinmumWifi) window.VritinmumWifi.open(autoStart);
    },
    getSettings() {
      return { ...settings };
    }
  };
})();
