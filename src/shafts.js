// Integrate the path inside the rooms, and through the water, only up to the
// first visible surface. Sun shafts are bounded in world space, even when orbiting.
export const shafts = /* glsl */ `
uniform mat4 eyeWorld;
uniform float time,cloud;
uniform mat4 worldToCabin[3],lightVP;
uniform highp sampler2D shadowTex;
uniform sampler2D noiseMap;

vec2 slab(vec3 a,vec3 r,vec3 lo,vec3 hi,float limit) {
  vec3 t0=(lo-a)/(r+vec3(.000001)),t1=(hi-a)/(r+vec3(.000001));
  vec3 mn=min(t0,t1),mx=max(t0,t1);
  return vec2(max(0.,max(max(mn.x,mn.y),mn.z)),min(limit,min(mx.x,min(mx.y,mx.z))));
}
float cloudGate(vec3 p) {
  return .14+.86*smoothstep(4.,10.,abs(dot(p.xz,vec2(.84,.47))-p.y*.33-cloud+1.));
}
float boathouse(vec3 eye,vec3 ray,float limit){
  vec2 t=slab(eye,ray,vec3(-4.203,1.397,-11.423),vec3(1.354,4.643,-7.618),limit);
  if(t.y-t.x<=.0)return 0.;
  float s=0.;
  for(int i=0;i<28;i++){
    vec3 p=eye+ray*mix(t.x,t.y,(float(i)+.5)/28.);
    float q=p.x+4.203,y=p.y+q*.966,z=p.z+q*.51;
    float slats=smoothstep(.022,.109,abs(fract((z+11.53)/.64)-.5));
    float shape=1.-smoothstep(.301,.372,abs(y-3.994));
    shape*=smoothstep(.014,.046,abs(y-3.911))*(1.-smoothstep(-7.82,-7.61,z));
    shape*=.61+.39*smoothstep(.026,.252,abs(y-4.17));
    float f=textureLod(noiseMap,(p.zy*vec2(1.9,2.8)+time*.056)/256.,0.).g;
    s+=shape*(.069+.931*slats)*(.49+.82*f);
  }
  return min(.65,s*(t.y-t.x)*.498/28.)*cloudGate(vec3(-3.,3.,-9.));
}
// The same depth as the sunlit deck controls the volume. As a hull
// turns, the hot stripes travel across the door, transoms and loose gear.
float windowLight(vec3 eye,vec3 ray,float limit){
  float sum=0.;
  for(int j=0;j<3;j++){
    mat4 local=worldToCabin[j];
    vec3 a=(local*vec4(eye,1.)).xyz;
    vec3 r=mat3(local)*ray;
    vec2 t=slab(a,r,vec3(-.696,.488,-1.149),vec3(.698,2.046,.743),limit);
    float span=t.y-t.x;
    if(span<.001)continue;
    vec3 start=eye+ray*t.x;
    vec3 sunStart=(lightVP*vec4(start,1.)).xyz*.5+.5;
    vec3 sunStep=mat3(lightVP)*(ray*span)*.5;
    float jitter=textureLod(noiseMap,gl_FragCoord.xy/256.,0.).r;
    float density=0.;
    for(int i=0;i<24;i++){
      float u=(float(i)+jitter)/24.;
      vec3 s=sunStart+u*sunStep;
      float depth=textureLod(shadowTex,s.xy,0.).x;
      vec3 p=a+r*(t.x+span*u);
      float fog=textureLod(noiseMap,(p.xy*3.79+p.z*vec2(1.8,2.3)+time*.14)/256.,0.).g;
      float pulse=smoothstep(.015,.116,abs(fract(p.x*2.1-p.y*.93+p.z*.406)-.5));
      density+=smoothstep(-.000054,.000157,depth-s.z)*(.57+.861*fog)*(.73+.27*pulse);
    }
    sum+=min(.356,density*span*.501/24.)*cloudGate(start);
  }
  return sum;
}
vec3 underLight(vec3 eye,vec3 ray,float limit){
  if(eye.y>.42)return vec3(0.);
  vec2 t=slab(eye,ray,vec3(-5.15,-2.57,-5.8),vec3(12.,.013,12.),limit);
  if(t.y-t.x<.001)return vec3(0.);
  float glint=0.,haze=0.;
  float end=min(t.y,t.x+8.3);
  for(int i=0;i<16;i++){
    vec3 p=eye+ray*mix(t.x,end,(float(i)+.5)/16.);
    vec2 q=p.xz+p.y*vec2(.54,-.37);
    float m=textureLod(noiseMap,(q*vec2(2.51,1.13)+vec2(.11*time,-.072*time))/256.,0.).r;
    float d=textureLod(noiseMap,(q*5.+vec2(-.16*time,.19*time))/256.,0.).b;
    glint+=smoothstep(.716,.961,.63*m+.37*d)*(.882+.238*p.y);
    haze+=smoothstep(.33,.77,m)*(.94+.27*p.y);
  }
  return (glint*vec3(.211,.303,.213)+haze*vec3(.011,.043,.039))*(end-t.x)/16.*(1.-smoothstep(.0,.415,eye.y));
}
vec3 air(vec3 rgb,vec3 p){
  vec3 eye=eyeWorld[3].xyz;
  vec3 ray=normalize(mat3(eyeWorld)*p);
  float len=length(p);
  float amber=boathouse(eye,ray,len);
  float cabin=windowLight(eye,ray,len);
  // Scatter a little amber in the dark but preserve the paper whites of
  // the tide tables and the bright sea beyond the glass.
  rgb+=cabin*(vec3(1.142,.942,.569)-rgb*vec3(.858,.76,.516));
  return rgb+amber*vec3(1.,.768,.318)*(1.-rgb*.37)+underLight(eye,ray,len);
}`;
