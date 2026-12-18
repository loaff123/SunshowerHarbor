// GLSL pigments for the solid models and an independent set of effects on
// ice, steam, wet glass and droplets. Included by the shared lighting pass.
export const painted = /* glsl */ `
  // Coat markings use the sphere's local meridians. They stay on the fur
  // during the head turn, eyelid movement, body roll and changing sun angle.
  if(k==22||k==23){
    vec2 uv=vUv*vec2(6.283185,3.141593);
    float x=abs(cos(uv.x)*sin(uv.y)),y=-cos(uv.y),z=sin(uv.x)*sin(uv.y);
    float stripe=0.,bib=0.;
    float soft=clamp(fwidth(y)+fwidth(z)+fwidth(x),.008,.055);
    if(k==22){
      float apex=y+.127*z-.596*x;
      float middle=x+.009*sin(y*16.);
      float first=smoothstep(.358,.754,y)*.094+.004;
      float third=.268+.062*y+.053*cos(4.31*y);
      float second=smoothstep(.412,.827,y)*.086+.012;
      float top=min(middle-first,abs(x-third)-second);
      stripe=(1.-smoothstep(-soft,soft,top))*smoothstep(-.355,.22,z)*smoothstep(.29,.46,y);
      float face=y-.157*cos(z*2.85);
      float marks=min(abs(face+.168),abs(face-.033));
      stripe=max(stripe,(1.-smoothstep(.048-soft,.049+soft,marks+.11*max(.0,z-.214)))*
                        smoothstep(.58,.83,x)*smoothstep(-.25,.22,z));
      float whiteBorder=.25-.54*x-.731*(1.-z)-.089*smoothstep(.1,.28,x);
      whiteBorder=max(whiteBorder,-.464+.207*z);
      bib=1.-smoothstep(-soft,soft,y-whiteBorder+.016*sin(x*35.));
      c+=vec3(.126,.11,.071)*smoothstep(.24,.86,z);
    }else{
      float cut=z+.077*cos(4.715*y)+.043*cos(x*9.311)+.037*sin(z*8.);
      float bands=abs(fract(4.281*cut+.49)-.5);
      float tips=-.159+.167*sin(14.71*z);
      float band=bands-.228*smoothstep(tips,.71,y);
      stripe=(1.-smoothstep(-soft,soft,band))*smoothstep(tips,tips+.121,y)*smoothstep(.687,.352,z);
      bib=smoothstep(-.293,-.625,y-.111*z);
    }
    c=mix(c,vec3(.664,.273,.118),stripe*.946);
    c=mix(c,vec3(1.,.933,.817),bib);
    bounce=.044*rim;
    tint=mix(tint,vec3(.984,.938,.873),.166);
  }else if(k==49){
    // Matt bituminous paint on cast iron. Worn lips show brighter metal.
    vec2 local=vec2(wp.x+wp.z*.783,wp.y*1.61+wp.z*.364);
    float castGrain=noise(local*153.);
    float wear=.56*noise(local*28.)+.24*noise(local*103.)+.2*castGrain;
    float edge=1.-smoothstep(.02,.119,abs(abs(N.y)-.741));
    float ridge=smoothstep(.542,.762,abs(N.y))*(1.-smoothstep(.792,.99,abs(N.y)));
    float bare=smoothstep(.743,.818,wear+.115*edge+.115*ridge);
    c+=.039*(castGrain-.414)+.031*(noise(local*18.)-.53);
    c=mix(c,mix(vec3(.373,.207,.123),vec3(.471,.498,.467),castGrain),bare);
    bounce=(.019+.079*gleam+.023*rim+.041*ridge)*day;
  }else if(k==56){
    // The wet paint on the standing-seam roofs reads as a few broken
    // reflections of the sky at a distance and rivulets at arm's length.
    bool hall=c.r>c.b;
    float pitch=hall?1.109:1.16;
    float span=hall?5.041:6.29;
    float seam=hall?13.:16.;
    vec2 p=vec2(wp.x-(hall?4.285:-1.395),abs(wp.z+(hall?9.556:9.606))*pitch);
    float strip=(p.x/span+.5)*seam;
    float edge=abs(fract(strip)-.5);
    float paint=noise(vec2(floor(strip)*7.21,hall?31.:8.));
    float streak=noise(p*vec2(51.,1.87));
    float grain=noise(p*142.);
    float lane=fbm(p*vec2(5.581,.835));
    c*=.9+.077*paint+.099*lane+.026*streak;
    float oxide=smoothstep(.736,.849,grain*.26+.41*streak+.33*lane
        +.13*smoothstep(.401,.507,edge)+.092*smoothstep(2.266,2.48,p.y));
    c=mix(c,vec3(.559,.306,.161),.74*oxide);
    float sky=dot(normalize(V+vec3(.18,.41,.323)),vec3(.562,.451,.775));
    float cut=p.x*.585+p.y*.518+1.89*sky+1.07*V.x+.51*lane;
    float white=1.-smoothstep(.093,.322,abs(fract(cut*.31+.1*V.x)-.43));
    float wet=smoothstep(.48,.669,streak+.096*lane);
    float slope=noise(p*vec2(79.,2.51)-vec2(0.,time*1.345));
    float line=smoothstep(.731,.826,slope*.627+.373*streak)*smoothstep(.37,1.28,p.y);
    float fine=smoothstep(.718,.924,noise(p*vec2(157.,22.)-vec2(0.,time*9.11)));
    float gleams=(.055*white*(.691+.454*wet)+.034*wet+.158*line+.068*fine*wet);
    float glare=smoothstep(.69,.999,halfD);
    bounce=(.016+.068*rim+gleams+.089*glare+.165*gleam)*day*(.37+.63*sh);
    c+=.014*(grain-.45);
  }else if(k==57){
    float flow=wp.x<1.755?abs(wp.x+1.395):(wp.z< -10.?abs(wp.x-4.285):4.285-wp.x);
    float film=noise(vec2(flow*6.-time*2.21,wp.z*61.));
    c*=.6+.246*film;
    bounce=(.071+.201*rim+.51*smoothstep(.673,.797,film))*day;
  }else if(k==55){
    vec2 st=wp.xz+wp.y*vec2(.34,-.41);
    float dull=fbm(st*4.41);
    float grit=noise(st*123.)-.45;
    float edge=1.-smoothstep(.16,.82,N.y);
    float dry=smoothstep(.401,.638,dull+.16*grit+.45*edge);
    c=mix(vec3(.243,.417,.211),c,dry);
    c=mix(c,vec3(.416,.322,.171),.42*edge+.31*smoothstep(.721,.796,dull+.233*grit));
    c+=.083*grit;
    tint=mix(vec3(.611,.749,.717),vec3(1.16,1.079,.815),clear*(.356+.644*band));
  }else if(k==54){
    // Pitted steel on the quay. Damp, darker oxides gather around the
    // waterline. Higher up a little of the original zinc is still showing.
    vec2 st=wp.xz+wp.y*vec2(.491,-.893);
    float fleck=noise(st*176.);
    float rust=fbm(st*19.1)*.61+.23*noise(st*77.)+.16*fleck;
    float pits=smoothstep(.633,.674,rust);
    float flake=1.-smoothstep(.291,.371,rust);
    float spray=1.-smoothstep(.07,.841,wp.y+.193*noise(st*7.));
    float tide=1.-smoothstep(.0,.195,abs(wp.y-.043)+.066*noise(st*31.));
    c*=.884+.2*fleck+.068*noise(st*47.);
    c=mix(c,vec3(.351,.172,.113),pits*.851);
    c=mix(c,vec3(.515,.535,.493),flake*(.751-.49*spray));
    c=mix(c,vec3(.212,.24,.215),.416*spray+.255*tide);
    bounce=.015+.164*gleam+.036*rim;
  }else if(k==52){
    // Rub marks live in the tyre's mould coordinates.
    vec2 uv=vUv*vec2(152.,22.);
    float grain=noise(uv*2.28);
    float scuff=smoothstep(.67,.83,.513*grain+.487*noise(uv*.776));
    c+=.032*(grain-.45)+vec3(.074,.061,.043)*scuff;
    bounce=.013+.039*gleam+.023*rim;
  }else if(k==53){
    // Orange float with a fine seam and a few faded specks in the coating.
    vec2 st=vUv*vec2(111.,33.);
    float scuff=smoothstep(.867,.931,.46*noise(st*2.)+.54*noise(st*4.81));
    c=mix(c,vec3(.983,.807,.631),.445*scuff);
    c+=.021*(noise(st*1.61)-.5);
    tint=mix(tint,vec3(1.,.91,.828),.172);
    bounce+=.13*gleam+.052*rim;
  }else if(k==51){
    // Water inside the pails. Only the open-air ones catch the rain.
    vec2 st=2.*vUv-1.;
    float r=length(st);
    float t=time*.77;
    vec2 sweep=st+.055*vec2(cos(9.*st.y+t*3.),sin(14.*st.x+t));
    float inner=smoothstep(.987,.819,r);
    c*=.67+inner*.33;
    c+=vec3(.133,.103,.065)*smoothstep(.039,.18,sweep.x-.56*sweep.y+.394)*inner;
    float edge=(1.-smoothstep(.006,.033,abs(r-.928)))*smoothstep(-.201,.7,sweep.y-.6*sweep.x);
    float fleck=1.-smoothstep(.003,.041,abs(sweep.x-sweep.y*.51+.188));
    bounce+=.23*rim+(.25*edge+.09*fleck*inner)*(.7+.3*light);
    if(wp.z> -7.15){
      float phase=fract(t*.808+sin(wp.x*.81+wp.z*1.1)*.017);
      float dist=length(st-.34*vec2(sin(floor(t*.808)*4.376),cos(floor(t*.808)*2.39)));
      float drip=abs(dist-phase*.818);
      bounce+=.329*(1.-smoothstep(.0,.023,drip))*smoothstep(.89,.217,phase)*inner*rain;
    }
  }else if(k==50){
    // Marine enamel, scuffed around the edge of the moulding. Use its own
    // co-ordinates so that the patch of wear rocks with the buoy.
    vec2 local=vec2(vUv.x*12.2,vUv.y*2.);
    float small=noise(local*34.);
    float spot=.417*small+.583*noise(local*9.);
    float scuff=smoothstep(.764,.831,spot+.088*abs(vUv.y-.57));
    c=mix(c,vec3(.746,.701,.558),.65*scuff);
    c+=.024*(small-.535);
    bounce=.023+.36*gleam+.065*rim+.059*smoothstep(.856,.934,halfD);
  }else if(k==48){
    float u=vUv.y+.113*cos(vUv.x*6.283)+.015*sin(vUv.x*12.566);
    float stripes=min(abs(u-.286),abs(u-.465));
    float shape=smoothstep(.067,.798,abs(sin(vUv.x*6.283)));
    float ink=(1.-smoothstep(.025,.049,stripes))*shape;
    c=mix(c,vec3(.643,.248,.121),.7*ink);
    tint=mix(tint,vec3(1.,.959,.87),.141);
    bounce=.058*rim;
  }else if(k==46){
    float u=vUv.y+.006*cos(vUv.x*25.1327)+.005*cos(vUv.x*50.2655+vUv.y*12.);
    float bars=abs(fract(3.92*u+.101)-.5);
    float ink=1.-smoothstep(.124,.148,bars);
    c=mix(c,vec3(.626,.246,.108),ink);
    c=mix(c,vec3(1.,.943,.844),smoothstep(.688,.694,u));
    bounce=.054*rim;
  }else if(k==47){
    float top=smoothstep(.325,.68,vUv.y);
    c=mix(vec3(.774,.861,.274),vec3(.112,.404,.296),top);
    c+=.071*sin(94.*vUv.x+vUv.y*2.2);
    tint=mix(tint,vec3(1.),.43);
    bounce=.135*rim+.22*gleam;
  }else if(k==45){
    // Varnished cedar. Follow the station coordinate around the turn of
    // the bilge, with a fine line of reflected sky and weathered margins.
    vec2 plank=vUv+vec2(0.,7.4*c.g);
    float along=plank.x;
    float y=plank.y+.061*noise(vec2(along*13.,plank.y*2.8))+.059*sin(along*21.+plank.y*2.7);
    float grain=noise(vec2(along*13.7,y*32.));
    float stain=noise(vec2(along*8.,y*4.56));
    float fibre=noise(vec2(along*31.,y*87.));
    c*=.818+.169*grain+.13*stain+.065*fibre;
    c+=vec3(.062,.067,.056)*smoothstep(.42,.84,stain);
    float line=smoothstep(.857,.909,abs(vUv.y*2.-1.));
    c*=1.-.1*line;
    c+=vec3(.09,.071,.041)*smoothstep(.81,.88,fibre)*line;
    bounce=.057*rim+.205*gleam+.052*smoothstep(.88,.924,halfD);
  }else if(k==44){
    // Black and chrome-yellow enamel is wrapped around the curb before
    // weathering, so a stripe and even a small chip carry across the bend.
    float v=wp.y-1.476;
    float p=vUv.x-.642*v+.984*vUv.y;
    float aa=clamp(fwidth(p)*.55,.001,.22);
    vec2 uv=vec2(wp.x+wp.z,1.41*v+vUv.y);
    float grain=noise(uv*182.);
    float worn=noise(uv*37.)*.57+noise(uv*84.)*.18+.25*grain;
    float edge=smoothstep(.132,.164,abs(vUv.y)+abs(v));
    float stripe=abs(fract(p+grain*.007)-.5);
    c=mix(vec3(.173,.213,.24),c,smoothstep(.232-aa,.232+aa,stripe));
    float scuff=.5*noise(uv*vec2(8.3,304.))+.5*noise(uv*17.);
    float wear=worn+.168*edge+.28*max(.0,scuff-.55);
    c=mix(c,vec3(.792,.741,.629),smoothstep(.73,.831,wear)*.71);
    c=mix(c,mix(vec3(.593,.273,.127),vec3(.473,.50,.475),grain),smoothstep(.808,.848,wear));
    c+=.049*(grain-.44)+.043*(scuff-.5);
    bounce=(.029+.33*gleam+.028*rim)*day;
  }else if(k==68||k==69){
    float vane=abs(vUv.x);
    float rachis=(1.-smoothstep(.018,.098,vane))*(1.-smoothstep(.64,.962,vUv.y));
    float border=smoothstep(.791,.986,vane);
    float lightTip=vUv.y+.038*vane*vane;
    if(k==69){
      float stripe=smoothstep(.388,.423,lightTip)*(1.-smoothstep(.665,.691,lightTip));
      c=mix(c,vec3(.132,.203,.262),stripe);
    }else{
      float dark=1.-smoothstep(.206,.436,c.r);
      float start=mix(.512,.734,dark);
      float accent=smoothstep(start-.02,start+.02,lightTip);
      c=mix(c,vec3(.997,.982,.923),accent);
      c=mix(c,vec3(.952,.96,.92),smoothstep(.04,.48,-N.y)*(1.-dark)*.734);
    }
    c*=1.-.101*border;
    c+=.037*rachis;
    bounce=.021*rim+.022*gleam;
  }else if(k==70){
    float f=vUv.x,s=vUv.y;
    float shade=smoothstep(.004,.107,f)*(1.-smoothstep(.329,.976,f));
    float dark=smoothstep(.58,.61,s+.071*f+.015*sin(21.*s));
    float mantle=smoothstep(.557,.573,f-.054*cos(122.*s-1.81*f));
    c+=vec3(.08,.069,.049)*shade-vec3(.048,.046,.035)*mantle;
    c=mix(c,vec3(.935,.959,.938),smoothstep(.02,.45,-N.y)*.86);
    c=mix(c,vec3(.159,.234,.301),dark);
    bounce=.022*rim+.023*gleam;
  }else if(k==66){
    vec2 sandUV=wp.xz*83.;
    float pore=noise(sandUV);
    float mottled=fbm(sandUV*.362);
    float rimLine=smoothstep(.672,.867,vUv.y+.093*mottled);
    c+=vec3(.154,.137,.103)*(pore-.44)+vec3(.084,.133,.061)*(mottled-.36);
    c=mix(c,vec3(1.,.756,.415),.63*rimLine);
    c+=vec3(.15,.223,.107)*smoothstep(.782,.849,pore);
    bounce=.042*rim+.086*gleam;
  }else if(k==67){
    float radial=cos(100.531*vUv.x);
    float line=sin(39.04*vUv.y+.438*radial);
    float ink=.39+.218*radial+.11*line+.317*noise(vec2(21.*vUv.x,16.*vUv.y));
    float rimLine=smoothstep(.684,.827,vUv.y+.034*radial);
    c=mix(c,vec3(.766,.356,.228),.441*smoothstep(.46,.673,ink));
    c=mix(c,vec3(1.,.919,.836),rimLine*.84);
    c+=.052*radial+.04*line;
    bounce=.047*rim+.223*gleam;
  }else if(k==64){
    float angle=25.83*(.341*vUv.y+.659*vUv.y*vUv.y);
    float a=6.283185*vUv.x;
    float g=angle*3.69+.19*sin(a);
    float rib=cos(6.283185*g)*(1.-smoothstep(.145,.61,fwidth(g)));
    float band=cos(4.*a+.48*sin(3.*angle)+.149*sin(9.8*angle));
    float spots=noise(vec2(sin(a)*17.+angle*7.,cos(a)*29.));
    float scallop=.53*sin(g*2.48+.86*cos(a));
    float ochre=smoothstep(.012,.238,band+scallop+spots*.54-.283);
    c=mix(vec3(1.,.879,.733),vec3(.768,.293,.127),ochre);
    c+=vec3(.054,.064,.063)*(rib+.39*sin(11.*a))+.106*(spots-.5);
    bounce=.05*rim+.19*gleam;
  }else if(k==65){
    vec2 p=vUv*vec2(28.,19.);
    float scale=noise(p);
    c=mix(c,vec3(1.,.823,.57),smoothstep(.846,.948,scale)*.79);
    c+=vec3(.093,.063,.045)*(scale-.5);
    bounce=.032*rim+.22*gleam;
  }else if(k==62||k==71){
    // Sunlit edges over dark, rippled blades. The midrib is attached to
    // the mesh so it doesn't slide when the plant bends in the current.
    float crosswise=2.*vUv.x-1.,l=vUv.y;
    float thick=abs(crosswise);
    float vein=(1.-smoothstep(.013,.069,thick))*(1.-smoothstep(.712,.966,l));
    float fibre=noise(vec2(crosswise*21.+.731*sin(l*10.),l*11.));
    float patina=fbm(vec2(6.*crosswise,21.*l+cos(crosswise*3.))+.59*vTint.r);
    float tip=smoothstep(.34,.941,l+.244*(patina-.449));
    c*=.712+.36*tip+.139*patina+.093*(fibre-.5);
    c+=vec3(.126,.136,.036)*(vein+.39*smoothstep(.792,.963,thick))*(.314+.686*tip);
    c+=vec3(.14,.126,.041)*smoothstep(.766,.833,patina)*tip;
    bounce=.034+.084*rim+.054*gleam;
  }else if(k==63){
    vec2 p=wp.xz;
    vec2 coord=(p-3.)/18.+.5;
    float contactShadow=.304*textureLod(sandContact,coord,1.73).r+
      .281*textureLod(sandContact,coord,3.31).r+.297*textureLod(sandContact,coord,4.94).r;
    float hue=fbm(p*2.15);
    float grain=noise(p*96.);
    float arc=sin(p.x*12.+p.y*17.+2.521*sin(p.x*1.87+.94*p.y)+4.114*hue);
    c+=vec3(.076,.047,.031)*(arc*.44+hue-.52)+vec3(.079,.068,.057)*(grain-.5);
    c-=vec3(.183,.139,.108)*smoothstep(.834,.949,grain);
    c+=vec3(.152,.122,.109)*(1.-smoothstep(.046,.156,noise(p*69.71)));
    c*=1.-vec3(.93,.796,.64)*min(.824,contactShadow);
  }else if(k==2||k==7||k==11){
    vec2 f=q;
    if(abs(N.y)<.65) f=vec2(wp.x+wp.z+.14*wp.y,wp.y);
    float pat=fbm(f*1.45);
    float dots=noise(f*137.);
    c+=.084*(pat-.5)+.059*(noise(f*37.)-.5)+.058*(dots-.5);
    c-=smoothstep(.86,.96,dots)*.12;
    if(k==2){
      float damp=smoothstep(.52,.68,pat+.09*noise(f*9.));
      c=mix(c,c*vec3(.847,.919,.932),damp);
      c+=.02*smoothstep(.6,.67,fbm(f*5.));
      bounce=(.057*damp+.075*rim+gleam*.261)*hemi;
    }
    if(k==7 && ((wp.x>-5.3 && wp.z>-5.98)||wp.z>11.97)){
      float level=wp.y-.08*(pat-.5)-.11*noise(f*5.)-.023*noise(f*42.);
      float stripe=smoothstep(.61,.89,fbm(vec2(f.x*10.,f.y*1.6)));
      c-=stripe*vec3(.20,.15,.11);
      c*=mix(vec3(.69,.81,.86),vec3(1.),smoothstep(.25,.28,level));
      vec3 stain=wp.x< -5.3 ? mix(vec3(.264,.357,.334),c,wp.x< -9.66?.125:.661):vec3(.18,.36,.31);
      c=mix(stain+(pat-.158)*.069,c,smoothstep(.045,.11,level));
      c+=vec3(.05,.06,.05)*(1.-smoothstep(.0,.035,abs(level-.3)));
    }
    if(k==11)c*=.83+.22*noise(f*4.);
  }else if(k>=17 && k<=19){
    float h=vUv.x,z=vUv.y;
    vec3 spine=k==17?vec3(.096,.282,.408):k==18?vec3(.62,.346,.077):vec3(.611,.242,.123);
    vec3 flank=k==17?vec3(.347,.723,.799):k==18?vec3(1.,.775,.193):vec3(1.,.49,.179);
    float edge=.65+.093*cos(14.*z);
    c=mix(flank,spine,smoothstep(edge-.065,edge+.019,h));
    c=mix(c,vec3(1.,.953,.747),1.-smoothstep(-.587,-.496,h));
    if(k==18){
      float stripe=abs(fract((z-.034*h-.037*h*h+.011)/.142)-.49);
      float m=(1.-smoothstep(.122+.131*h,.15+.131*h,stripe))*step(z,.147);
      c=mix(c,vec3(.113,.233,.323),m*.94);
    }else{
      float line=abs(h-.13-.061*sin(14.*z));
      c+=vec3(.494,.39,.227)*(1.-smoothstep(.027,.049,line))*smoothstep(-.336,-.228,z)*(1.-smoothstep(.05,.185,z));
      vec2 scale=vec2(z*45.,h*6.89);
      float detail=1.-smoothstep(.273,.693,length(fwidth(scale)));
      scale.x+=floor(scale.y)*.5;
      float arch=length((fract(scale)-vec2(.841,.5))*vec2(1.,.66));
      float scallop=1.-smoothstep(.015,.084,abs(arch-.568));
      float frost=smoothstep(.51,.697,noise(floor(scale)+.17));
      float fleck=smoothstep(.09,.28,fract(scale).y)*frost;
      c+=vec3(.031)+detail*scallop*(.109*fleck-.043)*(1.-smoothstep(.086,.173,z));
    }
    bounce=.033+.117*gleam+.07*rim;
  }else if(k>=59 && k<=61){
    // Light passes between the radiating spines, edging the overlapping fins.
    float u=vUv.x,v=vUv.y;
    float rib=v*(k==59?8.:k==60?6.:11.);
    float arc=abs(fract(rib+.5)-.5);
    float aa=max(.018,.58*fwidth(rib));
    float spine=(1.-smoothstep(.041-aa,.102+aa,arc))*(1.-smoothstep(.097,.49,aa));
    float fringe=smoothstep(.907,.964,u);
    float border=k==59?smoothstep(.928,.977,v):1.-smoothstep(.0,.092,min(v,1.-v));
    c=mix(c*.62,c*1.07,u);
    c=mix(c,vec3(.753,.932,.848),.149+.125*rim+.303*fringe);
    c*=1.-.196*spine-.164*border;
    bounce=.047+.087*gleam+.031*rim;
  }else if(k==38){
    vec2 q=vUv;
    vec2 uv=abs(q-.5);
    float stripe=smoothstep(.465,.471,uv.y)+smoothstep(.472,.477,uv.x);
    float along=.05*(1.-smoothstep(.0,.035,abs(fract(.53+q.y*3.409)-.5)));
    float weave=noise(q*277.)-.49;
    c=mix(c,vec3(.949,.469,.176),stripe*.285);
    c+=vec3(along+.036*weave);
    c*=.956+.057*fbm(q*13.);
    tint=mix(tint,vec3(1.,.913,.796),.421);
    bounce=.091*gleam+.044*pow(rim,3.);
  }else if(k==37){
    // The glassy patches move with the wheelhouse.
    // A broken reflection of the bright part of the sky opens on the rim.
    vec2 deck=(vUv-.5)*vec2(1.782,-2.222);
    float wet=smoothstep(.451,.536,fbm(deck*4.93+c.r*9.)+.064*noise(deck*34.));
    float dark=exp(-max(.0,length(deck-vec2(.286,.424))-.235)*15.);
    dark+=exp(-length(max(vec2(0.),abs(deck+vec2(.227,.395))-vec2(.138,.121)))*20.);
    float gloss=sat((.054*wet+.113*rim)*step(.74,N.y)+.366*gleam);
    vec3 sheen=reflect(-V,N);
    float fleck=noise(deck*vec2(12.,24.)+time*.1);
    float band=smoothstep(.394,.543,sheen.z+.66*sheen.x-.114*fleck);
    c*=1.-.264*dark*step(.747,N.y);
    c=mix(c,c*vec3(.945,.94,.956),wet);
    bounce=gloss*(.436+.681*band)*(.41+.58*day);
  }else if(k==1 || k==8){
    bounce=(.017+.29*gleam+.048*pow(rim,3.))*day;
    if(k==8){
      float stain=fbm(q*23.)*.57+noise(q*8.)*.28+.15*noise(q*120.);
      c=mix(c,mix(vec3(.37,.21,.15),vec3(.82,.44,.22),noise(q*37.)),smoothstep(.56,.69,stain));
    }
  }else if(k==35){
    float weave=sin(vUv.y*697.)*.034+cos(vUv.x*126.)*.016;
    c+=weave*(1.-smoothstep(.004,.013,fwidth(vUv.y)));
    c+=.076*(noise(vUv*vec2(87.,221.))-.5);
  }else if(k==72){
    // Follow the growth of each limb, including the moving upper forks.
    vec2 woodUV=vUv*vec2(35.,3.83);
    float drift=noise(woodUV*vec2(.253,1.4));
    woodUV.x+=drift*1.83+.22*sin(woodUV.y*5.);
    float rough=.6*noise(woodUV)+.4*noise(woodUV*vec2(2.13,3.12));
    float flecks=noise(vec2(wp.x+wp.z*.802,wp.y)*74.);
    float lichen=noise(woodUV*.437)+.143*flecks;
    c*=.836+.231*rough+.124*drift;
    c-=vec3(.125,.106,.076)*(1.-smoothstep(.205,.331,rough));
    c+=vec3(.107,.095,.077)*smoothstep(.713,.785,rough);
    c=mix(c,vec3(.579,.611,.359),.51*smoothstep(.863,.94,lichen));
    c+=.038*(flecks-.473);
  }else if(k==3){
    vec2 uv=vec2(wp.x+wp.y*.93,wp.z+wp.y*.069);
    float grain=noise(vec2(uv.x*2.2,uv.y*90.+sin(uv.x*6.)*.66));
    c*=.90+.116*grain+.088*noise(uv*8.);
    if(wp.z< -7.55 && wp.x>1.91 && wp.x<6.61){
      vec2 timber=abs(N.y)<.7 ? vec2(wp.x+wp.z,wp.y):wp.xz;
      float along=timber.x+.055*noise(timber*5.);
      float y=timber.y+.0068*sin(6.7*along)+.008*noise(timber*vec2(3.,11.));
      float lines=fbm(vec2(along*2.72,y*70.));
      c*=.91+.206*lines;
      c-=vec3(.126,.112,.073)*(1.-smoothstep(.28,.33,lines));
      c+=.043*smoothstep(.634,.691,lines);
    }
  }else if(k==43){
    float fold=.24*smoothstep(.71,.775,halfD)+.42*smoothstep(.864,.912,halfD);
    tint=mix(vec3(.721,.821,.816),vec3(1.136,1.059,.892),light);
    c*=.953+.086*noise(q*183.);
    bounce=.183*gleam+.068*rim+.082*fold;
  }else if(k==99){
    float v=vUv.y;
    float pleat=cos(vUv.x*31.416+.261*v);
    float lip=smoothstep(.82,1.,v);
    float streak=smoothstep(.94,.999,pleat)*smoothstep(.947,.21,v);
    float heart=1.-smoothstep(.275,.691,v-.103*max(.0,pleat));
    c=mix(c*(.972+.078*pleat),vec3(.951,.938,.997),sat(heart+.214*lip+.424*streak));
    tint=mix(vec3(.761,.791,.928),vec3(1.092,1.064,.984),day*.39+light*.56);
    bounce=.092+.13*lip;
  }else if(k==39){
    // Four cupped sepals share the same pigment, with cooler centres and
    // a translucent lip. Unlike the foliage above they keep their pastels.
    float lip=smoothstep(.49,.99,vUv.y);
    float line=(1.-smoothstep(.0,.058,abs(vUv.x-.5)))*smoothstep(.91,.34,vUv.y);
    c=mix(c*vec3(.787,.819,.958),c,smoothstep(.035,.654,vUv.y));
    c=mix(c,vec3(1.,1.,.979),.29*lip+.08*line);
    tint=mix(vec3(.702,.796,.918),vec3(1.089,1.043,.994),light*.78+day*.219);
    bounce=.054*rim+.113*gleam;
  }else if(k==40){
    float edge=abs(vUv.x-.5);
    float rib=abs(fract(vUv.y*7.-edge*2.229+.434)-.5);
    float vein=(1.-smoothstep(.009,.041,edge))+.31*(1.-smoothstep(.014,.045,rib));
    c+=vec3(.182,.211,.036)*vein*(1.-smoothstep(.32,.514,edge));
    c*=.757+.332*smoothstep(.036,.925,vUv.y)+.088*noise(q*116.);
    tint=mix(vec3(.68,.836,.876),vec3(1.179,1.106,.842),light*.784+day*.148);
    bounce=.213*gleam+.042*rim;
  }else if(k==25){
    float leafPhase=fbm(vec2(vUv.y*6.89,abs(vUv.x-.5)*13.-vUv.y*21.)+q*6.);
    float variegated=smoothstep(.55,.639,leafPhase);
    float edge=abs(vUv.x-.5);
    float vein=abs(fract(vUv.y*5.-edge*1.371+edge*edge*.68)-.5);
    c=mix(c,vec3(.773,.831,.281),variegated*.535);
    c+=vec3(.242,.226,.122)*(1.-smoothstep(.016,.045,vein))*smoothstep(.435,.064,edge);
    tint=mix(vec3(.67,.86,.819),vec3(1.17,1.073,.808),.22+.78*light);
    bounce=.051*gleam+.033*rim;
  }else if(k==41){
    float u=vUv.y, ridge=abs(vUv.x-.5);
    float facing=smoothstep(.067,.248,ndl);
    float cut=smoothstep(.39,.57,u+.23*ridge+.28*ndl);
    float level=clear*(.52+.268*facing+.212*u);
    float vein=(1.-smoothstep(.0,.04,ridge))*smoothstep(.2,.4,u);
    tint=mix(vec3(.623,.786,.806),vec3(1.09,1.067,.827),level);
    c*=.798+.129*u+.157*cut;
    c+=vec3(.103,.083,.009)*(vein*.449+u*cut)*day;
    bounce=.065*gleam+.021*rim;
  }else if(k==6||k==42){
    if(k==42){
      // Broken cel patches soften the transition between the large shapes
      // and the tips of individual sprays. Pattern locked to the crown.
      vec2 xy=vUv*vec2(23.,14.);
      xy.x+=sin(4.91*xy.y)*.12;
      float softness=sat(.196*max(fwidth(xy.x),fwidth(xy.y)));
      float field=noise(xy*1.61)*.37+.63*noise(xy*.779);
      float value=smoothstep(.507-softness,.551+softness,field);
      float stroke=smoothstep(.57-softness,.623+softness,field);
      float leafshade=smoothstep(.289-softness,.363+softness,field);
      c*=.799+.099*leafshade+.079*value+.091*stroke;
      c+=vec3(.091,.073,.003)*stroke;
      ndl+=.262*(value-.5);
    }
    float d=ndl+noise(q*9.)*.47-.19;
    tint=mix(vec3(.54,.72,.80),vec3(1.13,1.09,.83),clear*(.35+.65*smoothstep(.06,.20,d)));
    float leaves=fbm(vec2(wp.x-.47*wp.z,wp.y+.56*wp.z)*11.73);
    float flecks=smoothstep(.61,.67,leaves);
    c*=.855+.197*noise(q*3.4)+.096*flecks;
    c+=vec3(.067,.061,.016)*flecks*day;
  }else if(k==9){
    float spiral=vUv.x*83.+vUv.y*3.;
    float aa=1.-smoothstep(.16,.726,fwidth(spiral));
    float ridge=sin(spiral*6.283185);
    float fibre=sin(spiral*25.13274)*.042*(1.-smoothstep(.055,.163,fwidth(spiral)));
    c*=.928+aa*(.121*ridge-.071*(1.-smoothstep(-1.,-.712,ridge))+fibre)+.07*noise(q*110.);
    c*=mix(.54,1.,smoothstep(-.06,.18,wp.y));
  }else if(k==10) {
    bounce+=.025+.188*caustic(q*.6)*day;
  }else if(k==13){
    float fibre=sin(vUv.x*160.2)+sin(vUv.y*164.5);
    float facing=dot(N,normalize(vec3(.927,.737,.934)));
    float edgeLight=.051*smoothstep(.526,.671,abs(facing));
    c*=.976+fibre*.009+edgeLight;
    tint=mix(tint,vec3(1.,1.,.97),.392);
    bounce=.036*rim+.049*gleam;
  }
`;
export const translucent = /* glsl */ `
  if(k==28){
    float frost=noise(wp.xz*83.+wp.y*64.);
    vec3 col=c+(.084*frost-.063)+vec3(.21,.123,.102)*N.y;
    col+=.19*step(.873,halfD)+.083*rim;
    gl_FragColor=vec4(col,a*(.654+.29*rim));return;
  }else if(k==26){
    float x=vUv.x-.5, y=vUv.y;
    float s=.17*cos(y*13.-time*2.1+.61*sin(3.*y+time));
    float twist=1.-smoothstep(.018,.25,abs(x+s));
    float blend=.38+.62*smoothstep(-.62,.76,sin(y*7.2-time*2.08+41.*wp.z));
    gl_FragColor=vec4(1.,.989,.909,a*blend*twist*smoothstep(0.,.201,y)*smoothstep(1.,.26,y));return;
  }else if(k==24 || k==29 || k==30){
    // Condensation and droplets sitting on the outer face of the window.
    vec2 cells=k==24?vec2(wp.x+wp.z,wp.y)*vec2(13.15,10.29):
        vec2(7.19*vUv.x+3.*vTint.r,11.716*vUv.y+3.27*vTint.b);
    vec2 seed=floor(255.*vTint.rb+.5);
    vec4 v=textureLod(noiseMap,(floor(cells)+seed+.5)/256.,0.);
    float frame=smoothstep(.24,.491,max(abs(vUv.x-.5),abs(vUv.y-.5)));
    float u=fract(time*(.036+.051*v.z)+v.w*13.);
    float life=smoothstep(0.,.18,u)*smoothstep(1.,.93,u);
    vec2 p=fract(cells)-(.178+.621*v.xy);
    p.y+=smoothstep(.794,.99,u)*.14;
    float r=(.023+.063*v.z)*(.78+.22*u)*(k==24?.815:1.577);
    vec2 b=p/r;
    float h=length(b), aa=clamp(length(fwidth(cells))/r,.025,.68);
    float rimDrop=1.-smoothstep(.75-aa,1.04+aa,h);
    float shine=1.-smoothstep(.11,.54+aa,length(b-vec2(-.229,.47)));
    vec3 drop=mix(vec3(.98,1.,.946),vec3(.123,.403,.541),smoothstep(-.521,.036,b.y));
    drop+=shine*vec3(1.058,1.023,.813);
    float outline=smoothstep(.48,.86,h)*smoothstep(-.13,.42,b.y);
    drop*=1.-.274*outline;
    float droplets=step(v.w,(k==24?.177:.307)+frame*.457)*rimDrop*life*(.531+shine*.415);
    // A few larger beads catch and release. Each path has its own clock.
    // The thin trail breaks up as it dries, leaving the cabin fully legible.
    vec2 lane=vUv*(k==24?vec2(11.6,28.3):vec2(7.1,12.4));
    vec4 key=textureLod(noiseMap,(floor(vec2(lane.x+2.*vTint.r,vTint.g*41.+vTint.b*27.))+seed+.5)/256.,0.);
    float age=fract(time*(.079+.126*key.y)+key.w*8.);
    float release=smoothstep(.13,.61,age);
    float fall=(.63+.355*key.w)-(.285+.59*key.z)*release;
    float x=fract(lane.x+2.*vTint.r)-(.272+.447*key.x);
    x+=.032*sin(3.7*lane.y+6.28*key.z)+.012*cos(7.32*lane.y);
    float y=(vUv.y-fall)*(k==24?28.3:12.4);
    float size=(.076+.059*key.x)*(k==24?.548:1.);
    vec2 pos=vec2(x,y*(.877-.362*sin(3.14159*release)))/size;
    float edge=clamp(length(fwidth(lane))/size,.024,.87);
    float rise=smoothstep(.016,.122,age)*(1.-smoothstep(.588,.764,age));
    float bead=1.-smoothstep(.841-edge,1.04+edge,length(pos));
    float glint=1.-smoothstep(.182,.406+edge,length(pos-vec2(-.34,.39)));
    float trail=(1.-smoothstep(.013,.038+.023*edge,abs(x)))*smoothstep(.0,.166,y)*
       (1.-smoothstep(.17,1.94,y))*smoothstep(.0,.185,release);
    float moving=rise*(bead*(.603+.26*glint)+trail*(k==24?.054:.17));
    vec3 deep=mix(vec3(.962,1.,.941),vec3(.128,.412,.55),smoothstep(-.582,.194,pos.y));
    deep+=vec3(1.047,1.036,.901)*glint;
    drop=mix(drop,deep,smoothstep(.006,.242,moving));
    droplets=max(droplets,moving);
    if(k==24)droplets*=.665+.32*smoothstep(.45,1.96,distance(cameraPosition,wp));
    float clearPath=0.;
    if(k==29){
      vec2 screen=(vUv-.5)*vec2(.446,.787);
      float band=1.-smoothstep(.24,.266,abs(screen.y-.027+screen.x*screen.x*1.39));
      float swept=smoothstep(-.167,-.153,screen.x)*(1.-smoothstep(wipe.x-.003,wipe.x+.007,screen.x));
      clearPath=wipe.y*band*swept;
      droplets*=1.-clearPath;
      float ridge=1.-smoothstep(.002,.0048,abs(screen.x-wipe.x-.011-.0012*sin(94.*screen.y)));
      float stream=ridge*band*wipe.y*smoothstep(.13,.92,noise(vec2(screen.y*126.,seed.x)));
      droplets+=.263*stream;
      drop=mix(drop,vec3(.963,1.,1.),stream);
    }
    float slant=wp.x*.487-wp.y*.328+.79*V.x;
    float strip=(1.-smoothstep(.129,.182,abs(fract(slant)-.5)));
    vec3 reflected=mix(vec3(.686,.888,.934),vec3(.95,.997,.967),strip);
    float alpha=(a+.267*rim*rim+.042*strip+.057*frame)*(1.-.279*clearPath);
    gl_FragColor=vec4(mix(reflected,drop,droplets/(alpha+droplets)),sat(alpha+droplets));return;
  }else if(k==73){
    // Blown glass with a soft window highlight and a sharp turn of the lip.
    vec3 reflected=reflect(-V,N);
    float f=reflected.y+.11*reflected.z;
    float glassBand=smoothstep(.57,.602,f)*(1.-smoothstep(.79,.82,f));
    float stroke=smoothstep(.963,.979,dot(reflected,normalize(vec3(-.68,.39,.704))));
    float shine=smoothstep(.981,.992,halfD);
    float edge=rim*rim;
    vec3 sky=mix(vec3(.27,.611,.739),vec3(.956,.998,1.),.394+.491*glassBand);
    gl_FragColor=vec4(sky+.94*shine+.482*stroke,sat(a+.42*edge+.202*glassBand+.625*shine+.461*stroke));
    return;
  }else if(k==36){
    // Welded seams on clear vinyl, a soft strip of sky, and two narrow
    // flare bands that follow the curved sheet as the viewer moves.
    float hem=1.-smoothstep(.011,.035,min(1.-vUv.y,min(vUv.x,1.-vUv.x)*vUv.y));
    float edge=pow(rim,2.2);
    float u=reflect(-V,N).y+.22*N.x;
    float stripe=smoothstep(.61,.685,u)*(1.-smoothstep(.732,.78,u));
    float shine=smoothstep(.985,.993,halfD);
    float lobe=smoothstep(.818,.908,u);
    a=sat(a+.091*hem+.42*edge+.128*stripe+.133*lobe+.352*shine);
    vec3 col=mix(vec3(.509,.796,.864),vec3(.96,1.,.971),.31+.31*edge+.366*stripe+.35*lobe);
    col+=vec3(.639,.39,.176)*shine;
    gl_FragColor=vec4(col,a);return;
  }else if(k==5||k==12){
    float shard=sin((q.x-q.y*.88)*11.);
    float streak=smoothstep(.85,.89,shard)+.5*smoothstep(.96,.98,cos((q.x-q.y*.88)*11.));
    a=sat(a+.24*rim+.084*streak);
    vec3 col=mix(c,vec3(1.,1.,.96),.24+rim*.4+streak*.16);
    if(k==12)col+=.6*step(.82,halfD);
    gl_FragColor=vec4(col,a);return;
  }
`;
