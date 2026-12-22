// Materials and lighting of the living room. It is drawn once at startup, so it can afford many
// lights with a shadow map each. q is the position in centimetres, with y measured from the floor.
in vec3 q,n,base;
flat in int k;
// What is being painted: 0 night, 1 day, and the glow of the left (2) and right (3) half of the fire,
// which is kept apart so that it can flicker.
uniform int part;
uniform vec4 lights[3*LIGHTS];
uniform highp sampler2DArrayShadow roomShadow;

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
  if(part>1)return .8*vec3(1.,.62,.4)*glow(p,R,vec3(222.,34.,-20.),24.+blur*.4);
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
  return c;
}

// G, A and B are the shared noises, see main().
vec3 picture(int which,vec2 u,float G,float A,float B,out float relief){
  float strokes=G-.5;
  relief=.12*strokes;
  vec2 v=u+.012*strokes;
  if(which==0){
    // A village in the snow at dusk.
    vec3 c=mix(vec3(.93,.66,.42),vec3(.27,.38,.55),smoothstep(.48,1.,v.y+.05*strokes));
    float far=.55+.13*A+.10*abs(fract(v.x*2.3)-.5);
    c=mix(c,vec3(.40,.46,.60)+.12*strokes,smoothstep(.004,-.004,v.y-far));
    float hill=.40+.05*sin(v.x*7.)+.03*B;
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
    c=mix(c,vec3(.42,.47,.50),smoothstep(.60,.50,v.y+.07*A)*.7);
    c=mix(c,vec3(.93,.94,.95),smoothstep(.41,.39,v.y+.03*sin(v.x*8.)));
    float stream=abs(v.x-.52-.16*sin(v.y*8.))-.13*(.45-v.y)-.01;
    c=mix(c,vec3(.33,.46,.55)+.2*strokes,smoothstep(.01,-.01,stream)*step(v.y,.40));
    for(int i=0;i<9;i++){
      float o=float(i),x=fract(o*.31+.06)+.02*sin(v.y*5.+o),w=.007+.010*fract(o*.7),foot=.12+.27*fract(o*.53);
      float trunk=step(abs(v.x-x),w*(1.3-.6*v.y))*step(foot,v.y);
      float bark=step(.62,B);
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
  if(k>=25&&k<=27){
    vec3 seen=part>1?vec3(0.):garden(q,N,base,k);
    outC=vec4(sqrt(seen*.5),min(1.,distanceTo/500.));
    return;
  }
  // Every material needs some noise. Only the points differ, so it is worked out once for all of them:
  // written out in each branch, the shader takes the driver several times as long to compile.
  float id=floor(q.x/13.),y=q.z+190.*hash(vec3(id,1.,1.)),tone=hash(vec3(id,floor(y/190.),2.));
  vec3 g=q*.35,a=q*2.6,b=q*5.;
  if(k==20){g=vec3(q.x*1.1+tone*40.,y*.045,tone*9.);a=vec3(q.x*7.,y*.22,tone);}
  else if(k==21){g=vec3(q.xz*.03,4.);a=q*1.7;b=a+9.;}
  else if(k==22){g=q*.9;a=q*1.6;}
  else if(k==4){
    vec3 s=abs(N.y)>.6?q.yzx:q;
    g=vec3(s.x*.9,s.y*.055,s.z*.9);a=vec3(s.x*5.,s.y*.35,s.z*5.);
  }else if(k==8)a=q*.35;
  else if(k==31)a=q*.9;
  else if(k== -2)g=q*.5;
  else if(k==23&&q.y<92.)a=vec3(along,q.y*.3,1.)*3.;
  else if(k>=40){
    g=vec3(base.rg*vec2(46.,30.),float(k-40));
    a=k==40?vec3(base.r*5.,1.,1.):vec3(base.r*14.,3.,0.);
    b=k==40?vec3(base.r*9.,2.,1.):vec3(base.rg*vec2(60.,70.),1.);
  }
  float G=fbm(g),A=noise(a),B=noise(b);
  if(k==23){
    if(q.y<92.){
      color=vec3(.87,.85,.79);
      relief=.02*A;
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
      motif=SPOTS?.35:min(1.,motif);
      color=mix(base*vec3(.86,.90,.88),base*vec3(1.13,1.13,1.08),motif)*(.96+.08*A);
      relief=.05*motif+.015*B;
      polish=.05*motif;blur=60.;
    }
  }else if(k==20){
    // Oak boards.
    float x=q.x-13.*id,rings=.5+.5*sin(G*34.+x*.5);
    color=mix(vec3(.56,.35,.20),vec3(.34,.19,.10),.55*rings+.30*A)*(.78+.44*tone);
    float gap=min(min(x,13.-x),min(mod(y,190.),190.-mod(y,190.)));
    color*=1.-.7*smoothstep(.32,.10,gap);
    relief=.05*smoothstep(0.,.5,gap)-.012*rings;
    polish=.34;blur=17.;
  }else if(k==21){
    vec2 at=q.xz+.35*vec2(A,B);
    color=rugAt(at)*(.80+.34*A)*(.92+.16*G);
    relief=.13*A;fuzz=.10;
  }else if(k==22){
    vec2 s=abs(N.y)>.5?q.xz:vec2(along,q.y);
    float row=floor(s.y/7.2);
    s.x+=11.*mod(row,2.);
    float shade=hash(vec3(floor(s.x/22.),row,3.));
    vec2 f=vec2(mod(s.x,22.),mod(s.y,7.2));
    float gap=min(min(f.x,22.-f.x),min(f.y,7.2-f.y)),solid=smoothstep(.35,.75,gap+.25*A);
    color=mix(vec3(.44,.41,.37),mix(vec3(.50,.23,.16),vec3(.36,.15,.11),shade)*(.75+.5*G),solid);
    relief=.45*solid+.12*G;
    color*=mix(.73,.51,smoothstep(10.,70.,q.y));
  }else if(k==4){
    color=base*(.72+.50*(.5+.5*sin(G*30.))*.55+.32*A);
    relief=.012*A;polish=.16;blur=26.;
  }else if(k==12){
    float weave=sin(q.x*9.)*sin(q.y*9.)+sin(q.z*9.)*sin(q.y*9.+1.);
    color=base*(.90+.05*weave+.16*G);
    relief=.018*weave+.10*G;fuzz=.20;
    if(abs(q.z)>230.)through=.55;
  }else if(k==13){
    float row=q.y*2.2,stitch=abs(sin(row+1.1*abs(sin((q.x+q.z)*1.9))));
    color=base*(.74+.34*stitch);
    relief=.16*stitch;fuzz=.30;
  }else if(k>=40){
    color=picture(k-40,base.rg,G,A,B,relief);polish=.05;blur=40.;
  }else if(k==8){
    color=base*(.80+.5*A);fuzz=.12;through=.25;
  }else if(k== -2){polish=.24;blur=13.;
    color*=.93+.12*G;relief=.02*G;
  }else if(k== -3){polish=.10;blur=30.;emission=base*vec3(.50,.24,.08)*(1.-.8*day);
  }else if(k==0){color*=.97+.05*G;polish=.03;blur=60.;}
  // Bump from the relief.
  vec3 dx=dFdx(q),dy=dFdy(q),r1=cross(dy,N),r2=cross(N,dx);
  float det=dot(dx,r1);
  vec3 slope=sign(det)*(dFdx(relief)*r1+dFdy(relief)*r2);
  if(!SPOTS&&abs(det)>1e-9){
    float steep=length(slope)/abs(det);
    N=normalize(N-slope/abs(det)*min(1.,.9/max(steep,1e-4)));
  }

  bool blaze=part>1;
  vec3 diffuse=blaze?vec3(.035,.016,.006):mix(vec3(.085,.085,.105),vec3(.36,.37,.375),day)*(.80+.20*N.y),shine=vec3(0.);
  bool ceiling=q.y>236.;
  if(ceiling&&!blaze)diffuse+=mix(vec3(.07,.055,.045),vec3(.36,.36,.35),day);
  vec3 from=q+N*1.1;
  for(int i=0;i<LIGHTS;i++){
    vec4 at=lights[3*i],aim=lights[3*i+1],tint=lights[3*i+2];
    if(tint.w<0.)break;
    // The lights that stand in for the ceiling do not light the ceiling itself.
    if(ceiling&&at.y>225.)continue;
    vec3 v=from-at.xyz;
    float z=dot(v,aim.xyz),far=length(v),facing=-dot(N,v)/far;
    bool sun=at.w>1.5;
    float wrap=max(facing,0.)+(k==8||through>0.?.35*max(0.,-facing)+.12:0.);
    if(wrap<=0.)continue;
    // The fire is broad, so it does not burn out what is right in front of it.
    float strength=sun?1.:1e4/(far*far+(blaze?9000.:2600.));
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
      seen=textureGrad(roomShadow,vec4(s*.5+.5,tint.w,FAR/(FAR-NEAR)*(1.-NEAR/near)),vec2(0.),vec2(0.));
    }
    diffuse+=tint.rgb*strength*wrap*seen;
    if(polish>.02){
      vec3 H=normalize(E-v/far);
      float sharp=1400./(blur*blur)+4.;
      shine+=tint.rgb*min(strength,3.)*seen*pow(max(0.,dot(N,H)),sharp*6.)*.35*facing;
    }
  }
  float rim=pow(1.-max(0.,dot(N,E)),4.);
  vec3 seen=vec3(0.);
  if(polish>0.||k==2||k==34)seen=surroundings(q,reflect(-E,N),k==2?5.:k==34?1.5:blur);
  color*=diffuse*(1.+fuzz*rim*3.);
  if(k==12&&through>0.)color+=base*day*vec3(.30,.31,.30)*smoothstep(45.,190.,q.y);
  if(polish>0.)color+=polish*(shine+seen*(.25+2.2*rim)*min(1.,.35+.5*dot(diffuse,vec3(.4))));
  if(k==2){
    // Metal and glass baubles.
    seen*=.55+.5*min(1.,dot(diffuse,vec3(.4)));
    color=base*(.30*diffuse+1.05*seen)+.35*rim*seen+shine*.5;
  }
  if(k==34)color=seen*.9;
  if(!blaze&&k==30)color=mix(base*vec3(1.75,1.22,.66)*(.80+.35*smoothstep(170.,120.,q.y)),base*(diffuse+.12),day);
  if(blaze){
    if(k==30||k==33)color=base*diffuse;
    if(k==32)color=vec3(0.);
    if(k==22&&abs(q.z+20.)<44.)color+=base*vec3(.34,.15,.06)*exp(-length(q-vec3(240.,20.,-20.))*.034);
    emission=vec3(0.);
  }
  if(k==31){
    // Embers glow with the fire. Candle flames are palest in the middle.
    bool ember=q.x>190.&&q.y<75.;
    if(ember)color=blaze?vec3(.75,.20,.035)*(.4+1.2*A):base*.05;
    else color=blaze?vec3(0.):mix(vec3(1.25,.34,.05),vec3(2.,1.55,.80),smoothstep(.08,.85,pow(max(0.,dot(N,E)),1.4)))*mix(1.,.8,day);
  }
  if(!blaze&&k==32)color=base*mix(3.,1.5,day);
  if(!blaze&&k==33)color=base*(mix(1.5,.75,day)+.4*diffuse);
  outC=vec4(sqrt(min(color+emission,vec3(2.))*.5),min(1.,distanceTo/500.));
}
