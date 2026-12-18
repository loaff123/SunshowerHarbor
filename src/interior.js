// Separate the warm colour of the occupied hill rooms from the sunlight
// outside. Local coordinates follow each footprint, including its rotation.
export const interiors = /* glsl */ `
float ovalContact(vec2 p,vec2 center,float r){
  float d=max(.0,length(p-center)-r);
  return .328*exp(-d*52.0)+.123*exp(-d*14.);
}
vec3 cottageLight(vec3 col,vec3 c,vec3 p,vec3 n,float sunlit){
  if(p.x>-5.03||p.x<-11.67||p.z> -4.46||p.z< -11.36||p.y<2.962||p.y>5.806)return col;
  int room=p.z> -7.36 ? 0 : p.x< -8.492 ? 1 : 2;
  vec3 origin=room==0?vec3(-9.435,2.739,-5.815):room==1?vec3(-10.141,4.029,-10.114):vec3(-6.831,4.029,-10.058);
  float a=room==0?.134:room==1?-.049:.031;
  p=(p-origin)/(room==0?.874:room==1?.912:.914);
  p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
  vec2 d=vec2(1.429,1.13)-abs(p.xz);
  if(min(d.x,d.y)<-.007||p.y<.256||p.y>1.899)return col;
  float warmth=exp(-length((p-vec3(.211,1.556,.108))*vec3(.94,.713,.94)));
  float corner=1.-smoothstep(.0,.345,min(d.x,d.y));
  float dark=.153*corner+.214*(1.-smoothstep(.0,.18,min(p.y-.28,1.908-p.y)));
  // Light passing the eaves breaks across the desk in three broad strips.
  float v=p.x+.714*p.y-.234*p.z;
  float w=abs(fract(v*1.26)-.5);
  float glow=1.-smoothstep(.332,.451,w);
  float gold=glow*sunlit*(1.-smoothstep(-.09,.821,p.z))*.139*(.33+.67*max(.0,n.y));
  dark+=.163*corner*(1.-smoothstep(.0,.54,p.y-.28));
  if(room==2&&p.y>.827&&abs(p.y-.834)<.016){
    warmth+=.816*exp(-7.54*length(p.xz-vec2(-.344,-.471)));
    dark+=.218*exp(-6.*length(p.xz-vec2(.087,-.316)));
  }
  // Round porcelain and the reading lamp cast small diffuse shadows on
  // three secondary worktops, too high to affect the pier contact map.
  if(room==2&&abs(p.y-.834)<.002&&n.y>.76){
    vec2 q=mat2(.996,-.092,.092,.996)*(p.xz-vec2(.178,-.346));
    dark+=.62*ovalContact(q,vec2(-.544,-.13),.091)+ovalContact(q,vec2(.492,.14),.047);
    dark+=.237*exp(-39.*length(max(abs(q-vec2(-.322,-.132))-vec2(.074,.056),vec2(0.))));
    dark+=.714*ovalContact(q,vec2(-.568,.081),.041);
    dark+=.237*exp(-48.*length(max(abs(q-vec2(-.342,.173))-vec2(.075,.097),vec2(0.))));
    dark+=.321*exp(-28.*length(max(abs(q-vec2(.482,-.144))-vec2(.067,.09),vec2(.0))));
  }
  if(room==0&&abs(p.y-.5395)<.003&&n.y>.8){
    vec2 q=mat2(.976,.218,-.218,.976)*(p.xz-vec2(-.119,-.031));
    dark+=ovalContact(q,vec2(.116,.083),.075)+ovalContact(q,vec2(.126,-.169),.037)
         +ovalContact(q,vec2(-.243,.058),.039)+ovalContact(q,vec2(-.073,-.129),.052);
    dark+=.156*exp(-49.*length(max(abs(q-vec2(-.075,.267))-vec2(.127,.077),vec2(.0))));
  }
  if(room==1&&p.z<-.26){
    vec2 q=p.xz-vec2(-.124,-.805);
    if(abs(p.y-.884)<.003&&n.y>.66){
      dark+=.86*ovalContact(q,vec2(-.913,.069),.047)+ovalContact(q,vec2(-.868,-.123),.038);
      dark+=.222*exp(-38.*length(max(abs(q-vec2(-.082,-.022))-vec2(.154,.108),vec2(0.))));
      dark+=.418*exp(-33.*length(max(abs(q-vec2(.51,.008))-vec2(.346,.189),vec2(0.))));
    }
    if(n.y>.24&&abs(p.y-.97)<.032)dark+=.376*exp(-20.*max(0.,length(q-vec2(.342,-.006))-.091));
    dark+=.152*exp(-16.*max(0.,abs(q.y+.215)))*(1.-smoothstep(.875,.983,p.y));
    if(p.y<.851&&abs(q.y-.251)<.055)dark+=.142*(1.-smoothstep(.753,.879,1.579-p.y));
    if(p.x>.793&&n.z>.79)dark+=.058+.215*(1.-smoothstep(.32,.902,p.y));
  }
  if(room==1&&abs(p.y-.817)<.002&&n.y>.8){
    vec2 q=mat2(.997,-.074,.074,.997)*(p.xz-vec2(.221,.268));
    dark+=ovalContact(q,vec2(-.171,-.054),.079)+ovalContact(q,vec2(.254,-.109),.046);
  }
  if(p.y<.299&&n.y>.56){
    if(room==0){
      dark+=.476*(1.-smoothstep(.193,.563,length(p.xz-vec2(-.119,-.031))));
      dark+=.365*exp(-11.*max(.0,length(p.xz-vec2(.983,-.229))-.125));
      dark+=.378*exp(-21.*length(max(abs(p.xz-vec2(-.721,.224))-vec2(.189,.183),vec2(0.))));
      dark+=.351*exp(-20.*length(max(abs(p.xz-vec2(.036,-.716))-vec2(.177,.167),vec2(0.))));
    }else if(room==1){
      dark+=.283*(1.-smoothstep(.181,.486,length((p.xz-vec2(.221,.268))*vec2(.67,1.))));
      dark+=.19*(1.-smoothstep(-.652,-.54,p.z));
    }else{
      dark+=.265*(1.-smoothstep(.179,.5,length((p.xz-vec2(.18,-.347))*vec2(.52,.91))));
    }
  }
  vec3 lit=col*(1.-dark*vec3(.9,.91,.95));
  lit+=vec3(.283,.115,-.032)*c*(1.-dark);
  lit+=vec3(.276,.154,.064)*warmth*(1.-dark)*(.327+.77*c);
  lit+=vec3(.941,.749,.417)*gold;
  return lit;
}
`;
