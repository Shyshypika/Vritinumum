# 🎮 Vritinmum Educational Games Portal

An interactive web portal featuring over **50 total playable educational simulations, strategy games, and offline arcade challenges**, powered by a **Liquid Logic** glassmorphism UI engine, a playtime coin & quest economy, a custom theme forge, an AI tutor, and an **Opera GX-style** background music player.

## ✨ Core Platform Features

* **🔬 22 Standalone STEM Labs & Strategy Games:** Dedicated interactive modules covering nuclear engineering, semiconductor fabrication, astrophysics, chemistry, electronics, physics, economics, and classic strategy.
* **🕹️ 30-Game Offline Arcade Lab (`offline-arcade-lab.js`):** A self-contained collection of 30 arcade, puzzle, board, and mental-training games playable directly in the browser without external game servers.
* **🫧 Liquid Logic UI & Typography Studio (`portal-theme.js`):**
  * Dynamic glassmorphism surfaces, adjustable backdrop blur, specular cursor-tracking button sheen, and ambient floating color orbs.
  * Customizable fonts (*Inter*, *Space Grotesk*, *Outfit*, *JetBrains Mono*, *Fira Code*, *Merriweather*), custom text colors, heading weights, and UI scaling.
* **🪙 Playtime Coin Economy & Quests (`1 🪙 / 5 Mins`):**
  * Automatically tracks active playtime across all games and quests (pausing when you switch browser tabs) and awards **1 🪙 every 5 minutes**, plus bonus coins for completing quests and milestones.
* **🎨 Theme Shop & Custom Theme Forge:**
  * Includes **6 free starter themes**, **6 coin-unlockable themes**, and a **Custom Theme Forge** (`4 🪙`) to design, name, and save custom color palettes.
* **🤖 AI Tutor & Ambient Utilities:**
  * Includes an integrated AI study assistant (`puter-ai-tutor.js`), interactive desktop widgets (`widgets.js`), dynamic screensavers (`screensaver.js`), and an **Opera GX-style** music player (`music-player.js`).

## 🔬 Standalone `edu-games` Modules & Simulations

### ⚛️ Physics, Astronomy & Earth Sciences
* **Asteroid Impact Simulator (`asteroid_impact_simulator.js`):** Model celestial impact trajectories, crater formation, kinetic energy release, and planetary effects.
* **Astro-Petrology Lab (`astro_petrology_lab.js`):** Analyze extraterrestrial rock samples, mineral compositions, and planetary geology.
* **Fluid Physics Lab (`fluid_physics_lab.js`):** Interactive fluid dynamics sandbox exploring viscosity, flow velocity, pressure gradients, and turbulence.
* **Mechanics Physics Lab (`mechanics_physics_lab.js`):** Experiment with Newtonian kinematics, forces, collisions, gravity, and momentum conservation.
* **Cloth Physics Lab (`cloth_physics_lab.js`):** Real-time soft-body spring-mass mesh simulation demonstrating tension, gravity, tearing, and wind forces.
* **Temperature & Thermodynamics Lab (`temperature_lab.js`):** Explore heat transfer, thermal conductivity, phase changes, and specific heat capacity.
* **Prism Path (`prism-path.js`):** Optics and light-refraction puzzle lab utilizing mirrors, prisms, and beam splitting.

### ⚡ Engineering, Electronics & Industrial Labs
* **PWR Nuclear Simulator (`pwr_simulator.js`):** Full Pressurized Water Reactor control room simulation managing control rods, coolant loops, steam turbines, and grid output.
* **Silicon Foundry (`silicon_foundry.js`):** Semiconductor manufacturing lab simulating photolithography, doping, wafer etching, and microchip fabrication.
* **Circuit Crafter (`circuit-crafter.js`):** Interactive electronics workbench for wiring components, testing voltage/current, and building live logic circuits.
* **Radar & Radio Simulator (`radar_radio_sim.js`):** Signal propagation, frequency modulation, waveform sweep, and radar target detection lab.
* **Oscillator Lab (`oscillator_lab.js`):** Electronic waveform and frequency synthesis lab exploring sine, square, triangle, and sawtooth signals.
* **Precision Welding Lab (`welding_lab.js`):** Hands-on industrial fabrication simulation testing torch angle, travel speed, heat control, and bead consistency.
* **Ore Refinery Lab (`ore_refinery_lab.js`):** Metallurgy and chemical processing simulation covering crushing, smelting, separation, and purification stages.

