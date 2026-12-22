// Oiled wood: a diffuse body under a satin film. The film reflects more at shallow angles, and the
// reflection of an object blurs with its height above the table.
uniform sampler2D woodTex,mirrorTex;
uniform highp sampler2D mirrorZ;
const mat2 boards=BOARDS;
float mirrorHeight(vec2 uv){
  float d=textureLod(mirrorZ,uv,0.).r;
  if(d>=1.)return -1.;
  d=d*2.-1.;
  float z=-3200.*d/(1.-1.30612245*d);
  float y=(uv.y-.5)*screen.y/scale*(1.-z/2450.)-100.;
  return max(0.,-500.-y*cos(tilt)-z*sin(tilt));
}
vec4 mirrored(vec2 uv,vec2 unit,float turn){
  float h=0.,found=0.;
  for(int i=0;i<9;i++){
    float s=float(i-4);
    float hit=mirrorHeight(uv+vec2(mod(float(i),3.)*9.-9.,s*abs(s)*4.5)*unit);
    if(hit>=0.){h+=hit;found+=1.;}
  }
  if(found==0.)return vec4(0.);
  h/=found;
  vec2 radius=vec2(.10,.33)*h+.9;
  float lod=max(0.,log2(.22*sqrt(radius.x*radius.y)*unit.y*screen.y));
  vec4 sum=vec4(0.);
  for(int i=0;i<18;i++){
    float a=2.39996*float(i)+turn;
    sum+=textureLod(mirrorTex,uv+sqrt((float(i)+.5)/18.)*vec2(cos(a),sin(a))*radius*unit,lod);
  }
  return sum/18.;
}
// The globe itself, as the table sees it.
vec4 globeSeen(vec3 d){
  float b=max(0.,-dot(p,d));
  vec3 near=p+b*d;
  float soft=20.+.10*b,up=smoothstep(-250.,230.,near.y);
  vec3 c=mix(mix(vec3(.34,.34,.42),vec3(.035,.085,.15),up),mix(vec3(.92,.94,.98),vec3(.34,.55,.86),up),day);
  c+=lamps(.1)*vec3(.50,.26,.07)*exp(-length(near-vec3(-60.,-120.,60.))*.008);
  return vec4(c,1.-smoothstep(409.-soft,409.+soft,length(near)));
}
vec3 tabletop(vec3 N,vec2 dx,vec2 dy,float vis,float l,vec3 flames){
  vec4 wood=textureGrad(woodTex,boards*p.xz/2360.+.5,boards*dx/2360.,boards*dy/2360.);
  float d=length(p.xz);
  // The grain runs along the rounded rim.
  vec3 rimWood=textureLod(woodTex,vec2(.557+p.y/2360.,atan(p.x,p.z)*.47),1.5).rgb;
  wood.rgb=mix(wood.rgb,rimWood,smoothstep(1096.,1109.,d));
  vec3 q=view(p),I=normalize(q-vec3(0.,-100.,2450.)),R=unview(reflect(I,N));
  R.y=abs(R.y);
  vec3 light=mix(vec3(.50,.45,.43)+vec3(1.28,.97,.66)*l,vec3(.80,.82,.86)+vec3(1.30,1.14,.92)*l,day);
  // Light spilling out of the globe.
  light+=lamps(.05)*vec3(1.15,.62,.24)*exp(-max(0.,d-360.)/150.)*(.55+.45*dot(p.xz,vec2(-.2,.98))/max(d,1.));
  vec3 color=wood.rgb*(light+1.5*flames)*wood.a;
  vec2 uv=gl_FragCoord.xy/screen;
  float turn=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 seen=room(p,R,3.4);
  vec4 globe=globeSeen(R);
  seen=mix(seen,globe.rgb,globe.a);
  vec4 m=mirrored(uv,scale/((1.-q.z/2450.)*screen),turn);
  seen=seen*(1.-m.a)+m.rgb;
  float film=(.03+.36*pow(1.-max(0.,-dot(I,N)),4.2))*(.55+1.25*min(.4,wood.g));
  return mix(color,seen*(.45+.55*wood.a),film);
}
