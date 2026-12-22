// Ray-marches a ring of snowy mountains around the globe's centre into a panorama:
// longitude across, height on the unit sphere up. Colour is premultiplied, and alpha drops with
// mist so that the sky shows through.
in vec2 u;
const float valley=-4.4;
float gradient(vec2 cell,vec2 f){
  float turn=6.2832*hash(vec3(cell,7.));
  return dot(vec2(cos(turn),sin(turn)),f);
}
float noise(vec2 p){
  vec2 i=floor(p),f=p-i,w=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(gradient(i,f),gradient(i+vec2(1,0),f-vec2(1,0)),w.x),
    mix(gradient(i+vec2(0,1),f-vec2(0,1)),gradient(i+1.,f-1.),w.x),w.y);
}
// Each octave only roughens the crests left by the one before, so valleys stay smooth.
float ridges(vec2 p,int octaves){
  float sum=0.,size=.5,weight=1.;
  for(int i=0;i<octaves;i++){
    float n=1.-min(1.,abs(noise(p))*1.7);
    n*=n;
    sum+=n*size*weight;
    weight=clamp(n*1.5,0.,1.);
    size*=.41;
    p=mat2(1.62,1.21,-1.21,1.62)*p+3.7;
  }
  return sum;
}
float height(vec2 p,int octaves){
  float r=length(p);
  vec2 bent=p+.55*vec2(noise(p*.45+9.),noise(p*.45-5.));
  float massif=.76+1.05*noise(p*.11+2.6);
  return valley+smoothstep(3.,13.,r)*(1.6+9.4*massif*ridges(bent*.092+11.3,octaves))+1.6*smoothstep(15.,24.,r);
}
void main(){
  // The offset puts the best peaks behind the chalet in the opening view.
  float longitude=u.x*3.14159265-2.75,y=.55*u.y;
  vec3 ahead=vec3(sin(longitude),0.,cos(longitude)),side=vec3(-ahead.z,0.,ahead.x);
  vec3 ray=ahead*sqrt(1.-y*y)+vec3(0.,y,0.);
  // Lit from the upper left wherever the viewer turns.
  vec3 L=normalize(-.8*side+vec3(0.,.55,0.)-.32*ahead);
  float d=3.4,nearest=1.,nearestAt=d;
  bool hit=false;
  for(int i=0;i<190&&d<30.;i++){
    vec3 p=ray*d;
    float gap=p.y-height(p.xz,6);
    if(gap<.0012*d){hit=true;break;}
    if(gap/d<nearest){nearest=gap/d;nearestAt=d;}
    d+=max(.012*d,gap*.36);
  }
  // Rays that only just miss a crest soften the skyline.
  float cover=hit?1.:1.-smoothstep(.0012,.0034,nearest);
  if(cover<=0.){outC=vec4(0.);return;}
  if(!hit)d=nearestAt;
  else{
    float low=d-max(.024*d,.02),high=d;
    for(int i=0;i<6;i++){
      float middle=.5*(low+high);
      if(ray.y*middle<height(ray.xz*middle,6))high=middle;else low=middle;
    }
    d=high;
  }
  vec3 p=ray*d;
  float e=.0022*d,h=height(p.xz,9);
  vec3 N=normalize(vec3(h-height(p.xz+vec2(e,0.),9),e,h-height(p.xz+vec2(0.,e),9)));
  float lit=1.,reach=.06;
  for(int i=0;i<26;i++){
    vec3 q=vec3(p.x,h,p.z)+L*reach;
    lit=min(lit,.5+7.*(q.y-height(q.xz,5))/reach);
    if(lit<0.)break;
    reach*=1.19;
  }
  lit=smoothstep(0.,1.,lit)*max(0.,dot(N,L));
  float above=h-valley,grain=noise(p.xz*1.6);
  float snow=smoothstep(.27,.50,N.y+.10*grain+.03*(above-3.));
  vec3 surface=mix(vec3(.085,.105,.145),vec3(.70,.80,.93),snow);
  // Forested foothills.
  surface=mix(surface,vec3(.05,.095,.12),.8*(1.-smoothstep(1.2,3.,above+1.3*grain)));
  vec3 color=surface*(vec3(.14,.20,.29)*(.4+.6*N.y)+vec3(.76,.80,.86)*lit);
  float mist=1.-exp(-.03*max(0.,d-5.))*(1.-exp(-.62*max(0.,above)));
  float alpha=cover*(1.-mist);
  outC=vec4(color*alpha,alpha)+(hash(vec3(gl_FragCoord.xy,3.))-.5)/255.;
}
