// Materials and lighting of the living room. It is drawn once at startup, so it can afford many
// lights with a shadow map each. q is the position in centimetres, with y measured from the floor.
in vec3 q,n,base;
flat in int k;
uniform vec4 lights[3*LIGHTS];
uniform highp sampler2DArrayShadow roomShadow;

float noise(vec3 p){
  vec3 i=floor(p),f=p-i;
  f*=f*(3.-2.*f);
  vec2 o=vec2(0,1);
  return mix(mix(mix(hash(i),hash(i+o.yxx),f.x),mix(hash(i+o.xyx),hash(i+o.yyx),f.x),f.y),
    mix(mix(hash(i+o.xxy),hash(i+o.yxy),f.x),mix(hash(i+o.xyy),hash(i+1.),f.x),f.y),f.z);
}
float fbm(vec3 p){return .53*noise(p)+.27*noise(p*2.1+7.)+.13*noise(p*4.3+3.)+.07*noise(p*8.9+5.);}
float band(float x,float at,float w){return smoothstep(w,w*.5,abs(x-at));}

// What a polished surface sees: windows, lamps and the walls between them.
float windowAt(vec3 h,float middle,float blur){
  vec2 d=abs(vec2(h.x-middle,h.y-127.))-vec2(62.,75.);
  float bars=1.-.55*max(band(abs(h.x-middle),0.,5.),max(band(abs(h.x-middle),33.,2.),band(abs(h.y-127.),19.,2.)));
  return smoothstep(blur,-blur,max(d.x,d.y))*mix(bars,.85,smoothstep(4.,30.,blur));
}
vec3 glow(vec3 p,vec3 R,vec3 at,float size){
  vec3 v=at-p;
  float d=length(v);
  return vec3(1.,.62,.27)*smoothstep(size*1.5,size*.5,length(cross(R,v)))*step(0.,dot(R,v));
}
vec3 surroundings(vec3 p,vec3 R,float blur){
  vec3 inv=1./(abs(R)+1e-4);
  vec3 far=(vec3(260.,120.,260.)-sign(R)*(p-vec3(0.,120.,0.)))*inv;
  float t=min(far.x,min(far.y,far.z));
  vec3 h=p+R*t;
  vec3 c=far.y<=t?(R.y>0.?vec3(.80,.78,.74):vec3(.26,.15,.10)):h.y<92.?vec3(.78,.76,.70):vec3(.40,.50,.45);
  c*=mix(vec3(.20,.16,.13),vec3(.62,.64,.66),day);
  if(far.z<=t){
    float w=h.z<0.?windowAt(h,33.,blur):windowAt(h,63.,blur);
    c=mix(c,mix(vec3(.06,.10,.19),vec3(1.7,1.8,1.95),day),w);
  }
  float night=1.-day;
  c+=night*1.7*glow(p,R,vec3(-237.,124.,-68.),18.+blur*.3)+night*1.9*glow(p,R,vec3(-214.,156.,-226.),22.+blur*.3);
  c+=(1.4-.8*day)*vec3(1.,.62,.4)*glow(p,R,vec3(222.,34.,-20.),24.+blur*.4);
  return c;
}

