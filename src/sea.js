import { T, V, pi, group, live, skin, chunk, paint, rock, rng } from './model.js';
import { plinth } from './plinth.js';
import { common, U } from './light.js';
import { offshore } from './coast.js';

import { seabedHeight, openSand } from './sand.js';
export { seabedHeight };
import { pressure, bowLift, bowSpray } from './wash.js';
export const wave =
  pressure +
  /* glsl */ `
float heightAt(vec2 p,float t){
  return .024*sin(2.46*p.y+1.1*p.x-1.73*t)+.015*sin(p.y*4.45-2.38*p.x+2.21*t)
        +.008*cos(6.2*p.x+4.52*p.y-1.85*t)+.006*sin(8.8*p.y-2.25*t)+pressureAt(p,t);
}`;
export function swell(x, z, t) {
  return (
    0.024 * Math.sin(2.46 * z + 1.1 * x - 1.73 * t) +
    0.015 * Math.sin(z * 4.45 - 2.38 * x + 2.21 * t) +
    0.008 * Math.cos(6.2 * x + 4.52 * z - 1.85 * t) +
    0.006 * Math.sin(8.8 * z - 2.25 * t) +
    bowLift(x, z, t)
  );
}
const vs =
  wave +
  /* glsl */ `
uniform vec4 swells[9];
uniform float time;
varying vec3 wp;
void main(){
  wp=(modelMatrix*vec4(position,1.)).xyz;
  float rise=heightAt(wp.xz,time);
  if(swells[0].w+swells[4].w+swells[8].w>.0001){
    for(int i=0;i<9;i++){
      vec4 q=swells[i];
      float d=length(wp.xz-q.xy)-q.z;
      rise+=.087*q.w*exp(-d*d*2.74)*cos(d*5.03);
    }
  }
  wp.y+=rise*smoothstep(-.4,-.01,wp.y);
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
export const ripple = /* glsl */ `
float rings(vec2 p,float t){
  vec2 grid=floor(p),uv=fract(p);
  vec4 f=texture2D(noiseMap,(grid+.5)/256.);
  float phase=fract(t*.82+f.z*11.);
  float r=distance(uv,.22+.56*f.xy);
  float d=abs(r-phase*.215);
  float width=max(.006,fwidth(r)*.48);
  float line=1.-smoothstep(.0,width,d);
  line+=.76*(1.-smoothstep(0.,width,abs(r-phase*.131)));
  return line*(1.-phase)*smoothstep(.07,.22,phase)*step(f.w,rain*.77)*min(1.,.018/width);
}`;
// Feather just the part of the clear section that would hit the near
// plane. Retain the cut farther away and when aiming along a grazing ray.
const meniscus = /* glsl */ `
uniform float lensNear;
float lens(float width){
  return smoothstep(.009,width,1./gl_FragCoord.w-lensNear);
}
`;
const fs =
  common +
  meniscus +
  ripple +
  offshore +
  pressure +
  /* glsl */ `
