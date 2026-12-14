/**
 * screensaver.js (Complete Windows, Modern, 2D NYC Transit & Multi-Audio Edition)
 * Full-Viewport (100vw x 100vh) Interactive Screen Saver Suite for vritinmum
 *
 * Included Modes (17 Total):
 *  1. Bliss (Photo-Realistic Windows XP Sonoma Hill & Organic Clouds)
 *  2. NYC Transit Odyssey (2D Side-Scroller: Taxi -> Bus -> Subway -> Boat -> Plane -> Landing -> Taxi)
 *  3. Sonoma Aerial (Modern macOS / Apple TV Slow-Motion Coastal Flyover)
 *  4. Fliqlo Flip Clock (Modern Minimalist Mechanical Split-Flap Clock)
 *  5. Flying Windows (Windows 3.1 / 95 / 98 Classic)
 *  6. 3D Pipes (Windows NT / 98 / XP OpenGL + Rare Utah Teapots)
 *  7. 3D Maze (Windows 95 / NT 4.0 Raycasted Brick Labyrinth)
 *  8. Bubbles (Windows Vista / 7 Iridescent Colliding Soap Bubbles)
 *  9. Ribbons (Windows Vista / 7 Flowing Silk Light Trails)
 * 10. Curves & Colors (Windows 95 - XP Morphing Bezier Splines)
 * 11. 3D Flower Box (Windows 95 / 98 Morphing 3D Polyhedron)
 * 12. Mystify (Windows 3.1 - XP Dual Wireframe Polygons)
 * 13. Starfield (Windows 95 Velocity Warp Simulation)
 * 14. Flying Toasters (Classic Mac OS After Dark 1989)
 * 15. Bouncing DVD (2000s Classic + Corner-Hit Celebration)
 * 16. Aurora Borealis (Arctic Magnetic Light Curtains)
 * 17. Digital Rain (1999 Cascading Matrix Code)
 *
 * Usage: window.ScreenSaverApp.mount(container) or window.ScreenSaverApp.open()
 */