vec3 picture(int which,vec2 u,out float relief){
  float strokes=fbm(vec3(u*vec2(46.,30.),float(which)))-.5;
  relief=.12*strokes;
  vec2 v=u+.012*strokes;
  if(which==0){
    // A village in the snow at dusk.
    vec3 c=mix(vec3(.93,.66,.42),vec3(.27,.38,.55),smoothstep(.48,1.,v.y+.05*strokes));
    float far=.55+.13*fbm(vec3(v.x*5.,1.,1.))+.10*abs(fract(v.x*2.3)-.5);
    c=mix(c,vec3(.40,.46,.60)+.12*strokes,smoothstep(.004,-.004,v.y-far));
    float hill=.40+.05*sin(v.x*7.)+.03*noise(vec3(v.x*9.,2.,1.));
    c=mix(c,vec3(.84,.85,.90)-.20*smoothstep(hill,0.,v.y)*vec3(1.,.7,.3),smoothstep(.004,-.004,v.y-hill));
    for(int i=0;i<7;i++){
      float o=float(i),x=.12+.125*o+.03*sin(o*9.),y=.27+.07*sin(o*2.7),s=.045+.018*sin(o*5.);
      vec2 d=(v-vec2(x,y))/s;
      c=mix(c,vec3(.36,.21,.15),step(abs(d.x),.8)*step(0.,d.y)*step(d.y,1.));
      c=mix(c,vec3(.93,.94,.97),step(1.,d.y)*step(abs(d.x)+(d.y-1.)*1.1,1.05));
      c=mix(c,vec3(1.,.75,.30),step(abs(abs(d.x)-.4),.16)*step(abs(d.y-.5),.2));
    }
    for(int i=0;i<13;i++){
      float o=float(i),x=fract(o*.387+.05),y=.14+.30*fract(o*.61),s=.05+.05*fract(o*.77);
      vec2 d=(v-vec2(x,y))/s;
      float tier=(1.-d.y/2.6)*(.55+.35*fract(-d.y*1.6));
      c=mix(c,mix(vec3(.10,.22,.19),vec3(.80,.85,.90),smoothstep(.1,.5,strokes+.25*d.x)),step(0.,d.y)*step(d.y,2.6)*step(abs(d.x),tier));
    }
    return c*(.9+.35*strokes);
  }
  if(which==1){
    // Birches beside a frozen stream.
    vec3 c=mix(vec3(.80,.83,.84),vec3(.50,.62,.72),v.y+.2*strokes);
    c=mix(c,vec3(.42,.47,.50),smoothstep(.60,.50,v.y+.07*fbm(vec3(v.x*14.,3.,0.)))*.7);
    c=mix(c,vec3(.93,.94,.95),smoothstep(.41,.39,v.y+.03*sin(v.x*8.)));
    float stream=abs(v.x-.52-.16*sin(v.y*8.))-.13*(.45-v.y)-.01;
    c=mix(c,vec3(.33,.46,.55)+.2*strokes,smoothstep(.01,-.01,stream)*step(v.y,.40));
    for(int i=0;i<9;i++){
      float o=float(i),x=fract(o*.31+.06)+.02*sin(v.y*5.+o),w=.007+.010*fract(o*.7),foot=.12+.27*fract(o*.53);
      float trunk=step(abs(v.x-x),w*(1.3-.6*v.y))*step(foot,v.y);
      float bark=step(.62,noise(vec3(v.x*60.,v.y*70.,o)));
      c=mix(c,mix(vec3(.92,.90,.86),vec3(.22,.19,.18),bark)*(.75+.5*(v.x-x+w)/(2.*w)),trunk);
    }
    return c*(.92+.35*strokes);
  }
  // A robin on a snowy branch.
  vec3 c=mix(vec3(.74,.78,.74),vec3(.55,.64,.66),length(v-.5)*1.3+.5*strokes);
  float twig=v.y-.34-.10*v.x-.03*sin(v.x*9.);
  c=mix(c,vec3(.30,.20,.14),smoothstep(.022,.016,abs(twig)));
  c=mix(c,vec3(.96,.97,.99),smoothstep(.018,.012,abs(twig-.026)));
  vec2 body=(v-vec2(.50,.52))*vec2(1.,.80);
  c=mix(c,vec3(.40,.31,.23)+.3*strokes,smoothstep(.155,.148,length(body)));
  c=mix(c,vec3(.86,.83,.77),smoothstep(.12,.10,length(body+vec2(.01,.05))));
  c=mix(c,vec3(.80,.27,.10)+.25*strokes,smoothstep(.110,.10,length(body-vec2(-.03,.045))));
  c=mix(c,vec3(.38,.29,.22)+.3*strokes,smoothstep(.095,.088,length(v-vec2(.47,.70))*1.02)*step(.47,v.x+.12*(v.y-.6)));
  c=mix(c,vec3(.80,.27,.10),smoothstep(.095,.088,length(v-vec2(.47,.70))*1.02)*step(v.x+.12*(v.y-.6),.47));
  c=mix(c,vec3(.05),smoothstep(.015,.011,length(v-vec2(.445,.72))));
  c=mix(c,vec3(.25,.20,.15),step(abs(v.y-.70),.012*(v.x-.34)/.04)*step(.345,v.x)*step(v.x,.385));
  float berry=min(length(v-vec2(.80,.35)),min(length(v-vec2(.85,.37)),length(v-vec2(.82,.31))));
  c=mix(c,vec3(.72,.10,.10),smoothstep(.028,.022,berry));
  return c;
}

