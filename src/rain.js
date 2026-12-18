import { T, V, pi, rng, smooth, ball, waterdrop } from './model.js';
import { U, common } from './light.js';
import { wave, ripple } from './sea.js';
import './quay.js';
import { swell } from './sea.js';
import { shipMotion, sailing, crestsAt, crossedWave } from './motion.js';
import { fleet } from './boats.js';

const hulls = Array.from({ length: 4 }, () => new T.Vector4());
U.hulls = { value: hulls };
// The first surface along a rain path is found in a live top-down depth
// map. Work in world units so the same strand ends against the same rung,
// canopy or wave regardless of which angle the viewer chooses.
const showerVS =
  wave +
  /* glsl */ `
attribute vec4 drift;
attribute vec2 corner;
uniform vec2 uSize;
uniform float time,rain;
uniform sampler2D shelter;
uniform vec4 swells[9];
varying vec2 along;
varying vec3 wp;
varying float strength,heat,impact,tilt;
float roof(vec3 p){
  if(max(abs(p.x),abs(p.z))>11.995)return -50.;
  vec2 uv=p.xz*vec2(1.,-1.)/24.+.5;
  float h=(1.-textureLod(shelter,uv,0.).r)*10.7;
  if(p.z< -5.802 || (p.z<8.497 && p.x< -5.152))return max(h,1.34);
  if(h>.075 || p.y>.44 || p.x< -5.22 || p.z< -5.88)return h;
  float sea=heightAt(p.xz,time);
  if(swells[0].w+swells[4].w+swells[8].w>.0001){
    for(int i=0;i<9;i++){
      vec4 q=swells[i];
      float d=length(p.xz-q.xy)-q.z;
      sea+=.087*q.w*exp(-d*d*2.74)*cos(d*5.03);
    }
  }
  return h>.001?max(h,sea):sea;
}
void main(){
  gl_Position=vec4(2.,2.,2.,1.);
  float amount=1.-smoothstep(.52*rain+.058,.52*rain+.112,position.x);
  if(amount<.001)return;
  float speed=5.16+1.78*drift.w;
  float travel=mod(time*speed+12.65-drift.y,12.65);
  float launch=time-travel/speed;
  vec2 dir=vec2(-.224-.032*sin(launch*1.67+drift.y),-.064);
  vec3 pt=vec3(drift.x,10.7,drift.z);
  vec3 side=vec3(dir.x,-1.,dir.y);
  impact=-1.;
  // The gust advances in the negative X direction. Use the actual time
  // of passage for each interval, rather than shifting the whole shower.
  for(int j=0;j<24;j++){
    float dist=float(j)*.475;
    float stepY=.475;
    if(dist>=travel)break;
    float front=23.-6.23*mod(launch+(dist+.2375)/speed+17.,30.);
    float w=1.-smoothstep(0.,4.88,abs(pt.x+.54*pt.z-front-.078));
    side=vec3(dir.x-.353*w,-1.,dir.y-.112*w);
    vec3 next=pt+stepY*side;
    if(next.y<=roof(next)){
      // Bracket actual contact, including roof edges and small steps.
      float lo=0.,hi=stepY;
      for(int k=0;k<7;k++){
        float mid=(lo+hi)*.5;
        vec3 q=pt+mid*side;
        if(q.y<=roof(q))hi=mid;else lo=mid;
      }
      // Always search the complete interval before clipping it to the
      // current time. This prevents backtracking over a narrow ledge.
      if(travel<dist+hi){pt+=(travel-dist)*side;break;}
      pt+=hi*side;
      float h=roof(pt);
      if(abs(pt.y-h)>.023 || drift.w<.574)return;
      // Only let rings spread on continuous surfaces. A leaf tip or
      // front edge of a step can intercept the rain but can't hold a pool.
      if(h>.11){
        vec3 shift=vec3(.047,0.,.037);
        if(abs(h-roof(pt+shift))>.055 || abs(h-roof(pt-shift))>.055)return;
        shift.xz=vec2(-.037,.047);
        if(abs(h-roof(pt+shift))>.055 || abs(h-roof(pt-shift))>.055)return;
      }
      pt.y=h+.006;
      impact=(travel-10.7+h)*4.67/speed;
      if(impact>1.)return;
      impact=max(0.,impact);
      break;
    }
    pt+=min(stepY,travel-dist)*side;
  }
  if(max(abs(pt.x),abs(pt.z))>11.984 || pt.y< -.47)return;
  if(impact<0. && pt.y<=roof(pt))return;
  vec4 head=projectionMatrix*viewMatrix*vec4(pt,1.);
  if(head.w<.32)return;
  wp=pt;
  heat=position.y;
  strength=(.414+.602*drift.w)*amount*smoothstep(.41,1.98,head.w)*smoothstep(0.,.48,travel);
  tilt=1.;
  if(impact>=0.){
    tilt=normalize(cameraPosition-pt).y;
    if(tilt< -.055)return;
    along=vec2(corner.x,2.*corner.y-1.);
    vec2 size=projectionMatrix[1][1]*vec2(uSize.y/uSize.x,1.)*.089;
    strength*=smoothstep(.65,3.2,size.y*uSize.y*.5/head.w);
    head.xy+=along*size;
    gl_Position=head;
    return;
  }
  along=corner;
  float length3d=.116+.212*drift.w;
  vec4 tail=projectionMatrix*viewMatrix*vec4(pt-side*length3d,1.);
  vec2 screen=(tail.xy/tail.w-head.xy/head.w)*uSize;
  vec2 right=normalize(vec2(screen.y,-screen.x)+.00001);
  vec4 q=mix(head,tail,corner.y*min(1.,uSize.y*.096/max(length(screen),.002)));
  q.xy+=right*(.81+.792*drift.w)*corner.x*q.w/uSize*max(1.,uSize.y/990.);
  gl_Position=q;
}
`;
const showerFS =
  common +
  /* glsl */ `
varying vec2 along;
varying vec3 wp;
varying float strength,heat,impact,tilt;
float spray(vec2 uv,float t,float dist,float h){
  vec2 d=uv-vec2(dist*t,4.*h*t*(1.-t));
  float r=length(d*vec2(1.,.74));
  float e=max(.015,fwidth(r)*.54);
  return (1.-smoothstep(.051-e,.064+e,r))*(1.-smoothstep(.62,.94,t))*min(1.,.082/e);
}
void main(){
  if(strength<.0001)discard;
  float sunbeam=sunshine(wp)*(.25+.75*lightAt(wp,sun));
  float sparkle=pow(max(0.,cos(3.7*time+heat*61.)),8.);
  vec3 color=mix(vec3(.767,.963,1.),vec3(1.,.912,.56),sunbeam*(.33+.67*heat));
  float glimmer=sparkle*sunbeam;
  color+=vec3(.066,.041,.013)*sunbeam;
  float alpha;
  if(impact>=0.){
    // The streak opens into two tiny parabolic drops and an expanding ring.
    float r=length(vec2(along.x,along.y/max(.13,tilt)));
    float aa=max(.01,.58*fwidth(r));
    float d=abs(r-.057-.842*impact);
    float ring=(1.-smoothstep(.012-aa,.032+aa,d))*min(1.,.056/aa);
    float a=spray(along,impact,.398+.31*heat,.263+.214*heat);
    float b=spray(along,min(1.,impact*1.25),-.449-.243*heat,.516-.19*heat);
    alpha=strength*(1.01*ring*(1.-impact)+.972*(a+b));
  }else{
    alpha=(1.-abs(along.x)*.728)*(1.-along.y*.86)*strength;
    alpha*=.936+glimmer*.59;
  }
  gl_FragColor=vec4(color+glimmer*vec3(.223,.178,.163),min(1.,alpha));
}`;