uniform sampler2D reflection,rocks;
uniform mat4 mirrorVP;
uniform vec4 tracks[15],edges[15];
float trail(vec2 p,vec2 start,vec2 end,vec2 first,vec2 last,float scatter){
  vec2 line=end-start;
  float f=sat(dot(p-start,line)/max(.00001,dot(line,line)));
  float gap=length(p-(start+line*f));
  vec2 life=mix(first,last,f);
  return life.y*(1.-smoothstep(.017,.244+.034*life.x,gap-scatter));
}
uniform vec4 hulls[4];
uniform vec4 bath;
uniform vec4 swells[9];
varying vec3 wp;
void main(){
  float edgeFade=lens(.247);
  if(edgeFade<.001)discard;
  vec2 p=wp.xz;
  vec3 V=normalize(cameraPosition-wp);
  float t=time;
  float gustK=1.-smoothstep(0.,3.8,abs(p.x+.54*p.y-gust));
  vec2 q=vec2(p.x+.17*p.y,p.y+.11*p.x);
  vec2 a=q*vec2(1.06,3.184)+vec2(-t*.221,t*.89);
  vec2 b=q*vec2(2.525,6.73)+vec2(.315*t,-t*1.133);
  float s=noise(a)-.5, u=noise(b)-.5;
  float facet=.699*s+.301*u;
  float warp=sin(q.y*7.1-t*1.91+sin(q.x*2.23+t))*.25+facet;
  float rainRing=rings(p*1.41,t)+.57*rings(p*2.4+4.7,t+1.2);
  vec2 disk=p-bath.xy;
  float radius=length(disk)+.031*warp;
  float impulse=.105+.621*bath.w;
  float touch=1.-smoothstep(.005,.027+.023*bath.w,abs(radius-impulse));
  touch+=.575*(1.-smoothstep(.004,.021,abs(radius-impulse*.768+.105)));
  touch*=smoothstep(0.,.183,bath.w)*smoothstep(1.96,.161,bath.w);
  float paddle=fract(.638*t);
  float idle=1.-smoothstep(.003,.023,abs(length(disk*vec2(1.01,1.13))-.162-.39*paddle+.041*warp));
  float birdRing=touch+bath.z*idle*smoothstep(0.,.219,paddle)*(1.-paddle);
  rainRing+=birdRing;
  vec4 mr=mirrorVP*vec4(p.x,.0,p.y,1.);
  vec2 uv=mr.xy/mr.w*.5+.5;
  if(cameraPosition.y<=0.){
    // When looking out through the narrow cone overhead, the sky and boats
    // show through. At grazing angles the plane reflects the seabed instead.
    vec2 bent=uv+vec2(.046*s+.019*u,.079*warp+.017*u)+rainRing*.008;
    vec3 dark=vec3(.054,.488,.576);
    float fade=smoothstep(.0,.061,min(min(bent.x,bent.y),min(1.-bent.x,1.-bent.y)));
    vec3 reflected=textureLod(reflection,clamp(bent,.001,.999),.66).rgb;
    reflected=mix(reflected,floor(reflected*7.8+.5)/7.8,.506);
    reflected=mix(dark,reflected*vec3(.569,.889,.963)+vec3(.011,.078,.115),fade*.791);
    float snell=smoothstep(.548,.841,-V.y+.237*facet+.143*warp);
    float sunbeam=sunshine(wp)*lightAt(wp,vec3(0.,1.,0.));
    vec3 surface=mix(reflected,vec3(.437,.927,.9),snell);
    float crossing=1.-smoothstep(.0,.096,-cameraPosition.y);
    float shiver=caustic(p*.704+.21*facet);
    float line=smoothstep(.261,.48,warp);
    surface+=vec3(.314,.415,.392)*(shiver*.52+line*.228+rainRing*.661)*(.419+.581*sunbeam);
    surface+=vec3(.058,.125,.069)*sunbeam;
    surface=mix(surface,vec3(.36,.836,.862),crossing);
    gl_FragColor=vec4(surface,mix(.998-.529*snell,.893,crossing)*edgeFade);return;
  }
  vec3 shadowPoint=wp+vec3(facet,0.,warp)*.177;
  float sh=lightAt(shadowPoint,vec3(0.,1.,0.)),day=sunshine(wp);
  float deep=fbm(p*.33+vec2(.1*t,.03*t));
  float band=smoothstep(.32,.72,deep+facet*.24);
  float side=clamp(.254+.043*p.x+.036*p.y,0.,1.);
  float opening=exp(-dot((p-vec2(6.6,5.9))*vec2(.17,.24),(p-vec2(6.6,5.9))*vec2(.17,.24)));
  vec3 base=mix(vec3(.058,.571,.64),vec3(.147,.871,.839),side*.791+band*.251);
  base+=vec3(.152,.093,.065)*opening;
  base+=vec3(.045,.073,.103)*smoothstep(.44,.78,band+.51*facet)*(.58+.42*opening);
  base+=vec3(.049,.076,.076)*(facet+.11*floor(warp*3.));
  float clear=day*sh;
  base=mix(base*vec3(.39,.669,.827),base,clear);
  float viewScale=clamp(33./length(cameraPosition-wp),.43,3.6);
  float closeUp=smoothstep(.785,2.83,viewScale);
  // Broad facets slip relative to each other; broken ribbons interrupt the
  // outlines before quantising the mirror into the harbour palette.
  float rib=noise(q*vec2(2.171,9.341)+vec2(s+.13*t,.612*t+u))-.5;
  float stepWave=smoothstep(.044,.082,rib+s*.365);
  float stroke=stepWave-.46;
  vec2 wobble=vec2(s*.0096+u*.006+stroke*.0033,warp*.01095+u*.005+stroke*.00549);
  wobble*=viewScale*(1.+gustK*.5)*(.718+.282*closeUp);
  uv+=wobble+rainRing*.002;
  // Keep large reflected shapes, but let the smaller facets slip over them.
  // Near glancing angles a screen-clamped reflection would leave long streaks.
  float fadeEdge=smoothstep(.001,.026,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
  // Thin cables fragment at the fast-moving joints between facets. Sample a
  // bounded footprint there, keeping the hard edges in the paint pass below.
  vec2 rate=fwidth(uv)*vec2(textureSize(reflection,0));
  float lod=clamp(.35*log2(max(1.,max(rate.x,rate.y)))+.272*viewScale-.14,.0,1.82);
  vec3 refl=textureLod(reflection,clamp(uv,.001,.999),lod).rgb;
  float sky=1.-fadeEdge*smoothstep(.015,.04,length(refl-vec3(.722,.918,.973)));
  float lum=dot(refl,vec3(.31,.52,.17));
  vec3 pigment=floor(refl*3.+.53)/3.*vec3(.838,.967,1.);
  pigment=mix(vec3(.019,.318,.402),pigment,smoothstep(.179,.744,lum)*.811);
  // Sunlit red paint survives in the darker reflected bands.
  float vermilion=smoothstep(.084,.31,refl.r-refl.g)*smoothstep(.25,.64,refl.r);
  pigment=mix(pigment,vec3(.626,.33,.313)*(.78+lum*.443),vermilion*.84);
  float gloss=clamp(.825-.285*V.y+u*.198+.121*stroke+.118*vermilion,.28,.873);
  float keel=20.;
  for(int j=0;j<4;j++){
    vec4 h=hulls[j];vec2 f=vec2(sin(h.z),cos(h.z));
    vec2 d=p-h.xy;
    vec2 uvh=vec2(dot(d,vec2(f.y,-f.x)),dot(d,f))/h.w;
    float r=length(uvh*vec2(.93,.39))-1.;
    keel=min(r,keel);
  }
  float lee=1.-smoothstep(-.21,.89,keel+facet*.271);
  base=mix(base,vec3(.0,.357,.453),.827*lee);
  vec3 col=mix(base,pigment,gloss*(1.-sky));
  col=mix(col,vec3(.019,.293,.397),lee*.517*(1.-smoothstep(.62,.968,lum)));
  col+=sky*vec3(.1,.19,.23)*pow(1.-V.y,2.);
  float chop=noise(a*vec2(1.6,2.8)+s+.26*t);
  float white=smoothstep(.30,.34,facet*.78+.28*(chop-.5)+warp*.12+gustK*.035);
  float glint=smoothstep(.81,.955,noise(b*vec2(1.1,2.2)+warp)+.42*s)*smoothstep(.03,.31,facet);
  float glimmer=(.12*white+glint*(.548+.211*closeUp))*clear*(.49+.461*opening);
  glimmer+=.089*opening*smoothstep(.186,.33,warp)*clear;
  col+=vec3(.142,.17,.18)*smoothstep(.326,.396,facet+.06*warp)*opening;
  vec2 lineUV=q*vec2(2.47,7.832)+vec2(s*.924+t*.31,warp*.962+1.203*t);
  float glazer=noise(lineUV)*.73+noise(lineUV*1.971+.273*t)*.27;
  float grain=smoothstep(.631,.734,glazer+.119*warp);
  float brush=smoothstep(.611,.721,glazer+.169*warp+.057*stroke);
  float fleck=smoothstep(.766,.81,glazer+.138*warp);
  float tide=smoothstep(.278,.639,noise(p*vec2(.527,.793)+vec2(t*.092,-t*.14)));
  float cap=(grain*(.132+.771*fleck)+.201*brush)*(.218+.773*tide);
  float breakUp=clear*(1.-.769*lee)*(.47+.43*sky+.33*opening)*(.578+.397*closeUp);
  col=mix(col,vec3(.623,.996,.964),.232*breakUp*grain);
  col+=vec3(.526,.467,.398)*cap*breakUp;
  col+=vec3(1.,.975,.792)*glimmer;
  col*=1.-.231*bath.z*(1.-smoothstep(.07,.282,radius));
  col+=vec3(.7,.96,1.)*rainRing*(.256+.226*clear);
  float d=min(p.x+5.15,p.y+5.8);
  d=min(d,length(p-vec2(9.17,1.7))-1.48);
  d=min(d,max(abs(p.x-9.17)-.81,p.y-1.7));
  float curl=noise(q*vec2(4.74,6.22)+vec2(.421*t,-.781*t));
  float foamMask=.24*facet+.31*chop+.363*curl+.22*noise(p*10.19+u+vec2(-t*.295,t*.571));
  // Over a shadowed rock bench, loose edges stretch and close back up on
  // the next pulse. The sampling domain is the outer arm of the breakwater.
  float rock=texture2D(rocks,(p-vec2(6.8,-5.8))/vec2(5.2,11.5)).r*.864;
  float thump=1.-smoothstep(.041,.63,d);
  float seaWall=1.-smoothstep(.052,.65,rock);
  float surge=.52+.48*sin(t*1.782-q.x*.86+q.y*2.12);
  float crossed=0.;
  if(swells[0].w+swells[4].w+swells[8].w>.0001){
    for(int j=0;j<9;j++){
      vec4 q=swells[j];float l=length(p-q.xy)-q.z+.169*u;
      crossed+=q.w*exp(-l*l*8.7)*(.52+.48*cos(l*8.));
    }
  }
  float wash=foamMask+.125*surge+.293*crossed;
  float ledge=rock-.14*surge-.179*crossed-.131*facet;
  float foam=smoothstep(.457,.517,wash-.476*ledge)*seaWall;
  foam+=.47*bath.z*(1.-smoothstep(.013,.057,abs(radius-.146)))*smoothstep(.148,.61,curl);
  foam+=.677*touch*smoothstep(.319,.623,foamMask);
  foam+=.234*seaWall*smoothstep(.38,.44,wash-.26*ledge);
  foam+=.325*thump*smoothstep(.432,.496,wash-.288*d);
  foam+=.445*(1.-smoothstep(.008,.074,abs(d+facet*.171-.031)))*smoothstep(.21,.51,curl);
  foam+=.536*(1.-smoothstep(.018,.072,abs(keel+.078+u*.097)))*smoothstep(.17,.6,curl);
  foam=max(foam,crossed*(.123+.73*seaWall+.427*thump+.18*chop)*smoothstep(.331,.576,wash));

  float churn=0.;
  if(tracks[0].w+tracks[7].w+tracks[13].w>.0001){
    vec2 local=frameAt(p);
    float station=local.y;
    float ahead=crest(station)*wake.w;
    float across=distanceAbeam(local);
    float flare=goWide(station);
    vec2 advect=vec2(across*9.295,(station-t)*3.667+sign(local.x)*.71);
    float spume=noise(advect+vec2(1.825*facet,1.167*warp));
    float curlEdge=across-flare+.16*facet+.165*(spume-.5)+.041*(curl-.5);
    float painted=chop*.21+curl*.25+spume*.39+noise(advect*2.4)*.15;
    float foamLine=1.-smoothstep(.027,.184+.154*(painted-.5),abs(curlEdge));
    float ribbon=1.-smoothstep(.009,.073,abs(curlEdge-.214-.065*warp));
    float shoulder=1.-smoothstep(.063,.238,abs(across-.065+.094*facet));
    float bow=max(ahead*foamLine,shoulder*.77*wake.w*smoothstep(-2.894,-2.572,station)*
        (1.-smoothstep(-1.314,2.497,station)));
    float broken=smoothstep(.438,.563,painted+.042*bow);
    float arc=bow*(.246+.712*broken);
    float beading=smoothstep(.537,.679,painted+.043*warp);
    arc=max(arc,beading*ahead*(1.-smoothstep(.023,.407,abs(curlEdge))));
    float sideJet=1.-smoothstep(.018,.154,abs(curlEdge+.043));
    arc=max(arc,sideJet*wake.w*smoothstep(-1.24,1.02,station)*(1.-smoothstep(2.419,2.741,station))*
       (.186+.687*smoothstep(.407,.568,painted)));
    arc=max(arc,ribbon*ahead*smoothstep(.413,.547,foamMask));
    foam=max(foam,arc);
    col=mix(col,vec3(.283,.865,.892),.423*ahead*(1.-smoothstep(.04,.383,abs(curlEdge))));
    col*=1.-.185*ahead*(1.-smoothstep(.036,.184,abs(curlEdge-.395)));
    float closest=1e2;
    float flank=0.;
    float shift=.116*facet+.127*(curl-.5)+.183*(chop-.5);
    vec2 life=vec2(0.);
    for(int j=0;j<14;j++){
      vec4 a=tracks[j],b=tracks[j+1];
      vec4 l=edges[j],h=edges[j+1];
      flank=max(flank,max(trail(p,l.xy,h.xy,a.zw,b.zw,shift),
                          trail(p,l.zw,h.zw,a.zw,b.zw,shift)));
      vec2 line=b.xy-a.xy;
      float u=sat(dot(p-a.xy,line)/max(.00001,dot(line,line)));
      vec2 offset=p-(a.xy+line*u);
      float r=dot(offset,offset);
      if(r<closest){
        closest=r;
        life=mix(a.zw,b.zw,u);
      }
    }
    float age=life.x,force=life.y;
    float gap=sqrt(closest)+facet*.303+.083*(curl-.54);
    float whirl=noise(p*vec2(5.3,4.76)+vec2(curl-.72*t,.347*t-u));
    float trackWidth=.42+.092*age;
    float turbulence=noise(p*vec2(11.8,10.31)+vec2(curl+u+1.07*t,whirl-.59*t));
    float pocket=whirl*.32+.26*curl+.16*turbulence+.26*chop;
    float screw=1.-smoothstep(.04,.868+age*.113,gap);
    float ridge=abs(gap-(.168+.063*age+.071*sin(8.1*age-2.112*t)));
    screw*=.641+.428*(1.-smoothstep(.025,.157+.022*age,ridge))+.216*(whirl-.5);
    churn=max(bow,max(force*screw,flank*.694));
    float whiteWater=smoothstep(.394,.563,pocket+.129*churn+.046*(whirl-.5));
    float aerated=force*(1.-smoothstep(trackWidth*.286,trackWidth*1.67,gap));
    col=mix(col,vec3(.31,.863,.864),.493*aerated);
    float bubbling=smoothstep(.144,.742,churn*(.697+.617*whiteWater))*mix(.189,.979,whiteWater);
    foam=max(foam,bubbling*(1.-.452*ahead*(1.-broken)));
    float flecks=smoothstep(.634,.677,pocket+.133*turbulence);
    foam=max(foam,flecks*force*(1.-smoothstep(trackWidth*.941,trackWidth*2.618,gap))*.754);
  }
  col+=vec3(.11,.191,.151)*crossed*(.44+chop*.794);
  col+=vec3(.127,.186,.149)*churn+.081*seaWall;
  col=mix(col,vec3(.91,1.,1.),sat(foam));
  col=mix(col,vec3(.36,.836,.862),1.-smoothstep(0.,.096,cameraPosition.y));
  float opacity=clamp(.85-sky*.072+glimmer+.211*cap*breakUp+.26*foam+(.5-V.y)*.13+rainRing*.32,.62,1.);
  // When the viewer is inside the bay and looking out, let the painted
  // backdrop meet the surface. An exterior view retains the square section.
  float edge=max(p.x,p.y);
  if(horizon>.0 && edge>9.23){
    float blend=smoothstep(9.23,12.,edge)*horizon*(1.-smoothstep(.177,.449,V.y));
    blend*=1.-smoothstep(9.87,12.,max(abs(cameraPosition.x),abs(cameraPosition.z)));
    blend*=1.-smoothstep(.12,.54,lee+seaWall+foam+churn);
    col=mix(col,openWater(cameraPosition,-V),.886*blend);
    opacity=mix(opacity,1.,blend);
  }
  float crossing=1.-smoothstep(.0,.087,cameraPosition.y);
  gl_FragColor=vec4(col,mix(opacity,.893,crossing)*edgeFade);
}`;
const wallFS =
  common +
  meniscus +
  /* glsl */ `
varying vec3 wp;
void main(){
  vec3 V=normalize(cameraPosition-wp);
  float d=sat(-wp.y/2.55);
  float striae=noise(vec2((wp.x+wp.z)*4.,wp.y*.53+time*.062));
  vec3 col=mix(vec3(.075,.735,.735),vec3(.035,.39,.52),d);
  col+=vec3(.08,.11,.12)*(striae-.5);
  col+=vec3(.1,.22,.22)*caustic(vec2(wp.x+wp.z,wp.y)*.63)*(.86-d*.45);
  col+=.33*(1.-smoothstep(.01,.038,abs(wp.y)));
  float opacity=.231+.241*d+.042*striae;
  opacity*=mix(.548,1.,smoothstep(-.14,2.56,cameraPosition.y));
  float reveal=lens(.477);
  if(reveal<.001)discard;
  if(!gl_FrontFacing){
    opacity=.934;
    col=mix(vec3(.073,.433,.537),col,.587);
  }
  gl_FragColor=vec4(col,opacity*reveal);
}`;
function addWater(scene) {
  function make(g, frag, order) {
    let m = new T.ShaderMaterial({
      uniforms: U,
      transparent: true,
      depthWrite: true,
      side: T.DoubleSide,
      vertexShader: vs,
      fragmentShader: frag,
    });
    m.forceSinglePass = true;
    let mesh = new T.Mesh(g, m);
    mesh.layers.set(2);
    mesh.renderOrder = order;
    scene.add(mesh);
  }
  const surface = new T.PlaneGeometry(17.22, 17.88, 246, 268);
  surface.rotateX(-pi / 2).translate(3.39, 0, 3.06);
  make(surface, fs, 1);
  surface.computeBoundingBox();
  scene.userData.harbour = surface.boundingBox.clone();
  for (let i = 0; i < 2; i++) {
    const w = i === 0 ? 17.22 : 17.88;
    const wall = new T.PlaneGeometry(w, 2.66, i === 0 ? 246 : 268, 1);
    wall.translate((12 - w / 2) * (i === 0 ? 1 : -1), -1.33, 12);
    wall.rotateY((i * pi) / 2);
    make(wall, wallFS, 2);
  }
}
export function marine(scene, root, updates) {
  addWater(scene);
  bowSpray(scene, updates, swell);
  const r = rng(872),
    bed = live(root);
  bed.name = 'Seafloor';
  bed.userData.submerged = true;
  const base = live(root);
  base.name = 'Plinth';
  base.userData.submerged = true;
  plinth(base);
  bed.userData.bounds = new T.Box3(V(-6, -2.657, -6), V(11.992, -0.1, 11.992));
  bed.userData.seabedObject = true;
  const beach = live(root);
  beach.name = 'Sand bars';
  beach.userData.submerged = true;
  const groundY = seabedHeight;
  const rows = Array.from({ length: 141 }, (_, j) =>
    Array.from({ length: 141 }, (_, i) => {
      const x = -6 + (i / 140) * 17.99,
        z = -6 + (j / 140) * 17.99;
      return [x, groundY(x, z), z];
    })
  );
  skin(beach, paint(0xd4ccac, 63), rows);
  for (const edge of [rows.at(-1), rows.map((row) => row.at(-1))]) {
    skin(beach, rock(0x98a383), [edge, edge.map(([x, , z]) => [x, -2.562, z])]);
  }
  for (let i = 0; i < 1230; i++) {
    const x = r(-5.75, 11.84),
      z = r(-5.77, 11.86),
      size = Math.min(11.99 - x, 11.99 - z, r(0.038, 0.36) * (i % 6 === 0 ? 1.25 : 0.66));
    const stone = chunk(
      bed,
      rock(r.pick([0x99a999, 0x708f89, 0x9bafa4, 0x799ca0, 0x536d77, 0xbabfa8, 0x728791])),
      x,
      groundY(x, z),
      z,
      size,
      size * r(0.36, 1),
      size * r(0.61, 1),
      i % 5 === 0 ? 1 : 0
    );
    stone.rotation.set(r(-0.5, 0.5), r(0, 6.2), r(-0.44, 0.44));
    const gap = openSand(x, z);
    if (gap < 0.026) bed.remove(stone);
    else if (size > gap) stone.scale.multiplyScalar(gap / size);
  }
  for (let j = 0; j < 18; j++) {
    let p = group(bed, r(-4.8, 11), 0, r(-5.1, 11.35));
    for (let n = 0; n < 8; n++) {
      const x = r(-0.64, 0.64),
        z = r(-0.6, 0.6),
        s = r(0.18, 0.51);
      let y = groundY(x + p.position.x, z + p.position.z);
      if (Math.max(x + p.position.x, z + p.position.z) + s > 11.98) continue;
      let a = chunk(
        p,
        rock(r.pick([0x73918b, 0x516e77, 0x738584])),
        x,
        y,
        z,
        s,
        s * r(0.8, 1.25),
        s * 0.8,
        1
      );
      a.rotation.y = r(-1, 1);
      const gap = openSand(x + p.position.x, z + p.position.z);
      if (gap < 0.066) p.remove(a);
      else if (s > gap) a.scale.multiplyScalar(gap / s);
    }
  }
}
