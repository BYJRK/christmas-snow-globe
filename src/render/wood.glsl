// Paints the tabletop: glued walnut boards, each sawn from its own log. Colour in rgb and the
// shade that standing objects cast around their feet in alpha.
in vec2 u;
uniform sampler2D sceneTex;
float gradient(vec2 cell,vec2 f){
  float turn=6.2832*hash(vec3(cell,7.));
  return dot(vec2(cos(turn),sin(turn)),f);
}
float noise(vec2 p){
  vec2 i=floor(p),f=p-i,w=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(gradient(i,f),gradient(i+vec2(1,0),f-vec2(1,0)),w.x),
    mix(gradient(i+vec2(0,1),f-vec2(0,1)),gradient(i+1.,f-1.),w.x),w.y);
}
float edge(float i){return 270.*(i+.34*(hash(vec3(i,3.,1.))-.5));}
vec3 wood(vec2 q){
  float id=floor(q.x/270.);
  if(q.x<edge(id))id-=1.;else if(q.x>=edge(id+1.))id+=1.;
  float left=edge(id),right=edge(id+1.),x=q.x-.5*(left+right),y=q.y+3100.*hash(vec3(id,9.,2.));
  vec4 h=vec4(hash(vec3(id,1.,4.)),hash(vec3(id,2.,5.)),hash(vec3(id,3.,6.)),hash(vec3(id,4.,7.)));
  // Distance from the pith of the log gives the growth rings, and a slanted cut the arches.
  float bend=46.*noise(vec2(y*.0021,id*7.3))+15.*noise(vec2(y*.0068,x*.006+id*3.));
  float deep=18.+70.*h.y+(h.z<.5?-1.:1.)*(.05+.07*h.w)*(mod(y,2600.)-1300.);
  // Now and then a knot pushes the rings aside.
  vec2 k=vec2(x-(h.x-.5)*130.,(mod(y,1900.)-950.+500.*(h.w-.5)));
  float knot=h.z>.35?exp(-dot(k*vec2(.034,.016),k*vec2(.034,.016))):0.;
  float r=length(vec2(x+(h.x-.5)*190.+bend,deep))+4.*noise(vec2(x*.055,y*.0052))+46.*knot;
  float ring=r/15.+.55*noise(vec2(r*.021,id*5.));
  float f=fract(ring),strength=.45+.55*hash(vec3(floor(ring),id,2.));
  float late=smoothstep(.15,.90,f)*(1.-smoothstep(.93,1.,f))*strength;
  float fibre=noise(vec2(q.x*.62,y*.011))+.7*noise(vec2(q.x*.24,y*.0045));
  float pore=smoothstep(.17,.40,noise(vec2(q.x*.58,y*.030)+31.))*(1.-.55*late);
  float cloud=noise(vec2(x*.011,y*.0024)+id*11.);
  vec3 c=mix(vec3(.640,.395,.232),vec3(.285,.150,.080),clamp(.60*late+.22+.42*fibre-.38*cloud,0.,1.));
  c*=1.-.40*pore;
  c=mix(c,vec3(.10,.052,.032),.85*smoothstep(.62,.98,knot));
  c*=(.80+.36*h.x)*mix(vec3(1.),vec3(1.05,.97,.88),h.w);
  float gap=min(q.x-left,right-q.x);
  return c*(1.-.62*exp(-gap*gap*.35))*(1.-.10*exp(-gap*.16));
}
float shade(vec2 at){
  float sum=0.;
  for(int i=0;i<36;i++){
    float turn=2.39996*float(i),k=sqrt((float(i)+.5)/36.);
    vec2 o=vec2(cos(turn),sin(turn))*k/2360.;
    sum+=.42*textureLod(sceneTex,at+17.*o,1.).r+.34*textureLod(sceneTex,at+58.*o,3.).r+.30*textureLod(sceneTex,at+150.*o,4.).r;
  }
  return 1.-min(.94,sum/36.);
}
void main(){
  vec2 q=u*1180.;
  outC=vec4(wood(q),shade(transpose(BOARDS)*q/2360.+.5));
}
