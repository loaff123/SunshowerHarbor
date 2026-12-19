import { T, V, pi, batch, live, releaseCaches, clamp, smooth, mix } from './model.js';
import { postcard } from './postcards.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { pipeline, style } from './light.js';
import { boats, fleet } from './boats.js';
import { marine } from './sea.js';
import { lighthouse } from './lighthouse.js';
import { serviceLane } from './service.js';
import { buildings } from './architecture.js';
import { hillside } from './hill.js';
import { street } from './street.js';
import { afterSchool } from './afterschool.js';
import { moor } from './mooring.js';
import { weather, navigationTime, shipMotion } from './motion.js';
import { tidepool } from './tidepool.js';
import { breeze } from './breeze.js';
import { weatherEffects } from './rain.js';
import { harborCat } from './cat.js';
import { gulls } from './gulls.js';
import { outerHarbor } from './horizon.js';
import { quay } from './quay.js';
import { tour, overview, duration, album } from './tour.js';

const canvas = document.querySelector('canvas');
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(25, 1, 0.1, 180);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.119;
controls.minDistance = 0.146;
controls.maxDistance = 88;
controls.screenSpacePanning = true;
controls.zoomToCursor = true;
controls.minPolarAngle = 0.018;
controls.maxPolarAngle = pi * 0.9;
const { renderer, resize, draw, prepare, primeLabels } = pipeline(canvas, scene, camera);
const tasks = [weather, navigationTime],
  root = live(scene);
// Split static zones at natural sightlines. A view through the boathouse
// window can discard the distant hill instead of submitting the whole island.
function block(name) {
  const region = live(root);
  region.name = name;
  region.userData.fixed = true;
  return region;
}
marine(scene, root, tasks);
prepare();
quay(block('Seawall'), tasks);
lighthouse(block('Light station'), tasks);
hillside(block('Terraces'), block('East garden'), tasks);
const drips = [];
street(block('Promenade'), tasks, drips);
afterSchool(block('Slipway'), drips);
buildings(block('Waterfront'), tasks, drips);
serviceLane(block('Back lane'));
const vessels = boats(scene, root, tasks);
moor(root, tasks, vessels);
breeze(root, tasks, vessels);
const catAt = harborCat(root, tasks);
const birds = gulls(root, tasks, vessels);
tidepool(root, tasks);
scene.userData.outer = outerHarbor(root, tasks);
weatherEffects(scene, root, tasks, drips, vessels);
batch(root, style);
releaseCaches();
primeLabels();
// Layer 3 holds stationary contact casters. Layer 4 is visible to the eye
// and sunlight, but excluded from both above-water reflection passes.
for (const parent of [root, ...root.children]) {
  if (parent === root || parent.userData.fixed) {
    for (const item of parent.children) if (item.isMesh && !item.material.transparent) item.layers.enable(3);
  }
  if (parent.userData.distant)
    parent.traverse((node) => {
      if (node.isMesh) {
        // The glass and printed details of the outer boat are drawn after
        // its depth pass. They should not erase the view into the pilothouse.
        const translucent = Boolean(node.material.uniforms.letter);
        node.layers.set(translucent ? 8 : 6);
        if (translucent) node.renderOrder = 5;
      }
    });
  if (parent.userData.submerged)
    parent.traverse((node) => {
      if (node.isMesh) node.layers.set(4);
    });
  if (parent.userData.seabedObject)
    parent.traverse((node) => {
      if (node.isMesh) node.layers.enable(7);
    });
}

// Exclude cutout labels and glass. Solid models provide an early depth
// test for expensive layers of overlapping ink on a close-up.
root.traverse((m) => {
  if (m.isMesh && m.material === style(null)) m.layers.enable(5);
});

const params = new URLSearchParams(location.search);
const still = params.has('still');
// Starting a new tour rewinds the world. Carry its animal poses into
// manual control if the viewer grabs the camera half way through a shot.
let leavingTour = false;
let mode = 'manual',
  time = 0,
  previous = 0,
  fps = 60,
  backup = null,
  focus = null,
  home = true,
  follow = 0;
let aboard = null;

// The viewer can orbit the helm, or zoom in and read a chart during the
// crossing. Carry the orbit centre in the vessel frame. For an exterior
// view, damp the angular part to avoid a wide camera swing in the narrows.
function board(boat) {
  const i = vessels.indexOf(boat);
  if (i < 0) return null;
  boat.updateWorldMatrix(true, false);
  return { i, frame: boat.matrixWorld.clone() };
}
const transform = new T.Matrix4(),
  turn = new T.Quaternion(),
  eyeDelta = V();
