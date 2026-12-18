// A moving band of fog and a distant archipelago. Both are in viewing-ray
// space, behind the actual 3D outer mole, and fade out on the display stand.
export const offshore = /* glsl */ `
uniform vec4 crossing;
vec3 openWater(vec3 eye,vec3 dir) {
  float proj=eye.y/max(.003,-dir.y);
  vec2 p=eye.xz+dir.xz*proj;
  float deep=smoothstep(6.,34.,proj);
  float distant=smoothstep(14.,63.,proj);
  float band=dot(dir.xz,vec2(-.516,.857));
  vec2 uv=p*vec2(.798,1.49);
  float mass=noise(uv+vec2(.081,-.255)*time);
  float streak=noise(uv.yx*vec2(1.73,3.82)-vec2(.146,-.63)*time+.323*mass);
  float crosswind=noise(vec2(band*35.,dir.y*451.+time*.41));
  float shard=.46*streak+.28*mass+.26*crosswind;
  float bright=smoothstep(.696,.778,shard);
  float white=smoothstep(.78,.811,shard);
  float glass=smoothstep(.27,.73,shard);
  vec3 col=mix(vec3(.157,.745,.786),vec3(.42,.81,.845),deep);
  col+=vec3(.049,.107,.103)*(glass-.3)+(mass-.5)*.104;
  col+=.031*(crosswind-.425)+bright*vec3(.24,.163,.118)+white*.276;
  col=mix(col,vec3(.704,.892,.923)+.039*(crosswind-.433),distant);
  col+=.043*smoothstep(.33,.76,noise(vec2(band*7.8,dir.y*85.)+vec2(time*.014,0.)));
  if(crossing.w>.001){
    vec2 axis=vec2(cos(crossing.z),-sin(crossing.z));
    vec2 d=p-crossing.xy;
    float u=2.854-dot(d,axis);
    float side=abs(dot(d,vec2(-axis.y,axis.x))+.296*(shard-.5));
    float aft=max(.0,u-5.61);
    float core=1.-smoothstep(.27,.86+.071*aft,side+.23*streak);
    float v=abs(side-.163*u-.376-.161*(mass-.5));
    float wake=1.-smoothstep(.073,.386,v);
    float curl=smoothstep(4.41,5.73,u)*core+.95*wake;
    float cut=smoothstep(-.21,.39,u)*(1.-smoothstep(5.71,14.68,u));
    float foam=(.276+.658*smoothstep(.34,.567,shard))*cut;
    float roll=.062*sin(u*5.8-time*1.149)+.155*streak;
    float leading=abs(side-.141*u-.392-roll);
    float spray=(1.-smoothstep(.046,.161,leading))*(1.-smoothstep(.81,3.93,u));
    float flank=1.-smoothstep(.114,.488,abs(side-.861-roll*.368));
    float slip=(.706+.294*mass)*(1.-smoothstep(.0,.28,abs(side-.18*aft-.615)));
    float froth=.689*spray+.53*flank*smoothstep(.5,2.4,u)*(1.-smoothstep(4.3,6.34,u))+.42*slip*smoothstep(4.02,6.39,u);
    float blue=(1.-smoothstep(.11,1.33,abs(side-.11*u-.367)))*cut;
    col=mix(col,vec3(.057,.576,.669),.49*blue*crossing.w);
    col=mix(col,vec3(.941,.998,.989),min(1.,curl*foam+cut*froth)*crossing.w);
  }
  return col;
}
`;
export const coast =
  offshore +
  /* glsl */ `
// Use a direction on two concentric cylinders. Offsetting by the eye gives
// the two ridges slightly different parallax as one moves along the quay.
float hills(vec2 a,float seed) {
  vec2 q=vec2(a.x+.36*a.y,a.y-.36*a.x);
  float profile=.58*noise(q*4.87+seed)+.25*noise(q*11.13+seed)
               +.115*noise(q*27.37-seed)+.047*noise(q*73.72-seed)
               +.019*noise(q*223.44+seed);
  return profile;
}
vec3 seaAir(vec3 sky,vec3 dir,vec3 eye){
  float y=dir.y;
  if(y>.26)return sky;
  vec3 sea=openWater(eye,dir);
  if(y<-.092)return sea;
  vec2 a=normalize(dir.xz+vec2(.00001,0.));
  float b=dot(a,vec2(.671,-.784));
  vec2 nearRay=normalize(a+eye.xz/139.);
  vec2 farRay=normalize(a+eye.xz/267.);
  float air=fbm(vec2(dir.x*4.+dir.z*2.-time*.021,dir.y*15.+time*.018));
  float rolling=smoothstep(.393,.677,air);
  vec3 haze=vec3(.865,.963,.957)+.059*rolling;
  vec3 c=mix(sky,haze,.712*exp(-abs(y)*7.));
  float shelf=noise(vec2(b*7.+time*.023,y*44.));
  float cloud=smoothstep(.565,.615,.53*air+.47*shelf);
  c+=vec3(.071,.043,.018)*cloud*smoothstep(.016,.084,y)*(1.-smoothstep(.196,.259,y));
  float chop=noise(vec2(b*23.,dir.y*649.+time*.515));
  float ripple=(chop-.5)*.013;
  float farZ=eye.y/267.,nearZ=eye.y/139.;
  float farPeak=.163*hills(farRay,2.81)-.034;
  float nearPeak=.173*hills(nearRay,48.6)-.064;
  float edge=max(.00044,fwidth(y)*.61);
  float mountain=1.-smoothstep(farPeak-edge,farPeak+edge,y+farZ);
  float shore=1.-smoothstep(nearPeak-edge,nearPeak+edge,y+nearZ);
  float bottom=y+.65*ripple;
  float veiling=.217*rolling+.42*(1.-smoothstep(-.031,.045,y));
  vec3 lilac=mix(vec3(.582,.789,.873),haze,veiling+.159);
  vec3 jade=mix(vec3(.376,.667,.728),haze,veiling+.108);
  float forest=smoothstep(.49,.62,noise(nearRay*33.21+y*76.));
  jade+=vec3(.046,.049,.016)*forest;
  jade+=.097*exp(-abs(y-.017)*61.)*rolling;
  // Paint the ocean all the way to the horizon. Each ridge meets the
  // water at its own height. Never jump from one coastline to the other
  // when a gap opens in the nearer hills.
  float seaMix=1.-smoothstep(-.004,.002,bottom);
  float echo=1.-smoothstep(-.012,.006,-y-nearZ*2.-nearPeak+ripple);
  sea=mix(sea,jade,.27*echo*(.127+.873*chop));
  sea+=.058*smoothstep(.625,.792,chop)*smoothstep(-.072,-.011,y);
  c=mix(c,sea,seaMix);
  c=mix(c,lilac,mountain*smoothstep(-farZ-.003,-farZ+.004,bottom));
  c=mix(c,jade,shore*smoothstep(-nearZ-.002,-nearZ+.002,bottom));
  float beach=smoothstep(.002,.021,nearPeak)*(1.-smoothstep(.0003,.0019,abs(bottom+nearZ)));
  c=mix(c,vec3(.938,.979,.952),.31*beach*smoothstep(.18,.74,shelf));
  return c;
}
`;
