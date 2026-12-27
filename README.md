# hyperdrive-3d-cars
Futuristic HD 3D Cars Showcase Website with interactive Three.js 3D showroom, smooth animations, neon lighting, and hypercar configurator.
# HYPERDRIVE 3D — Futuristic Hypercar Showroom

Futuristic HD 3D Cars Showcase Website with an interactive **Three.js** 3D showroom, smooth animations, neon lighting, and a real-time hypercar configurator.

## Features

- **Full-Screen Interactive 3D Showroom:** Built with Three.js (`r128`) featuring a procedural futuristic hypercar on a rotating neon turntable, reflective floor grid, dynamic point/spot lights, and a floating particle starfield.
- **Glassmorphism Futuristic HUD:**
  - **Car Model Selector:** Switch seamlessly between **Phantom X9**, **CyberVortex GT**, and **Solaris EV-R** with live geometry and telemetry updates.
  - **Real-Time Paint Configurator:** Choose from Cyber Cyan, Neon Magenta, Quantum Violet, Solaris Orange, Titanium White, and Stealth Obsidian with smooth color interpolation.
  - **Lighting Modes:** Toggle between **Neon Cyberpunk**, **Studio White**, and **Sunset Drive** environments.
  - **Camera Views:** Instant smooth transitions to **Orbit**, **Front**, **Rear**, **Side**, and **Top** angles.
  - **Animated Telemetry Panel:** Real-time specs for Top Speed, 0–100 km/h, Horsepower, and Range/Battery, plus an **Auto-Rotate** toggle.
- **Featured Fleet & Technical Matrix:** Scroll down to browse featured hypercar cards (click any card to load it in the 3D showroom) and filterable comparison specs.

## Controls Guide

| Action | Control |
| --- | --- |
| **Orbit Camera** | Left-click + Drag (or Touch Drag) |
| **Zoom In / Out** | Mouse Scroll Wheel |
| **Switch Model / Paint / Lighting** | Left HUD Configurator Panel |
| **Switch Camera Angle** | Bottom HUD Camera Buttons |
| **Toggle Turntable Rotation** | Right HUD `AUTO-ROTATE` Button |

## Running Locally

1. Clone the repository:
   ```bash
   gh repo clone mallika95singh-al/hyperdrive-3d-cars
   cd hyperdrive-3d-cars
   ```
2. Open `index.html` directly in any modern WebGL-enabled browser, or serve it with a local static server:
   ```bash
   npx serve .
   # or
   python -m http.server 8080
   ```

## Deploying to GitHub Pages

1. Go to your repository **Settings** -> **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Select the `main` branch and `/ (root)` folder, then click **Save**.
4. Wait a minute for the deployment to finish and open the published GitHub Pages URL shown at the top of the Pages settings.

## 3D Cockpit Driving Simulator (`simulator.html`)

Launch the interactive **3D Cockpit Driving Simulator** directly from the navbar or hero section of `index.html` (or open `simulator.html`).

### Featured Concept Hypercars
1. **Aether White EV** — Sleek pearl-white aerodynamic hypercar with warm-gold wraparound LED headlights, cyan side glow, and active aero downforce.
2. **Mirage Chrome Hover** — Mirror-chrome futuristic mag-lev hover hypercar with reflective aero wheel covers, glowing thruster rings, and dynamic hover bobbing physics.
3. **Aurelia Gold Luxury** — White & gloss-black luxury concept hypercar with glowing amber/gold side intakes and twin-vortex hybrid acoustics.

### Cockpit & Simulator Features
- **Dual Camera System:** First-person Cockpit View (over-the-hood highway perspective) + Exterior Chase Cam toggle.
- **Interactive Controls:** Smooth SVG steering wheel (keyboard or mouse/touch drag), metallic **Clutch**, **Brake**, and **Accelerator** pedals.
- **Auto & Manual Transmission:** Toggle between **Auto (`P, R, N, D`)** and **Manual (`R, N, 1–6`)** modes (Manual mode requires holding Clutch to shift).
- **Digital Instrument Cluster:** Real-time Speedometer (`km/h`), RPM gauge, active Gear indicator, Energy/Battery bar, and Engine Start/Stop button.
- **Web Audio API & Stereo Speakers:** Pulsing dual equalizer speakers, dynamic engine/hover synthesis, and built-in ambient synthwave music player.
- **Touch Infotainment Screen:** Working *Navigation / Mini-Map*, *Climate / AC Control*, *Media & Speakers*, *Car Diagnostics*, and *Lighting / Neon Mode* apps.

### Simulator Keyboard Controls
| Key | Action |
| --- | --- |
| `W` / `↑` | Accelerator |
| `S` / `↓` | Brake |
| `A` / `D` or `←` / `→` | Steer Left / Right |
| `C` | Hold Clutch Pedal (required for Manual gear shifts) |
| `Shift` / `E` / `Q` | Shift Gear Up / Down |
| `Enter` | Engine Start / Stop |
| `V` | Toggle Cockpit / Chase Camera |
| `M` | Play / Pause Ambient Synth Music |