(function () {
  const BACKGROUNDS = [
    { id: 'bliss', name: '🏞️ Bliss', era: 'Win XP' },
    { id: 'nyc-transit', name: '🗽 NYC Transit', era: '2D Journey' },
    { id: 'sonoma-aerial', name: '🏔️ Sonoma Aerial', era: 'Modern' },
    { id: 'flip-clock', name: '🕒 Flip Clock', era: 'Modern' },
    { id: 'flying-windows', name: '🪟 Flying Windows', era: 'Win 95/98' },
    { id: 'pipes', name: '🔧 3D Pipes', era: 'Win XP 3D' },
    { id: 'maze', name: '🧱 3D Maze', era: 'Win 95 3D' },
    { id: 'bubbles', name: '🫧 Bubbles', era: 'Win Vista/7' },
    { id: 'ribbons', name: '🎀 Ribbons', era: 'Win Vista/7' },
    { id: 'beziers', name: '〰️ Curves & Colors', era: 'Win 95/XP' },
    { id: 'flowerbox', name: '🌺 3D Flower Box', era: 'Win 98 3D' },
    { id: 'mystify', name: '🔷 Mystify', era: 'Win 3.1/XP' },
    { id: 'starfield', name: '✨ Starfield', era: 'Win 95' },
    { id: 'toasters', name: '🍞 Flying Toasters', era: 'Mac 1989' },
    { id: 'dvd', name: '📀 Bouncing DVD', era: 'Classic' },
    { id: 'aurora', name: '🌌 Aurora', era: 'Ambient' },
    { id: 'matrix', name: '🟩 Digital Rain', era: '1999' }
  ];

  const SOUND_MODES = [
    { id: 'off', label: '🔇 Sound: Off' },
    { id: 'cabin', label: '✈️ Cabin Hum' },
    { id: 'rain', label: '🌧️ Soft Rain' },
    { id: 'ocean', label: '🌊 Ocean Surf' },
    { id: 'fire', label: '🔥 Fireplace' },
    { id: 'space', label: '🌌 Space Drone' }
  ];

  // Zero-dependency Web Audio synthesizer for 5 ambient soundscapes & melodic harmonic alarm
  class AmbientAudioEngine {
    constructor() {
      this.ctx = null;
      this.currentMode = 'off';
      this.activeNodes = [];
      this.fxTimer = null;
      this.alarmInterval = null;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    stopCurrentAmbient() {
      if (this.fxTimer) {
        clearInterval(this.fxTimer);
        this.fxTimer = null;
      }
      for (const item of this.activeNodes) {
        try {
          if (item.gain && this.ctx) {
            item.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
          }
          if (item.node && typeof item.node.stop === 'function') {
            setTimeout(() => {
              try { item.node.stop(); } catch (_) {}
            }, 150);
          }
        } catch (_) {}
      }
      this.activeNodes = [];
    }

    createNoiseBuffer(type = 'brown') {
      const bufferSize = this.ctx.sampleRate * 4;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);

      if (type === 'brown') {
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 2.9;
        }
      } else {
        // Pink-ish noise for rain / surf
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
          b6 = white * 0.115926;
        }
      }
      return buffer;
    }

    setMode(modeId) {
      this.init();
      this.stopCurrentAmbient();
      this.currentMode = modeId;
      if (!this.ctx || modeId === 'off') return;

      const now = this.ctx.currentTime;

      if (modeId === 'cabin') {
        // Warm deep airplane cabin hum (preserved from original)
        const src = this.ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer('brown');
        src.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 320;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.setTargetAtTime(0.18, now, 0.35);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
        this.activeNodes.push({ node: src, gain });
      } else if (modeId === 'rain') {
        // Steady rainfall + occasional soft droplet pings
        const src = this.ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer('pink');
        src.loop = true;

        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 750;

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 4200;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.setTargetAtTime(0.22, now, 0.35);

        src.connect(hp);
        hp.connect(lp);
        lp.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
        this.activeNodes.push({ node: src, gain });

        this.fxTimer = setInterval(() => {
          if (!this.ctx || this.currentMode !== 'rain') return;
          const t = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const dropGain = this.ctx.createGain();
          osc.type = 'sine';
          const baseFreq = 1100 + Math.random() * 1400;
          osc.frequency.setValueAtTime(baseFreq, t);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, t + 0.06);
          dropGain.gain.setValueAtTime(0.0001, t);
          dropGain.gain.exponentialRampToValueAtTime(0.015, t + 0.01);
          dropGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
          osc.connect(dropGain);
          dropGain.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + 0.09);
        }, 260);
      } else if (modeId === 'ocean') {
        // Rolling ocean surf with slow 8-second wave swell LFO
        const src = this.ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer('pink');
        src.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 520;

        const waveGain = this.ctx.createGain();
        waveGain.gain.value = 0.14;

        const lfo = this.ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.12; // ~8.3s per wave

        const lfoDepth = this.ctx.createGain();
        lfoDepth.gain.value = 0.11;

        const filterLfoDepth = this.ctx.createGain();
        filterLfoDepth.gain.value = 340;

        lfo.connect(lfoDepth);
        lfoDepth.connect(waveGain.gain);
        lfo.connect(filterLfoDepth);
        filterLfoDepth.connect(filter.frequency);

        src.connect(filter);
        filter.connect(waveGain);
        waveGain.connect(this.ctx.destination);

        src.start();
        lfo.start();
        this.activeNodes.push({ node: src, gain: waveGain }, { node: lfo });
      } else if (modeId === 'fire') {
        // Cozy fireplace rumble + warm random wood crackles
        const src = this.ctx.createBufferSource();
        src.buffer = this.createNoiseBuffer('brown');
        src.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 190;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.setTargetAtTime(0.16, now, 0.3);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
        this.activeNodes.push({ node: src, gain });

        this.fxTimer = setInterval(() => {
          if (!this.ctx || this.currentMode !== 'fire' || Math.random() > 0.55) return;
          const t = this.ctx.currentTime;
          const crackleSrc = this.ctx.createBufferSource();
          const cBuf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.03), this.ctx.sampleRate);
          const data = cBuf.getChannelData(0);
          for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.25));
          }
          crackleSrc.buffer = cBuf;

          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1600 + Math.random() * 2200;

          const cGain = this.ctx.createGain();
          cGain.gain.value = 0.08 + Math.random() * 0.09;

          crackleSrc.connect(bp);
          bp.connect(cGain);
          cGain.connect(this.ctx.destination);
          crackleSrc.start(t);
        }, 180);
      } else if (modeId === 'space') {
        // Lush ambient harmonic drone (C2, G2, D3, E3)
        const freqs = [65.41, 98.0, 146.83, 164.81];
        freqs.forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = f;
          osc.detune.value = (idx - 1.5) * 6;

          const lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 380;

          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.setTargetAtTime(idx === 0 ? 0.065 : 0.032, now, 0.8);

          osc.connect(lp);
          lp.connect(g);
          g.connect(this.ctx.destination);
          osc.start();
          this.activeNodes.push({ node: osc, gain: g });
        });
      }
    }

    cycleMode() {
      const idx = SOUND_MODES.findIndex((m) => m.id === this.currentMode);
      const next = SOUND_MODES[(idx + 1) % SOUND_MODES.length];
      this.setMode(next.id);
      return next;
    }

    playCornerChime() {
      this.init();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = this.ctx.currentTime + idx * 0.11;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.0);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 1.05);
      });
    }

    // Lush, warm harmonic bell/marimba alarm melody
    playAlarmPhrase() {
      this.init();
      if (!this.ctx) return;

      // Uplifting Fmaj9 -> Cmaj9 harmonic arpeggio (Hz)
      const melody = [
        { freq: 349.23, time: 0.00, dur: 1.4 }, // F4
        { freq: 440.00, time: 0.14, dur: 1.4 }, // A4
        { freq: 523.25, time: 0.28, dur: 1.5 }, // C5
        { freq: 659.25, time: 0.42, dur: 1.6 }, // E5
        { freq: 783.99, time: 0.56, dur: 1.8 }, // G5
        { freq: 1046.50, time: 0.74, dur: 2.1 } // C6
      ];

      const now = this.ctx.currentTime;
      melody.forEach((note) => {
        const start = now + note.time;

        // Fundamental warm bell tone
        const osc1 = this.ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(note.freq, start);

        // Octave shimmer harmonic
        const osc2 = this.ctx.createOscillator();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(note.freq * 2, start);

        const g1 = this.ctx.createGain();
        g1.gain.setValueAtTime(0.0001, start);
        g1.gain.exponentialRampToValueAtTime(0.16, start + 0.025);
        g1.gain.exponentialRampToValueAtTime(0.0001, start + note.dur);

        const g2 = this.ctx.createGain();
        g2.gain.setValueAtTime(0.0001, start);
        g2.gain.exponentialRampToValueAtTime(0.035, start + 0.015);
        g2.gain.exponentialRampToValueAtTime(0.0001, start + note.dur * 0.45);

        osc1.connect(g1);
        osc2.connect(g2);
        g1.connect(this.ctx.destination);
        g2.connect(this.ctx.destination);

        osc1.start(start);
        osc2.start(start);
        osc1.stop(start + note.dur + 0.05);
        osc2.stop(start + note.dur + 0.05);
      });
    }

    startAlarmLoop() {
      this.stopAlarmLoop();
      this.playAlarmPhrase();
      this.alarmInterval = setInterval(() => {
        this.playAlarmPhrase();
      }, 2600);
    }

    stopAlarmLoop() {
      if (this.alarmInterval) {
        clearInterval(this.alarmInterval);
        this.alarmInterval = null;
      }
    }

    destroy() {
      this.stopAlarmLoop();
      this.stopCurrentAmbient();
      if (this.ctx) {
        try { this.ctx.close(); } catch (_) {}
        this.ctx = null;
      }
    }
  }

  function injectStyles() {
    if (document.getElementById('ss-app-styles')) return;
    const style = document.createElement('style');
    style.id = 'ss-app-styles';
    style.textContent = `
      html.ss-active-lock,
      body.ss-active-lock {
        overflow: hidden !important;
      }

      .ss-stage {
        position: fixed !important;
        inset: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        z-index: 99999 !important;
        margin: 0 !important;
        padding: 0 !important;
        border: none !important;
        border-radius: 0 !important;
        overflow: hidden !important;
        user-select: none;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
        color: #f8fafc !important;
        background: #000000 !important;
      }

      .ss-bg-layer {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 1;
      }

      .ss-crt-overlay {
        position: absolute;
        inset: 0;
        z-index: 8;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.35s ease;
        background:
          linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.32) 50%),
          linear-gradient(90deg, rgba(255, 0, 0, 0.03), rgba(0, 255, 0, 0.01), rgba(0, 0, 255, 0.03));
        background-size: 100% 3px, 6px 100%;
        box-shadow: inset 0 0 95px rgba(0, 0, 0, 0.78);
      }
      .ss-stage.crt-mode .ss-crt-overlay {
        opacity: 1;
      }

      .ss-corner-toast {
        position: absolute;
        top: 76px;
        left: 50%;
        transform: translateX(-50%) translateY(-16px);
        z-index: 25;
        background: linear-gradient(135deg, #f59e0b, #ec4899, #8b5cf6);
        color: #ffffff;
        font-weight: 900;
        font-size: 0.92rem;
        letter-spacing: 0.06em;
        padding: 10px 22px;
        border-radius: 999px;
        box-shadow: 0 10px 35px rgba(236, 72, 153, 0.55);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.3s ease, transform 0.3s ease;
      }
      .ss-corner-toast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }

      .ss-corner-controls {
        position: absolute;
        top: 18px;
        right: 20px;
        z-index: 30;
        display: flex;
        align-items: center;
        gap: 8px;
        transition: opacity 0.25s ease;
      }
      .ss-stage.hud-hidden .ss-corner-controls {
        opacity: 0.14;
      }
      .ss-stage.hud-hidden .ss-corner-controls:hover {
        opacity: 1;
      }

      .ss-ctrl-fab {
        background: rgba(10, 15, 28, 0.62) !important;
        backdrop-filter: blur(12px) !important;
        -webkit-backdrop-filter: blur(12px) !important;
        border: 1px solid rgba(255, 255, 255, 0.22) !important;
        color: #f8fafc !important;
        padding: 8px 14px !important;
        border-radius: 999px !important;
        font-size: 0.78rem !important;
        font-weight: 700 !important;
        cursor: pointer;
        transition: background 0.2s ease, transform 0.15s ease, border-color 0.2s ease;
      }
      .ss-ctrl-fab:hover {
        background: rgba(15, 23, 42, 0.92) !important;
        border-color: #38bdf8 !important;
        transform: translateY(-1px);
      }
      .ss-ctrl-fab.active {
        background: rgba(14, 165, 233, 0.35) !important;
        border-color: #38bdf8 !important;
      }

      .ss-hud {
        position: relative;
        z-index: 15;
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 18px 24px 20px;
        box-sizing: border-box;
        transition: opacity 0.3s ease, transform 0.3s ease;
        pointer-events: none;
      }
      .ss-hud * {
        pointer-events: auto;
      }
      .ss-stage.hud-hidden .ss-hud {
        opacity: 0;
        pointer-events: none;
        transform: scale(0.985);
      }
      .ss-stage.hud-hidden .ss-hud * {
        pointer-events: none;
      }

      .ss-top-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        padding-right: 360px;
      }
      .ss-glass-pill {
        background: rgba(10, 15, 28, 0.56) !important;
        backdrop-filter: blur(14px) !important;
        -webkit-backdrop-filter: blur(14px) !important;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
        border-radius: 999px !important;
        padding: 7px 14px !important;
        font-size: 0.78rem !important;
        font-weight: 700 !important;
        color: #f8fafc !important;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
      }
      .ss-bat-shell {
        width: 22px;
        height: 11px;
        border: 1.5px solid rgba(255, 255, 255, 0.85);
        border-radius: 3px;
        padding: 1.5px;
        position: relative;
        display: inline-flex;
        align-items: center;
      }
      .ss-bat-shell::after {
        content: '';
        position: absolute;
        right: -4px;
        width: 2px;
        height: 5px;
        background: rgba(255, 255, 255, 0.85);
        border-radius: 0 2px 2px 0;
      }
      .ss-bat-fill {
        height: 100%;
        background: #4ade80;
        border-radius: 1px;
        transition: width 0.4s ease, background 0.4s ease;
      }

      .ss-center {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 14px;
        margin: auto 0;
        transition: transform 2.5s ease-in-out, opacity 0.25s ease;
      }
      .ss-center.clock-hidden .ss-clock-card {
        display: none;
      }
      .ss-clock-card {
        background: rgba(8, 12, 24, 0.44) !important;
        backdrop-filter: blur(16px) !important;
        -webkit-backdrop-filter: blur(16px) !important;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
        border-radius: 26px !important;
        padding: 18px 40px !important;
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.42);
      }
      .ss-time {
        font-size: clamp(3rem, 7vw, 5.2rem);
        font-weight: 900;
        letter-spacing: -0.03em;
        line-height: 1;
        color: #ffffff !important;
        font-variant-numeric: tabular-nums;
        text-shadow: 0 4px 24px rgba(0, 0, 0, 0.55);
      }
      .ss-date {
        margin-top: 8px;
        font-size: 0.96rem;
        font-weight: 600;
        color: rgba(248, 250, 252, 0.92) !important;
        letter-spacing: 0.02em;
      }

      .ss-focus-card {
        background: rgba(8, 12, 24, 0.58) !important;
        backdrop-filter: blur(16px) !important;
        -webkit-backdrop-filter: blur(16px) !important;
        border: 1px solid rgba(255, 255, 255, 0.2) !important;
        border-radius: 18px !important;
        padding: 10px 18px !important;
        display: inline-flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
        gap: 10px;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
        transition: border-color 0.25s ease, box-shadow 0.25s ease;
      }
      .ss-focus-card.alarm-ringing {
        border-color: #f59e0b !important;
        box-shadow: 0 0 32px rgba(245, 158, 11, 0.65);
        animation: ss-pulse-ring 1s infinite alternate;
      }
      @keyframes ss-pulse-ring {
        from { transform: scale(1); }
        to { transform: scale(1.03); }
      }
      .ss-focus-label {
        font-size: 0.66rem;
        text-transform: uppercase;
        letter-spacing: 0.07em;
        font-weight: 800;
        color: #38bdf8 !important;
      }
      .ss-focus-clock {
        font-size: 1.45rem;
        font-weight: 900;
        color: #ffffff !important;
        font-variant-numeric: tabular-nums;
      }
      .ss-time-inputs {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        background: rgba(15, 23, 42, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.22);
        border-radius: 10px;
        padding: 3px 6px;
      }
      .ss-sec-input {
        width: 34px;
        background: transparent !important;
        border: none !important;
        color: #ffffff !important;
        font-size: 0.85rem !important;
        font-weight: 800 !important;
        text-align: center;
        font-variant-numeric: tabular-nums;
        outline: none;
        padding: 2px 0 !important;
      }
      .ss-sec-input::-webkit-inner-spin-button,
      .ss-sec-input::-webkit-outer-spin-button {
        -webkit-appearance: none;
        margin: 0;
      }
      .ss-mini-btn {
        background: rgba(255, 255, 255, 0.14) !important;
        border: 1px solid rgba(255, 255, 255, 0.24) !important;
        color: #ffffff !important;
        padding: 6px 11px !important;
        border-radius: 10px !important;
        font-size: 0.75rem !important;
        font-weight: 700 !important;
        cursor: pointer;
        transition: background 0.15s ease, transform 0.1s ease;
      }
      .ss-mini-btn:hover {
        background: rgba(255, 255, 255, 0.26) !important;
        transform: translateY(-1px);
      }
      .ss-mini-btn.primary {
        background: linear-gradient(135deg, #0ea5e9, #6366f1) !important;
        border: none !important;
      }
      .ss-mini-btn.alarm-stop {
        background: linear-gradient(135deg, #f59e0b, #ef4444) !important;
        border: none !important;
      }

      .ss-bottom-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }
      .ss-hint-bar {
        font-size: 0.72rem;
        color: rgba(241, 245, 249, 0.88);
        background: rgba(8, 12, 24, 0.58);
        border: 1px solid rgba(255, 255, 255, 0.14);
        padding: 4px 14px;
        border-radius: 999px;
        backdrop-filter: blur(10px);
      }
      .ss-bottom-bar {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px;
        max-width: 1320px;
      }
      .ss-bg-btn {
        background: rgba(10, 15, 28, 0.68) !important;
        backdrop-filter: blur(12px) !important;
        -webkit-backdrop-filter: blur(12px) !important;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
        color: #e2e8f0 !important;
        padding: 6px 11px !important;
        border-radius: 999px !important;
        font-size: 0.73rem !important;
        font-weight: 700 !important;
        cursor: pointer;
        transition: all 0.15s ease;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .ss-bg-btn:hover {
        border-color: #38bdf8 !important;
        color: #ffffff !important;
        transform: translateY(-1px);
      }
      .ss-bg-btn.active {
        background: linear-gradient(135deg, #0ea5e9, #6366f1) !important;
        border-color: transparent !important;
        color: #ffffff !important;
        box-shadow: 0 4px 18px rgba(14, 165, 233, 0.48);
      }
      .ss-era-tag {
        font-size: 0.58rem;
        opacity: 0.75;
        font-weight: 600;
        background: rgba(0, 0, 0, 0.3);
        padding: 1px 5px;
        border-radius: 999px;
      }
    `;
    document.head.appendChild(style);
  }

  let activeCleanup = null;

  window.ScreenSaverApp = {
    open(bgId) {
      if (typeof activeCleanup === 'function') {
        activeCleanup();
        activeCleanup = null;
      }

      injectStyles();
      document.documentElement.classList.add('ss-active-lock');
      document.body.classList.add('ss-active-lock');

      const audioEngine = new AmbientAudioEngine();
      const overlayHost = document.createElement('div');
      overlayHost.id = 'ss-fullscreen-host';
      document.body.appendChild(overlayHost);

      const legacyMap = {
        windows: 'flying-windows',
        mac: 'toasters'
      };
      let currentBg = legacyMap[bgId] || bgId || 'bliss';
      let hudHidden = false;
      let crtEnabled = false;
      let speedMultiplier = 1.0;
      let animFrameId = null;

      const pointer = { x: 0, y: 0, active: false };
      let focusDuration = 25 * 60;
      let focusSeconds = focusDuration;
      let focusRunning = false;
      let alarmRinging = false;

      let jumpNycStage = null;

      overlayHost.innerHTML = `
        <div class="ss-stage" id="ss-stage">
          <div class="ss-bg-layer" id="ss-bg-layer"></div>
          <div class="ss-crt-overlay"></div>
          <div class="ss-corner-toast" id="ss-corner-toast">🎉 EXACT CORNER HIT!</div>

          <div class="ss-corner-controls">
            <button type="button" class="ss-ctrl-fab" id="ss-crt-btn" title="Toggle Retro CRT Scanlines (C)">
              📺 CRT
            </button>
            <button type="button" class="ss-ctrl-fab" id="ss-audio-btn" title="Cycle Ambient Sounds: Cabin Hum, Rain, Ocean, Fireplace, Space (M)">
              🔇 Sound: Off
            </button>
            <button type="button" class="ss-ctrl-fab" id="ss-toggle-hud-btn" title="Hide or Show HUD (H)">
              🙈 Hide HUD
            </button>
            <button type="button" class="ss-ctrl-fab" id="ss-exit-btn" title="Exit Screen Saver (Esc)">
              ✕ Exit
            </button>
          </div>

          <div class="ss-hud" id="ss-hud">
            <div class="ss-top-bar">
              <div class="ss-glass-pill" id="ss-battery-pill">
                <span class="ss-bat-shell"><span class="ss-bat-fill" id="ss-bat-fill" style="width:100%;"></span></span>
                <span id="ss-bat-text">Battery --%</span>
              </div>
              <button type="button" class="ss-glass-pill" id="ss-fullscreen-btn" style="cursor:pointer;">
                ⛶ Fullscreen
              </button>
              <button type="button" class="ss-glass-pill" id="ss-speed-btn" style="cursor:pointer;" title="Click or Scroll Wheel to adjust speed">
                ⚡ Speed: 1.0x
              </button>
              <button type="button" class="ss-glass-pill" id="ss-nyc-stage-pill" style="cursor:pointer; display:none; border-color:#facc15 !important;" title="Click to switch NYC vehicle now">
                🚕 NYC Leg 1/6: Yellow Cab (1:30)
              </button>
            </div>

            <div class="ss-center" id="ss-center-box">
              <div class="ss-clock-card">
                <div class="ss-time" id="ss-time-text">12:00:00</div>
                <div class="ss-date" id="ss-date-text">Loading date...</div>
              </div>

              <div class="ss-focus-card" id="ss-focus-card">
                <div>
                  <div class="ss-focus-label" id="ss-focus-label">Alarm / Timer</div>
                  <div class="ss-focus-clock" id="ss-focus-text">25:00</div>
                </div>
                <div class="ss-time-inputs" title="Set exact Minutes and Seconds">
                  <input type="number" id="ss-min-input" class="ss-sec-input" min="0" max="999" value="25" aria-label="Minutes" />
                  <span style="font-weight:900; opacity:0.65;">:</span>
                  <input type="number" id="ss-sec-input" class="ss-sec-input" min="0" max="59" value="00" aria-label="Seconds" />
                  <button type="button" class="ss-mini-btn" id="ss-set-exact-btn" style="padding:3px 8px !important;">Set</button>
                </div>
                <button type="button" class="ss-mini-btn primary" id="ss-focus-start">Start</button>
                <button type="button" class="ss-mini-btn" id="ss-focus-preset" title="Cycle 15m / 25m / 45m">25m</button>
                <button type="button" class="ss-mini-btn" id="ss-focus-reset">Reset</button>
              </div>
            </div>

            <div class="ss-bottom-wrap">
              <div class="ss-hint-bar" id="ss-mode-hint">
                Windows XP Bliss • Photo-realistic Sonoma hillside, soft cumulus clouds & gentle breeze
              </div>
              <div class="ss-bottom-bar" id="ss-bg-bar">
                ${BACKGROUNDS.map((b, idx) => `
                  <button type="button" class="ss-bg-btn ${b.id === currentBg ? 'active' : ''}" data-ss-bg="${b.id}" title="${idx < 9 ? 'Press ' + (idx + 1) : ''}">
                    <span>${b.name}</span>
                    <span class="ss-era-tag">${b.era}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      const stageEl = overlayHost.querySelector('#ss-stage');
      const bgLayerEl = overlayHost.querySelector('#ss-bg-layer');
      const toggleHudBtn = overlayHost.querySelector('#ss-toggle-hud-btn');
      const crtBtn = overlayHost.querySelector('#ss-crt-btn');
      const audioBtn = overlayHost.querySelector('#ss-audio-btn');
      const speedBtn = overlayHost.querySelector('#ss-speed-btn');
      const nycStagePill = overlayHost.querySelector('#ss-nyc-stage-pill');
      const hintBarEl = overlayHost.querySelector('#ss-mode-hint');
      const cornerToastEl = overlayHost.querySelector('#ss-corner-toast');
      const centerBoxEl = overlayHost.querySelector('#ss-center-box');
      const timeTextEl = overlayHost.querySelector('#ss-time-text');
      const dateTextEl = overlayHost.querySelector('#ss-date-text');
      const batFillEl = overlayHost.querySelector('#ss-bat-fill');
      const batTextEl = overlayHost.querySelector('#ss-bat-text');

      const focusCardEl = overlayHost.querySelector('#ss-focus-card');
      const focusLabelEl = overlayHost.querySelector('#ss-focus-label');
      const focusTextEl = overlayHost.querySelector('#ss-focus-text');
      const minInputEl = overlayHost.querySelector('#ss-min-input');
      const secInputEl = overlayHost.querySelector('#ss-sec-input');
      const setExactBtn = overlayHost.querySelector('#ss-set-exact-btn');
      const focusStartBtn = overlayHost.querySelector('#ss-focus-start');
      const focusPresetBtn = overlayHost.querySelector('#ss-focus-preset');

      const MODE_HINTS = {
        'bliss': 'Windows XP Bliss • Photo-realistic Sonoma Valley hill, soft organic cumulus & cirrus clouds, and gentle sunlit grass',
        'nyc-transit': '2D NYC Transit Side-Scroller • Auto-cycles every 90s: Taxi → Bus → Subway → Ferry → Plane → Landing → Taxi (Click top pill to switch)',
        'sonoma-aerial': 'Sonoma Aerial • Modern Apple TV / macOS-style slow-motion 4K golden-hour coastal & valley flyover',
        'flip-clock': 'Fliqlo Flip Clock • Modern minimalist mechanical split-flap clock with subtle reflection & burn-in shift',
        'flying-windows': 'Windows 95/98 Flying Windows • Authentic 4-pane 3D perspective flags • Move mouse to steer',
        'pipes': 'Windows NT/XP 3D Pipes • Real-time 3D isometric pipe lattice with ball joints & rare Utah Teapots',
        'maze': 'Windows 95 / NT 4.0 3D Maze • First-person raycasted brick corridor explorer with floating 3D objects',
        'bubbles': 'Windows Vista / 7 Bubbles • Iridescent thin-film soap bubbles with realistic elastic collisions',
        'ribbons': 'Windows Vista / 7 Ribbons • Flowing luminous 3D silk ribbons weaving across deep space',
        'beziers': 'Windows 95 - XP Curves & Colors • Smoothly morphing cubic Bezier splines with echo trails',
        'flowerbox': 'Windows 95 / 98 3D Flower Box • Rotating 3D polyhedron morphing between cube, star-flower & sphere',
        'mystify': 'Windows 3.1 / XP Mystify Your Mind • Dual color-shifting bouncing wireframe polygons',
        'starfield': 'Windows 95 Starfield Simulation • Velocity star-streaks • Move mouse to steer & scroll for warp',
        'toasters': 'Mac OS After Dark (1989) • Flapping winged toasters & golden toast • Scroll wheel to adjust toast darkness',
        'dvd': 'Classic Bouncing DVD Logo • Shifts color on every wall bounce • Watch for the rare exact corner hit!',
        'aurora': 'Arctic Aurora Borealis • Shimmering vertical magnetic light curtains reflected over an alpine lake',
        'matrix': '1999 Digital Rain • White-hot leading glyphs, cascading Katakana & random stream mutations'
      };

      function stopCanvasAnim() {
        if (animFrameId !== null) {
          cancelAnimationFrame(animFrameId);
          animFrameId = null;
        }
      }

      function triggerCornerCelebration(count) {
        cornerToastEl.textContent = `🎉 EXACT CORNER HIT! (#${count})`;
        cornerToastEl.classList.add('show');
        audioEngine.playCornerChime();
        setTimeout(() => {
          cornerToastEl.classList.remove('show');
        }, 3200);
      }

      function startCanvasBackground(mode) {
        stopCanvasAnim();
        jumpNycStage = null;
        nycStagePill.style.display = mode === 'nyc-transit' ? 'inline-flex' : 'none';
        centerBoxEl.classList.toggle('clock-hidden', mode === 'flip-clock');

        bgLayerEl.innerHTML = `<canvas id="ss-canvas" style="width:100%; height:100%; display:block;"></canvas>`;
        const canvas = bgLayerEl.querySelector('#ss-canvas');
        const ctx = canvas.getContext('2d');

        function resize() {
          if (!canvas) return;
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
        }
        resize();

        // =========================================================================
        // 1. PHOTO-REALISTIC WINDOWS XP "BLISS"
        // =========================================================================
        if (mode === 'bliss') {
          let t = 0;

          function buildSoftCloudSprite(w, h, puffs) {
            const off = document.createElement('canvas');
            off.width = w;
            off.height = h;
            const octx = off.getContext('2d');

            octx.save();
            octx.filter = 'blur(14px)';
            octx.fillStyle = 'rgba(135, 175, 232, 0.55)';
            for (const [px, py, rx, ry] of puffs) {
              octx.beginPath();
              octx.ellipse(px, py + ry * 0.25, rx * 0.96, ry * 0.85, 0, 0, Math.PI * 2);
              octx.fill();
            }
            octx.restore();

            octx.save();
            octx.filter = 'blur(10px)';
            octx.fillStyle = 'rgba(255, 255, 255, 0.92)';
            for (const [px, py, rx, ry] of puffs) {
              octx.beginPath();
              octx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
              octx.fill();
            }
            octx.restore();

            octx.save();
            octx.filter = 'blur(5px)';
            octx.fillStyle = 'rgba(255, 255, 255, 0.78)';
            for (const [px, py, rx, ry] of puffs) {
              octx.beginPath();
              octx.ellipse(px - rx * 0.08, py - ry * 0.14, rx * 0.68, ry * 0.62, 0, 0, Math.PI * 2);
              octx.fill();
            }
            octx.restore();

            return off;
          }

          function buildCirrusSprite(w, h) {
            const off = document.createElement('canvas');
            off.width = w;
            off.height = h;
            const octx = off.getContext('2d');
            octx.filter = 'blur(12px)';
            for (let i = 0; i < 18; i++) {
              const u = i / 18;
              const cx = w * (0.25 + u * 0.48) + Math.sin(i * 1.7) * 28;
              const cy = h * (0.12 + u * 0.76);
              const grad = octx.createRadialGradient(cx, cy, 2, cx, cy, 65);
              grad.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
              grad.addColorStop(0.5, 'rgba(240, 248, 255, 0.14)');
              grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
              octx.fillStyle = grad;
              octx.beginPath();
              octx.ellipse(cx, cy, 85, 22, 0.55, 0, Math.PI * 2);
              octx.fill();
            }
            return off;
          }

          const grassPatternCanvas = document.createElement('canvas');
          grassPatternCanvas.width = 160;
          grassPatternCanvas.height = 160;
          const gctx = grassPatternCanvas.getContext('2d');
          for (let y = 0; y < 160; y += 2) {
            for (let x = 0; x < 160; x += 2) {
              const n = Math.sin(x * 0.27 + y * 0.13) * Math.cos(y * 0.31 - x * 0.19);
              gctx.fillStyle = n > 0 ? 'rgba(215, 255, 130, 0.055)' : 'rgba(25, 65, 8, 0.065)';
              gctx.fillRect(x, y, 2, 2);
            }
          }
          const grassPattern = ctx.createPattern(grassPatternCanvas, 'repeat');

          const cirrusSprite = buildCirrusSprite(520, 340);
          const cloudLayers = [
            {
              x: 0.06, y: 0.02, speed: 0.00008, scale: 0.95,
              sprite: buildSoftCloudSprite(320, 140, [[80, 65, 55, 26], [135, 55, 68, 34], [195, 68, 58, 28], [245, 76, 42, 20]])
            },
            {
              x: 0.22, y: 0.20, speed: 0.00011, scale: 0.85,
              sprite: buildSoftCloudSprite(240, 110, [[75, 56, 36, 18], [115, 48, 45, 22], [158, 58, 34, 16]])
            },
            {
              x: 0.47, y: 0.31, speed: 0.00014, scale: 1.0,
              sprite: buildSoftCloudSprite(340, 140, [[75, 72, 46, 24], [128, 58, 62, 34], [185, 66, 54, 28], [245, 76, 44, 20]])
            },
            {
              x: 0.68, y: 0.28, speed: 0.00015, scale: 1.1,
              sprite: buildSoftCloudSprite(380, 160, [[85, 84, 52, 26], [145, 64, 74, 42], [212, 72, 66, 36], [275, 88, 48, 22]])
            },
            {
              x: 0.85, y: 0.08, speed: 0.00010, scale: 1.05,
              sprite: buildSoftCloudSprite(360, 160, [[80, 82, 54, 28], [148, 62, 76, 42], [216, 72, 66, 34], [278, 86, 50, 24]])
            }
          ];

          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width;
            const h = canvas.height;
            t += 0.014 * speedMultiplier;

            const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
            sky.addColorStop(0.0, '#1349b8');
            sky.addColorStop(0.32, '#2364d8');
            sky.addColorStop(0.68, '#4e8ee9');
            sky.addColorStop(1.0, '#9ac8fa');
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, w, h);

            const cirrusX = w * 0.36 + Math.sin(t * 0.12) * 18;
            ctx.drawImage(cirrusSprite, cirrusX, h * 0.01, w * 0.34, h * 0.36);

            for (const cl of cloudLayers) {
              cl.x += cl.speed * speedMultiplier;
              if (cl.x > 1.15) cl.x = -0.22;
              const drawW = cl.sprite.width * (w / 1440) * cl.scale;
              const drawH = cl.sprite.height * (w / 1440) * cl.scale;
              ctx.drawImage(cl.sprite, cl.x * w - drawW * 0.3, cl.y * h, drawW, drawH);
            }

            const ridgeGrad = ctx.createLinearGradient(0, h * 0.53, 0, h * 0.66);
            ridgeGrad.addColorStop(0, '#5a7ca8');
            ridgeGrad.addColorStop(1, '#3b5882');
            ctx.fillStyle = ridgeGrad;
            ctx.beginPath();
            ctx.moveTo(w * 0.72, h * 0.59);
            ctx.quadraticCurveTo(w * 0.84, h * 0.545, w * 0.93, h * 0.56);
            ctx.quadraticCurveTo(w * 0.97, h * 0.552, w, h * 0.565);
            ctx.lineTo(w, h * 0.68);
            ctx.lineTo(w * 0.72, h * 0.68);
            ctx.closePath();
            ctx.fill();

            const hillPath = new Path2D();
            hillPath.moveTo(0, h * 0.565);
            hillPath.bezierCurveTo(w * 0.14, h * 0.505, w * 0.30, h * 0.51, w * 0.56, h * 0.585);
            hillPath.bezierCurveTo(w * 0.76, h * 0.642, w * 0.90, h * 0.675, w, h * 0.685);
            hillPath.lineTo(w, h * 0.84);
            hillPath.lineTo(0, h * 0.84);
            hillPath.closePath();

            const hillGrad = ctx.createLinearGradient(w * 0.16, h * 0.50, w * 0.72, h * 0.83);
            hillGrad.addColorStop(0.0, '#91db37');
            hillGrad.addColorStop(0.26, '#6ebd23');
            hillGrad.addColorStop(0.62, '#4c9215');
            hillGrad.addColorStop(1.0, '#336b0d');
            ctx.fillStyle = hillGrad;
            ctx.fill(hillPath);

            if (grassPattern) {
              ctx.save();
              ctx.clip(hillPath);
              ctx.translate(Math.sin(t * 0.9) * 4, 0);
              ctx.fillStyle = grassPattern;
              ctx.fillRect(-10, h * 0.48, w + 20, h * 0.4);

              const sunBandX = w * (0.26 + Math.sin(t * 0.35) * 0.04);
              const sunSpot = ctx.createRadialGradient(sunBandX, h * 0.57, 20, sunBandX, h * 0.57, w * 0.35);
              sunSpot.addColorStop(0, 'rgba(217, 255, 128, 0.18)');
              sunSpot.addColorStop(1, 'rgba(217, 255, 128, 0)');
              ctx.fillStyle = sunSpot;
              ctx.fillRect(0, h * 0.48, w, h * 0.38);
              ctx.restore();
            }

            const furrowGrad = ctx.createLinearGradient(0, h * 0.77, 0, h * 0.83);
            furrowGrad.addColorStop(0, '#366611');
            furrowGrad.addColorStop(0.45, '#1d3608');
            furrowGrad.addColorStop(1, '#3b7012');
            ctx.fillStyle = furrowGrad;
            ctx.beginPath();
            ctx.moveTo(0, h * 0.805);
            ctx.quadraticCurveTo(w * 0.45, h * 0.792, w, h * 0.772);
            ctx.lineTo(w, h * 0.806);
            ctx.quadraticCurveTo(w * 0.45, h * 0.822, 0, h * 0.834);
            ctx.closePath();
            ctx.fill();

            const fgMeadow = ctx.createLinearGradient(0, h * 0.80, 0, h);
            fgMeadow.addColorStop(0, '#529619');
            fgMeadow.addColorStop(0.5, '#437e13');
            fgMeadow.addColorStop(1, '#2f5d0b');
            ctx.fillStyle = fgMeadow;
            ctx.beginPath();
            ctx.moveTo(0, h * 0.828);
            ctx.quadraticCurveTo(w * 0.45, h * 0.815, w, h * 0.798);
            ctx.lineTo(w, h);
            ctx.lineTo(0, h);
            ctx.closePath();
            ctx.fill();

            if (grassPattern) {
              ctx.fillStyle = grassPattern;
              ctx.fillRect(0, h * 0.79, w, h * 0.21);
            }

            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 2. 2D SIDE-SCROLLING NEW YORK CITY TRANSIT ODYSSEY
        // =========================================================================
        else if (mode === 'nyc-transit') {
          const STAGES = [
            { id: 'taxi', icon: '🚕', label: 'Yellow Cab • Midtown Ave', duration: 90 },
            { id: 'bus', icon: '🚌', label: 'MTA Bus • 5th Avenue', duration: 90 },
            { id: 'subway', icon: '🚇', label: 'NYC Subway • Express Line', duration: 90 },
            { id: 'boat', icon: '⛴️', label: 'Hudson Ferry • NY Harbor', duration: 90 },
            { id: 'plane', icon: '✈️', label: 'Airliner • Over NYC Coast', duration: 90 },
            { id: 'landing', icon: '🛬', label: 'JFK Landing • Final Approach', duration: 45 }
          ];

          let stageIdx = 0;
          let stageElapsed = 0;
          let lastFrameTime = performance.now();
          let scrollX = 0;

          jumpNycStage = () => {
            stageIdx = (stageIdx + 1) % STAGES.length;
            stageElapsed = 0;
          };

          const farSkyline = Array.from({ length: 24 }, (_, i) => ({
            w: 75 + ((i * 29) % 55),
            h: 190 + ((i * 83) % 240),
            spire: i % 4 === 0,
            empire: i === 7
          }));

          const midBuildings = Array.from({ length: 20 }, (_, i) => ({
            w: 110 + ((i * 37) % 65),
            h: 150 + ((i * 61) % 195),
            color: i % 3 === 0 ? '#1e293b' : i % 3 === 1 ? '#273549' : '#312e43',
            awning: i % 2 === 0 ? '#dc2626' : '#0284c7'
          }));

          function drawScrollingManhattan(w, groundY, dist) {
            const sky = ctx.createLinearGradient(0, 0, 0, groundY);
            sky.addColorStop(0.0, '#091124');
            sky.addColorStop(0.45, '#1e3a8a');
            sky.addColorStop(0.82, '#db6b48');
            sky.addColorStop(1.0, '#fcd34d');
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, w, groundY);

            const farSpan = farSkyline.reduce((acc, b) => acc + b.w + 14, 0);
            let cursorFar = -((dist * 0.18) % farSpan);
            while (cursorFar < w + 160) {
              for (const b of farSkyline) {
                const bx = cursorFar;
                const by = groundY - b.h;
                if (bx + b.w > -40 && bx < w + 40) {
                  ctx.fillStyle = '#13203c';
                  ctx.fillRect(bx, by, b.w, b.h);
                  if (b.empire) {
                    ctx.fillRect(bx + b.w * 0.2, by - 36, b.w * 0.6, 36);
                    ctx.fillRect(bx + b.w * 0.47, by - 88, 5, 52);
                  } else if (b.spire) {
                    ctx.fillRect(bx + b.w * 0.48, by - 45, 3, 45);
                  }
                  ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
                  for (let wy = by + 16; wy < groundY - 24; wy += 16) {
                    for (let wx = bx + 10; wx < bx + b.w - 10; wx += 14) {
                      if ((wx + wy) % 5 !== 0) ctx.fillRect(wx, wy, 5, 7);
                    }
                  }
                }
                cursorFar += b.w + 14;
              }
            }

            const midSpan = midBuildings.reduce((acc, b) => acc + b.w + 18, 0);
            let cursorMid = -((dist * 0.55) % midSpan);
            while (cursorMid < w + 200) {
              for (const b of midBuildings) {
                const bx = cursorMid;
                const by = groundY - b.h;
                if (bx + b.w > -40 && bx < w + 40) {
                  ctx.fillStyle = b.color;
                  ctx.fillRect(bx, by, b.w, b.h);

                  ctx.fillStyle = 'rgba(253, 224, 71, 0.58)';
                  for (let wy = by + 18; wy < groundY - 46; wy += 24) {
                    for (let wx = bx + 14; wx < bx + b.w - 18; wx += 22) {
                      if ((wx + wy) % 3 !== 0) ctx.fillRect(wx, wy, 11, 14);
                    }
                  }

                  ctx.fillStyle = 'rgba(254, 243, 199, 0.82)';
                  ctx.fillRect(bx + 10, groundY - 30, b.w - 20, 24);
                  ctx.fillStyle = b.awning;
                  ctx.fillRect(bx + 6, groundY - 34, b.w - 12, 7);
                }
                cursorMid += b.w + 18;
              }
            }

            ctx.fillStyle = '#475569';
            ctx.fillRect(0, groundY, w, 18);

            const propSpacing = 260;
            const propOffset = (dist * 1.15) % propSpacing;
            for (let px = -propOffset; px < w + propSpacing; px += propSpacing) {
              ctx.strokeStyle = '#064e3b';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(px, groundY + 4);
              ctx.lineTo(px, groundY - 92);
              ctx.quadraticCurveTo(px, groundY - 104, px + 16, groundY - 104);
              ctx.stroke();

              ctx.fillStyle = '#fef08a';
              ctx.shadowColor = '#facc15';
              ctx.shadowBlur = 14;
              ctx.beginPath();
              ctx.arc(px + 18, groundY - 100, 6, 0, Math.PI * 2);
              ctx.fill();
              ctx.shadowBlur = 0;

              ctx.fillStyle = '#451a03';
              ctx.fillRect(px + 125, groundY - 34, 6, 38);
              ctx.fillStyle = '#15803d';
              ctx.beginPath();
              ctx.arc(px + 128, groundY - 46, 22, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          function drawSpinningWheel(cx, cy, r, spinAngle) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
            ctx.fill();

            ctx.rotate(spinAngle);
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-r * 0.5, 0); ctx.lineTo(r * 0.5, 0);
            ctx.moveTo(0, -r * 0.5); ctx.lineTo(0, r * 0.5);
            ctx.stroke();
            ctx.restore();
          }

          const loop = (now) => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width;
            const h = canvas.height;

            const dt = Math.min(0.1, (now - lastFrameTime) / 1000) * speedMultiplier;
            lastFrameTime = now;
            stageElapsed += dt;

            if (stageElapsed >= STAGES[stageIdx].duration) {
              stageIdx = (stageIdx + 1) % STAGES.length;
              stageElapsed = 0;
            }

            const active = STAGES[stageIdx];
            const remaining = Math.max(0, Math.ceil(active.duration - stageElapsed));
            const remM = Math.floor(remaining / 60);
            const remS = String(remaining % 60).padStart(2, '0');
            nycStagePill.textContent = `${active.icon} Leg ${stageIdx + 1}/6: ${active.label} (${remM}:${remS}) ↻`;

            scrollX += dt * 230;
            const wheelRot = scrollX * 0.06;

            if (active.id === 'taxi') {
              const roadY = h * 0.78;
              drawScrollingManhattan(w, roadY, scrollX);

              ctx.fillStyle = '#1e293b';
              ctx.fillRect(0, roadY + 18, w, h - roadY);

              ctx.fillStyle = '#facc15';
              const dashOffset = (scrollX * 1.4) % 90;
              for (let lx = -dashOffset; lx < w + 90; lx += 90) {
                ctx.fillRect(lx, roadY + 62, 46, 5);
              }

              const carX = w * 0.28;
              const bounce = Math.sin(scrollX * 0.09) * 2;
              const carY = roadY + 34 + bounce;

              ctx.save();
              ctx.translate(carX, carY);

              const beam = ctx.createLinearGradient(115, -14, 290, 10);
              beam.addColorStop(0, 'rgba(254, 249, 195, 0.45)');
              beam.addColorStop(1, 'rgba(254, 249, 195, 0)');
              ctx.fillStyle = beam;
              ctx.beginPath();
              ctx.moveTo(112, -20);
              ctx.lineTo(295, -42);
              ctx.lineTo(295, 22);
              ctx.lineTo(112, -10);
              ctx.closePath();
              ctx.fill();

              ctx.fillStyle = '#facc15';
              ctx.beginPath();
              ctx.roundRect(-110, -34, 225, 34, [10, 14, 4, 4]);
              ctx.fill();

              ctx.beginPath();
              ctx.moveTo(-74, -34);
              ctx.lineTo(-48, -64);
              ctx.lineTo(38, -64);
              ctx.lineTo(68, -34);
              ctx.closePath();
              ctx.fill();

              ctx.fillStyle = '#bae6fd';
              ctx.beginPath();
              ctx.moveTo(-64, -36);
              ctx.lineTo(-44, -58);
              ctx.lineTo(-6, -58);
              ctx.lineTo(-6, -36);
              ctx.closePath();
              ctx.fill();

              ctx.beginPath();
              ctx.moveTo(2, -58);
              ctx.lineTo(34, -58);
              ctx.lineTo(56, -36);
              ctx.lineTo(2, -36);
              ctx.closePath();
              ctx.fill();

              for (let c = 0; c < 14; c++) {
                ctx.fillStyle = c % 2 === 0 ? '#111827' : '#ffffff';
                ctx.fillRect(-78 + c * 11, -21, 11, 7);
              }

              ctx.fillStyle = '#fef08a';
              ctx.shadowColor = '#facc15';
              ctx.shadowBlur = 12;
              ctx.fillRect(-16, -73, 26, 9);
              ctx.shadowBlur = 0;

              drawSpinningWheel(-64, 2, 18, wheelRot);
              drawSpinningWheel(66, 2, 18, wheelRot);
              ctx.restore();
            } else if (active.id === 'bus') {
              const roadY = h * 0.78;
              drawScrollingManhattan(w, roadY, scrollX * 0.9);

              ctx.fillStyle = '#1e293b';
              ctx.fillRect(0, roadY + 18, w, h - roadY);

              ctx.fillStyle = '#facc15';
              const dashOffset = (scrollX * 1.25) % 90;
              for (let lx = -dashOffset; lx < w + 90; lx += 90) {
                ctx.fillRect(lx, roadY + 62, 46, 5);
              }

              const busX = w * 0.30;
              const bounce = Math.sin(scrollX * 0.07) * 1.8;
              const busY = roadY + 34 + bounce;

              ctx.save();
              ctx.translate(busX, busY);

              ctx.fillStyle = '#f8fafc';
              ctx.beginPath();
              ctx.roundRect(-185, -92, 370, 92, [12, 16, 4, 4]);
              ctx.fill();

              ctx.fillStyle = '#1d4ed8';
              ctx.fillRect(-185, -34, 370, 26);

              ctx.fillStyle = '#090d16';
              ctx.fillRect(110, -84, 68, 16);
              ctx.fillStyle = '#fb923c';
              ctx.font = 'bold 10px monospace';
              ctx.fillText('M5 5TH AV', 115, -72);

              ctx.fillStyle = '#38bdf8';
              for (let wx = -168; wx <= 95; wx += 44) {
                ctx.fillRect(wx, -78, 36, 34);
              }
              ctx.fillRect(142, -78, 38, 42);

              drawSpinningWheel(-118, 2, 21, wheelRot * 0.85);
              drawSpinningWheel(116, 2, 21, wheelRot * 0.85);
              ctx.restore();
            } else if (active.id === 'subway') {
              const trackY = h * 0.78;
              ctx.fillStyle = '#090d16';
              ctx.fillRect(0, 0, w, h);

              ctx.fillStyle = '#cbd5e1';
              ctx.fillRect(0, h * 0.24, w, trackY - h * 0.24);
              ctx.fillStyle = '#1d4ed8';
              ctx.fillRect(0, h * 0.30, w, 18);

              const colSpacing = 220;
              const colOffset = (scrollX * 1.65) % colSpacing;
              for (let cx = -colOffset; cx < w + colSpacing; cx += colSpacing) {
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(cx, h * 0.16, 22, trackY - h * 0.16);

                ctx.fillStyle = '#000000';
                ctx.fillRect(cx + 55, h * 0.36, 115, 26);
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(cx + 55, h * 0.36, 115, 26);
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 11px Helvetica, Arial, sans-serif';
                ctx.fillText('42 ST - TIMES SQ', cx + 63, h * 0.36 + 17);
              }

              ctx.fillStyle = '#1e293b';
              ctx.fillRect(0, trackY, w, h - trackY);
              ctx.fillStyle = '#94a3b8';
              ctx.fillRect(0, trackY + 6, w, 5);

              const trainX = w * 0.32;
              const rattle = Math.sin(scrollX * 0.22) * 1.4;
              const trainY = trackY + 4 + rattle;

              ctx.save();
              ctx.translate(trainX, trainY);

              const steel = ctx.createLinearGradient(0, -96, 0, 0);
              steel.addColorStop(0, '#f1f5f9');
              steel.addColorStop(0.5, '#94a3b8');
              steel.addColorStop(1, '#64748b');
              ctx.fillStyle = steel;
              ctx.beginPath();
              ctx.roundRect(-220, -96, 440, 90, [10, 10, 2, 2]);
              ctx.fill();

              ctx.fillStyle = '#2563eb';
              ctx.fillRect(-220, -36, 440, 10);

              for (let sx = -195; sx <= 165; sx += 72) {
                ctx.fillStyle = '#fef08a';
                ctx.fillRect(sx, -78, 34, 32);
                ctx.fillStyle = '#475569';
                ctx.fillRect(sx + 40, -82, 26, 74);
                ctx.fillStyle = '#bae6fd';
                ctx.fillRect(sx + 43, -76, 8, 28);
                ctx.fillRect(sx + 55, -76, 8, 28);
              }

              ctx.fillStyle = '#2563eb';
              ctx.beginPath();
              ctx.arc(198, -62, 13, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.font = '900 14px sans-serif';
              ctx.fillText('A', 193, -57);

              drawSpinningWheel(-165, 0, 11, wheelRot * 1.4);
              drawSpinningWheel(-135, 0, 11, wheelRot * 1.4);
              drawSpinningWheel(135, 0, 11, wheelRot * 1.4);
              drawSpinningWheel(165, 0, 11, wheelRot * 1.4);
              ctx.restore();
            } else if (active.id === 'boat') {
              const waterY = h * 0.72;
              const sky = ctx.createLinearGradient(0, 0, 0, waterY);
              sky.addColorStop(0, '#0369a1');
              sky.addColorStop(0.6, '#7dd3fc');
              sky.addColorStop(1, '#fef3c7');
              ctx.fillStyle = sky;
              ctx.fillRect(0, 0, w, waterY);

              const harborSpan = 1600;
              const hOff = (scrollX * 0.28) % harborSpan;
              for (let base = -hOff; base < w + harborSpan; base += harborSpan) {
                ctx.fillStyle = '#334155';
                for (let b = 0; b < 10; b++) {
                  const bh = 80 + ((b * 47) % 130);
                  ctx.fillRect(base + 80 + b * 48, waterY - bh, 38, bh);
                }
                ctx.fillRect(base + 140, waterY - 255, 44, 255);
                ctx.fillRect(base + 160, waterY - 305, 4, 50);

                const lx = base + 820;
                ctx.fillStyle = '#0f766e';
                ctx.fillRect(lx - 22, waterY - 48, 44, 48);
                ctx.beginPath();
                ctx.moveTo(lx - 12, waterY - 48);
                ctx.lineTo(lx - 7, waterY - 108);
                ctx.lineTo(lx + 7, waterY - 108);
                ctx.lineTo(lx + 12, waterY - 48);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = '#0f766e';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(lx + 5, waterY - 100);
                ctx.lineTo(lx + 18, waterY - 126);
                ctx.stroke();
                ctx.fillStyle = '#facc15';
                ctx.beginPath();
                ctx.arc(lx + 18, waterY - 130, 5, 0, Math.PI * 2);
                ctx.fill();
              }

              const sea = ctx.createLinearGradient(0, waterY, 0, h);
              sea.addColorStop(0, '#0284c7');
              sea.addColorStop(1, '#082f49');
              ctx.fillStyle = sea;
              ctx.fillRect(0, waterY, w, h - waterY);

              const boatX = w * 0.34;
              const bobY = Math.sin(scrollX * 0.04) * 5;
              const pitch = Math.cos(scrollX * 0.04) * 0.025;

              ctx.save();
              ctx.translate(boatX, waterY + 6 + bobY);
              ctx.rotate(pitch);

              ctx.fillStyle = '#ea580c';
              ctx.beginPath();
              ctx.moveTo(-175, -18);
              ctx.lineTo(185, -18);
              ctx.lineTo(155, 18);
              ctx.lineTo(-155, 18);
              ctx.closePath();
              ctx.fill();

              ctx.fillStyle = '#f8fafc';
              ctx.fillRect(-135, -48, 270, 30);
              ctx.fillRect(-105, -72, 210, 24);
              ctx.fillRect(-45, -92, 90, 20);
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(-12, -114, 24, 22);
              ctx.fillStyle = '#ea580c';
              ctx.fillRect(-12, -108, 24, 6);

              ctx.fillStyle = '#0284c7';
              for (let wx = -122; wx <= 112; wx += 22) {
                ctx.fillRect(wx, -42, 14, 14);
              }
              for (let wx = -92; wx <= 82; wx += 22) {
                ctx.fillRect(wx, -66, 14, 12);
              }
              ctx.restore();

              ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
              ctx.lineWidth = 2.5;
              const waveShift = (scrollX * 1.1) % 100;
              for (let wx = -100 + waveShift; wx < w + 100; wx += 100) {
                ctx.beginPath();
                ctx.moveTo(wx, waterY + 12);
                ctx.quadraticCurveTo(wx + 25, waterY + 6, wx + 50, waterY + 12);
                ctx.stroke();
              }
            } else if (active.id === 'plane' || active.id === 'landing') {
              const isLanding = active.id === 'landing';
              const progress = stageElapsed / active.duration;

              const sky = ctx.createLinearGradient(0, 0, 0, h);
              if (!isLanding) {
                sky.addColorStop(0, '#0c2461');
                sky.addColorStop(0.55, '#1e62d0');
                sky.addColorStop(1, '#93c5fd');
              } else {
                sky.addColorStop(0, '#0f172a');
                sky.addColorStop(0.6, '#2563eb');
                sky.addColorStop(1, '#fdba74');
              }
              ctx.fillStyle = sky;
              ctx.fillRect(0, 0, w, h);

              ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
              for (let c = 0; c < 10; c++) {
                const cx = w - ((scrollX * (1.2 + (c % 3) * 0.4) + c * 280) % (w + 400));
                const cy = isLanding ? h * (0.22 + (c % 3) * 0.12) : h * (0.58 + (c % 4) * 0.09);
                ctx.beginPath();
                ctx.ellipse(cx, cy, 120, 24, 0, 0, Math.PI * 2);
                ctx.fill();
              }

              const groundY = h * 0.80;
              if (isLanding) {
                ctx.fillStyle = '#14532d';
                ctx.fillRect(0, groundY, w, h - groundY);
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(0, groundY + 10, w, h - groundY - 10);

                ctx.fillStyle = '#ffffff';
                const rOff = (scrollX * 2.4) % 110;
                for (let rx = -rOff; rx < w + 110; rx += 110) {
                  ctx.fillRect(rx, groundY + 42, 55, 6);
                }
              }

              const planeX = w * 0.36;
              const planeY = isLanding
                ? h * 0.34 + Math.min(1, progress * 1.25) * (groundY - h * 0.34 - 8)
                : h * 0.42 + Math.sin(scrollX * 0.025) * 14;
              const planeAngle = isLanding ? (progress > 0.78 ? 0 : 0.09) : -0.02;

              ctx.save();
              ctx.translate(planeX, planeY);
              ctx.rotate(planeAngle);

              if (!isLanding) {
                const trail = ctx.createLinearGradient(-340, 6, -90, 6);
                trail.addColorStop(0, 'rgba(255,255,255,0)');
                trail.addColorStop(1, 'rgba(255,255,255,0.55)');
                ctx.fillStyle = trail;
                ctx.fillRect(-360, 2, 270, 8);
              }

              ctx.fillStyle = '#1d4ed8';
              ctx.beginPath();
              ctx.moveTo(-125, -14);
              ctx.lineTo(-155, -64);
              ctx.lineTo(-122, -64);
              ctx.lineTo(-85, -14);
              ctx.closePath();
              ctx.fill();

              ctx.fillStyle = '#f8fafc';
              ctx.beginPath();
              ctx.roundRect(-145, -18, 285, 36, [18, 28, 14, 14]);
              ctx.fill();

              ctx.fillStyle = '#2563eb';
              ctx.fillRect(-130, 0, 255, 5);
              ctx.fillStyle = '#0f172a';
              for (let wx = -105; wx <= 95; wx += 14) {
                ctx.fillRect(wx, -9, 7, 6);
              }
              ctx.beginPath();
              ctx.moveTo(112, -12);
              ctx.lineTo(132, -4);
              ctx.lineTo(112, -4);
              ctx.closePath();
              ctx.fill();

              ctx.fillStyle = '#cbd5e1';
              ctx.beginPath();
              ctx.moveTo(-25, 4);
              ctx.lineTo(-65, 28);
              ctx.lineTo(-15, 28);
              ctx.lineTo(25, 4);
              ctx.closePath();
              ctx.fill();

              ctx.fillStyle = '#475569';
              ctx.fillRect(-12, 14, 34, 13);

              if (isLanding && progress > 0.35) {
                ctx.strokeStyle = '#94a3b8';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(-20, 18); ctx.lineTo(-20, 34);
                ctx.moveTo(95, 16); ctx.lineTo(95, 34);
                ctx.stroke();
                drawSpinningWheel(-20, 36, 7, wheelRot * 2);
                drawSpinningWheel(95, 36, 6, wheelRot * 2);
              }

              if (Math.floor(now / 450) % 2 === 0) {
                ctx.fillStyle = '#ef4444';
                ctx.shadowColor = '#ef4444';
                ctx.shadowBlur = 14;
                ctx.beginPath();
                ctx.arc(-40, 26, 4, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
              }
              ctx.restore();

              if (isLanding && progress > 0.80) {
                ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
                ctx.beginPath();
                ctx.roundRect(w / 2 - 200, h * 0.20, 400, 44, 999);
                ctx.fill();
                ctx.fillStyle = '#facc15';
                ctx.font = '800 14px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('🛬 TOUCHDOWN JFK — HAILING NYC YELLOW CAB...', w / 2, h * 0.20 + 27);
              }
            }

            animFrameId = requestAnimationFrame(loop);
          };
          animFrameId = requestAnimationFrame(loop);
        }

        // =========================================================================
        // 3. SONOMA AERIAL
        // =========================================================================
        else if (mode === 'sonoma-aerial') {
          let t = 0;
          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width;
            const h = canvas.height;
            t += 0.005 * speedMultiplier;

            const sky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
            sky.addColorStop(0, '#0c1e3e');
            sky.addColorStop(0.45, '#3b5998');
            sky.addColorStop(0.82, '#e08e79');
            sky.addColorStop(1, '#fbd786');
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, w, h);

            const sunX = w * (0.68 - Math.sin(t * 0.3) * 0.05);
            const sunY = h * 0.44;
            const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, w * 0.38);
            sunGlow.addColorStop(0, 'rgba(255, 250, 220, 0.95)');
            sunGlow.addColorStop(0.18, 'rgba(253, 186, 116, 0.45)');
            sunGlow.addColorStop(1, 'rgba(253, 186, 116, 0)');
            ctx.fillStyle = sunGlow;
            ctx.fillRect(0, 0, w, h);

            const layers = [
              { yBase: 0.48, amp: 58, freq: 0.0022, speed: 0.18, color: '#2b3a55' },
              { yBase: 0.55, amp: 72, freq: 0.0031, speed: 0.36, color: '#1f363d' },
              { yBase: 0.64, amp: 85, freq: 0.0042, speed: 0.62, color: '#172a28' },
              { yBase: 0.76, amp: 65, freq: 0.0055, speed: 1.05, color: '#0d1b1e' }
            ];

            layers.forEach((L, idx) => {
              ctx.fillStyle = L.color;
              ctx.beginPath();
              ctx.moveTo(0, h);
              for (let x = 0; x <= w + 20; x += 20) {
                const nx = x * L.freq + t * L.speed + idx * 4;
                const y = h * L.yBase - (Math.sin(nx) * L.amp + Math.cos(nx * 2.1) * (L.amp * 0.35));
                ctx.lineTo(x, y);
              }
              ctx.lineTo(w, h);
              ctx.closePath();
              ctx.fill();

              if (idx === 1 || idx === 2) {
                const mistY = h * (L.yBase + 0.03);
                const mistGrad = ctx.createLinearGradient(0, mistY - 25, 0, mistY + 35);
                mistGrad.addColorStop(0, 'rgba(255, 237, 213, 0)');
                mistGrad.addColorStop(0.5, 'rgba(255, 237, 213, 0.16)');
                mistGrad.addColorStop(1, 'rgba(255, 237, 213, 0)');
                ctx.fillStyle = mistGrad;
                ctx.fillRect(0, mistY - 25, w, 60);
              }
            });

            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 4. FLIQLO MECHANICAL FLIP CLOCK
        // =========================================================================
        else if (mode === 'flip-clock') {
          let prevSec = -1;
          let flipAnim = 0;
          let driftX = 0;
          let driftY = 0;

          function drawFlipCard(cx, cy, cardW, cardH, valueStr, subLabel, flipProgress) {
            const r = Math.min(22, cardW * 0.09);
            ctx.save();
            ctx.translate(cx, cy);

            const reflGrad = ctx.createLinearGradient(0, cardH * 0.5, 0, cardH * 0.85);
            reflGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
            reflGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = reflGrad;
            ctx.beginPath();
            ctx.roundRect(-cardW / 2, cardH / 2 + 8, cardW, cardH * 0.35, r);
            ctx.fill();

            ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
            ctx.shadowBlur = 32;
            ctx.shadowOffsetY = 14;
            ctx.fillStyle = '#141416';
            ctx.beginPath();
            ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, r);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.shadowOffsetY = 0;

            const topGrad = ctx.createLinearGradient(0, -cardH / 2, 0, 0);
            topGrad.addColorStop(0, '#1e1e22');
            topGrad.addColorStop(1, '#161619');
            ctx.fillStyle = topGrad;
            ctx.beginPath();
            ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH / 2 - 1.5, [r, r, 0, 0]);
            ctx.fill();

            const botGrad = ctx.createLinearGradient(0, 0, 0, cardH / 2);
            botGrad.addColorStop(0, '#121215');
            botGrad.addColorStop(1, '#1b1b1f');
            ctx.fillStyle = botGrad;
            ctx.beginPath();
            ctx.roundRect(-cardW / 2, 1.5, cardW, cardH / 2 - 1.5, [0, 0, r, r]);
            ctx.fill();

            const fontSize = Math.floor(cardH * 0.66);
            ctx.fillStyle = '#e4e4e7';
            ctx.font = `800 ${fontSize}px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(valueStr, 0, fontSize * 0.04);

            if (flipProgress > 0 && flipProgress < 1) {
              const scaleY = Math.cos(flipProgress * Math.PI);
              ctx.save();
              ctx.scale(1, scaleY);
              ctx.fillStyle = scaleY >= 0 ? '#232328' : '#18181b';
              ctx.beginPath();
              ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH / 2, [r, r, 0, 0]);
              ctx.fill();
              ctx.fillStyle = '#f4f4f5';
              ctx.fillText(valueStr, 0, fontSize * 0.04);
              ctx.restore();
            }

            ctx.fillStyle = '#050506';
            ctx.fillRect(-cardW / 2, -2, cardW, 4);
            ctx.fillStyle = '#27272a';
            ctx.fillRect(-cardW / 2 - 3, -10, 6, 20);
            ctx.fillRect(cardW / 2 - 3, -10, 6, 20);

            if (subLabel) {
              ctx.fillStyle = '#a1a1aa';
              ctx.font = `800 ${Math.max(12, Math.floor(cardH * 0.08))}px system-ui, sans-serif`;
              ctx.textAlign = 'left';
              ctx.fillText(subLabel, -cardW / 2 + 16, cardH / 2 - 18);
            }

            ctx.restore();
          }

          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width;
            const h = canvas.height;

            ctx.fillStyle = '#050507';
            ctx.fillRect(0, 0, w, h);

            const now = new Date();
            let hrs = now.getHours();
            const ampm = hrs >= 12 ? 'PM' : 'AM';
            hrs = hrs % 12 || 12;
            const mins = now.getMinutes();
            const secs = now.getSeconds();

            if (secs !== prevSec) {
              prevSec = secs;
              flipAnim = 0.01;
              if (secs === 0) {
                driftX = Math.round((Math.random() - 0.5) * 30);
                driftY = Math.round((Math.random() - 0.5) * 20);
              }
            } else if (flipAnim > 0 && flipAnim < 1) {
              flipAnim = Math.min(1, flipAnim + 0.08 * speedMultiplier);
            }

            const cardW = Math.min(290, w * 0.25);
            const cardH = cardW * 1.08;
            const gap = Math.min(28, w * 0.025);
            const cy = h * 0.48 + driftY;

            drawFlipCard(w / 2 - cardW - gap + driftX, cy, cardW, cardH, String(hrs).padStart(2, '0'), ampm, secs === 0 ? flipAnim : 0);
            drawFlipCard(w / 2 + driftX, cy, cardW, cardH, String(mins).padStart(2, '0'), 'MIN', secs === 0 ? flipAnim : 0);
            drawFlipCard(w / 2 + cardW + gap + driftX, cy, cardW, cardH, String(secs).padStart(2, '0'), 'SEC', flipAnim);

            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 5. FLYING WINDOWS
        // =========================================================================
        else if (mode === 'flying-windows') {
          const WIN_COLORS = [
            ['#ef4444', '#22c55e', '#3b82f6', '#eab308'],
            ['#38bdf8', '#0284c7', '#7dd3fc', '#0369a1'],
            ['#f43f5e', '#fb7185', '#e11d48', '#fda4af'],
            ['#a855f7', '#c084fc', '#7e22ce', '#e9d5ff'],
            ['#10b981', '#34d399', '#059669', '#6ee7b7']
          ];

          const flags = Array.from({ length: 48 }, () => ({
            x: (Math.random() - 0.5) * 2200,
            y: (Math.random() - 0.5) * 1400,
            z: Math.random() * 1400 + 80,
            palette: WIN_COLORS[Math.floor(Math.random() * WIN_COLORS.length)],
            phase: Math.random() * Math.PI * 2
          }));

          function drawWavingWindowsFlag(cx, cy, size, palette, phase) {
            const half = size * 0.5;
            const gap = size * 0.08;
            const wave1 = Math.sin(phase) * (size * 0.11);
            const wave2 = Math.cos(phase + 0.8) * (size * 0.11);

            ctx.fillStyle = palette[0];
            ctx.beginPath();
            ctx.moveTo(cx - half, cy - half + wave1);
            ctx.quadraticCurveTo(cx - gap * 2, cy - half - wave1, cx - gap, cy - half * 0.85);
            ctx.lineTo(cx - gap, cy - gap);
            ctx.lineTo(cx - half, cy - gap + wave1 * 0.6);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = palette[1];
            ctx.beginPath();
            ctx.moveTo(cx + gap, cy - half * 0.85);
            ctx.quadraticCurveTo(cx + half * 0.6, cy - half * 1.15 + wave2, cx + half, cy - half * 0.95 - wave2);
            ctx.lineTo(cx + half, cy - gap - wave2 * 0.6);
            ctx.lineTo(cx + gap, cy - gap);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = palette[2];
            ctx.beginPath();
            ctx.moveTo(cx - half, cy + gap + wave1 * 0.6);
            ctx.lineTo(cx - gap, cy + gap);
            ctx.lineTo(cx - gap, cy + half * 0.85);
            ctx.quadraticCurveTo(cx - gap * 2, cy + half - wave1, cx - half, cy + half + wave1);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = palette[3];
            ctx.beginPath();
            ctx.moveTo(cx + gap, cy + gap);
            ctx.lineTo(cx + half, cy + gap - wave2 * 0.6);
            ctx.lineTo(cx + half, cy + half * 0.95 - wave2);
            ctx.quadraticCurveTo(cx + half * 0.6, cy + half * 1.15 + wave2, cx + gap, cy + half * 0.85);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = palette[0];
            ctx.fillRect(cx - half - size * 0.24, cy - half * 0.55 + wave1, size * 0.1, size * 0.08);
            ctx.fillStyle = palette[2];
            ctx.fillRect(cx - half - size * 0.34, cy + half * 0.35 + wave1, size * 0.12, size * 0.08);
          }

          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width;
            const h = canvas.height;
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, w, h);

            const steerX = pointer.active ? (pointer.x - w / 2) * 0.015 : 0;
            const steerY = pointer.active ? (pointer.y - h / 2) * 0.015 : 0;

            flags.sort((a, b) => b.z - a.z);

            for (const f of flags) {
              f.z -= 7.5 * speedMultiplier;
              f.x -= steerX;
              f.y -= steerY;
              f.phase += 0.07 * speedMultiplier;

              if (f.z <= 25) {
                f.x = (Math.random() - 0.5) * 2200;
                f.y = (Math.random() - 0.5) * 1400;
                f.z = 1450;
                f.palette = WIN_COLORS[Math.floor(Math.random() * WIN_COLORS.length)];
              }

              const scale = 520 / f.z;
              const sx = f.x * scale + w / 2;
              const sy = f.y * scale + h / 2;
              const size = Math.max(4, 58 * scale);

              if (sx > -120 && sx < w + 120 && sy > -120 && sy < h + 120) {
                ctx.globalAlpha = Math.min(1, (1450 - f.z) / 350);
                drawWavingWindowsFlag(sx, sy, size, f.palette, f.phase);
              }
            }
            ctx.globalAlpha = 1;
            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 6. 3D PIPES
        // =========================================================================
        else if (mode === 'pipes') {
          const GRID_X = 22, GRID_Y = 14, GRID_Z = 14, CELL = 52;
          const PIPE_COLORS = [
            { base: '#dc2626', hi: '#fca5a5', dark: '#7f1d1d' },
            { base: '#16a34a', hi: '#86efac', dark: '#14532d' },
            { base: '#2563eb', hi: '#93c5fd', dark: '#1e3a8a' },
            { base: '#eab308', hi: '#fef08a', dark: '#713f12' },
            { base: '#9333ea', hi: '#d8b4fe', dark: '#581c87' },
            { base: '#06b6d4', hi: '#a5f3fc', dark: '#164e63' },
            { base: '#e2e8f0', hi: '#ffffff', dark: '#475569' }
          ];

          let occupied = new Set();
          let currentPipe = null;
          let stepsDrawn = 0;

          function key(x, y, z) { return `${x},${y},${z}`; }

          function project3D(gx, gy, gz) {
            const w = canvas.width, h = canvas.height;
            const wx = (gx - GRID_X / 2) * CELL;
            const wy = (gy - GRID_Y / 2) * CELL;
            const wz = (gz + 5) * CELL;
            const fov = 720;
            const scale = fov / (fov + wz);
            return { x: w / 2 + wx * scale, y: h / 2 + wy * scale, scale };
          }

          function drawSphereJoint(p, radius, colorObj) {
            const grad = ctx.createRadialGradient(p.x - radius * 0.35, p.y - radius * 0.35, radius * 0.1, p.x, p.y, radius);
            grad.addColorStop(0, colorObj.hi);
            grad.addColorStop(0.55, colorObj.base);
            grad.addColorStop(1, colorObj.dark);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
            ctx.fill();
          }

          function drawTeapotEasterEgg(p, scale, colorObj) {
            const r = 18 * scale;
            drawSphereJoint(p, r, colorObj);
            ctx.strokeStyle = colorObj.hi;
            ctx.lineWidth = Math.max(2, 4 * scale);
            ctx.beginPath();
            ctx.moveTo(p.x + r * 0.7, p.y);
            ctx.quadraticCurveTo(p.x + r * 1.6, p.y - r * 0.2, p.x + r * 1.5, p.y - r * 0.85);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(p.x - r * 0.95, p.y - r * 0.1, r * 0.55, Math.PI * 0.5, Math.PI * 1.5);
            ctx.stroke();
            drawSphereJoint({ x: p.x, y: p.y - r * 1.05 }, r * 0.28, colorObj);
          }

          function spawnNewPipe() {
            if (stepsDrawn > 340 || occupied.size > GRID_X * GRID_Y * GRID_Z * 0.45) {
              ctx.fillStyle = '#000000';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              occupied.clear();
              stepsDrawn = 0;
            }
            for (let attempt = 0; attempt < 60; attempt++) {
              const x = Math.floor(Math.random() * GRID_X);
              const y = Math.floor(Math.random() * GRID_Y);
              const z = Math.floor(Math.random() * GRID_Z);
              if (!occupied.has(key(x, y, z))) {
                occupied.add(key(x, y, z));
                const color = PIPE_COLORS[Math.floor(Math.random() * PIPE_COLORS.length)];
                const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
                currentPipe = { x, y, z, dir: dirs[Math.floor(Math.random() * dirs.length)], color, length: 0 };
                const p = project3D(x, y, z);
                drawSphereJoint(p, 11 * p.scale, color);
                return;
              }
            }
            currentPipe = null;
          }

          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          spawnNewPipe();

          let lastStep = 0;
          const loop = (now) => {
            if (!document.body.contains(canvas)) return;
            const interval = Math.max(12, 48 / speedMultiplier);
            if (now - lastStep >= interval) {
              lastStep = now;
              if (!currentPipe || currentPipe.length > 55) {
                spawnNewPipe();
              } else {
                const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
                let chosenDir = currentPipe.dir;
                let turned = false;
                if (Math.random() < 0.28) {
                  const candidates = dirs.filter((d) => !(d[0] === -currentPipe.dir[0] && d[1] === -currentPipe.dir[1] && d[2] === -currentPipe.dir[2]));
                  chosenDir = candidates[Math.floor(Math.random() * candidates.length)];
                  turned = chosenDir !== currentPipe.dir;
                }
                let nx = currentPipe.x + chosenDir[0];
                let ny = currentPipe.y + chosenDir[1];
                let nz = currentPipe.z + chosenDir[2];
                const isValid = (tx, ty, tz) => tx >= 0 && tx < GRID_X && ty >= 0 && ty < GRID_Y && tz >= 0 && tz < GRID_Z && !occupied.has(key(tx, ty, tz));
                if (!isValid(nx, ny, nz)) {
                  const validDirs = dirs.filter((d) => isValid(currentPipe.x + d[0], currentPipe.y + d[1], currentPipe.z + d[2]));
                  if (validDirs.length === 0) {
                    spawnNewPipe();
                    animFrameId = requestAnimationFrame(loop);
                    return;
                  }
                  chosenDir = validDirs[Math.floor(Math.random() * validDirs.length)];
                  nx = currentPipe.x + chosenDir[0];
                  ny = currentPipe.y + chosenDir[1];
                  nz = currentPipe.z + chosenDir[2];
                  turned = true;
                }
                const p1 = project3D(currentPipe.x, currentPipe.y, currentPipe.z);
                const p2 = project3D(nx, ny, nz);
                const pipeWidth = Math.max(4, 15 * ((p1.scale + p2.scale) * 0.5));
                ctx.lineCap = 'round';
                ctx.strokeStyle = currentPipe.color.dark;
                ctx.lineWidth = pipeWidth + 2;
                ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
                ctx.strokeStyle = currentPipe.color.base;
                ctx.lineWidth = pipeWidth * 0.82;
                ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
                ctx.strokeStyle = currentPipe.color.hi;
                ctx.lineWidth = pipeWidth * 0.25;
                ctx.beginPath(); ctx.moveTo(p1.x - pipeWidth * 0.14, p1.y - pipeWidth * 0.14); ctx.lineTo(p2.x - pipeWidth * 0.14, p2.y - pipeWidth * 0.14); ctx.stroke();

                if (turned) {
                  if (Math.random() < 0.045) drawTeapotEasterEgg(p1, p1.scale, currentPipe.color);
                  else drawSphereJoint(p1, pipeWidth * 0.68, currentPipe.color);
                }
                occupied.add(key(nx, ny, nz));
                currentPipe.x = nx; currentPipe.y = ny; currentPipe.z = nz;
                currentPipe.dir = chosenDir; currentPipe.length++; stepsDrawn++;
              }
            }
            animFrameId = requestAnimationFrame(loop);
          };
          animFrameId = requestAnimationFrame(loop);
        }

        // =========================================================================
        // 7. 3D MAZE
        // =========================================================================
        else if (mode === 'maze') {
          const MAP = [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1],
            [1,0,1,0,1,0,1,1,1,0,1,0,1,1,0,1],
            [1,0,1,0,0,0,1,0,0,0,0,0,1,0,0,1],
            [1,0,1,1,1,1,1,0,1,1,1,1,1,0,1,1],
            [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],
            [1,1,1,0,1,1,1,0,1,0,1,1,1,1,0,1],
            [1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1],
            [1,0,1,1,1,0,1,1,1,0,1,0,1,1,1,1],
            [1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
          ];
          let px = 1.5, py = 1.5, angle = 0, targetAngle = 0, turning = false, spinPhase = 0;
          const sprites = [
            { x: 3.5, y: 1.5, type: 'poly' }, { x: 7.5, y: 5.5, type: 'logo' },
            { x: 11.5, y: 3.5, type: 'poly' }, { x: 5.5, y: 9.5, type: 'logo' },
            { x: 13.5, y: 7.5, type: 'poly' }
          ];
          function isWall(gx, gy) {
            const mx = Math.floor(gx), my = Math.floor(gy);
            if (my < 0 || my >= MAP.length || mx < 0 || mx >= MAP[0].length) return true;
            return MAP[my][mx] === 1;
          }
          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width, h = canvas.height;
            spinPhase += 0.04 * speedMultiplier;

            if (turning) {
              let diff = targetAngle - angle;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              const turnStep = 0.055 * speedMultiplier;
              if (Math.abs(diff) <= turnStep) { angle = targetAngle; turning = false; }
              else angle += Math.sign(diff) * turnStep;
            } else {
              const step = 0.032 * speedMultiplier;
              const nx = px + Math.cos(angle) * step;
              const ny = py + Math.sin(angle) * step;
              const cx = Math.floor(px) + 0.5, cy = Math.floor(py) + 0.5;
              if (Math.hypot(px - cx, py - cy) < 0.05 && Math.random() < 0.35) {
                const rightAngle = angle + Math.PI / 2, leftAngle = angle - Math.PI / 2;
                if (!isWall(cx + Math.cos(rightAngle), cy + Math.sin(rightAngle)) && Math.random() < 0.5) {
                  px = cx; py = cy; targetAngle = rightAngle; turning = true;
                } else if (!isWall(cx + Math.cos(leftAngle), cy + Math.sin(leftAngle)) && Math.random() < 0.5) {
                  px = cx; py = cy; targetAngle = leftAngle; turning = true;
                }
              }
              if (!turning) {
                if (!isWall(nx + Math.cos(angle) * 0.35, ny + Math.sin(angle) * 0.35)) { px = nx; py = ny; }
                else {
                  const choices = [angle + Math.PI / 2, angle - Math.PI / 2, angle + Math.PI];
                  const open = choices.filter((a) => !isWall(px + Math.cos(a) * 0.7, py + Math.sin(a) * 0.7));
                  targetAngle = open.length ? open[Math.floor(Math.random() * open.length)] : angle + Math.PI;
                  turning = true;
                }
              }
            }

            ctx.fillStyle = '#334155'; ctx.fillRect(0, 0, w, h / 2);
            ctx.fillStyle = '#475569'; ctx.fillRect(0, h / 2, w, h / 2);

            const numRays = Math.min(320, Math.floor(w / 4));
            const stripW = w / numRays;
            const fov = Math.PI / 3;
            const zBuffer = new Array(numRays);

            for (let i = 0; i < numRays; i++) {
              const rayAngle = angle - fov / 2 + (i / numRays) * fov;
              const rayDirX = Math.cos(rayAngle), rayDirY = Math.sin(rayAngle);
              let mapX = Math.floor(px), mapY = Math.floor(py);
              const deltaDistX = Math.abs(1 / (rayDirX || 0.0001));
              const deltaDistY = Math.abs(1 / (rayDirY || 0.0001));
              let stepX, stepY, sideDistX, sideDistY;
              if (rayDirX < 0) { stepX = -1; sideDistX = (px - mapX) * deltaDistX; }
              else { stepX = 1; sideDistX = (mapX + 1.0 - px) * deltaDistX; }
              if (rayDirY < 0) { stepY = -1; sideDistY = (py - mapY) * deltaDistY; }
              else { stepY = 1; sideDistY = (mapY + 1.0 - py) * deltaDistY; }

              let hit = false, side = 0;
              while (!hit) {
                if (sideDistX < sideDistY) { sideDistX += deltaDistX; mapX += stepX; side = 0; }
                else { sideDistY += deltaDistY; mapY += stepY; side = 1; }
                if (MAP[mapY] && MAP[mapY][mapX] === 1) hit = true;
              }
              const perpWallDist = side === 0 ? sideDistX - deltaDistX : sideDistY - deltaDistY;
              const correctedDist = perpWallDist * Math.cos(rayAngle - angle);
              zBuffer[i] = correctedDist;

              const wallHeight = Math.min(h * 2, h / Math.max(0.1, correctedDist));
              const wallTop = (h - wallHeight) / 2;
              let wallX = side === 0 ? py + perpWallDist * rayDirY : px + perpWallDist * rayDirX;
              wallX -= Math.floor(wallX);

              const shade = Math.max(0.25, 1 - correctedDist * 0.085) * (side === 1 ? 0.78 : 1.0);
              ctx.fillStyle = `rgb(${Math.round(178 * shade)},${Math.round(52 * shade)},${Math.round(44 * shade)})`;
              ctx.fillRect(i * stripW, wallTop, stripW + 1, wallHeight);

              ctx.fillStyle = `rgba(210, 205, 195, ${0.35 * shade})`;
              for (let row = 1; row < 6; row++) {
                ctx.fillRect(i * stripW, wallTop + (wallHeight / 6) * row, stripW + 1, Math.max(1, wallHeight * 0.015));
              }
              if (Math.abs((wallX * 4) % 1) < 0.08) ctx.fillRect(i * stripW, wallTop, stripW + 1, wallHeight);
            }

            const dirX = Math.cos(angle), dirY = Math.sin(angle);
            const planeX = -dirY * Math.tan(fov / 2), planeY = dirX * Math.tan(fov / 2);
            for (const sp of sprites) {
              const sx = sp.x - px, sy = sp.y - py;
              const invDet = 1.0 / (planeX * dirY - dirX * planeY);
              const transformX = invDet * (dirY * sx - dirX * sy);
              const transformY = invDet * (-planeY * sx + planeX * sy);
              if (transformY > 0.25) {
                const spriteScreenX = Math.floor((w / 2) * (1 + transformX / transformY));
                const rayIdx = Math.floor((spriteScreenX / w) * numRays);
                if (rayIdx >= 0 && rayIdx < numRays && transformY < zBuffer[rayIdx]) {
                  const spSize = Math.min(240, (h / transformY) * 0.35);
                  const bobY = h / 2 + Math.sin(spinPhase * 2) * (spSize * 0.12);
                  ctx.save();
                  ctx.translate(spriteScreenX, bobY);
                  if (sp.type === 'poly') {
                    ctx.rotate(spinPhase);
                    ctx.strokeStyle = '#38bdf8'; ctx.fillStyle = 'rgba(56, 189, 248, 0.35)'; ctx.lineWidth = 2.5;
                    ctx.beginPath();
                    for (let k = 0; k < 6; k++) {
                      const a = (k / 6) * Math.PI * 2;
                      if (k === 0) ctx.moveTo(Math.cos(a) * spSize * 0.5, Math.sin(a) * spSize * 0.5);
                      else ctx.lineTo(Math.cos(a) * spSize * 0.5, Math.sin(a) * spSize * 0.5);
                    }
                    ctx.closePath(); ctx.fill(); ctx.stroke();
                  } else {
                    const p = spSize * 0.22;
                    ctx.fillStyle = '#ef4444'; ctx.fillRect(-p - 2, -p - 2, p, p);
                    ctx.fillStyle = '#22c55e'; ctx.fillRect(2, -p - 2, p, p);
                    ctx.fillStyle = '#3b82f6'; ctx.fillRect(-p - 2, 2, p, p);
                    ctx.fillStyle = '#eab308'; ctx.fillRect(2, 2, p, p);
                  }
                  ctx.restore();
                }
              }
            }
            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 8. WINDOWS VISTA / 7 "BUBBLES"
        // =========================================================================
        else if (mode === 'bubbles') {
          const bubbles = Array.from({ length: 16 }, () => {
            const r = 34 + Math.random() * 44;
            return {
              x: r + Math.random() * (canvas.width - r * 2),
              y: r + Math.random() * (canvas.height - r * 2),
              vx: (Math.random() > 0.5 ? 1 : -1) * (1.4 + Math.random() * 1.8),
              vy: (Math.random() > 0.5 ? 1 : -1) * (1.4 + Math.random() * 1.8),
              r,
              hueOffset: Math.random() * 360
            };
          });

          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width, h = canvas.height;
            ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, w, h);

            for (let i = 0; i < bubbles.length; i++) {
              const b = bubbles[i];
              b.x += b.vx * speedMultiplier;
              b.y += b.vy * speedMultiplier;
              b.hueOffset = (b.hueOffset + 0.6 * speedMultiplier) % 360;

              if (b.x - b.r <= 0) { b.x = b.r; b.vx = Math.abs(b.vx); }
              if (b.x + b.r >= w) { b.x = w - b.r; b.vx = -Math.abs(b.vx); }
              if (b.y - b.r <= 0) { b.y = b.r; b.vy = Math.abs(b.vy); }
              if (b.y + b.r >= h) { b.y = h - b.r; b.vy = -Math.abs(b.vy); }

              for (let j = i + 1; j < bubbles.length; j++) {
                const b2 = bubbles[j];
                const dx = b2.x - b.x, dy = b2.y - b.y;
                const dist = Math.hypot(dx, dy);
                const minDist = b.r + b2.r;
                if (dist > 0 && dist < minDist) {
                  const nx = dx / dist, ny = dy / dist;
                  const overlap = (minDist - dist) * 0.5;
                  b.x -= nx * overlap; b.y -= ny * overlap;
                  b2.x += nx * overlap; b2.y += ny * overlap;
                  const dot = (b2.vx - b.vx) * nx + (b2.vy - b.vy) * ny;
                  if (dot < 0) {
                    b.vx += dot * nx; b.vy += dot * ny;
                    b2.vx -= dot * nx; b2.vy -= dot * ny;
                  }
                }
              }

              const grad = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, b.x, b.y, b.r);
              grad.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
              grad.addColorStop(0.68, `hsla(${b.hueOffset}, 90%, 60%, 0.09)`);
              grad.addColorStop(0.88, `hsla(${(b.hueOffset + 120) % 360}, 95%, 65%, 0.34)`);
              grad.addColorStop(0.97, `hsla(${(b.hueOffset + 240) % 360}, 100%, 75%, 0.65)`);
              grad.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
              ctx.fillStyle = grad;
              ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();

              ctx.strokeStyle = `hsla(${b.hueOffset}, 90%, 75%, 0.55)`;
              ctx.lineWidth = 1.5;
              ctx.stroke();

              ctx.save();
              ctx.translate(b.x - b.r * 0.36, b.y - b.r * 0.36);
              ctx.rotate(-Math.PI / 4);
              ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
              ctx.beginPath(); ctx.ellipse(0, 0, b.r * 0.22, b.r * 0.1, 0, 0, Math.PI * 2); ctx.fill();
              ctx.restore();
            }
            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 9. RIBBONS
        // =========================================================================
        else if (mode === 'ribbons') {
          let t = 0;
          const ribbons = Array.from({ length: 5 }, (_, idx) => ({
            phase: idx * 1.25,
            hue: idx * 68 + 185,
            ampX: 0.32 + idx * 0.03,
            ampY: 0.28 + idx * 0.03,
            freq1: 0.7 + idx * 0.13,
            freq2: 1.1 - idx * 0.09
          }));

          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width, h = canvas.height;
            t += 0.014 * speedMultiplier;

            ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
            ctx.fillRect(0, 0, w, h);

            ctx.globalCompositeOperation = 'lighter';
            for (const r of ribbons) {
              r.hue = (r.hue + 0.25 * speedMultiplier) % 360;
              ctx.beginPath();
              for (let s = 0; s <= 42; s++) {
                const u = s / 42;
                const timeOffset = t - u * 1.35;
                const x = w * 0.5 + Math.sin(timeOffset * r.freq1 + r.phase) * (w * r.ampX) * Math.cos(timeOffset * 0.45);
                const y = h * 0.5 + Math.cos(timeOffset * r.freq2 + r.phase) * (h * r.ampY) * Math.sin(timeOffset * 0.52);
                if (s === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              }
              ctx.strokeStyle = `hsla(${r.hue}, 95%, 58%, 0.42)`;
              ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
              ctx.strokeStyle = `hsla(${(r.hue + 35) % 360}, 100%, 78%, 0.65)`;
              ctx.lineWidth = 2; ctx.stroke();
            }
            ctx.globalCompositeOperation = 'source-over';
            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 10. CURVES & COLORS
        // =========================================================================
        else if (mode === 'beziers') {
          let hue = 180;
          const pts = Array.from({ length: 4 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() > 0.5 ? 1 : -1) * (2.4 + Math.random() * 2.2),
            vy: (Math.random() > 0.5 ? 1 : -1) * (2.4 + Math.random() * 2.2)
          }));
          const trail = [];

          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width, h = canvas.height;
            hue = (hue + 0.55 * speedMultiplier) % 360;
            ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, w, h);

            for (const p of pts) {
              p.x += p.vx * speedMultiplier; p.y += p.vy * speedMultiplier;
              if (p.x <= 0 || p.x >= w) { p.vx *= -1; p.x = Math.max(0, Math.min(w, p.x)); }
              if (p.y <= 0 || p.y >= h) { p.vy *= -1; p.y = Math.max(0, Math.min(h, p.y)); }
            }
            trail.push({ coords: pts.map((p) => ({ x: p.x, y: p.y })), hue });
            if (trail.length > 26) trail.shift();

            trail.forEach((item, idx) => {
              const alpha = (idx + 1) / trail.length;
              const [p0, p1, p2, p3] = item.coords;
              ctx.strokeStyle = `hsla(${item.hue}, 95%, 60%, ${alpha * 0.85})`;
              ctx.lineWidth = idx === trail.length - 1 ? 2.5 : 1.4;
              ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y); ctx.stroke();
            });
            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 11. 3D FLOWER BOX
        // =========================================================================
        else if (mode === 'flowerbox') {
          let rotX = 0, rotY = 0, morphPhase = 0;
          let bx = canvas.width * 0.5, by = canvas.height * 0.5, bvx = 2.1, bvy = 1.7;
          const N = 5, baseVerts = [], edges = [];

          function addFace(uAxis, vAxis, wAxis, wVal) {
            const startIdx = baseVerts.length;
            for (let i = 0; i <= N; i++) {
              for (let j = 0; j <= N; j++) {
                const pt = [0, 0, 0];
                pt[uAxis] = (i / N) * 2 - 1;
                pt[vAxis] = (j / N) * 2 - 1;
                pt[wAxis] = wVal;
                baseVerts.push(pt);
              }
            }
            for (let i = 0; i < N; i++) {
              for (let j = 0; j < N; j++) {
                const a = startIdx + i * (N + 1) + j;
                edges.push([a, a + 1], [a, a + (N + 1)]);
              }
            }
          }
          addFace(0, 1, 2, 1); addFace(0, 1, 2, -1);
          addFace(0, 2, 1, 1); addFace(0, 2, 1, -1);
          addFace(1, 2, 0, 1); addFace(1, 2, 0, -1);

          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width, h = canvas.height;
            ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, w, h);

            rotX += 0.018 * speedMultiplier; rotY += 0.024 * speedMultiplier; morphPhase += 0.025 * speedMultiplier;
            bx += bvx * speedMultiplier; by += bvy * speedMultiplier;
            const margin = Math.min(w, h) * 0.22;
            if (bx < margin || bx > w - margin) bvx *= -1;
            if (by < margin || by > h - margin) bvy *= -1;

            const morphFactor = Math.sin(morphPhase);
            const radius = Math.min(w, h) * 0.16;
            const cosX = Math.cos(rotX), sinX = Math.sin(rotX), cosY = Math.cos(rotY), sinY = Math.sin(rotY);

            const projected = baseVerts.map(([vx, vy, vz]) => {
              const len = Math.hypot(vx, vy, vz) || 1;
              const spike = 1 + morphFactor * 0.48 * (1.4 - len * 0.55);
              const x = (vx * (1 - Math.abs(morphFactor) * 0.35) + (vx / len) * Math.abs(morphFactor) * 0.35) * spike;
              const y = (vy * (1 - Math.abs(morphFactor) * 0.35) + (vy / len) * Math.abs(morphFactor) * 0.35) * spike;
              const z = (vz * (1 - Math.abs(morphFactor) * 0.35) + (vz / len) * Math.abs(morphFactor) * 0.35) * spike;
              const x1 = x * cosY - z * sinY, z1 = x * sinY + z * cosY;
              const y2 = y * cosX - z1 * sinX, z2 = y * sinX + z1 * cosX;
              const scale = 3.2 / (3.2 + z2);
              return { x: bx + x1 * radius * scale, y: by + y2 * radius * scale };
            });

            ctx.strokeStyle = `hsla(${(morphPhase * 45 + 210) % 360}, 92%, 62%, 0.72)`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            for (const [i1, i2] of edges) {
              ctx.moveTo(projected[i1].x, projected[i1].y);
              ctx.lineTo(projected[i2].x, projected[i2].y);
            }
            ctx.stroke();
            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 12. MYSTIFY
        // =========================================================================
        else if (mode === 'mystify') {
          const createPoly = (hueStart) => ({
            hue: hueStart,
            pts: Array.from({ length: 4 }, () => ({
              x: Math.random() * canvas.width, y: Math.random() * canvas.height,
              vx: (Math.random() > 0.5 ? 1 : -1) * (2.5 + Math.random() * 2.5),
              vy: (Math.random() > 0.5 ? 1 : -1) * (2.5 + Math.random() * 2.5)
            })),
            history: []
          });
          const polys = [createPoly(195), createPoly(315)];

          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width, h = canvas.height;
            ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, w, h);

            for (const poly of polys) {
              poly.hue = (poly.hue + 0.45 * speedMultiplier) % 360;
              for (const pt of poly.pts) {
                pt.x += pt.vx * speedMultiplier; pt.y += pt.vy * speedMultiplier;
                if (pt.x <= 0 || pt.x >= w) { pt.vx *= -1; pt.x = Math.max(0, Math.min(w, pt.x)); }
                if (pt.y <= 0 || pt.y >= h) { pt.vy *= -1; pt.y = Math.max(0, Math.min(h, pt.y)); }
              }
              poly.history.push(poly.pts.map((p) => ({ x: p.x, y: p.y })));
              if (poly.history.length > 18) poly.history.shift();
              poly.history.forEach((snapshot, idx) => {
                const alpha = (idx + 1) / poly.history.length;
                ctx.strokeStyle = `hsla(${poly.hue}, 95%, 62%, ${alpha * 0.85})`;
                ctx.lineWidth = idx === poly.history.length - 1 ? 2.2 : 1.3;
                ctx.beginPath();
                snapshot.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
                ctx.closePath(); ctx.stroke();
              });
            }
            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 13. STARFIELD
        // =========================================================================
        else if (mode === 'starfield') {
          const stars = Array.from({ length: 360 }, () => ({
            x: (Math.random() - 0.5) * 2200, y: (Math.random() - 0.5) * 1400, z: Math.random() * 1400 + 20, pz: 1400
          }));
          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width, h = canvas.height;
            ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, w, h);
            const cx = pointer.active ? w / 2 + (pointer.x - w / 2) * 0.25 : w / 2;
            const cy = pointer.active ? h / 2 + (pointer.y - h / 2) * 0.25 : h / 2;

            for (const s of stars) {
              s.pz = s.z; s.z -= 11 * speedMultiplier;
              if (s.z <= 1) { s.x = (Math.random() - 0.5) * 2200; s.y = (Math.random() - 0.5) * 1400; s.z = 1400; s.pz = 1400; }
              const sx = (s.x / s.z) * (w * 0.45) + cx, sy = (s.y / s.z) * (h * 0.45) + cy;
              const px = (s.x / s.pz) * (w * 0.45) + cx, py = (s.y / s.pz) * (h * 0.45) + cy;
              ctx.strokeStyle = `rgba(224, 242, 254, ${Math.min(1, 1.15 - s.z / 1400)})`;
              ctx.lineWidth = Math.max(0.8, (1 - s.z / 1400) * 3.2);
              ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(sx, sy); ctx.stroke();
            }
            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 14. FLYING TOASTERS
        // =========================================================================
        else if (mode === 'toasters') {
          const entities = Array.from({ length: 22 }, (_, idx) => ({
            type: idx % 3 === 0 ? 'toast' : 'toaster',
            x: Math.random() * (canvas.width + 400),
            y: Math.random() * (canvas.height + 400) - 200,
            speed: 1.6 + Math.random() * 1.4,
            wingPhase: Math.random() * Math.PI * 2,
            scale: 0.8 + Math.random() * 0.45,
            toastLevel: Math.floor(Math.random() * 3)
          }));

          function drawPixelToaster(e) {
            ctx.save(); ctx.translate(e.x, e.y); ctx.scale(e.scale, e.scale);
            const flap = Math.sin(e.wingPhase);
            ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(6, -16); ctx.quadraticCurveTo(22, -42 - flap * 16, 38, -28 - flap * 18); ctx.quadraticCurveTo(26, -14, 14, -10); ctx.closePath(); ctx.fill(); ctx.stroke();

            const bodyGrad = ctx.createLinearGradient(-28, -20, 28, 24);
            bodyGrad.addColorStop(0, '#f1f5f9'); bodyGrad.addColorStop(0.5, '#cbd5e1'); bodyGrad.addColorStop(1, '#64748b');
            ctx.fillStyle = bodyGrad; ctx.beginPath(); ctx.roundRect(-28, -16, 52, 38, 10); ctx.fill();
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.stroke();

            ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(-28, -12, 22, 34, [10, 2, 2, 10]); ctx.fill();
            ctx.fillStyle = '#090d16'; ctx.fillRect(-10, -13, 24, 3); ctx.fillRect(-4, -9, 24, 3);
            ctx.fillStyle = '#d97706'; ctx.fillRect(-7, -21, 18, 9);
            ctx.fillStyle = '#f59e0b'; ctx.fillRect(-1, -18, 18, 10);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(-20, 2, 6, 12);
            ctx.fillStyle = '#ef4444'; ctx.fillRect(-22, 5, 10, 4);

            ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(2, -4); ctx.quadraticCurveTo(24, -24 + flap * 20, 44, -8 + flap * 22); ctx.quadraticCurveTo(26, 8 + flap * 10, 4, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(14, -4 + flap * 6); ctx.lineTo(34, -6 + flap * 16); ctx.stroke();
            ctx.restore();
          }

          function drawPixelToast(e) {
            ctx.save(); ctx.translate(e.x, e.y); ctx.scale(e.scale, e.scale); ctx.rotate(-0.18);
            const crustColors = ['#b45309', '#92400e', '#451a03'];
            const crumbColors = ['#fde68a', '#f59e0b', '#b45309'];
            const lvl = Math.min(2, Math.max(0, e.toastLevel + Math.round((speedMultiplier - 1) * 1.5)));
            ctx.fillStyle = crustColors[lvl]; ctx.beginPath(); ctx.arc(0, -10, 18, Math.PI, 0); ctx.lineTo(15, 16); ctx.lineTo(-15, 16); ctx.closePath(); ctx.fill();
            ctx.fillStyle = crumbColors[lvl]; ctx.beginPath(); ctx.arc(0, -9, 14, Math.PI, 0); ctx.lineTo(12, 13); ctx.lineTo(-12, 13); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.fillRect(-5, -3, 10, 7);
            ctx.restore();
          }

          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width, h = canvas.height;
            ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, w, h);
            for (const e of entities) {
              e.x -= e.speed * 1.35 * speedMultiplier; e.y += e.speed * 0.85 * speedMultiplier; e.wingPhase += 0.16 * speedMultiplier;
              if (e.x < -90 || e.y > h + 90) {
                if (Math.random() < 0.5) { e.x = w + 70; e.y = Math.random() * (h * 0.75) - 60; }
                else { e.x = Math.random() * (w * 0.85) + w * 0.25; e.y = -70; }
              }
              if (e.type === 'toaster') drawPixelToaster(e);
              else drawPixelToast(e);
            }
            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 15. BOUNCING DVD
        // =========================================================================
        else if (mode === 'dvd') {
          const DVD_PALETTE = ['#38bdf8', '#f43f5e', '#a855f7', '#22c55e', '#f59e0b', '#ec4899', '#eab308'];
          let colorIdx = 0, cornerHits = 0;
          const dvd = { x: Math.max(60, canvas.width * 0.28), y: Math.max(60, canvas.height * 0.32), w: 190, h: 86, vx: 3.1, vy: 2.6 };

          function drawDvdLogo(x, y, w, h, color) {
            ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 18;
            ctx.font = 'italic 900 54px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
            ctx.fillText('DVD', w / 2, 0);
            ctx.beginPath(); ctx.ellipse(w / 2, 66, w * 0.44, 13, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#000000'; ctx.shadowBlur = 0;
            ctx.beginPath(); ctx.ellipse(w / 2, 66, w * 0.12, 3.6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = color; ctx.font = '800 11px system-ui, sans-serif'; ctx.fillText('VIDEO', w / 2 + 2, 81);
            ctx.restore();
          }

          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width, h = canvas.height;
            ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, w, h);
            dvd.x += dvd.vx * speedMultiplier; dvd.y += dvd.vy * speedMultiplier;
            let hitX = false, hitY = false;
            if (dvd.x <= 0) { dvd.x = 0; dvd.vx = Math.abs(dvd.vx); hitX = true; }
            else if (dvd.x + dvd.w >= w) { dvd.x = w - dvd.w; dvd.vx = -Math.abs(dvd.vx); hitX = true; }
            if (dvd.y <= 0) { dvd.y = 0; dvd.vy = Math.abs(dvd.vy); hitY = true; }
            else if (dvd.y + dvd.h + 10 >= h) { dvd.y = h - dvd.h - 10; dvd.vy = -Math.abs(dvd.vy); hitY = true; }
            if (hitX || hitY) {
              colorIdx = (colorIdx + 1) % DVD_PALETTE.length;
              if ((dvd.x <= 10 || dvd.x + dvd.w >= w - 10) && (dvd.y <= 10 || dvd.y + dvd.h + 10 >= h - 10)) {
                cornerHits++; triggerCornerCelebration(cornerHits);
              }
            }
            drawDvdLogo(dvd.x, dvd.y, dvd.w, dvd.h, DVD_PALETTE[colorIdx]);
            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 16. AURORA BOREALIS
        // =========================================================================
        else if (mode === 'aurora') {
          let t = 0;
          const bgStars = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random() * 0.65, r: Math.random() * 1.4 + 0.4, twinkle: Math.random() * Math.PI * 2 }));
          const loop = () => {
            if (!document.body.contains(canvas)) return;
            if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
            const w = canvas.width, h = canvas.height;
            t += 0.012 * speedMultiplier;
            const sky = ctx.createLinearGradient(0, 0, 0, h);
            sky.addColorStop(0, '#01040d'); sky.addColorStop(0.65, '#07172c'); sky.addColorStop(1, '#020813');
            ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
            for (const s of bgStars) {
              ctx.fillStyle = `rgba(255, 255, 255, ${0.35 + Math.sin(t * 2 + s.twinkle) * 0.35})`;
              ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2); ctx.fill();
            }
            ctx.globalCompositeOperation = 'screen';
            for (let ribbon = 0; ribbon < 2; ribbon++) {
              for (let x = 0; x < w; x += 6) {
                const wave = Math.sin(x * 0.0045 + t + ribbon * 1.8) * 55 + Math.cos(x * 0.011 - t * 1.4) * 28;
                const baseY = h * (0.44 + ribbon * 0.08) + wave;
                const rayHeight = 150 + Math.sin(x * 0.025 + t * 3) * 65;
                const rayGrad = ctx.createLinearGradient(x, baseY - rayHeight, x, baseY + 25);
                if (ribbon === 0) {
                  rayGrad.addColorStop(0, 'rgba(139, 92, 246, 0)'); rayGrad.addColorStop(0.45, 'rgba(52, 211, 153, 0.22)');
                  rayGrad.addColorStop(0.85, 'rgba(16, 185, 129, 0.45)'); rayGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
                } else {
                  rayGrad.addColorStop(0, 'rgba(236, 72, 153, 0)'); rayGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.2)');
                  rayGrad.addColorStop(0.85, 'rgba(45, 212, 191, 0.35)'); rayGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
                }
                ctx.fillStyle = rayGrad; ctx.fillRect(x, baseY - rayHeight, 5, rayHeight + 25);
              }
            }
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = '#02050c';
            ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * 0.78); ctx.lineTo(w * 0.22, h * 0.68);
            ctx.lineTo(w * 0.45, h * 0.76); ctx.lineTo(w * 0.72, h * 0.65); ctx.lineTo(w, h * 0.75); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
            animFrameId = requestAnimationFrame(loop);
          };
          loop();
        }

        // =========================================================================
        // 17. DIGITAL RAIN
        // =========================================================================
        else if (mode === 'matrix') {
          const fontSize = 16;
          const cols = Math.floor(window.innerWidth / fontSize) + 12;
          const drops = Array.from({ length: cols }, () => Math.random() * -50);
          const chars = 'ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘｱﾎﾃﾏｹﾒｴｶｷﾑﾕﾗｾﾈｽﾀﾇﾍ012345789Z:・."=*+-<>¦｜';
          let lastTime = 0;
          ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, canvas.width, canvas.height);

          const loop = (now) => {
            if (!document.body.contains(canvas)) return;
            if (now - lastTime > Math.max(18, 46 / speedMultiplier)) {
              lastTime = now;
              if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) resize();
              ctx.fillStyle = 'rgba(0, 4, 2, 0.11)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.font = `bold ${fontSize}px monospace`;
              for (let i = 0; i < drops.length; i++) {
                const x = i * fontSize, y = Math.floor(drops[i]) * fontSize;
                ctx.fillStyle = '#dcfce7'; ctx.fillText(chars[Math.floor(Math.random() * chars.length)], x, y);
                ctx.fillStyle = '#22c55e'; ctx.fillText(chars[Math.floor(Math.random() * chars.length)], x, y - fontSize);
                if (y > canvas.height && Math.random() > 0.975) drops[i] = 0;
                drops[i] += 1;
              }
            }
            animFrameId = requestAnimationFrame(loop);
          };
          animFrameId = requestAnimationFrame(loop);
        }
      }

      function applyBackground(id) {
        currentBg = id;
        overlayHost.querySelectorAll('[data-ss-bg]').forEach((btn) => {
          btn.classList.toggle('active', btn.getAttribute('data-ss-bg') === id);
        });
        hintBarEl.textContent = MODE_HINTS[id] || '';
        startCanvasBackground(id);
      }

      function syncInputsFromDuration(totalSecs) {
        const m = Math.floor(totalSecs / 60);
        const s = totalSecs % 60;
        minInputEl.value = String(m);
        secInputEl.value = String(s).padStart(2, '0');
      }

      function dismissAlarm() {
        if (!alarmRinging) return;
        alarmRinging = false;
        audioEngine.stopAlarmLoop();
        focusCardEl.classList.remove('alarm-ringing');
        focusLabelEl.textContent = 'Alarm / Timer';
        focusStartBtn.textContent = 'Start';
        focusStartBtn.classList.remove('alarm-stop');
        focusStartBtn.classList.add('primary');
        focusSeconds = focusDuration;
        updateClockAndTimer();
      }

      function triggerAlarm() {
        alarmRinging = true;
        focusRunning = false;
        focusCardEl.classList.add('alarm-ringing');
        focusLabelEl.textContent = '🔔 ALARM RINGING!';
        focusStartBtn.textContent = 'Dismiss';
        focusStartBtn.classList.remove('primary');
        focusStartBtn.classList.add('alarm-stop');
        audioEngine.startAlarmLoop();
      }

      let driftTick = 0;
      function updateClockAndTimer() {
        const now = new Date();
        timeTextEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        dateTextEl.textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

        driftTick++;
        if (driftTick % 30 === 0) {
          const dx = Math.round((Math.random() - 0.5) * 28);
          const dy = Math.round((Math.random() - 0.5) * 20);
          centerBoxEl.style.transform = `translate(${dx}px, ${dy}px)`;
        }

        if (focusRunning && focusSeconds > 0) {
          focusSeconds--;
          if (focusSeconds === 0) {
            triggerAlarm();
          }
        }
        const mins = String(Math.floor(focusSeconds / 60)).padStart(2, '0');
        const secs = String(focusSeconds % 60).padStart(2, '0');
        focusTextEl.textContent = `${mins}:${secs}`;
      }

      if (navigator.getBattery) {
        navigator.getBattery().then((bat) => {
          const syncBat = () => {
            const pct = Math.round(bat.level * 100);
            batFillEl.style.width = `${pct}%`;
            batFillEl.style.background = bat.charging ? '#38bdf8' : pct <= 20 ? '#ef4444' : '#4ade80';
            batTextEl.textContent = `${pct}%${bat.charging ? ' ⚡' : ''}`;
          };
          syncBat();
          bat.addEventListener('levelchange', syncBat);
          bat.addEventListener('chargingchange', syncBat);
        }).catch(() => {
          batTextEl.textContent = 'AC Power';
        });
      } else {
        batTextEl.textContent = 'AC Power';
      }

      function toggleHud() {
        hudHidden = !hudHidden;
        stageEl.classList.toggle('hud-hidden', hudHidden);
        toggleHudBtn.textContent = hudHidden ? '👁️ Show HUD' : '🙈 Hide HUD';
      }

      function toggleCrt() {
        crtEnabled = !crtEnabled;
        stageEl.classList.toggle('crt-mode', crtEnabled);
        crtBtn.classList.toggle('active', crtEnabled);
      }

      function cycleAmbientSound() {
        const nextMode = audioEngine.cycleMode();
        audioBtn.textContent = nextMode.label;
        audioBtn.classList.toggle('active', nextMode.id !== 'off');
      }

      function setSpeed(nextSpeed) {
        speedMultiplier = Math.max(0.25, Math.min(3.0, Number(nextSpeed.toFixed(2))));
        speedBtn.textContent = `⚡ Speed: ${speedMultiplier}x`;
      }

      function exitScreenSaver() {
        cleanup();
        if (window.location.hash === '#/play/screensaver-app') {
          window.location.hash = '#/';
        }
      }

      function onMouseMove(e) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      }

      function onWheel(e) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.25 : -0.25;
        setSpeed(speedMultiplier + delta);
      }

      stageEl.addEventListener('mousemove', onMouseMove);
      stageEl.addEventListener('wheel', onWheel, { passive: false });

      toggleHudBtn.addEventListener('click', toggleHud);
      crtBtn.addEventListener('click', toggleCrt);
      audioBtn.addEventListener('click', cycleAmbientSound);
      speedBtn.addEventListener('click', () => {
        const presets = [0.5, 1.0, 1.5, 2.0, 3.0];
        const next = presets.find((p) => p > speedMultiplier) || presets[0];
        setSpeed(next);
      });

      nycStagePill.addEventListener('click', () => {
        if (typeof jumpNycStage === 'function') jumpNycStage();
      });

      overlayHost.querySelector('#ss-exit-btn').addEventListener('click', exitScreenSaver);

      overlayHost.querySelector('#ss-fullscreen-btn').addEventListener('click', () => {
        if (!document.fullscreenElement) stageEl.requestFullscreen().catch(() => {});
        else document.exitFullscreen().catch(() => {});
      });

      function applyExactTimerInput() {
        dismissAlarm();
        const m = Math.max(0, Math.min(999, parseInt(minInputEl.value, 10) || 0));
        const s = Math.max(0, Math.min(59, parseInt(secInputEl.value, 10) || 0));
        const total = Math.max(1, m * 60 + s);
        focusDuration = total;
        focusSeconds = total;
        focusRunning = false;
        focusStartBtn.textContent = 'Start';
        syncInputsFromDuration(total);
        updateClockAndTimer();
      }

      setExactBtn.addEventListener('click', applyExactTimerInput);
      [minInputEl, secInputEl].forEach((inp) => {
        inp.addEventListener('keydown', (e) => {
          e.stopPropagation();
          if (e.key === 'Enter') applyExactTimerInput();
        });
      });

      focusStartBtn.addEventListener('click', () => {
        audioEngine.init();
        if (alarmRinging) {
          dismissAlarm();
          return;
        }
        if (focusSeconds <= 0) {
          focusSeconds = focusDuration;
        }
        focusRunning = !focusRunning;
        focusStartBtn.textContent = focusRunning ? 'Pause' : 'Start';
      });

      focusPresetBtn.addEventListener('click', () => {
        dismissAlarm();
        const durations = [15 * 60, 25 * 60, 45 * 60];
        const nextIdx = (durations.indexOf(focusDuration) + 1) % durations.length;
        focusDuration = durations[nextIdx];
        focusRunning = false;
        focusSeconds = focusDuration;
        focusStartBtn.textContent = 'Start';
        focusPresetBtn.textContent = `${focusDuration / 60}m`;
        syncInputsFromDuration(focusDuration);
        updateClockAndTimer();
      });

      overlayHost.querySelector('#ss-focus-reset').addEventListener('click', () => {
        dismissAlarm();
        focusRunning = false;
        focusSeconds = focusDuration;
        focusStartBtn.textContent = 'Start';
        updateClockAndTimer();
      });

      overlayHost.querySelectorAll('[data-ss-bg]').forEach((btn) => {
        btn.addEventListener('click', () => applyBackground(btn.getAttribute('data-ss-bg')));
      });

      function onKey(e) {
        if (!document.body.contains(overlayHost)) return;
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        const k = e.key.toUpperCase();
        if (e.key === 'Escape') {
          e.preventDefault();
          exitScreenSaver();
        } else if (k === 'H') {
          toggleHud();
        } else if (k === 'C') {
          toggleCrt();
        } else if (k === 'M') {
          cycleAmbientSound();
        } else if (k === 'F') {
          if (!document.fullscreenElement) stageEl.requestFullscreen().catch(() => {});
          else document.exitFullscreen().catch(() => {});
        } else if (e.key >= '1' && e.key <= '9') {
          const idx = parseInt(e.key, 10) - 1;
          if (BACKGROUNDS[idx]) applyBackground(BACKGROUNDS[idx].id);
        }
      }
      window.addEventListener('keydown', onKey);

      const tickInterval = setInterval(updateClockAndTimer, 1000);
      updateClockAndTimer();
      applyBackground(currentBg);

      function cleanup() {
        stopCanvasAnim();
        audioEngine.destroy();
        clearInterval(tickInterval);
        window.removeEventListener('keydown', onKey);
        stageEl.removeEventListener('mousemove', onMouseMove);
        stageEl.removeEventListener('wheel', onWheel);
        document.documentElement.classList.remove('ss-active-lock');
        document.body.classList.remove('ss-active-lock');
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        if (overlayHost && overlayHost.parentNode) {
          overlayHost.parentNode.removeChild(overlayHost);
        }
        if (activeCleanup === cleanup) activeCleanup = null;
      }

      activeCleanup = cleanup;
      return { destroy: cleanup };
    },

    mount(container) {
      if (container) {
        container.innerHTML = `
          <div style="text-align:center; padding:48px 20px; color:#94a3b8;">
            <p style="font-size:1rem; font-weight:700; color:#f8fafc;">Ambient Screen Saver Active</p>
            <button type="button" id="ss-reopen-inline" style="background:linear-gradient(135deg,#0ea5e9,#6366f1); color:#fff; border:none; padding:10px 18px; border-radius:10px; font-weight:700; cursor:pointer;">
              🖼️ Re-open Fullscreen Screen Saver
            </button>
          </div>
        `;
        const btn = container.querySelector('#ss-reopen-inline');
        if (btn) btn.addEventListener('click', () => window.ScreenSaverApp.open());
      }
      return window.ScreenSaverApp.open();
    }
  };
})();
