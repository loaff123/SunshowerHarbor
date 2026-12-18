// All swatches and render targets use display-referred colours. Lighting keeps the
// hues of the painted shadows instead of multiplying the entire palette by grey.
import { painted, translucent } from './surfaces.js';
import { interiors } from './interior.js';
import { shafts } from './shafts.js';
import { coast } from './coast.js';
import { readouts, scope } from './dials.js';
import { T, V, rng } from './model.js';

function noiseMap() {
  const r = rng(83),
    bytes = new Uint8Array(256 * 256 * 4);
  for (let i = 0; i < bytes.length; i++) bytes[i] = r(0, 256);
  const map = new T.DataTexture(bytes, 256, 256);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipMapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
export const sun = V(-0.53, 0.87, 0.43).normalize();
export const U = {
  drift: { value: Array.from({ length: 4 }, () => new T.Vector4()) },
  worldToCabin: { value: Array.from({ length: 3 }, () => new T.Matrix4()) },
  outerMirror: { value: 0 },
  time: { value: 0 },
  lensNear: { value: 0.014 },
  noiseMap: { value: noiseMap() },
  sun: { value: sun },
  lightVP: { value: new T.Matrix4() },
  shadowTex: { value: null },
  mirrorVP: { value: new T.Matrix4() },
  reflection: { value: null },
  clipHeight: { value: -1000 },
  subMirror: { value: 0 },
  rain: { value: 0.7 },
  cloud: { value: -50 },
  gust: { value: 50 },
  uSize: { value: new T.Vector2() },
  rainbow: { value: 0 },
  wake: { value: new T.Vector4(0, 0, 0, 0) },
};
export const common = /* glsl */ `
uniform sampler2D noiseMap;
uniform float time, clipHeight, subMirror, rain, cloud, gust, horizon;
uniform vec3 sun;
uniform mat4 lightVP;
uniform highp sampler2D shadowTex;
uniform vec2 uSize;
float sat(float x){return clamp(x,0.,1.);}
float noise(vec2 p){return texture2D(noiseMap,(p+.5)/256.).r;}
float fbm(vec2 p) {
  return noise(p)*.50+noise(p*2.11+37.)*.27+noise(p*4.5)*.15+noise(p*9.+49.)*.08;
}
float lightAt(vec3 wp,vec3 normal){
  vec3 uvw=(lightVP*vec4(wp+normal*.009,1.)).xyz*.5+.5;
  if(min(uvw.x,uvw.y)<.001 || max(uvw.x,uvw.y)>.999)return 1.;
  float z=uvw.z-.00023-.00022*(1.-sat(dot(normal,sun)));
  vec2 uv=uvw.xy*4096.-.5;
  vec2 f=fract(uv);
  uv=(floor(uv)+.5)/4096.;
  float s=0.;
  for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){
    vec2 off=vec2(float(i),float(j));
    vec2 w=max(vec2(0.),2.-abs(off-f))*.25;
    float d=textureLod(shadowTex,uv+off*1.32/4096.,0.).x;
    s+=w.x*w.y*smoothstep(-.00005,.00003,d-z);
  }
  return s;
}
float sunshine(vec3 p){
  float d=abs(dot(p.xz,vec2(.84,.47))-p.y*.33-cloud+noise(p.xz*.22)*2.);
  return mix(.26,1.,smoothstep(4.,10.,d));
}
float caustic(vec2 q) {
  vec2 p=q*5.5;
  float t=time*.67;
  p+=vec2(sin(p.y*1.26+t)+cos(p.y*1.71+p.x*.88-t),cos(p.x*.94+t)+sin(p.y*1.48-p.x+t))*.52;
  float f=sin(p.y+t)+sin(p.x*1.43+p.y*.55-.7*t)+sin(p.y*1.79-p.x*.96+t*.32);
  return pow(1.-sat(abs(f)*1.1),4.)*.65+smoothstep(.8,2.6,f)*.38;
}
`;
// The shadow map and the colour passes use the same movement on individual
// leaves. The slower pendulum motion of whole branches is applied in hill.js.
const breeze = /* glsl */ `
attribute float kind;
uniform float gust,time;
uniform vec4 drift[4];
vec2 shoalFlow(vec2 xy){
  vec2 result=vec2(0.);
  for(int i=0;i<4;i++){
    vec2 d=xy-drift[i].xy;
    float w=1./(1.+dot(d,d)*.637);
    result+=w*w*(drift[i].zw-.191*d);
  }
  return result;
}
vec3 placed(){
  vec3 p=(modelMatrix*vec4(position,1.)).xyz;
  if(abs(kind-62.)<.2||abs(kind-71.)<.2){
    float phase=p.x*1.053+p.z*.4-p.y*1.731;
    float f=kind>70.?.16*max(-p.y-.23,0.):.154*max(p.y+2.41,0.);
    p.xz+=f*1.37*shoalFlow(p.xz);
    p.x+=f*sin(phase+time*1.624);
    p.z+=f*.487*cos(time*1.219+phase);
    p.y-=.054*f*(1.+sin(3.248*time+phase*2.));
  }
  if(abs(kind-98.)<.2){
    float f=uv.x;
    float ripple=sin(time*6.7-f*7.6)+.39*cos(time*7.4-f*9.77);
    p.x+=f*(.053*ripple+.018*uv.y);
    p.y+=f*(.032*sin(time*4.23-f*6.18)+.011*ripple);
    p.z+=f*.012*ripple;
  }
  if(abs(kind-41.)<.3){
    float k=1.-smoothstep(.0,4.45,abs(p.x+.54*p.z-gust));
    float w=dot(p,vec3(5.83,2.73,3.08));
    float f=sin(w+time*5.72)+.518*cos(w*1.72+time*3.834);
    float amp=uv.y*uv.y*(.0035+.016*k);
    p+=vec3(-.556+.354*f,.561*f,.412*sin(w*1.51+time*4.071)-.134)*amp;
  }
  return p;
}
`;
const vs =
  breeze +
  /* glsl */ `
attribute vec4 pigment;
varying vec3 wp, wn;
varying vec4 vTint;
varying vec2 vUv;
varying float type;
void main(){
  wp=placed();
  wn=mat3(modelMatrix)*normal;
  if(abs(kind-62.)<.2||abs(kind-71.)<.2){
    vec3 p=(modelMatrix*vec4(position,1.)).xyz;
    float phase=p.x*1.053+p.z*.4-p.y*1.731;
    float f=kind>70.?.16*max(-p.y-.23,0.):.154*max(p.y+2.41,0.);
    float a=phase+time*1.624,b=phase+time*1.219;
    float dy=kind>70.?-.16:.154;
    wn.y-=dot(wn.xz,1.37*dy*shoalFlow(p.xz)+vec2(dy*sin(a)-1.731*f*cos(a),.487*(dy*cos(b)+1.731*f*sin(b))));
  }
  vUv=uv; vTint=pigment; type=kind;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`;
// Avoid compiling the entire material library for every render state.
function surfaceShader(map, clear) {
  return (
    common +
    interiors +
    (map && !clear ? readouts : 'uniform vec2 wipe;\n') +
    /* glsl */ `
// Soft penumbras at secondary contact heights not covered by the pier map.
// Opening times and tides are painted in the same light as the objects.
float underProp(vec2 p,vec2 size,float angle){
  float c=cos(angle),s=sin(angle);
  vec2 d=abs(mat2(c,s,-s,c)*p)-size;
  float f=length(max(d,vec2(0.)));
  return .27*exp(-f*39.)+.126*exp(-f*9.);
}
float cabinOcclusion(vec3 p){
  vec2 q=p.xz;
  float a=0.;
  if(abs(p.y-.797)<.006){
    a+=underProp(q-vec2(1.031,-1.22),vec2(.316,.114),-.092);
    a+=underProp(q-vec2(1.763,-1.297),vec2(.105),0.);
    a+=.367*exp(-max(0.,length(q-vec2(1.511,-1.024))-.058)*57.);
  }
  if(abs(p.y-.5165)<.004){
    a+=underProp(q-vec2(.026,-1.069),vec2(.186,.086),-.223);
    a+=underProp(q-vec2(-1.213,-1.026),vec2(.122,.17),.24)*.765;
  }
  if(p.z< -1.846){
    a+=underProp(p.xy-vec2(.933,1.922),vec2(.225),0.)*.45;
    a+=underProp(p.xy-vec2(-.521,1.714),vec2(1.012,.646),0.)*.51;
  }
  return min(.51,a);
}
varying vec3 wp, wn;
varying vec4 vTint;
varying vec2 vUv;
varying float type;
uniform sampler2D contact,sandContact;
uniform float outerMirror;
uniform vec4 crossing;
#ifdef MAP
uniform sampler2D letter;
#endif
void main(){
  float cut=clipHeight;
  if(cut>0. && wp.z< -7.554 && wp.x> -4.655 && wp.x<1.807)cut=1.416;
  if(wp.y<cut || (subMirror>.5 && wp.y>.008)) discard;
  vec3 N=normalize(wn), V=normalize(cameraPosition-wp);
  if(dot(N,V)<0.) N=-N;
  vec3 c=vTint.rgb;
  float a=vTint.a;
  int k=int(type+.5);
  #ifdef MAP
    vec4 stamp=texture2D(letter,vUv);
    if(a<.999){a*=stamp.a;if(a<.002)discard;}else if(stamp.a<.41)discard;
    c*=stamp.rgb;
  #endif
  if(k==98)k=58;
  if(k==14||k==58){
    float mist=noise(wp.xz*.14+vec2(-time*.047,0.));
    float fade=smoothstep(.095,.644,horizon)*(k==58?crossing.w:1.);
    float shade=.793+.166*sat(dot(sun,N))+.089*N.y;
    float grain=noise(wp.xz*11.+wp.y*vec2(-12.,17.));
    if(outerMirror>.5){
      float d=length(cameraPosition-wp);
      float ripple=noise(vec2((wp.x+wp.z)*.61,wp.y*12.2+time*1.053));
      float swash=smoothstep(.223,.579,ripple+.13*(grain-.5));
      float stroke=1.-smoothstep(.17,1.9+1.71*ripple,-wp.y);
      vec3 refl=mix(vec3(.146,.557,.641),vec3(.33,.742,.802),smoothstep(11.,32.,d));
      vec3 wash=floor((c*.48+refl*.52)*6.+.5)/6.;
      gl_FragColor=vec4(mix(refl,wash,.718),fade*(.25+.75*swash)*stroke*.468*smoothstep(.02,-.119,wp.y));return;
    }
    float cover=(.247+.277*mist+.119*horizon+.114*(k==58?1.:0.))*smoothstep(-.204,.411,wp.y);
    vec3 veil=mix(vec3(.617,.843,.868),vec3(.846,.949,.957),smoothstep(-.259,1.12,wp.y));
    float surf=smoothstep(.074,.01,abs(wp.y-.061+.113*(mist-.5)));
    vec3 ink=mix(veil,c*(shade+.071*(grain-.5)),cover)+.173*surf;
    float waterMask=smoothstep(-.049,.063,wp.y);
    if(k==58&&wp.y<.42) {
      vec2 azi=vec2(cos(crossing.z),-sin(crossing.z));
      vec2 local=wp.xz-crossing.xy;
      float along=dot(local,azi);
      float phase=along*7.5+time*5.46;
      float sides=dot(local,vec2(-azi.y,azi.x));
      float small=noise(vec2(phase*.873+2.39*sides,time*.86+wp.y*17.));
      float wave=.014+.012*sin(phase+3.2*sides)+.013*sin(1.73*phase)+.026*(small-.5);
      float bow=smoothstep(1.17,2.53,along)*(1.-smoothstep(2.52,2.839,along));
      float stern=1.-smoothstep(-2.62,-1.77,along);
      float crest=wave+.046+(.091+.044*small)*bow+.026*stern;
      float distance=wp.y-crest+.007*sin(phase*3.64);
      float froth=(1.-smoothstep(-.009,.019,distance))*(.57+.32*small+.31*bow);
      float spray=smoothstep(.671,.77,small)*(1.-smoothstep(.023,.097,distance))*(.158+.72*bow+.54*stern);
      ink=mix(ink,vec3(.058,.495,.619),.66*(1.-smoothstep(.025,.209,wp.y)));
      ink=mix(ink,vec3(.807,.951,.963),.46*surf);
      ink=mix(ink,vec3(.966,1.,.991),sat(froth+spray));
      waterMask=smoothstep(-.036,.025,wp.y-wave);
    }
    #ifdef MAP
      if(vTint.a<.7 && k==58){
        float line=smoothstep(.81,.851,fract(vUv.x*1.448-vUv.y*.477));
        ink=mix(vec3(.202,.411,.498),vec3(.756,.942,.924),.43*vUv.y+.286*line);
        a+=.13*line;
      }
    #endif
    gl_FragColor=vec4(ink,fade*waterMask*min(1.,a*1.004));return;
  }
  if(wp.y< -2.693){
    // Raking cool fill on the underside, away from the water's caustics.
    float nap=fbm(wp.xz*23.1);
    float edge=pow(1.-sat(dot(N,V)),3.);
    float gilt=smoothstep(.52,.99,c.r)*(1.-smoothstep(.63,.99,c.b));
    float sweep=.53+.47*cos((V.x+.19*V.z+N.x)*5.351);
    c*=vec3(.84,.906,.951)+.059*nap;
    c+=vec3(.21,.169,.126)*sweep*gilt+vec3(.135,.226,.248)*edge;
    gl_FragColor=vec4(c,1.);return;
  }
  if(k==20||k==21){
    float t=mod(time,96.);
    float pulse=smoothstep(28.,28.69,t)*(1.-smoothstep(29.85,30.5,t));
    float gleam=.867+.133*cos((V.x*.73+V.z*.81)*4.+time*4.);
    if(k==20){
      vec3 dark=c*vec3(.47,.626,.72);
      vec3 honey=mix(vec3(1.,.683,.19),vec3(1.,1.,.856),gleam*(.888+.11*N.y));
      gl_FragColor=vec4(mix(dark,honey,pulse),a);
    }else{
      gl_FragColor=vec4(mix(c,vec3(1.,.813,.313),pulse),a*(1.-.731*pulse));
    }
    return;
  }
  float ndl=dot(N,sun);
  float sh=lightAt(wp,N),day=sunshine(wp);
  float rim=1.-sat(dot(N,V));
  float clear=sh*day;
  float band=smoothstep(-.05,.11,ndl)*.63+smoothstep(.46,.59,ndl)*.21+.16*max(ndl,0.);
  float light=clear*band;
  float hemi=sat(.5+.5*N.y);
  vec3 fill=vec3(.515,.687,.786)+hemi*vec3(.163,.112,.061);
  vec3 tint=mix(fill,vec3(1.08,1.036,.958),light);
  float halfD=sat(dot(normalize(V+sun),N));
  float gleam=pow(halfD,42.)*clear;
  float bounce=0.;
  vec2 q=wp.xz+wp.y*vec2(.371,.692);
  ${map ? 'if(k==1)bounce=(.017+.29*gleam+.048*pow(rim,3.))*day;' : clear ? translucent : painted}
  vec3 col=c*tint+vec3(.57,.83,.92)*bounce;
  col+=vec3(.032,.050,.06)*(1.-light);
  col+=vec3(1.,.91,.69)*(.045*gleam+.014*pow(rim,3.)*day);
  // Diffuse daylight from the open quay and reflected light from the clerestory.
  // The rooms have independent heights and reveals. The colour is damped near
  // the back corners where less of the sky can be seen.
  if(wp.z< -7.676 && wp.z> -11.436 && wp.y>1.382 && wp.x> -4.228 && wp.x<6.484){
    bool store=wp.x<1.442;
    float cx=store?-1.395:4.285, halfWidth=store?2.82:2.215;
    float ceiling=store?4.89:4.161;
    float across=abs(wp.x-cx)/halfWidth;
    if(across<1. && wp.y<ceiling){
      float h=sat((wp.y-1.39)/(ceiling-1.39)),open=smoothstep(-11.76,-7.55,wp.z);
      float angle=sat(.57+dot(N,vec3(-.22,.19,.43)));
      float edge=smoothstep(.69,1.,across);
      float wash=smoothstep(.13,.69,h)*(1.-smoothstep(.75,1.,h));
      float shade=.119+.122*edge+.124*(1.-open)+.104*(1.-wash);
      float skylight=(.14+.33*open+.151*wash)*angle;
      if(store){
        // The two transoms paint a broken warm stripe on the boxes.
        float q=wp.x+4.201,s=wp.z+.51*q;
        float l=abs(wp.y+.966*q-3.995);
        float pane=smoothstep(.017,.14,abs(fract((s+11.52)/.641)-.5));
        float beam=(1.-smoothstep(.09,.476,l))*(.31+pane*.69)*(1.-smoothstep(-7.776,-7.58,s));
        float scatter=exp(-.713*abs(wp.y+.957*q-3.98));
        col*=1.-vec3(1.,.889,.782)*shade;
        col+=c*vec3(.835,.782,.721)*skylight;
        col+=vec3(1.,.827,.468)*(day*beam*.173+scatter*.092)*(c*.6+.39);
      }else{
        vec2 corner=wp.xy-vec2(5.46,2.92);
        float gilt=exp(-dot(corner,corner)*.39);
        float warm=(1.-open)*.148*wash+.256*gilt+.149*(1.-h);
        col*=1.-vec3(.76,.887,.982)*shade;
        col+=c*(skylight*vec3(.726,.741,.728)+vec3(1.,.686,.326)*warm*(.38+.62*day));
        col+=vec3(.021,.077,.079)*caustic(wp.xy*.629)*smoothstep(.57,.97,h);
        vec3 local=wp-vec3(4.285,1.51,-9.556);
        float vn=local.x+.46*local.y-.47*local.z;
        float dapple=smoothstep(.19,.334,vn)*(1.-smoothstep(1.038,1.155,vn))+
                     .661*smoothstep(1.19,1.303,vn)*(1.-smoothstep(1.678,1.731,vn));
        col*=1.-vec3(.95,.85,.774)*cabinOcclusion(local);
        col+=vec3(.084,.064,.031)*dapple*day*sat(N.z+N.y*.73)*(.42+.58*c);
      }
    }
  }
  col=cottageLight(col,c,wp,N,day);
  if(k==4)col=c+vec3(.033,.027,.012);
  ${map && !clear ? scope : ''}
  // Orthographic occupancy mip levels give a contact penumbra on the two decks.
  if(wp.y>1.289&&wp.y<1.867&&N.y>.46){
    vec2 uv=wp.xz*vec2(1.,-1.)/24.+.5;
    float k0=textureLod(contact,uv,2.0).r;
    float k1=textureLod(contact,uv,3.6).r;
    float k2=textureLod(contact,uv,5.15).r;
    float occ=(.145*k0+.166*k1+.144*k2)*(1.-smoothstep(1.4,1.817,wp.y));
    col*=1.-occ*vec3(1.04,.851,.681);
  }
  if(wp.y>.05&&wp.y<1.86&&wp.x>-5.52&&wp.z>-6.18&&N.y<.26){
    float wash=.085*caustic(wp.xz+wp.y*vec2(.56,-.42));
    col+=vec3(.25,.87,.91)*(wash+.046)*(1.-smoothstep(.12,1.63,wp.y));
  }
  if(wp.y<.09 && wp.y>-2.85 && wp.x>-5.3 && wp.z>-5.98){
    float below=smoothstep(.09,-.22,wp.y);
    col+=vec3(.52,.75,.65)*(.52*caustic(wp.xz+wp.y*.67)*(.25+.75*sh));
    col=mix(col,col*vec3(.712,.966,.983)+vec3(.018,.103,.107),below*.96);
    // Length inside the clear resin. A camera outside the cut can pass the
    // waterline without changing fog on every pebble in a single frame.
    vec3 toEye=cameraPosition-wp;
    float total=length(toEye);
    vec3 bounds=mix(vec3(-5.2,-2.69,-5.88),vec3(12.,0.,12.),step(vec3(.0),toEye));
    vec3 exitFace=(bounds-wp)/(toEye+vec3(.000001));
    float len=total*sat(min(exitFace.x,min(exitFace.y,exitFace.z)));
    float air=1.-smoothstep(.0,3.83,cameraPosition.y);
    len=mix(min(4.,abs(wp.y)*1.11),max(0.,len-.836),air);
    col=mix(col,vec3(.019,.474,.57),below*(1.-exp(-len*.132)));
  }
  float haze=smoothstep(14.,76.,distance(cameraPosition,wp))*.124;
  col=mix(col,vec3(.75,.94,1.),haze);
  gl_FragColor=vec4(col,a);
}
`
  );
}
const materials = new Map();
export function style(map, transparent = false) {
  const id = (map?.uuid || 'paint') + (transparent ? 'clear' : '');
  if (!materials.has(id)) {
    const m = new T.ShaderMaterial({
      side: T.DoubleSide,
      vertexShader: vs,
      fragmentShader: surfaceShader(Boolean(map), transparent),
      defines: map ? { MAP: 1 } : {},
      uniforms: map ? { ...U, letter: { value: map } } : U,
      transparent,
      depthWrite: !transparent,
    });
    m.forceSinglePass = true;
    materials.set(id, m);
  }
  return materials.get(id);
}

const fullscreen = /* glsl */ `
varying vec2 coord;
void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
function screen(uniforms, fragmentShader) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: fullscreen,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    })
  );
  mesh.frustumCulled = false;
  return mesh;
}
const skyFS =
  common +
  coast +
  /* glsl */ `
varying vec2 coord;
uniform mat4 rayMatrix;
uniform vec3 eye;
uniform float rainbow,angleScale;
uniform sampler2D farImage;
void main(){
  vec4 v=rayMatrix*vec4(coord*2.-1.,1.,1.);
  vec3 dir=normalize(v.xyz/v.w-eye);
  float h=smoothstep(-.051,.963,coord.y);
  vec3 c=mix(vec3(.963,1.,.993),vec3(.704,.946,.988),h);
  float t=time*.009;
  vec2 uv=coord*vec2(3.,7.)+vec2(-t,0.);
  c+=vec3(.052,.029,.011)*smoothstep(.39,.7,fbm(uv)+noise(uv*2.)*.09);
  c+=vec3(.036,.021,.009)*smoothstep(.53,.65,fbm(uv*vec2(1.,2.3)+91.3));
  if(dir.y<-.0001 && eye.y>-3.3){
    vec2 ground=eye.xz-dir.xz*(eye.y+3.75)/dir.y;
    vec2 dd=max(abs(ground-vec2(.43,-.37))-11.55,0.);
    float d=length(dd);
    c-=vec3(.117,.068,.048)*exp(-d*d*.167);
    c-=vec3(.071,.043,.029)*exp(-d*d*.49);
  }
  float submerged=smoothstep(-2.873,-2.39,eye.y)*(1.-smoothstep(-.342,.023,eye.y))*(1.-smoothstep(11.796,12.291,max(abs(eye.x),abs(eye.z))));
  c=mix(c,mix(vec3(.025,.49,.58),vec3(.44,.91,.88),sat(dir.y+.53)),.94*submerged);
  if(horizon>.0)c=mix(c,seaAir(c,dir,eye),horizon);
  if(horizon>.095 && dir.y<.009){
    vec2 p=eye.xz+dir.xz*(eye.y/max(.005,-dir.y));
    vec2 v=vec2((p.x-p.y*.33)*1.27,(p.y+p.x*.64)*1.72);
    float d=noise(v+vec2(-.14,.81)*time)-.5;
    float cut=noise(v*vec2(2.34,2.61)+vec2(.28,-.46)*time+.37*d)-.5;
    vec2 bend=vec2(.019*d+.011*cut,.014*d+.008*cut);
    bend*=min(angleScale,3.35)*smoothstep(.0,.028,-dir.y);
    vec2 q=coord+bend;
    float fade=smoothstep(.0,.004,min(min(q.x,q.y),min(1.-q.x,1.-q.y)));
    vec4 echo=texture2D(farImage,q);
    c+=(echo.rgb-c*echo.a)*fade;
  }
  float d=acos(clamp(dot(dir,normalize(vec3(1.,-.064,.312))),-.99999,.99999))-.407;
  float show=rainbow*smoothstep(-.02,.053,dir.y)*smoothstep(.01,.65,eye.y);
  c+=show*exp(-d*d*3950.)*(.022+.068*cos(vec3(0.,2.,4.)-260.*d));
  gl_FragColor=vec4(c,1.);
}`;

const postFS =
  shafts +
  /* glsl */ `
varying vec2 coord;
uniform sampler2D sceneColor,sceneDepth;
uniform vec2 uSize;
uniform float nearZ,farZ,focal;
float depth(vec2 uv){
  float d=texture2D(sceneDepth,uv).r;
  return nearZ*farZ/(farZ+(nearZ-farZ)*d);
}
vec3 pos(vec2 uv){
  float d=depth(uv);return vec3((uv-.5)*uSize/focal,-1.)*d;
}
void main(){
  vec2 pixel=1./uSize;
  vec3 col=texture2D(sceneColor,coord).rgb;
  vec3 p=pos(coord);float z=-p.z;
  if(z<farZ*.996){
    vec2 tx=vec2(pixel.x,0.),ty=vec2(0.,pixel.y);
    vec3 a=p-pos(coord-tx), b=pos(coord+tx)-p;
    vec3 c=p-pos(coord-ty), d=pos(coord+ty)-p;
    vec3 dx=abs(a.z)<abs(b.z)?a:b;
    vec3 dy=abs(c.z)<abs(d.z)?c:d;
    vec3 N=normalize(cross(dx,dy));
    float world=z/focal;
    float ink=0.,ao=0.;
    float radius=clamp(.296/world,4.,max(56.,.051*uSize.y));
    vec2 off=vec2(.952,.306);
    for(int i=0;i<12;i++){
      float t=float(i)/12.;
      float r=1.45+radius*t*t;
      vec3 diff=pos(coord+off*pixel*r)-p;
      float len=length(diff);
      float vis=max(0.,dot(N,diff)/max(len,.00001)-.153);
      ao+=vis*(1.-smoothstep(.0,.33+world*3.,len));
      off=mat2(-.73737,.67549,-.67549,-.73737)*off;
    }
    float discontinuity=max(max(a.z,-b.z),max(c.z,-d.z));
    ink=smoothstep(2.4,6.,discontinuity/world);
    float crease=smoothstep(.6,2.,(abs(a.z-b.z)+abs(c.z-d.z))/world);
    float line=max(ink*.306,crease*.073);
    col=mix(col,vec3(.045,.159,.218),line*(.613+.387*smoothstep(700.,1540.,uSize.y)));
    col*=1.-min(.413,ao*.099)*vec3(1.,.82,.72);
  }
  col=air(col,p);
  vec3 highlights=vec3(0.);
  for(int j=0;j<8;j++){
    float ang=float(j)*2.4;
    vec3 pt=texture2D(sceneColor,coord+vec2(cos(ang),sin(ang))*pixel*(1.+float(j)*.82)).rgb;
    highlights+=pt*smoothstep(.91,.999,dot(pt,vec3(.45,.4,.15)));
  }
  col+=highlights*.004;
  gl_FragColor=vec4(col,1.);
}`;

export function pipeline(canvas, scene, camera) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.autoClear = false;
  renderer.info.autoReset = false;
  const shadowCam = new T.OrthographicCamera(-17.4, 17.4, 17.4, -17.4, 1, 75);
  shadowCam.layers.enable(4);
  shadowCam.position.copy(sun).multiplyScalar(37);
  shadowCam.lookAt(0, 0, 0);
  shadowCam.updateMatrixWorld();
  U.lightVP.value.multiplyMatrices(shadowCam.projectionMatrix, shadowCam.matrixWorldInverse);
  const shadowRT = new T.WebGLRenderTarget(4096, 4096, { depthTexture: new T.DepthTexture(4096, 4096) });
  U.shadowTex.value = shadowRT.depthTexture;
  const depth = new T.ShaderMaterial({
    side: T.DoubleSide,
    colorWrite: false,
    uniforms: { time: U.time, gust: U.gust, drift: U.drift },
    vertexShader: breeze + 'void main(){gl_Position=projectionMatrix*viewMatrix*vec4(placed(),1.);}',
    fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
  });
  // Rain falls onto transparent umbrellas, closed windows and solid
  // models. Water and sky have their own layers, outside this depth pass.
  const shelterCam = new T.OrthographicCamera(-12, 12, 12, -12, 0.01, 10.71);
  shelterCam.position.set(0, 10.71, 0);
  shelterCam.up.set(0, 0, -1);
  shelterCam.lookAt(0, 0, 0);
  shelterCam.layers.enable(1);
  const rainRT = new T.WebGLRenderTarget(1536, 1536, { depthTexture: new T.DepthTexture(1536, 1536) });
  U.shelter = { value: rainRT.depthTexture };
  // Render four subpixel samples explicitly. In particular, the sea has both
  // refracted colour below it and a reflected colour above it. Hardware MSAA
  // on a blended, depth-writing surface gave slightly different resolves
  // even for identical still frames on some D3D backends.
  const target = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1) });
  const resolved = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const finalQuad = screen(
    { ink: { value: resolved.texture } },
    `
    varying vec2 coord;
    uniform sampler2D ink;
    void main(){gl_FragColor=vec4(texture2D(ink,coord).rgb,1.);}
  `
  );
  const contactCam = new T.OrthographicCamera(-12, 12, 12, -12, 0.018, 1.031);
  contactCam.position.set(0, 2.598, 0);
  contactCam.up.set(0, 0, -1);
  contactCam.lookAt(0, 0, 0);
  contactCam.layers.set(3);
  const footprint = new T.WebGLRenderTarget(1024, 1024, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    depthBuffer: false,
  });
  const whiteFootprint = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, depthWrite: false });
  U.contact = { value: footprint.texture };
  // The shallow cast below the water is baked from underneath so the
  // support of an anchor darkens the sand, while the suspended chain does not.
  const sandCam = new T.OrthographicCamera(-9, 9, 9, -9, 0.01, 1.3);
  sandCam.position.set(3, -2.88, 3);
  sandCam.up.set(0, 0, 1);
  sandCam.lookAt(3, 0, 3);
  sandCam.layers.set(7);
  const marks = new T.WebGLRenderTarget(2048, 2048, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  });
  U.sandContact = { value: marks.texture };
  const cast = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `varying float y;
      void main(){vec4 p=modelMatrix*vec4(position,1.);y=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying float y;
      void main(){gl_FragColor=vec4(vec3(1.-smoothstep(-2.39,-2.112,y)),1.);}`,
  });
  let baked = false;
  // The static deck and sand contact prints are also GPU resources.
  // Rebuild them after a device reset, before the first visible pass.
  canvas.addEventListener('webglcontextrestored', () => {
    baked = false;
  });
  const mirror = new T.WebGLRenderTarget(1, 1, {
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    }),
    wet = new T.WebGLRenderTarget(1, 1);
  U.wetMirror = { value: wet.texture };
  U.wetVP = { value: new T.Matrix4() };
  U.reflection.value = mirror.texture;
  const mirrorCam = new T.PerspectiveCamera(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const farImage = new T.WebGLRenderTarget(1, 1);
  const sky = screen(
    {
      ...U,
      farImage: { value: farImage.texture },
      angleScale: { value: 1 },
      rayMatrix: { value: new T.Matrix4() },
      eye: { value: V() },
    },
    skyFS
  );
  const post = screen(
    {
      ...U,
      eyeWorld: { value: camera.matrixWorld },
      sceneColor: { value: target.texture },
      sceneDepth: { value: target.depthTexture },
      nearZ: { value: 0 },
      farZ: { value: 0 },
      focal: { value: 0 },
    },
    postFS
  );
  function resize(w, h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const ss = Math.max(w, h) * 2 <= renderer.capabilities.maxTextureSize ? 2 : 1;
    U.uSize.value.set(w * ss, h * ss);
    target.setSize(w * ss, h * ss);
    resolved.setSize(w * ss, h * ss);
    const k = Math.min(0.8, 2000 / w);
    mirror.setSize(Math.ceil(w * k), Math.ceil(h * k));
    farImage.setSize(Math.ceil(w * k * 0.8), Math.ceil(h * k * 0.8));
    const k2 = Math.min(1.53, 2672 / w);
    wet.setSize(Math.ceil(w * k2), Math.ceil(h * k2));
  }
  const eyeFrustum = new T.Frustum(),
    eyeVP = new T.Matrix4(),
    rect = new T.Box3();
  // The warehouse and pavement need a separate, sharp plane reflection. Keep
  // native resolution but shade only where a visible puddle could sample it.
  function clipPuddles(vp) {
    let x0 = 1,
      y0 = 1,
      x1 = -1,
      y1 = -1;
    for (const bounds of scene.userData.pools) {
      if (camera.position.y < bounds.min.y || !eyeFrustum.intersectsBox(bounds)) continue;
      const { min, max } = bounds;
      const m = vp.elements;
      // When the plane passes through the eye the projected box is unbounded.
      const w =
        Math.min(m[3] * min.x, m[3] * max.x) +
        Math.min(m[7] * min.y, m[7] * max.y) +
        Math.min(m[11] * min.z, m[11] * max.z) +
        m[15];
      if (w <= 0.001) {
        wet.scissorTest = false;
        return true;
      }
      rect.copy(bounds).applyMatrix4(vp);
      x0 = Math.min(x0, rect.min.x);
      y0 = Math.min(y0, rect.min.y);
      x1 = Math.max(x1, rect.max.x);
      y1 = Math.max(y1, rect.max.y);
    }
    if (x0 > x1 || y0 > y1) return false;
    // .032 UV allows both rain-wave terms, surface warp and bilinear filtering.
    const left = Math.max(0, Math.floor((x0 * 0.5 + 0.468) * wet.width) - 2);
    const bottom = Math.max(0, Math.floor((y0 * 0.5 + 0.468) * wet.height) - 2);
    const right = Math.min(wet.width, Math.ceil((x1 * 0.5 + 0.532) * wet.width) + 2);
    const top = Math.min(wet.height, Math.ceil((y1 * 0.5 + 0.532) * wet.height) + 2);
    wet.scissor.set(left, bottom, right - left, top - bottom);
    wet.scissorTest = true;
    return true;
  }
  function reflect(y, rt, vp) {
    mirrorCam.copy(camera);
    mirrorCam.layers.set(0);
    mirrorCam.layers.enable(1);
    const below = camera.position.y <= 0;
    if (below) mirrorCam.layers.enable(4);
    else if (!y) mirrorCam.layers.enable(6);
    mirrorCam.position.y = 2 * y - camera.position.y;
    const dir = camera.getWorldDirection(V());
    dir.y *= -1;
    mirrorCam.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    mirrorCam.up.y *= -1;
    mirrorCam.lookAt(mirrorCam.position.clone().add(dir));
    mirrorCam.updateMatrixWorld();
    vp.multiplyMatrices(mirrorCam.projectionMatrix, mirrorCam.matrixWorldInverse);
    if (rt === wet && !clipPuddles(vp)) return;
    renderer.setRenderTarget(rt);
    renderer.setClearColor(below ? new T.Color(0.114, 0.561, 0.657) : new T.Color(0.722, 0.918, 0.973));
    renderer.clear();
    // The wet mirror looks up through double-sided pavement and the
    // raised boathouse floor. Clip BOTH solids above the reflection plane.
    U.clipHeight.value = below ? -1000 : y > 0 ? y + 0.001 : y - 0.015;
    U.subMirror.value = +below;
    renderer.render(scene, mirrorCam);
    U.clipHeight.value = -1000;
    U.subMirror.value = 0;
  }
  function draw(t) {
    U.time.value = t;
    U.lensNear.value = camera.near;
    renderer.info.reset();
    camera.updateMatrixWorld();
    if (!baked) {
      scene.overrideMaterial = whiteFootprint;
      renderer.setRenderTarget(footprint);
      renderer.setClearColor(0);
      renderer.clear();
      renderer.render(scene, contactCam);
      scene.overrideMaterial = cast;
      renderer.setRenderTarget(marks);
      renderer.clear();
      renderer.render(scene, sandCam);
      baked = true;
    }
    renderer.setRenderTarget(shadowRT);
    renderer.clear();
    scene.overrideMaterial = depth;
    renderer.render(scene, shadowCam);
    renderer.setRenderTarget(rainRT);
    renderer.clear();
    renderer.render(scene, shelterCam);
    scene.overrideMaterial = null;
    eyeFrustum.setFromProjectionMatrix(
      eyeVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    );
    const volume = scene.userData.harbour;
    const rise =
      0.055 + 0.133 * U.wake.value.w + U.swells.value.reduce((s, p) => s + 0.087 * Math.abs(p.w), 0);
    volume.min.y = -rise;
    volume.max.y = rise;
    if (eyeFrustum.intersectsBox(volume)) reflect(0, mirror, U.mirrorVP.value);
    if (camera.position.y > 1.34) reflect(1.34, wet, U.wetVP.value);
    // Only the misty silhouette layer sits beyond the plinth. Its reflected
    // colours are premultiplied into a small transparent buffer, then broken
    // into ribbons by the world-space ripples in the sky pass.
    if (U.horizon.value > 0.095) {
      renderer.setRenderTarget(farImage);
      renderer.setClearColor(0, 0);
      renderer.clear();
      U.outerMirror.value = 1;
      scene.userData.outer.scale.y = -1;
      camera.layers.set(6);
      scene.overrideMaterial = depth;
      renderer.render(scene, camera);
      scene.overrideMaterial = null;
      renderer.render(scene, camera);
      scene.userData.outer.scale.y = 1;
      U.outerMirror.value = 0;
    }
    renderer.setRenderTarget(target);
    renderer.setClearColor(0xd2f8fc, 1);
    renderer.clear();
    const uniforms = sky.material.uniforms;
    uniforms.rayMatrix.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    uniforms.eye.value.copy(camera.position);
    uniforms.angleScale.value = camera.projectionMatrix.elements[5] * 0.5;
    renderer.render(sky, ortho);
    // The outer mole and passing boat fade with the mist. Resolve occlusion
    // before blending so the far side of a hull never shows through its bow.
    if (U.horizon.value > 0.095) {
      camera.layers.set(6);
      scene.overrideMaterial = depth;
      renderer.render(scene, camera);
      scene.overrideMaterial = null;
      camera.layers.enable(8);
      renderer.render(scene, camera);
      renderer.clearDepth();
    }
    camera.layers.set(5);
    scene.overrideMaterial = depth;
    renderer.render(scene, camera);
    scene.overrideMaterial = null;
    camera.layers.set(0);
    camera.layers.enable(1);
    camera.layers.enable(2);
    camera.layers.enable(4);
    renderer.render(scene, camera);
    const f = post.material.uniforms;
    f.nearZ.value = camera.near;
    f.farZ.value = camera.far;
    f.focal.value = U.uSize.value.y * camera.projectionMatrix.elements[5] * 0.5;
    renderer.setRenderTarget(resolved);
    renderer.render(post, ortho);
    renderer.setRenderTarget(null);
    renderer.render(finalQuad, ortho);
  }
  // Submit the expensive programs to the driver while JS is still laying
  // out the town. compile() links the shaders but does not block for uniforms.
  function prepare() {
    renderer.setRenderTarget(mirror);
    const warm = new T.Mesh(sky.geometry, [
      style(null),
      style(null, true),
      depth,
      whiteFootprint,
      post.material,
      sky.material,
      ...scene.children.filter((m) => m.isMesh).map((m) => m.material),
    ]);
    renderer.compile(warm, camera, scene);
    renderer.getContext().flush();
    renderer.setRenderTarget(null);
  }
  function primeLabels() {
    // Also prepare transparent labels used by the lamp, hidden on frame 0.
    renderer.setRenderTarget(mirror);
    renderer.compile(scene, camera);
    renderer.setRenderTarget(null);
  }
  return { renderer, resize, draw, prepare, primeLabels };
}
