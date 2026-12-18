import { U, common } from './light.js';
import { T, V, rng, smooth } from './model.js';
import { movingHull, phase, crossedWave, crestsAt } from './motion.js';

// +x is starboard and +y measures distance aft from the centre of the
// green wheelhouse. The crest follows a cubic fitted to the waterline
// (the white gunwale is noticeably wider). It parts just ahead of the stem.
export const pressure = /* glsl */ `
uniform vec4 wake;
vec2 frameAt(vec2 p){
  vec2 f=vec2(sin(wake.z),cos(wake.z)), d=p-wake.xy;
  return vec2(dot(d,vec2(f.y,-f.x)),-dot(d,f));
}
float breadth(float y){
  float f=max(.0,-y);
  return 1.026-.049*f*f*f;
}
float distanceAbeam(vec2 p){
  float f=max(.0,-p.y);
  return (abs(p.x)-breadth(p.y))*inversesqrt(1.+.021609*f*f*f*f);
}
float goWide(float y){
  float f=max(0.,y+1.38);
  return .104+.079*f+.017*f*f;
}
float crest(float y){
  return smoothstep(-3.36,-2.796,y)*(1.-smoothstep(-1.393,2.688,y));
}
float pressureAt(vec2 p,float t){
  if(wake.w<=.0)return 0.;
  vec2 local=frameAt(p);
  float d=distanceAbeam(local)-goWide(local.y);
  float r=sin(6.32*local.y-5.74*t+local.x*4.61);
  float height=(.108+.024*r)*exp(-d*d*38.);
  height-=.029*exp(-13.*(d-.39)*(d-.39));
  return height*crest(local.y)*wake.w;
}
`;

// Same field at the float and drip positions, evaluated at the instant of
// contact. A historical query must not overwrite the current vessel uniforms.
export function bowLift(x, z, t) {
  if (phase(t) < 47.9 || phase(t) > 82.4) return 0;
  const h = movingHull(t);
  const c = Math.cos(h.angle),
    s = Math.sin(h.angle);
  const u = (x - h.x) * c - (z - h.z) * s,
    v = -(x - h.x) * s - (z - h.z) * c;
  if (v < -3.36 || v > 2.688) return 0;
  const f = Math.max(0, -v),
    w = Math.max(0, v + 1.38);
  const d =
    (Math.abs(u) - 1.026 + 0.049 * f * f * f) / Math.hypot(1, 0.147 * f * f) -
    0.104 -
    0.079 * w -
    0.017 * w * w;
  const r = Math.sin(6.32 * v - 5.74 * t + u * 4.61);
  const rise = (0.108 + 0.024 * r) * Math.exp(-38 * d * d) - 0.029 * Math.exp(-13 * (d - 0.39) ** 2);
  return h.strength * rise * smooth(-3.36, -2.796, v) * smooth(2.688, -1.393, v);
}

// A new handful of pearls escapes at each small break of the bow wave.
// Take the boat pose at release; in a turn the droplets still travel in
// straight lines horizontally. The sea mesh naturally cuts them off on return.
export function bowSpray(scene, updates, swell) {
  const seeds = [],
    r = rng(782);
  for (let s of [-1, 1])
    for (let j = 0; j < 49; j++) {
      const freq = r(0.81, 1.74);
      seeds.push({
        sign: s,
        delay: r(),
        freq,
        station: r(-2.657, -0.755),
        tint: r(),
        power: r(0.76, 1.667),
        size: r(0.006, 0.024),
        w: r(0.372, 1.164),
      });
    }
  const mat = new T.ShaderMaterial({
    uniforms: U,
    transparent: true,
    depthWrite: true,
    vertexShader: `
      varying vec3 n,wp;
      varying float light;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        wp=p.xyz;
        n=normalize(mat3(instanceMatrix)*normal);
        light=instanceColor.x;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:
      common +
      `
      varying vec3 n,wp;
      varying float light;
      void main(){
        if(max(wp.x,wp.z)>11.996)discard;
        vec3 normal=normalize(n);
        float rim=dot(normal,normalize(cameraPosition-wp));
        float clear=sunshine(wp)*lightAt(wp,normal);
        float sunlit=smoothstep(-.3,.049,dot(normal,sun));
        vec3 c=mix(vec3(.442,.843,.914),vec3(.981,.994,.928),.426*sunlit+.24*light+.229*clear);
        c+=.134*(1.-rim);
        gl_FragColor=vec4(c,.884);
      }`,
  });
  const splash = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), mat, seeds.length * 3);
  splash.layers.set(2);
  splash.renderOrder = 3;
  splash.frustumCulled = false;
  splash.instanceColor = new T.InstancedBufferAttribute(new Float32Array(seeds.length * 9), 3);
  scene.add(splash);
  const dir = V(),
    p = new T.Object3D(),
    up = V(0, 1, 0);
  const fronts = Array.from({ length: 9 }, () => new T.Vector4());
  updates.push((t) => {
    splash.count = 0;
    const timer = phase(t);
    splash.visible = timer > 48.31 && timer < 82.45;
    if (!splash.visible) return;
    for (let seed of seeds) {
      const since = ((t * seed.freq + seed.delay) % 1) / seed.freq;
      if (since > 0.473) continue;
      const launch = t - since,
        h = movingHull(launch);
      const { sign, power, station: d } = seed;
      const f = Math.sin(h.angle),
        c = Math.cos(h.angle);
      const local = 1.026 - 0.049 * (-d) ** 3 + 0.109 * Math.hypot(1, 0.147 * d * d);
      const x = h.x + sign * local * c - d * f,
        z = h.z - sign * local * f - d * c;
      const surge = 0.691 + 0.326 * Math.sin(6.32 * d - 5.74 * launch + sign * local * 4.61);
      const scale = h.strength * surge;
      if (scale < 0.093) continue;
      const y = swell(x, z, launch) + 0.076 * crossedWave(x, z, crestsAt(launch, fronts));
      for (let i = 0; i < 3; i++) {
        const life = since - i * 0.017;
        if (life < 0) continue;
        const v = power * scale * (1 - 0.177 * i);
        if (life > v / 4.81 + 0.061) continue;
        const out = seed.w * (1 + 0.341 * i) * sign * scale;
        const fore = (0.287 + seed.tint * 0.429) * h.strength;
        const dx = out * c + f * fore,
          dz = -out * f + c * fore;
        const radius = seed.size * (1 - 0.273 * i) * Math.sqrt(scale) * smooth(0, 0.026, life);
        if (radius < 0.001) continue;
        p.position.set(x + dx * life, y + 0.013 + (v - 4.905 * life) * life, z + dz * life);
        dir.set(dx, v - 9.81 * life, dz);
        p.scale.set(radius, radius * (1 + 0.427 * dir.length()), radius);
        p.quaternion.setFromUnitVectors(up, dir.normalize());
        p.updateMatrix();
        splash.instanceColor.setX(splash.count, seed.tint);
        splash.setMatrixAt(splash.count++, p.matrix);
      }
    }
    splash.instanceMatrix.needsUpdate = true;
    splash.instanceColor.needsUpdate = true;
  });
}
