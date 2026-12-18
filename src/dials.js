// Types 15/16, 31/32, and 33/34 share a phosphor texture but read the
// heading, speed, sounder and power supply of their own boat. Draw marks from
// a small hand-laid type sheet instead of re-uploading six canvases per frame.
export const readouts = /* glsl */ `
uniform sampler2D digits;
uniform vec4 instruments[3];
uniform vec2 wipe;
float numberAt(vec2 xy,float value,vec2 place,float size,float count) {
  vec2 p=(xy-place)/(size*vec2(.648,1.))+.5*vec2(count,1.);
  if(p.x<0.||p.x>=count||p.y<0.||p.y>1.)return 0.;
  float d=mod(floor(value/pow(10.,count-1.-floor(p.x))),10.);
  return textureLod(digits,vec2((d+fract(p.x))*.1,1.-p.y),clamp(log2(88./size),.0,2.15)).a;
}
float fixedAt(vec2 p,float v,float x,float y,float h,float count){
  float n=floor(v*10.+.5);
  float val=numberAt(p,floor(n*.1),vec2(x-h*(.112+.324*count),y),h,count);
  val+=numberAt(p,mod(n,10.),vec2(x+h*.416,y),h,1.);
  val+=1.-smoothstep(.048*h,.091*h,length(p-vec2(x,y+h*.259)));
  return min(1.,val);
}
vec3 readings(vec3 c,vec2 uv,int k){
  vec2 pixel=vec2(uv.x,1.-uv.y)*vec2(384.,288.);
  vec4 info=instruments[0];
  if(k>=31)info=instruments[1];
  if(k>=33)info=instruments[2];
  vec3 ink=c;
  if(pixel.y>264.){
    float t=16.*3600.+27.*60.+5.+floor(time);
    float h=numberAt(pixel,mod(floor(t/3600.),24.),vec2(146.,276.),18.,2.);
    h+=numberAt(pixel,mod(floor(t/60.),60.),vec2(178.,276.),18.,2.);
    h+=numberAt(pixel,mod(t,60.),vec2(210.,276.),18.,2.);
    h+=fixedAt(pixel,info.w,291.,276.,18.,2.);
    ink=mix(c,vec3(.98,.977,.81),min(1.,h));
  }else if(k==15 || k==31 || k==33){
    float hdg=mod(floor(info.x+.5),360.);
    float signal=numberAt(pixel,hdg,vec2(173.,11.),19.,3.);
    signal+=fixedAt(pixel,info.y,318.,92.,26.,1.);
    ink=mix(c,vec3(.806,1.,.884),min(1.,signal));
  }else{
    float depth=fixedAt(pixel,info.z,82.,66.,46.,1.);
    ink=mix(c,vec3(1.,.985,.623),depth);
  }
  return ink;
}
`;

export const scope = /* glsl */ `
  if(k==15 || k==16 || (k>=31&&k<=34)){
    // A rotating phosphor sweep and a separate scrolling depth history.
    vec2 pt=(vUv-vec2(.42448,.50347))*vec2(384.,288.);
    if((k==15 || k==31 || k==33) && dot(pt,pt)<15376.){
      float d=mod(atan(pt.y,pt.x)+time*1.684,6.2831853);
      c+=vec3(.266,.691,.239)*(.56*exp(-d*3.45)+.42*(1.-smoothstep(.011,.033,d)));
      c+=smoothstep(.92,.99,cos(d*1.117))*.11;
    }
    if((k==16 || k==32 || k==34) && vUv.y>.086 && vUv.y<.634){
      vec2 e=vec2(fract(vUv.x+time*.039),vUv.y);
      c=texture2D(letter,e).rgb;
      c+=vec3(.24,.31,.196)*smoothstep(.991,1.,vUv.x);
    }
    col=readings(c,vUv,k)*(.978+.037*cos(vUv.y*298.))+.015;
  }
`;