### 🧬 Chemistry, Biology & Mathematics
* **Molecule Forge (`molecule-forge.js`):** Interactive molecular builder for assembling chemical bonds, testing valency, and exploring 3D/2D molecular structures.
* **DNA Sequencer (`dna-sequencer.js`):** Genetics and molecular biology lab for decoding base pairs, transcription, translation, and genetic mutations.
* **Graph Lab (`graph-lab.js`):** Interactive mathematical function plotter and analytical graphing environment.

### 🧠 Strategy, Trivia, Word & Economics Games
* **Chess Strategy Lab (`chess-strategy-lab.js`):** Full-featured chess engine with tactical analysis, board evaluation, and strategy practice.
* **Krillion Trivia (`krillion-trivia.js`):** Expansive multi-category knowledge quiz and rapid-fire trivia challenge.
* **Wordle Unlimited (`wordle-unlimited.js`):** Endless five-letter vocabulary deduction game with streak tracking and instant replay.
* **Stock Market Lab (`stock_market_lab.js`):** Real-time financial market simulation for practicing portfolio management, risk analysis, and market trends.

## 🕹️ 30-Game Offline Arcade Lab (`offline-arcade-lab.js`)

In addition to the standalone modules above, `offline-arcade-lab.js` packs **30 self-contained mini-games** into a single unified arcade launcher:

* **🎯 Arcade & Reflex (10 Games):** *Suika Fruit Merge*, *Neon Cyber Snake*, *Flappy Plasma Orb*, *Cyber Brick Breaker*, *Neon Air Pong*, *Asteroid Field Blaster*, *Space Invader Wave*, *Cyber Dino Runner*, *Orbital Target Clicker*, and *Hyper Reflex Test*.
* **🧩 Logic & Board Classics (10 Games):** *2048 Neon Slide*, *Connect 4 Gravity*, *Cyber Minesweeper*, *Tic-Tac-Toe Pro*, *Battleship Blitz*, *Nim Stones Strategy*, *Lights Out Matrix*, *Sliding 15 Puzzle*, *Memory Pairs Matrix*, and *Simon Color Echo*.
* **🧮 Math, Word & Brain Training (10 Games):** *Speed Mental Math*, *Algebra Balance Scale*, *Prime Number Sieve*, *Binary Bit Flipper*, *Cyber Word Scramble*, *Terminal Speed Typer*, *Number Guesser Pro*, *Cosmic Yahtzee Dice*, *Blackjack 21 Trainer*, and *Stroop Color Focus*.

## 📁 Project Structure

```text
├── index.html                           # Main portal entry point
├── edu-games/
│   ├── portal-theme.js                  # Liquid Logic UI engine, Coin/Quest economy & Theme Forge
│   ├── music-player.js                  # Opera GX-style background music dock & visualizer
│   ├── puter-ai-tutor.js                # Integrated AI tutor & study assistant
│   ├── widgets.js                       # Portal productivity & utility widgets
│   ├── screensaver.js                   # Ambient animated screensaver engine
│   ├── offline-arcade-lab.js            # 30-game offline arcade & puzzle suite
│   ├── pwr_simulator.js                 # Pressurized Water Reactor nuclear simulator
│   ├── silicon_foundry.js               # Semiconductor & microchip fabrication lab
│   ├── molecule-forge.js                # Interactive chemical bonding & molecular builder
│   ├── dna-sequencer.js                 # Genetics & DNA base-pair sequencing lab
│   ├── chess-strategy-lab.js            # Chess engine & tactical trainer
│   ├── krillion-trivia.js               # Multi-category trivia game
│   ├── ore_refinery_lab.js              # Metallurgy & ore processing simulation
│   ├── radar_radio_sim.js               # Radar sweep & radio frequency lab
│   ├── fluid_physics_lab.js             # Fluid dynamics simulation
│   ├── mechanics_physics_lab.js         # Classical mechanics physics sandbox
│   ├── astro_petrology_lab.js           # Planetary geology & mineral analysis
│   ├── graph-lab.js                     # Mathematical function graphing tool
│   ├── stock_market_lab.js              # Financial trading & portfolio simulator
│   ├── asteroid_impact_simulator.js     # Celestial impact & crater simulation
│   ├── welding_lab.js                   # Precision welding simulator
│   ├── temperature_lab.js               # Thermodynamics & heat transfer lab
│   ├── circuit-crafter.js               # Electronic circuit builder
│   ├── wordle-unlimited.js              # Endless Wordle puzzle game
│   ├── prism-path.js                    # Optics & light refraction puzzle
│   ├── oscillator_lab.js                # Electronic waveform & frequency lab
│   └── cloth_physics_lab.js             # Soft-body cloth physics simulation
└── Assets/
    └── MUSIC/                           # Background soundtrack MP3 files
```

