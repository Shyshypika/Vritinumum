/**
 * music-player.js
 * Opera GX-Style Floating Background Music Player for vritinmum
 * Audio path: edu-games/Assets/MUSIC/
 */
(function () {
  if (window.__vritinmumMusicPlayerLoaded) return;
  window.__vritinmumMusicPlayerLoaded = true;

  const TRACKS = [
    {
      title: 'Restoration',
      subtitle: 'Ambient Synth Suite',
      src: 'edu-games/Assets/MUSIC/Restoration.mp3',
      accent: '#38bdf8'
    },
    {
      title: 'SOLARIS',
      subtitle: 'Deep Space Electronic',
      src: 'edu-games/Assets/MUSIC/SOLARIS.mp3',
      accent: '#f43f5e'
    },
    {
      title: 'Wet Hands (Orchestral)',
      subtitle: 'Orchestral Arrangement',
      src: 'edu-games/Assets/MUSIC/wet_hands_orchestral.mp3',
      accent: '#22c55e'
    },
    {
      title: 'Sweden (Orchestral)',
      subtitle: 'Orchestral Arrangement',
      src: 'edu-games/Assets/MUSIC/sweden_orchestral.mp3',
      accent: '#a855f7'
    },
    {
      title: 'Mice on Venus (Orchestral)',
      subtitle: 'Orchestral Arrangement',
      src: 'edu-games/Assets/MUSIC/mice_on_venus_orchestral.mp3',
      accent: '#f59e0b'
    }
  ];

  const STATE_KEY = 'vritinmum_gx_music_v1';
  let savedState = { trackIdx: 0, volume: 0.75, loopMode: 'all', shuffle: false };
  try {
    const raw = JSON.parse(localStorage.getItem(STATE_KEY));
    if (raw && typeof raw === 'object') savedState = { ...savedState, ...raw };
  } catch (e) {}

  function persistState() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(savedState));
    } catch (e) {}
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function injectStyles() {
    if (document.getElementById('gx-music-styles')) return;
    const style = document.createElement('style');
    style.id = 'gx-music-styles';
    style.textContent = `
      #gx-music-dock {
        position: fixed;
        bottom: 18px;
        right: 18px;
        z-index: 9500;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 10px;
      }

      /* Opera GX Corner Trigger Icon */
      #gx-music-fab {
        width: 54px;
        height: 54px;
        border-radius: 16px !important;
        background: linear-gradient(145deg, rgba(15, 23, 42, 0.92), rgba(30, 41, 59, 0.92)) !important;
        backdrop-filter: blur(16px) !important;
        -webkit-backdrop-filter: blur(16px) !important;
        border: 1.5px solid var(--gx-accent, #fa1e4e) !important;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55), 0 0 18px rgba(250, 30, 78, 0.35) !important;
        color: #f8fafc !important;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease;
      }
      #gx-music-fab:hover {
        transform: translateY(-2px) scale(1.05);
      }

      .gx-eq-bars {
        display: flex;
        align-items: flex-end;
        gap: 3px;
        height: 20px;
      }
      .gx-eq-bar {
        width: 3.5px;
        height: 6px;
        border-radius: 2px;
        background: var(--gx-accent, #fa1e4e);
        transition: height 0.15s ease;
      }
      #gx-music-dock.is-playing .gx-eq-bar:nth-child(1) { animation: gxEq1 0.65s ease-in-out infinite alternate; }
      #gx-music-dock.is-playing .gx-eq-bar:nth-child(2) { animation: gxEq2 0.48s ease-in-out infinite alternate; }
      #gx-music-dock.is-playing .gx-eq-bar:nth-child(3) { animation: gxEq3 0.72s ease-in-out infinite alternate; }
      #gx-music-dock.is-playing .gx-eq-bar:nth-child(4) { animation: gxEq2 0.54s ease-in-out infinite alternate; }

      @keyframes gxEq1 { 0% { height: 5px; } 100% { height: 19px; } }
      @keyframes gxEq2 { 0% { height: 17px; } 100% { height: 6px; } }
      @keyframes gxEq3 { 0% { height: 8px; } 100% { height: 20px; } }

      /* Pop-up Opera GX Mini Player Card */
      #gx-music-panel {
        width: 318px;
        background: rgba(11, 16, 29, 0.92);
        backdrop-filter: blur(24px) saturate(185%);
        -webkit-backdrop-filter: blur(24px) saturate(185%);
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-top: 2px solid var(--gx-accent, #fa1e4e);
        border-radius: 18px;
        padding: 15px;
        color: #f8fafc;
        box-shadow: 0 22px 52px rgba(0, 0, 0, 0.68);
        display: none;
        flex-direction: column;
        gap: 11px;
      }
      #gx-music-panel.open {
        display: flex;
        animation: gxPopIn 0.18s ease-out;
      }
      @keyframes gxPopIn {
        from { opacity: 0; transform: translateY(10px) scale(0.96); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }

      .gx-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .gx-badge {
        font-size: 0.66rem;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--gx-accent, #fa1e4e);
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .gx-now-playing {
        background: rgba(30, 41, 59, 0.55);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        padding: 10px 12px;
      }
      .gx-track-title {
        font-size: 0.95rem;
        font-weight: 800;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .gx-track-sub {
        font-size: 0.74rem;
        color: #94a3b8;
        margin-top: 2px;
      }

      .gx-seek-wrap {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .gx-range {
        width: 100%;
        height: 5px;
        border-radius: 999px;
        accent-color: var(--gx-accent, #fa1e4e);
        cursor: pointer;
      }
      .gx-time-row {
        display: flex;
        justify-content: space-between;
        font-size: 0.7rem;
        color: #94a3b8;
        font-variant-numeric: tabular-nums;
      }

      .gx-controls {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
      }
      .gx-btn {
        background: rgba(30, 41, 59, 0.75) !important;
        border: 1px solid rgba(255, 255, 255, 0.16) !important;
        color: #f8fafc !important;
        border-radius: 10px !important;
        padding: 7px 10px !important;
        font-size: 0.82rem !important;
        font-weight: 700 !important;
        cursor: pointer;
      }
      .gx-btn.active {
        border-color: var(--gx-accent, #fa1e4e) !important;
        color: var(--gx-accent, #fa1e4e) !important;
      }
      .gx-btn.play-main {
        width: 42px;
        height: 42px;
        border-radius: 50% !important;
        background: var(--gx-accent, #fa1e4e) !important;
        border: none !important;
        color: #090d16 !important;
        font-size: 1rem !important;
        font-weight: 900 !important;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .gx-vol-row {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.76rem;
        color: #cbd5e1;
      }

      .gx-playlist {
        display: flex;
        flex-direction: column;
        gap: 4px;
        max-height: 156px;
        overflow-y: auto;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
        padding-top: 8px;
      }
      .gx-song-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 7px 9px;
        border-radius: 9px;
        background: rgba(15, 23, 42, 0.55);
        border: 1px solid transparent;
        color: #cbd5e1;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        text-align: left;
      }
      .gx-song-item:hover {
        background: rgba(30, 41, 59, 0.85);
        color: #fff;
      }
      .gx-song-item.active {
        background: rgba(56, 189, 248, 0.16);
        border-color: var(--gx-accent, #38bdf8);
        color: #ffffff;
        font-weight: 800;
      }
    `;
    document.head.appendChild(style);
  }

  function initGXMusicPlayer() {
    if (document.getElementById('gx-music-dock')) return;
    injectStyles();

    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = savedState.volume;

    let currentIdx = Math.min(Math.max(0, savedState.trackIdx), TRACKS.length - 1);
    let isPanelOpen = false;

    const dock = document.createElement('div');
    dock.id = 'gx-music-dock';
    dock.innerHTML = `
      <div id="gx-music-panel" role="dialog" aria-label="GX Background Music Player">
        <div class="gx-header">
          <span class="gx-badge"><span>🎧</span> GX SOUNDTRACK</span>
          <button type="button" id="gx-close-panel" style="background:none; border:none; color:#94a3b8; font-size:1.15rem; cursor:pointer; padding:0 4px;">&times;</button>
        </div>

        <div class="gx-now-playing">
          <div class="gx-track-title" id="gx-title">Loading...</div>
          <div class="gx-track-sub" id="gx-sub">edu-games/Assets/MUSIC</div>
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
          <input type="range" id="gx-vol" class="gx-range" min="0" max="1" step="0.02" value="${savedState.volume}" />
        </div>

        <div class="gx-playlist" id="gx-playlist">
          ${TRACKS.map((t, idx) => `
            <button type="button" class="gx-song-item" data-gx-idx="${idx}">
              <span>${idx + 1}. ${t.title}</span>
              <span style="font-size:0.68rem; opacity:0.75;">MP3</span>
            </button>
          `).join('')}
        </div>
      </div>

      <button type="button" id="gx-music-fab" title="Background Music Player (Opera GX Style)">
        <div class="gx-eq-bars">
          <span class="gx-eq-bar"></span>
          <span class="gx-eq-bar"></span>
          <span class="gx-eq-bar"></span>
          <span class="gx-eq-bar"></span>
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

    function syncUI() {
      const tr = TRACKS[currentIdx];
      dock.style.setProperty('--gx-accent', tr.accent);
      titleEl.textContent = tr.title;
      subEl.textContent = tr.subtitle;
      playBtn.textContent = audio.paused ? '▶' : '⏸';
      dock.classList.toggle('is-playing', !audio.paused);
      shuffleBtn.classList.toggle('active', savedState.shuffle);
      loopBtn.classList.toggle('active', savedState.loopMode !== 'off');
      loopBtn.textContent = savedState.loopMode === 'one' ? '🔂' : '🔁';

      dock.querySelectorAll('[data-gx-idx]').forEach((item) => {
        item.classList.toggle('active', Number(item.getAttribute('data-gx-idx')) === currentIdx);
      });
    }

    function loadTrack(idx, autoPlay = false) {
      currentIdx = (idx + TRACKS.length) % TRACKS.length;
      savedState.trackIdx = currentIdx;
      persistState();
      audio.src = TRACKS[currentIdx].src;
      seekEl.value = 0;
      curTimeEl.textContent = '0:00';
      durTimeEl.textContent = '0:00';
      syncUI();
      if (autoPlay) {
        audio.play().then(syncUI).catch(() => syncUI());
      }
    }

    function togglePlay() {
      if (!audio.src) {
        loadTrack(currentIdx, true);
        return;
      }
      if (audio.paused) {
        audio.play().then(syncUI).catch(() => {});
      } else {
        audio.pause();
        syncUI();
      }
    }

    function playNext() {
      if (savedState.shuffle && TRACKS.length > 1) {
        let next = currentIdx;
        while (next === currentIdx) {
          next = Math.floor(Math.random() * TRACKS.length);
        }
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

    shuffleBtn.addEventListener('click', () => {
      savedState.shuffle = !savedState.shuffle;
      persistState();
      syncUI();
    });

    loopBtn.addEventListener('click', () => {
      savedState.loopMode = savedState.loopMode === 'all' ? 'one' : savedState.loopMode === 'one' ? 'off' : 'all';
      persistState();
      syncUI();
    });

    volEl.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      audio.volume = v;
      savedState.volume = v;
      volIconEl.textContent = v === 0 ? '🔇' : v < 0.45 ? '🔉' : '🔊';
      persistState();
    });

    seekEl.addEventListener('input', (e) => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
      }
    });

    audio.addEventListener('timeupdate', () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        seekEl.value = (audio.currentTime / audio.duration) * 100;
        curTimeEl.textContent = formatTime(audio.currentTime);
        durTimeEl.textContent = formatTime(audio.duration);
      }
    });

    audio.addEventListener('play', syncUI);
    audio.addEventListener('pause', syncUI);
    audio.addEventListener('ended', () => {
      if (savedState.loopMode === 'one') {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else if (savedState.loopMode === 'all' || currentIdx < TRACKS.length - 1) {
        playNext();
      } else {
        syncUI();
      }
    });

    dock.querySelectorAll('[data-gx-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        loadTrack(Number(btn.getAttribute('data-gx-idx')), true);
      });
    });

    loadTrack(currentIdx, false);

    window.VritinmumMusic = {
      open: () => togglePanel(true),
      close: () => togglePanel(false),
      toggle: () => togglePanel(),
      play: () => { if (audio.paused) togglePlay(); },
      pause: () => { if (!audio.paused) togglePlay(); },
      playTrack: (idx) => loadTrack(idx, true)
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGXMusicPlayer);
  } else {
    initGXMusicPlayer();
  }
})();