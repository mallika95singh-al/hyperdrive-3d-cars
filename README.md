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