function carry(eye, aim) {
  const offset = eyeDelta.subVectors(eye, aim);
  const amount = smooth(7.3, 3.28, offset.length());
  turn.setFromRotationMatrix(transform);
  turn.normalize().slerp(identity, 1 - amount);
  aim.applyMatrix4(transform);
  eye.copy(aim).add(offset.applyQuaternion(turn));
}
const identity = new T.Quaternion();
function carryAboard(t) {
  const { i, frame } = aboard,
    boat = vessels[i];
  shipMotion(boat, fleet[i], i, t);
  boat.updateWorldMatrix(true, false);
  transform.copy(frame).invert().premultiply(boat.matrixWorld);
  frame.copy(boat.matrixWorld);
  if (focus) {
    carry(focus.to, focus.aim);
    return;
  }
  if (
    camera.position.distanceTo(controls.target) > 13.5 ||
    controls.target.distanceTo(boat.position) > 6.72
  ) {
    aboard = null;
    return;
  }
  carry(camera.position, controls.target);
}
function layout() {
  const dpr = Math.min(devicePixelRatio || 1, Math.max(1, Math.min(3840 / innerWidth, 2160 / innerHeight)));
  const w = Math.max(1, Math.round(innerWidth * dpr)),
    h = Math.max(1, Math.round(innerHeight * dpr));
  if (canvas.width !== w || canvas.height !== h || camera.aspect !== w / h) resize(w, h);
}
function place(pos, aim, fov) {
  camera.position.set(...pos);
  controls.target.set(...aim);
  camera.lookAt(controls.target);
  camera.fov = fov;
  camera.updateProjectionMatrix();
}
function stopMotion() {
  focus = null;
  follow = 0;
  aboard = null;
  controls.enableDamping = false;
  controls.update();
  controls.enableDamping = true;
}
function render(t, film = false) {
  camera.near = clamp(camera.position.distanceTo(controls.target) * 0.008, 0.014, 0.44);
  camera.updateProjectionMatrix();
  const ctx = { film: film || still, resume: leavingTour && !film };
  if (ctx.resume) leavingTour = false;
  for (const fn of tasks) fn(t, camera, ctx);
  draw(t);
}
function cinema(t) {
  place(...tour(t, camera.aspect));
  render(t, true);
}
function goHome() {
  stopMotion();
  controls.enabled = true;
  mode = 'manual';
  home = true;
  place(...overview(camera.aspect));
  render(time);
}
function play() {
  if (mode === 'export') return;
  if (mode === 'tour') {
    goHome();
    return;
  }
  stopMotion();
  leavingTour = true;
  home = false;
  mode = 'tour';
  time = 0;
  previous = performance.now();
  cinema(0);
}
function cancelCamera(e) {
  if (mode === 'export') return;
  if (mode === 'tour') mode = 'manual';
  const pan = e?.type === 'pointerdown' && (e.button === 2 || e.ctrlKey || e.shiftKey || e.metaKey);
  if (pan || !e || focus) aboard = null;
  else if (follow === 4 || follow === 14) aboard = board(vessels[0]);
  focus = null;
  home = false;
  follow = 0;
}
function placeAlbum(key, t) {
  if (key === 4 || key === 14) shipMotion(vessels[0], fleet[0], 0, t);
  place(...album(key, t, camera.aspect, vessels[0], catAt, birds));
}
function shortcut(key) {
  if (mode === 'export') return;
  if (key === 0) {
    goHome();
    return;
  }
  cancelCamera();
  stopMotion();
  follow = [3, 4, 14].includes(key) ? key : 0;
  placeAlbum(key, time);
  render(time);
}
function reframe(e) {
  if (mode === 'export') return;
  cancelCamera();
  stopMotion();
  const ray = new T.Raycaster();
  ray.layers.enable(4);
  ray.setFromCamera({ x: (2 * e.clientX) / innerWidth - 1, y: 1 - (2 * e.clientY) / innerHeight }, camera);
  const picked = ray.intersectObject(root, true).find((hit) => {
    let p = hit.object;
    while (p) {
      if (!p.visible) return false;
      p = p.parent;
    }
    return hit.distance > camera.near;
  });
  if (!picked) return;
  const { point } = picked;
  const forward = camera.position.clone().sub(point);
  // A detail already at the orbit limit must not send the eye backwards
  // or allow a pick through to the wall on the far side of a cabin.
  const range = forward.length();
  if (range < controls.minDistance) return;
  let parent = picked.object;
  while (parent.parent && parent.parent !== root) parent = parent.parent;
  aboard = board(parent);
  const depth = clamp(range * 0.486, controls.minDistance, 10.84);
  focus = {
    since: time,
    aim: point,
    from: camera.position.clone(),
    old: controls.target.clone(),
    to: forward.setLength(depth).add(point),
    fov: camera.fov,
  };
}
// Let Three.js re-create its context before repainting a held export frame.
// A tab that was suspended should also keep its current camera and clock.
const gl = renderer.getContext();
canvas.addEventListener('webglcontextrestored', () => {
  layout();
  draw(time);
  previous = performance.now();
});
function animate(now) {
  if (gl.isContextLost()) {
    requestAnimationFrame(animate);
    return;
  }
  const dt = clamp((now - previous) * 0.001, 0, 0.148);
  previous = now;
  if (mode === 'tour') {
    time += dt;
    if (time >= duration) goHome();
    else cinema(time);
  } else if (mode === 'manual') {
    time += dt;
    if (follow) placeAlbum(follow, time);
    if (aboard) carryAboard(time);
    if (focus) {
      const k = smooth(0, 0.815, time - focus.since);
      camera.position.lerpVectors(focus.from, focus.to, k);
      controls.target.lerpVectors(focus.old, focus.aim, k);
      camera.fov = mix(focus.fov, Math.min(focus.fov, 34.8), k);
      if (k === 1) focus = null;
    }
    controls.update();
    render(time);
  }
  requestAnimationFrame(animate);
}
canvas.addEventListener('pointerdown', cancelCamera, true);
canvas.addEventListener('wheel', cancelCamera, { capture: true, passive: true });
canvas.addEventListener('dblclick', reframe);
addEventListener('resize', () => {
  layout();
  if (mode === 'manual') {
    if (home) place(...overview(camera.aspect));
    if (follow) placeAlbum(follow, time);
    render(time);
  } else cinema(time);
});
addEventListener('keydown', (e) => {
  if (e.code === 'Space' && e.target.closest?.('#viewer-tools')) return;
  if (mode === 'export' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^(Digit|Numpad)[0-9]$/.test(e.code)) {
    const number = Number(e.code.at(-1));
    shortcut(e.shiftKey ? number + 10 : number);
  }
  if (e.code === 'Space') {
    e.preventDefault();
    play();
  }
  if (e.code === 'Home' || e.code === 'Escape') {
    e.preventDefault();
    goHome();
  }
});