vec3 rugAt(vec2 at){
  const vec3 crimson=vec3(.47,.075,.075),navy=vec3(.075,.115,.19),cream=vec3(.76,.67,.50),ochre=vec3(.66,.45,.20);
  vec2 v=abs(at),side=vec2(165.,205.)-v;
  float e=min(side.x,side.y),s=side.x<side.y?v.y:v.x;
  if(e<3.)return navy;
  if(e<9.){
    float z=abs(fract(s/9.)-.5)*2.;
    return abs((e-3.)/6.-z)<.28?crimson:cream;
  }
  if(e<30.){
    vec2 c=vec2((fract(s/21.)-.5)*21.,e-19.5);
    float r=length(c),a=atan(c.y,c.x),petal=6.4*(.62+.38*cos(a*6.));
    if(r<1.7)return ochre;
    if(r<petal)return cream;
    if(r<petal+1.1)return crimson;
    float vine=c.y-6.*sin(s/21.*6.2832);
    return abs(vine)<.7?ochre:abs(abs(c.x)-10.5)+abs(c.y)<3.?crimson:navy;
  }
  if(e<33.)return ochre;
  if(e<36.)return navy;
  // Field with a medallion, quarter medallions and scattered flowers.
  float a=atan(at.y*.8,at.x),d=length(at*vec2(1.,.8));
  float edge=66.+7.*abs(sin(a*8.));
  float corner=length((vec2(129.,169.)-v)*vec2(1.,.85));
  float edgeCorner=52.+5.*abs(sin(atan(129.-v.x,169.-v.y)*12.));
  bool inner=d<edge||corner<edgeCorner;
  float r=d<edge?d:corner;
  if(abs(d-edge)<1.8||abs(corner-edgeCorner)<1.6)return ochre;
  vec2 g=vec2(17.,19.),cell=floor(v/g),f=(fract(v/g)-.5)*g;
  float t=hash(vec3(cell,5.)),turn=atan(f.y,f.x)+t*6.;
  float flower=length(f)-(3.+2.6*t)*(.62+.38*cos(turn*5.));
  if(length(f)<1.2)return ochre;
  if(flower<0.)return inner?cream:mix(cream,vec3(.42,.50,.46),step(.5,t));
  if(flower<.8)return inner?crimson:navy;
  float stem=abs(sin(v.x*.11+2.*sin(v.y*.07))*9.-mod(v.y,18.)+9.);
  if(stem<.8)return mix(ochre,vec3(.28,.36,.28),step(.5,t));
  if(d<24.)return d>21.?ochre:crimson;
  return inner?navy:crimson;
}