function add(scene, geometry, vertex, fragment, order, extra = {}, blending = T.NormalBlending) {
  let mat = new T.ShaderMaterial({
    uniforms: { ...U, ...extra },
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    blending,
    side: T.DoubleSide,
  });
  mat.forceSinglePass = true;
  let m = new T.Mesh(geometry, mat);
  m.layers.set(2);
  m.renderOrder = order;
  scene.add(m);
  return m;
}
function shower(scene) {
  const r = rng(32922),
    count = 8664;
  const data = [],
    corner = [],
    attr = [],
    faces = [];
  for (let i = 0; i < count; i++) {
    let a = r(-11.96, 16.45),
      b = r(0, 12.65),
      c = r(-12, 13.65),
      size = r(0.12, 1),
      u = r(),
      v = r(),
      k = i * 4;
    for (let j = 0; j < 4; j++) {
      data.push(a, b, c, size);
      corner.push(j % 2 === 0 ? -1 : 1, Math.floor(j / 2));
      attr.push(u, v, 0);
    }
    faces.push(k, k + 1, k + 2, k + 1, k + 2, k + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(attr, 3));
  g.setAttribute('drift', new T.Float32BufferAttribute(data, 4));
  g.setAttribute('corner', new T.Float32BufferAttribute(corner, 2));
  g.setIndex(faces);
  add(scene, g, showerVS, showerFS, 9).frustumCulled = false;
}
const wetFS =
  common +
  ripple +
  /* glsl */ `
uniform mat4 wetVP;
uniform sampler2D wetMirror;
varying vec3 wp;
varying vec2 q;
void main(){
  if(cameraPosition.y<wp.y)discard;
  float n=fbm(wp.xz*2.15);
  float d=length(q)*1.117+.653*(n-.5)+.196*(noise(wp.xz*11.)-.5)+.074*(noise(wp.xz*31.)-.5);
  float rim=1.-smoothstep(.868,.906,d);
  float wet=1.-smoothstep(.916,1.045,d);
  if(wet<.005)discard;
  float gleam=lightAt(wp,vec3(0.,1.,0.))*sunshine(wp);
  vec3 V=normalize(cameraPosition-wp);
  float wave=(rings(wp.xz*1.91,time)+.721*rings(wp.xz*2.51+2.74,time+.42))*step(-7.59,wp.z);
  vec4 v=wetVP*vec4(wp,1.);
  vec2 coord=v.xy/v.w*.5+.5;
  vec2 off=vec2(n-.5,noise(wp.xz*6.69)-.5)*.0044+wave*.0092;
  vec3 c=texture2D(wetMirror,clamp(coord+off,.001,.999)).rgb;
  float spec=pow(max(0.,dot(normalize(sun+V),vec3(0.,1.,0.))),32.);
  vec3 sheen=mix(vec3(.344,.526,.556),vec3(.707,.846,.848),gleam);
  c=mix(sheen*.967,c,.968-.246*V.y);
  c+=vec3(.42,.39,.28)*(spec*gleam+wave*.98);
  c=mix(sheen*.659,c,rim);
  float edge=(1.-smoothstep(.0,.024+fwidth(d)*.5,abs(d-.878)));
  c+=vec3(.37,.398,.33)*edge*smoothstep(.34,.69,noise(wp.xz*8.41))*(.34+.66*gleam);
  gl_FragColor=vec4(c,wet*(.496+.36*(1.-V.y)+.27*wave)*(.481+.519*rim));
}`;
const wetVS = /* glsl */ `
varying vec2 q;
varying vec3 wp;
void main(){
  wp=(modelMatrix*vec4(position,1.)).xyz;
  q=uv*2.-1.;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
function pools(scene) {
  const r = rng(975);
  const drops = [
    [-7.631, 2.243, 1.104, 1.936, -0.322],
    [-8.434, 4.917, 0.911, 1.034, 0.184],
    [-5.975, 0.161, 0.639, 0.68, 0.051],
    [-7.04, -1.058, 1.526, 0.611, 0.286],
    [-9.697, 2.467, 0.33, 0.494, -0.76],
    [-10.05, 5.003, 0.413, 0.726, -0.28],
    [-5.987, 4.214, 0.659, 0.219, 0.067],
    [-6.48, 5.689, 0.766, 0.39, -0.5],
    [-9.513, 6.269, 0.684, 1.104, -1.1],
    [-8.945, -0.7, 0.71, 0.466, 0.31],
    [-10.438, 8.111, 0.764, 0.223, -0.013],
    [-4.529, -6.594, 0.852, 0.544, 0.17],
    [-1.614, -6.893, 1.293, 0.777, -0.091],
    [0.712, -6.911, 0.553, 0.697, -0.832],
    [3.889, -6.995, 0.861, 0.613, 0.13],
    [5.604, -6.618, 1.053, 0.451, 0.14],
    [8.922, -6.717, 0.617, 0.492, -0.51],
    [10.657, -6.886, 0.79, 0.39, 0.283],
    [-1.113, -8.497, 1.167, 0.804, 0.243, 1.414],
    [-1.89, -9.767, 0.725, 0.888, 0.196, 1.414],
  ];
  for (let i = 0; i < 15; i++) {
    const x = r(-11.6, -5.77),
      z = r(-2.02, 8.2),
      w = r(0.122, 0.459),
      h = r(0.082, 0.217),
      a = r(-0.69, 0.67);
    if (drops.every(([u, v, s, t]) => Math.hypot((x - u) / (w + s), (z - v) / (h + t)) > 1.045))
      drops.push([x, z, w, h, a]);
  }
  const pts = [],
    uv = [],
    indices = [];
  for (let [x, z, w, d, ry, y = 1.344] of drops) {
    let index = pts.length / 3;
    for (let [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      pts.push(
        x + w * u * Math.cos(ry) + d * v * Math.sin(ry),
        y,
        z + d * v * Math.cos(ry) - u * w * Math.sin(ry)
      );
      uv.push((u + 1) / 2, (v + 1) / 2);
    }
    indices.push(index, index + 1, index + 2, index, index + 2, index + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  add(scene, g, wetVS, wetFS, 3);
  // The quads are horizontal, including the two on the higher cold-room floor.
  // Keep their world bounds for clipping the second reflection pass.
  const regions = (scene.userData.pools = []);
  for (let i = 0; i < pts.length; i += 12)
    regions.push(new T.Box3().setFromArray(pts.slice(i, i + 12)).expandByScalar(0.0001));
}
const speckVS = /* glsl */ `
uniform float time;
uniform vec2 uSize;
attribute float seed;
varying float strength;
void main(){
  vec3 p=position;
  float t=seed*51.+time;
  p.x+=sin(t*1.04)*.127;p.z+=cos(t*.474)*.264;
  p.y=-2.427+mod(p.y+time*(.105+.14*seed),2.397);
  vec4 clip=projectionMatrix*viewMatrix*vec4(p,1.);
  strength=.68*smoothstep(0.,.361,-p.y)*smoothstep(19.,2.,clip.w);
  gl_Position=clip;gl_PointSize=clamp((.006+.011*seed)*uSize.y/clip.w,1.22,11.21);
}`;
const speckFS = /* glsl */ `
varying float strength;
void main(){
  float s=distance(gl_PointCoord,vec2(.5))*2.;
  gl_FragColor=vec4(.688,.976,1.,strength*(1.-smoothstep(.44,1.,s)));
}`;
function bubbles(scene) {
  const r = rng(145),
    pos = [],
    seed = [];
  for (let i = 0; i < 1379; i++) {
    pos.push(r(-4.831, 11.74), r(0, 2.4), r(-5.33, 11.692));
    seed.push(r());
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('seed', new T.Float32BufferAttribute(seed, 1));
  const m = new T.Points(
    g,
    new T.ShaderMaterial({
      vertexShader: speckVS,
      fragmentShader: speckFS,
      uniforms: U,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    })
  );
  m.layers.set(2);
  m.renderOrder = 0;
  scene.add(m);
}
// A second set of short-lived wavelets is tied directly to the falling
// drops. The centre stays in the sea where it landed as the boat continues.
function dropWaves(scene, count) {
  const age = new T.InstancedBufferAttribute(new Float32Array(count), 1);
  const g = new T.PlaneGeometry(2, 2, 8, 8).rotateX(-pi / 2);
  g.setAttribute('life', age);
  const m = new T.InstancedMesh(
    g,
    new T.ShaderMaterial({
      uniforms: U,
      transparent: true,
      depthWrite: false,
      vertexShader:
        wave +
        `
      uniform float time;
      uniform vec4 swells[9];
      attribute float life;
      varying vec2 q;
      varying float phase,sea;
      void main(){
        vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
        sea=1.-step(.5,p.y);
        if(sea>.5){
          p.y=heightAt(p.xz,time)+.008;
          for(int i=0;i<9;i++){
            vec4 v=swells[i];
            float d=length(p.xz-v.xy)-v.z;
            p.y+=.087*v.w*exp(-d*d*2.74)*cos(d*5.03);
          }
        }
        phase=life;
        q=position.xz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
      fragmentShader: `
      varying vec2 q;
      varying float phase,sea;
      void main(){
        float r=length(q);
        float w=max(.019,fwidth(r)*.88);
        float k=phase*(1.29-.344*phase);
        float d=abs(r-k);
        float line=1.-smoothstep(0.,w,d);
        line+=.70*(1.-smoothstep(.0,w,abs(r-(k*.775-.112))));
        line+=.74*(1.-smoothstep(.043,.153,r))*(1.-smoothstep(.0,.143,phase));
        float alpha=min(1.,.059/w)*(.59+.264*sea)*smoothstep(1.,.076,phase);
        gl_FragColor=vec4(vec3(.975,.979,.866),min(1.,alpha*line));
      }`,
    }),
    count
  );
  m.layers.set(2);
  m.renderOrder = 5;
  m.frustumCulled = false;
  scene.add(m);
  const obj = new T.Object3D();
  function reset() {
    m.count = 0;
  }
  function land(x, y, z, t) {
    obj.position.set(x, y + 0.006, z);
    obj.scale.setScalar(y === 0 ? 0.247 : 0.146);
    obj.updateMatrix();
    age.setX(m.count, t / 0.716);
    m.setMatrixAt(m.count++, obj.matrix);
  }
  function send() {
    m.instanceMatrix.needsUpdate = true;
    age.needsUpdate = true;
  }
  return { reset, land, send };
}
function beads(scene, root, updates, drips, vessels) {
  const r = rng(3901),
    drops = [];
  for (let a of vessels) {
    drips.push({
      owner: a,
      pts: [
        [-1.021, 0.681, -0.428],
        [1.024, 0.691, 0.09],
        [-0.909, 0.771, 1.237],
        [0.816, 0.92, 1.598],
      ],
      bottom: 0,
      movable: true,
    });
  }
  root.updateWorldMatrix(true, true);
  const channelSeed = rng(3991);
  for (const { owner, pts, bottom, movable, eaves } of drips) {
    const seed = eaves ? channelSeed : r;
    for (const [j, pt] of pts.entries()) {
      const q = V(...pt);
      const pos = q.clone().applyMatrix4(owner.matrixWorld);
      if (!movable && pos.y < bottom + 0.044) continue;
      if (movable) ball(owner, waterdrop, ...pt, 0.017, 0.02, 0.018, 8);
      drops.push({ owner, q, pos, movable, bottom, period: seed(2.62, 6.1), offset: seed(0, 6) });
    }
  }
  const mat = new T.ShaderMaterial({
    uniforms: U,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 n;
      void main(){
        n=normal;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 n;
      void main(){
        float k=dot(n,vec3(-.5,.55,.66));
        gl_FragColor=vec4(mix(vec3(.62,.866,.943),vec3(1.,.984,.817),smoothstep(.38,.57,k)),.824);
      }`,
  });
  const m = new T.InstancedMesh(new T.SphereGeometry(1, 9, 7), mat, drops.length * 4);
  m.layers.set(2);
  m.renderOrder = 6;
  m.frustumCulled = false;
  scene.add(m);
  const obj = new T.Object3D(),
    boat = new T.Object3D(),
    release = V();
  boat.rotation.order = 'YXZ';
  const rings = dropWaves(scene, drops.length);
  const history = Array.from({ length: 9 }, () => new T.Vector4());
  function put(x, y, z, size, length) {
    obj.position.set(x, y, z);
    obj.scale.set(size, length, size);
    obj.updateMatrix();
    m.setMatrixAt(m.count++, obj.matrix);
  }
  updates.push((t) => {
    m.count = 0;
    rings.reset();
    for (const { owner, q, pos, movable, bottom, period, offset } of drops) {
      const f = (t + offset) % period;
      let age = f - period * 0.622;
      if (age < 0) {
        if (movable) {
          owner.updateWorldMatrix(true, false);
          pos.copy(q).applyMatrix4(owner.matrixWorld);
        }
        const size = 0.017 * smooth(0.082, period * 0.611, f);
        if (size > 0.0001)
          put(pos.x, pos.y - size * 0.81, pos.z, size, size * (1.03 + smooth(-0.235, 0, age) * 0.69));
        age += period; // New bead may form while the preceding wavelet fades.
      }
      if (age > 1.725) continue;
      const then = t - age;
      let vx = 0,
        vz = 0;
      if (movable) {
        // Reconstruct position and launch velocity at release, even on a seek.
        const i = vessels.indexOf(owner);
        boat.scale.copy(owner.scale);
        shipMotion(boat, fleet[i], i, then, crestsAt(then, history));
        boat.updateMatrix();
        release.copy(q).applyMatrix4(boat.matrix);
        if (i === 0) {
          const a = sailing(then),
            b = sailing(then - 0.036);
          vx = (a.x - b.x) / 0.036;
          vz = (a.z - b.z) / 0.036;
        }
      } else release.copy(pos);
      const { x, y, z } = release;
      const g = 4.721;
      const wind = 0.059 + 0.176 * smooth(6, 0, Math.abs(x + 0.54 * z - 23 + 6.23 * ((then + 17) % 30)));
      let fall = Math.sqrt(Math.max(0, (y - 0.014 - bottom) / g)),
        surface = bottom;
      if (bottom === 0) {
        const a = x + vx * fall - wind * fall * fall,
          b = z + vz * fall - wind * 0.32 * fall * fall;
        surface = swell(a, b, then + fall) + 0.076 * crossedWave(a, b, crestsAt(then + fall, history));
        fall = Math.sqrt(Math.max(0, (y - 0.014 - surface) / g));
      }
      const dt = Math.min(fall, age),
        X = x + vx * dt - wind * dt * dt,
        Z = z + vz * dt - wind * 0.32 * dt * dt;
      if (age < fall) {
        put(X, y - 0.014 - g * dt * dt, Z, 0.0151, 0.027 + 0.029 * Math.min(1, dt * 4.3));
      } else if (age - fall < 0.716) {
        const a = age - fall;
        rings.land(X, bottom, Z, a);
        for (let j = 0; j < 3; j++) {
          const angle = j * 2.094 + offset;
          const y = (0.86 + 0.135 * j) * a - g * a * a;
          if (y <= 0) continue;
          const k = 0.00691 * (1 - smooth(0.089, 0.224, a));
          put(X + Math.sin(angle) * a * 0.36, surface + y, Z + Math.cos(angle) * a * 0.36, k, k * 1.55);
        }
      }
    }
    m.instanceMatrix.needsUpdate = true;
    rings.send();
  });
}
export function weatherEffects(scene, root, updates, drips, vessels) {
  root.updateWorldMatrix(true, true);
  shower(scene);
  pools(scene);
  bubbles(scene);
  beads(scene, root, updates, drips, vessels);
  sunlight(scene, drips);
  updates.push((t) =>
    vessels.forEach((p, i) => hulls[i].set(p.position.x, p.position.z, p.rotation.y, p.scale.x))
  );
}

// Animated pinpricks of sunlight. Their centres follow the displaced sea,
// the high parts of the lamp rims and the tips of the umbrella's ribs.
function sunlight(scene, drips) {
  const positions = [],
    keys = [],
    r = rng(4519);
  function sample(x, y, z, k = 1) {
    positions.push(x, y, z);
    keys.push(r(), r(0.127, 0.356), k * r(0.39, 1));
  }
  for (let i = 0; i < 341; i++) {
    if (i < 202) sample(r(1.471, 10.8), 0, r(3.8, 11.84));
    else sample(r(-4.92, 10.1), 0, r(-5.4, 11.84), 0.83);
  }
  for (const { owner, pts, movable } of drips) {
    if (movable) continue;
    for (const pt of pts) {
      const q = V(...pt).applyMatrix4(owner.matrixWorld);
      sample(q.x, q.y + 0.005, q.z, 0.55);
    }
  }
  const vert =
    wave +
    `
    attribute vec3 key;
    uniform float time;
    uniform vec2 uSize;
    varying float pulse,size;
    varying vec3 wp;
    void main(){
      wp=position;
      if(wp.y==0.)wp.y=heightAt(wp.xz,time)+.024;
      vec4 pt=projectionMatrix*viewMatrix*vec4(wp,1.);
      float u=fract(key.x+time*key.y);
      pulse=1.-smoothstep(.0,.069,abs(u-.5));
      pulse*=smoothstep(.34,1.12,pt.w)*smoothstep(-.21,.34,cameraPosition.y);
      size=key.z;
      float world=.65*(.15+.85*key.z)*(.68+.32*pulse);
      float pixels=projectionMatrix[1][1]*.5*uSize.y*world/pt.w;
      gl_PointSize=clamp(pixels,4.,max(12.,uSize.y*.031));
      gl_Position=pt;
    }
  `;
  const frag =
    common +
    `
    varying float pulse,size;
    varying vec3 wp;
    void main(){
      if(pulse<.005)discard;
      vec2 uv=gl_PointCoord*2.-1.;
      float r=length(uv);
      if(r>1.)discard;
      float sunlit=sunshine(wp)*(.27+.73*lightAt(wp,vec3(0.,1.,0.)));
      float hot=exp(-r*r*72.);
      float haze=exp(-r*r*5.);
      float spike=exp(-min(abs(uv.x),abs(uv.y))*25.)*(1.-smoothstep(.02,.998,r));
      float mask=hot*.81+.245*haze+.68*spike*size;
      gl_FragColor=vec4(vec3(1.,.867,.442),mask*pulse*sunlit*(.56+size*.377));
    }
  `;
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('key', new T.Float32BufferAttribute(keys, 3));
  const dots = new T.Points(
    g,
    new T.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: U,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  dots.layers.set(2);
  dots.renderOrder = 7;
  scene.add(dots);
}
