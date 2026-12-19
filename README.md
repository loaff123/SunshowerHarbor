# Sunshower Harbor

**English** · [简体中文](README.zh-CN.md)

**[Explore in your browser](https://loaff123.github.io/SunshowerHarbor/)** · [60-second tour](https://loaff123.github.io/SunshowerHarbor/?tour) · [28 photos in 4K](https://loaff123.github.io/SunshowerHarbor/shots/)

[![Nagiura Harbor in a sunshower](shots/previews/01-nagiura.jpg)](https://loaff123.github.io/SunshowerHarbor/)

It’s 4:27 p.m. on July 21. The last ferry leaves Nagiura at five. Someone from the school band left a tote bag on the bench and two instrument cases on the steps. Watch the boat as the rain lets up. A ginger cat will emerge from underneath it.

This interactive Three.js miniature runs in a WebGL 2 browser. The scene follows the [design brief](https://github.com/Wendystar0628/AI-All-Round-Bench) and a visual reference. The models, textures and motion are generated in code. Give the harbor a few seconds to appear on the first visit. You can follow a fishing boat out of the harbor or slip beneath the surface. Each photo in the online gallery takes you to the same moment and camera angle in the scene.

| [Step aboard](https://loaff123.github.io/SunshowerHarbor/?view=helm) | [Dive below the pier](https://loaff123.github.io/SunshowerHarbor/?view=anchor) | [Find the cat](https://loaff123.github.io/SunshowerHarbor/?view=shelter) |
| --- | --- | --- |
| [![Wheelhouse](shots/previews/25-helm.jpg)](https://loaff123.github.io/SunshowerHarbor/?view=helm) | [![Underwater](shots/previews/22-anchor.jpg)](https://loaff123.github.io/SunshowerHarbor/?view=anchor) | [![Cat under the boat](shots/previews/06-shelter.jpg)](https://loaff123.github.io/SunshowerHarbor/?view=shelter) |
| [Wheelhouse in 4K](shots/25-helm.png) | [Underwater in 4K](shots/22-anchor.png) | [Cat in 4K](shots/06-shelter.png) |

Open **Guide** for camera controls and the photo album. Use **English / 中文** in the top right to switch languages without restarting. The controls fade when idle. Move the pointer, tap the scene or press Tab to bring them back. They stay hidden during frame export.

## Run offline

Choose **Code → Download ZIP** on GitHub and extract the entire archive. The included launcher requires Node.js (tested with version 22). On Windows, double-click **启动渔港.cmd** to open the harbor in your default browser. On any platform, you can run `node server.cjs --quiet` in the project directory and open the address it prints. The first load takes a few seconds to build the models, draw the textures and prepare the shaders. Leave the server window open while you explore. Press `Ctrl+C` or close the window to stop the server.

- Start at the [harbor overview](http://127.0.0.1:48735/index.html) and press **Space** for the one-minute tour. When the view returns to the harbor, the white boat finishes its trip and returns to its berth.
- Press **4** to board the boat, **7** to dive underwater or **Shift + 1** to visit the hillside practice room. Press **Home** to return to the overview.
- You can open the [4K gallery](shots/index.html) directly from the extracted folder. Click a photo to enlarge it, use the arrow keys to browse and press **Esc** to close it. Open the [gallery through the local server](http://127.0.0.1:48735/shots/index.html) to jump into the 3D scene from a photo.

## Explore

| Control | Action |
| --- | --- |
| Left-drag | Orbit around the point of interest. |
| Right-drag or Shift + left-drag | Pan. Move the target down to see the waterline and the cutaway. |
| Scroll | Zoom toward the pointer. |
| Double-click an object | Move closer and orbit around it. Double-click a boat to follow it. |
| Touch | Drag with one finger to orbit. Use two fingers to pan or pinch to zoom. |
| Space | Start the tour from the beginning. Press again to return to the overview, or drag or scroll to take over mid-shot. |
| 0, Home or Esc | Return to the overview. Time keeps moving. |

The camera can pass through windows, cabins and water. Press **0** if you get stuck inside a wall. On board, drag to look around and zoom in to read the instruments. Pan or zoom far enough out to leave the boat.

| Key | View | With Shift |
| --- | --- | --- |
| 1 | Four boats at the quay | Music stand by the window |
| 2 | Seagulls | Kitchen |
| 3 | Follow the cat | Tatami room and fan |
| 4 | Ride the white boat | Radar and fish finder |
| 5 | Warehouse | Fish crates and ice |
| 6 | Ferry terminal | Tote bag and ticket |
| 7 | School of fish | Cutaway view |
| 8 | Lighthouse and breakwater | Lantern optics |
| 9 | Hillside path | Instruments and umbrella |
| 0 | Harbor overview | Hermit crab on the seabed |

## Requirements

The local server listens only on `127.0.0.1`. The local links above use the default port, 48735. If that port is busy, use the alternate address in the server window. You can also serve the project directory with any static HTTP server and open `index.html`. Avoid opening the 3D scene via `file://`.

Use a browser with WebGL 2 and ES modules. Chrome or Edge with hardware acceleration works well. The renderer samples at twice the width and height of the window, so a 4K viewport can be demanding. Try a smaller window on devices with limited video memory. The [online gallery](https://loaff123.github.io/SunshowerHarbor/shots/) also works independently.

All dependencies are in `vendor/`. Offline use requires no internet connection, npm install or build step. The scene runs independently of the reference image, gallery, design brief and development files.

## Frame-by-frame capture

The [local autoplay link](http://127.0.0.1:48735/index.html?tour) plays all 14 shots in 60 seconds. For capture, set the browser viewport first (3840 × 2160 at a device pixel ratio of 1 is recommended). Open the regular scene, wait for `window.videoExport` and run this code in the page context. Have the host capture a screenshot after each `frame(i)` resolves.

```js
const film = window.videoExport
const { frames } = await film.begin('tour', { fps: 60 })
try {
  for (let i = 0; i < frames; i++) {
    await film.frame(i)
    // Capture the current frame here
  }
} finally {
  film.end()
}
```

`runs` contains `['tour']`. At 3 fps the tour has 180 frames. At 60 fps it has 3,600. Frame numbers start at zero and frame `i` represents `i / fps` seconds. The exporter controls the camera and clock until `end()` restores interaction. The browser sets the output size. Capture is independent of real-time playback speed. The project includes no prerecorded video.

## Source guide

- `src/main.js` assembles the models, sets up render layers and handles input and export. `tour.js` sequences the shots. `postcards.js` stores camera angles and times for the gallery.
- `model.js` provides geometry and batching tools. `light.js`, `surfaces.js` and `shafts.js` handle tonal bands, shadows, outlines, materials and shafts of light.
- `sea.js`, `wash.js` and `motion.js` share wave, route and wake data. The sea and puddles use real-time planar reflections with ripples and stepped tones. Boats follow curves, with stylized water and mooring responses.
- `boats.js`, `wheelhouse.js` and `mooring.js` build the vessels, interiors and lines. `quay.js`, `architecture.js` and `hill.js` build the waterfront and hillside homes.
- `rain.js`, `breeze.js`, `cat.js`, `gulls.js` and `tidepool.js` coordinate the weather, wildlife and reactions to the camera’s distance.

Nagiura is fictional. The project generates its models, patterns, signs and animation in code. Three.js r180, OrbitControls and RoundedBoxGeometry are included under the [MIT license](vendor/LICENSE).