## 🚀 Getting Started

1. **Clone or download** the repository to your local machine.
2. **Start a local web server** from the project root (recommended so audio files and ES modules load cleanly):
   ```bash
   npx serve .
   ```
   *(Or use Python: `python -m http.server 8080`)*
3. Open `http://localhost:8080` in your browser.

## 🛠️ Developer API

Games and quests in the portal can interact with the theme and coin systems using the global window helpers exposed by `portal-theme.js`:

* **Award Bonus Coins:**
  ```javascript
  window.PortalCoins?.add(2, 'Bonus Milestone');
  ```
* **Complete a Quest (One-Time Reward):**
  ```javascript
  window.PortalCoins?.completeQuest('quest_id', 3);
  ```
* **Control Theme or Studio Drawer:**
  ```javascript
  window.VritinmumTheme?.openSettings();
  window.VritinmumTheme?.setTheme('liquid_glass');
  ```

## 🎵 Soundtrack & Music Credits

All background tracks are stored locally in `Assets/MUSIC/` and played through the built-in **GX Soundtrack** player:

| Track Title | File Name | Origin / Credit |
| :--- | :--- | :--- |
| **Restoration** | `Restoration.mp3` | Adaptive Opera GX background music track composed by **Brian Hazerjian** |
| **SOLARIS** | `SOLARIS.mp3` | Original song **SOLARIS** by **Mathias Fritsche & Rob Landes** |
| **Wet Hands (Orchestral)** | `wet_hands_orchestral.mp3` | Originally composed by **C418 (Daniel Rosenfeld)** for *Minecraft*; orchestral remaster by [**Gerbino Scores**](https://www.youtube.com/watch?v=3cmEMWnFySU) (*"Minecraft's Music, but I Made It 100x More Emotional"*) |
| **Sweden (Orchestral)** | `sweden_orchestral.mp3` | Originally composed by **C418 (Daniel Rosenfeld)** for *Minecraft*; orchestral remaster by [**Gerbino Scores**](https://www.youtube.com/watch?v=3cmEMWnFySU) (*"Minecraft's Music, but I Made It 100x More Emotional"*) |
| **Mice on Venus (Orchestral)** | `mice_on_venus_orchestral.mp3` | Originally composed by **C418 (Daniel Rosenfeld)** for *Minecraft*; orchestral remaster by [**Gerbino Scores**](https://www.youtube.com/watch?v=3cmEMWnFySU) (*"Minecraft's Music, but I Made It 100x More Emotional"*) |

## 🙌 Credits & Attributions

* **Portal Architecture, Liquid Logic UI & Game Suite:** Built for the **Vritinmum Educational Games Portal**.
* **UI Inspiration:** Corner music dock and equalizer design inspired by **Opera GX**.
* **Icons:** [Lucide Icons](https://lucide.dev/) (loaded via jsDelivr / cdnjs).
* **Styling & Typography:** [Tailwind CSS](https://tailwindcss.com/) and [Google Fonts](https://fonts.google.com/) (*Inter*, *Space Grotesk*, *Outfit*, *JetBrains Mono*, *Fira Code*, *Merriweather*).