void main(){
  float distanceTo=length(q-vec3(0.,74.,0.));
  vec3 N=normalize(n),E=(vec3(0.,74.,0.)-q)/distanceTo,color=base,emission=vec3(0.);
  float relief=0.,polish=0.,blur=20.,fuzz=0.,through=0.;
  float along=abs(N.x)>abs(N.z)?q.z:q.x;
  if(k==8||k==12||k==13)N=dot(N,E)<0.?-N:N;
  if(k==25||k==26||k==27){
    // The garden is lit by its own sky.
    float grain=fbm(q*.05);
    vec3 light;
    if(k==25){
      float up=q.y/1000.,cloud=smoothstep(.42,.70,fbm(vec3(q.xy*vec2(.0035,.008),2.)));
      color=mix(mix(vec3(1.10,1.13,1.16),vec3(.60,.80,1.08),smoothstep(.12,.75,up)),vec3(1.28),.75*cloud);
      vec3 dark=mix(vec3(.13,.20,.33),vec3(.035,.07,.15),smoothstep(.1,.8,up))+.04*cloud;
      dark+=.8*step(.9985,hash(floor(vec3(q.xy*.22,1.))));
      color=mix(dark,color,day);
    }else{
      float snow=k==26?1.:smoothstep(.50,.62,fbm(q*.11)+.22*N.y-.05);
      vec3 body=mix(base*.75,vec3(.93,.95,1.),snow);
      float sunlit=max(0.,dot(N,vec3(-.46,.72,.52)));
      light=mix(vec3(.12,.17,.28)+vec3(.09,.12,.18)*sunlit,vec3(.62,.72,.90)+vec3(.62,.55,.42)*sunlit,day);
      light+=(1.-day)*vec3(.62,.36,.14)*exp(-(abs(q.z)-280.)/75.);
      color=body*light*(.9+.2*grain);
      float mist=1.-exp(-max(0.,abs(q.z)-330.)*.0013);
      color=mix(color,mix(vec3(.12,.18,.30),vec3(1.02,1.07,1.12),day),mist);
    }
    // Kept level with the window, so that the glazing bars stay straight.
    outC=vec4(sqrt(color*.5),min(1.,distanceTo*260./max(260.,abs(q.z))/500.));
    return;
  }
  if(k==23){
    if(q.y<92.){
      color=vec3(.87,.85,.79);
      relief=.02*noise(vec3(along,q.y*.3,1.)*3.);
    }else{
      // Damask paper.
      vec2 cell=vec2(along/24.,q.y/34.);
      cell.x+=.5*mod(floor(cell.y),2.);
      vec2 f=(fract(cell)-.5)*vec2(24.,34.);
      f.x=abs(f.x);
      float r=length(f*vec2(1.2,.85)),a=atan(f.y,f.x);
      float leaf=r-9.5*(.60+.40*abs(cos(a*2.5+.3)))*(1.+.25*sin(a));
      float motif=smoothstep(.35,-.35,abs(leaf)-.75)+smoothstep(.35,-.35,r-3.*(1.+.3*cos(a*4.)));
      motif+=smoothstep(.4,-.4,abs(f.x-5.*(1.-pow(abs(f.y)/17.,2.)))-.45);
      motif=min(1.,motif);
      color=mix(base*vec3(.86,.90,.88),base*vec3(1.13,1.13,1.08),motif)*(.96+.08*noise(q*2.6));
      relief=.05*motif+.015*noise(q*5.);
      polish=.05*motif;blur=60.;
    }
  }else if(k==20){
    // Oak boards.
    float id=floor(q.x/13.),y=q.z+190.*hash(vec3(id,1.,1.)),piece=floor(y/190.);
    float tone=hash(vec3(id,piece,2.)),x=q.x-13.*id;
    float grain=fbm(vec3(q.x*1.1+tone*40.,y*.045,tone*9.)),fine=noise(vec3(q.x*7.,y*.22,tone));
    float rings=.5+.5*sin(grain*34.+x*.5);
    color=mix(vec3(.56,.35,.20),vec3(.34,.19,.10),.55*rings+.30*fine)*(.78+.44*tone);
    float gap=min(min(x,13.-x),min(mod(y,190.),190.-mod(y,190.)));
    color*=1.-.7*smoothstep(.32,.10,gap);
    relief=.05*smoothstep(0.,.5,gap)-.012*rings;
    polish=.34;blur=17.;
  }else if(k==21){
    vec2 at=q.xz+.35*vec2(noise(q*1.7),noise(q*1.7+9.));
    color=rugAt(at)*(.80+.34*noise(vec3(q.x*2.8,1.,q.z*1.2)))*(.92+.16*fbm(vec3(q.xz*.03,4.)));
    relief=.13*noise(vec3(q.xz*2.6,1.));fuzz=.10;
  }else if(k==22){
    vec2 s=abs(N.y)>.5?q.xz:vec2(along,q.y);
    float row=floor(s.y/7.2);
    s.x+=11.*mod(row,2.);
    float id=hash(vec3(floor(s.x/22.),row,3.));
    vec2 f=vec2(mod(s.x,22.),mod(s.y,7.2));
    float gap=min(min(f.x,22.-f.x),min(f.y,7.2-f.y)),solid=smoothstep(.35,.75,gap+.25*noise(q*1.6));
    color=mix(vec3(.44,.41,.37),mix(vec3(.50,.23,.16),vec3(.36,.15,.11),id)*(.75+.5*fbm(q*.9)),solid);
    relief=.45*solid+.12*fbm(q*1.8);
    color*=mix(.73,.51,smoothstep(10.,70.,q.y));
  }else if(k==4){
    vec3 s=abs(N.y)>.6?q.yzx:q;
    float grain=fbm(vec3(s.x*.9,s.y*.055,s.z*.9)),fine=noise(vec3(s.x*5.,s.y*.35,s.z*5.));
    color=base*(.72+.50*(.5+.5*sin(grain*30.))*.55+.32*fine);
    relief=.012*fine;polish=.16;blur=26.;
  }else if(k==12){
    float weave=sin(q.x*9.)*sin(q.y*9.)+sin(q.z*9.)*sin(q.y*9.+1.);
    color=base*(.90+.05*weave+.16*fbm(q*.35));
    relief=.018*weave+.10*fbm(q*.22);fuzz=.20;
    if(abs(q.z)>230.)through=.55;
  }else if(k==13){
    float row=q.y*2.2,stitch=abs(sin(row+1.1*abs(sin((q.x+q.z)*1.9))));
    color=base*(.74+.34*stitch);
    relief=.16*stitch;fuzz=.30;
  }else if(k>=40){
    color=picture(k-40,base.rg,relief);polish=.05;blur=40.;
  }else if(k==8){
    color=base*(.80+.5*noise(q*.35));fuzz=.12;through=.25;
  }else if(k== -2){polish=.24;blur=13.;
    color*=.93+.12*fbm(q*.5);relief=.02*fbm(q*.8);
  }else if(k== -3){polish=.10;blur=30.;emission=base*vec3(.50,.24,.08)*(1.-.8*day);
  }else if(k==0){color*=.97+.05*fbm(q*.35);polish=.03;blur=60.;}
  // Bump from the relief.
  vec3 dx=dFdx(q),dy=dFdy(q),r1=cross(dy,N),r2=cross(N,dx);
  float det=dot(dx,r1);
  vec3 slope=sign(det)*(dFdx(relief)*r1+dFdy(relief)*r2);
  if(abs(det)>1e-9){
    float steep=length(slope)/abs(det);
    N=normalize(N-slope/abs(det)*min(1.,.9/max(steep,1e-4)));
  }

  vec3 diffuse=mix(vec3(.085,.085,.105),vec3(.36,.37,.375),day)*(.80+.20*N.y),shine=vec3(0.);
  vec3 from=q+N*1.1;
  for(int i=0;i<LIGHTS;i++){
    vec4 at=lights[3*i],aim=lights[3*i+1],tint=lights[3*i+2];
    if(tint.w<0.)break;
    vec3 v=from-at.xyz;
    float z=dot(v,aim.xyz),far=length(v),facing=-dot(N,v)/far;
    bool sun=at.w>1.5;
    float wrap=max(facing,0.)+(k==8||through>0.?.35*max(0.,-facing)+.12:0.);
    if(wrap<=0.)continue;
    float strength=sun?1.:1e4/(far*far+2600.);
    if(at.w==1.)strength*=max(0.,z/far);
    if(sun){
      // Sunshine comes in through the south window only.
      vec3 ray=-v/far;
      vec3 hit=from+ray*(259.-from.z)/ray.z;
      if(abs(hit.x-63.)>66.||abs(hit.y-127.)>79.)continue;
    }
    if(strength*wrap<.0004)continue;
    vec3 right=normalize(cross(aim.xyz,abs(aim.y)>.9?vec3(0,0,1):vec3(0,1,0))),up=cross(right,aim.xyz);
    vec2 s=vec2(dot(v,right),dot(v,up))/(z*aim.w);
    float seen=1.;
    if(z>NEAR&&max(abs(s.x),abs(s.y))<.995){
      float near=z-(sun?1.2:.7+.004*z);
      seen=texture(roomShadow,vec4(s*.5+.5,tint.w,FAR/(FAR-NEAR)*(1.-NEAR/near)));
    }
    diffuse+=tint.rgb*strength*wrap*seen;
    if(polish>.02){
      vec3 H=normalize(E-v/far);
      float sharp=1400./(blur*blur)+4.;
      shine+=tint.rgb*min(strength,3.)*seen*pow(max(0.,dot(N,H)),sharp*6.)*.35*facing;
    }
  }
  float rim=pow(1.-max(0.,dot(N,E)),4.);
  vec3 R=reflect(-E,N);
  color*=diffuse*(1.+fuzz*rim*3.);
  if(k==12&&through>0.)color+=base*day*vec3(.30,.31,.30)*smoothstep(45.,190.,q.y);
  if(polish>0.)color+=polish*(shine+surroundings(q,R,blur)*(.25+2.2*rim)*min(1.,.35+.5*dot(diffuse,vec3(.4))));
  if(k==2){
    // Metal and glass baubles.
    vec3 seen=surroundings(q,R,5.)*(.55+.5*min(1.,dot(diffuse,vec3(.4))));
    color=base*(.30*diffuse+1.05*seen)+.35*rim*seen+shine*.5;
  }
  if(k==34)color=surroundings(q,R,1.5)*.9;
  if(k==30)color=mix(base*vec3(1.75,1.22,.66)*(.80+.35*smoothstep(170.,120.,q.y)),base*(diffuse+.12),day);
  if(k==31){
    // Flames are palest in the middle and near the wood.
    bool hearth=q.x>190.&&q.y<75.;
    float heart=pow(max(0.,dot(N,E)),1.4)*(hearth?smoothstep(62.,14.,q.y):1.);
    color=mix(vec3(1.25,.34,.05),vec3(2.,1.55,.80),smoothstep(.08,.85,heart+.25*(noise(q*vec3(.5,.22,.5))-.5)))*mix(1.,.8,day);
  }
  if(k==32)color=base*mix(3.,1.5,day);
  if(k==33)color=base*(mix(1.5,.75,day)+.4*diffuse);
  if(k==22&&abs(q.z+20.)<44.)color+=(1.-.4*day)*base*vec3(1.4,.5,.14)*exp(-length(q-vec3(240.,20.,-20.))*.034);
  outC=vec4(sqrt(min(color+emission,vec3(2.))*.5),min(1.,distanceTo/500.));
}