// Do not advance either the viewer clock or the film clock from requestAnimationFrame
// while a caller owns the export. The GL fence makes the frame capture-ready.
function present(t) {
  // The host may resize and request a frame before the resize event is delivered.
  layout();
  time = t;
  cinema(time);
  gl.finish();
}
function waitForRestore() {
  return new Promise((resolve, reject) => {
    function ready() {
      clearTimeout(timer);
      resolve();
    }
    const timer = setTimeout(() => {
      canvas.removeEventListener('webglcontextrestored', ready);
      reject(new Error('WebGL context has not been restored'));
    }, 15000);
    canvas.addEventListener('webglcontextrestored', ready, { once: true });
  });
}
window.videoExport = {
  runs: ['tour'],
  async begin(id, options = {}) {
    const rate = options.fps ?? 60;
    if (id !== 'tour') throw new RangeError('Unknown camera run');
    if (!Number.isFinite(rate) || rate <= 0) throw new RangeError('FPS must be positive');
    if (gl.isContextLost()) await waitForRestore();
    if (mode !== 'export')
      backup = {
        position: camera.position.toArray(),
        aim: controls.target.toArray(),
        fov: camera.fov,
        time,
        home,
        follow,
        aboard,
        focus,
      };
    stopMotion();
    fps = rate;
    mode = 'export';
    document.getElementById('viewer-tools').hidden = true;
    controls.enabled = false;
    // Prime all render targets at the caller's resolution before exposing
    // frame zero. This also covers begin() immediately after a viewport resize.
    layout();
    cinema(1 / 60);
    present(0);
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (mode === 'export' && time === 0) present(0);
    return { frames: Math.round(duration * fps) };
  },
  async frame(i) {
    if (mode !== 'export') throw new Error('Call begin before frame');
    if (!Number.isInteger(i) || i < 0 || i >= Math.round(fps * duration))
      throw new RangeError('Invalid frame');
    if (gl.isContextLost()) await waitForRestore();
    present(i / fps);
    if (gl.isContextLost()) {
      await waitForRestore();
      present(i / fps);
    }
  },
  end() {
    if (mode !== 'export') return;
    mode = 'manual';
    document.getElementById('viewer-tools').hidden = still;
    controls.enabled = true;
    previous = performance.now();
    time = backup.time;
    home = backup.home;
    follow = backup.follow;
    aboard = backup.aboard;
    focus = backup.focus;
    if (home) place(...overview(camera.aspect));
    else place(backup.position, backup.aim, backup.fov);
    backup = null;
    render(time);
  },
};

// Named views for photography or an embedding page. No overlay is created.
export function view(pos, aim, fov, t = 0) {
  if (mode === 'export') return;
  layout();
  place(...(pos ? [pos, aim, fov] : overview(camera.aspect)));
  render(t, true);
}
export function stats() {
  return {
    ...renderer.info.render,
    geo: renderer.info.memory.geometries,
    tex: renderer.info.memory.textures,
  };
}
// A photograph in the optional gallery is a starting point, not a separate
// viewer. Resume the harbour from that instant, with the camera unlocked.
function openView(id) {
  if (mode === 'export') return;
  const shot = postcard(id, camera.aspect);
  if (!shot || id === 'nagiura') {
    time = 0;
    goHome();
    return;
  }
  stopMotion();
  mode = 'manual';
  home = false;
  leavingTour = true;
  time = shot.time;
  place(...shot.pose);
  render(time, true);
  if (id === 'helm') aboard = board(vessels[0]);
}
layout();
if (params.has('tour')) play();
else if (params.has('view')) openView(params.get('view'));
else goHome();
previous = performance.now();
if (!still) requestAnimationFrame(animate);
