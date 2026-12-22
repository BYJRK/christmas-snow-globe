// HDR bloom, depth-dependent focus, contact shading and display transform.
const optics = `
uniform sampler2D sceneTex;
uniform highp sampler2D zTex;
float depthAt(vec2 uv){
  float d=texture(zTex,uv).r*2.-1.;
  if(d>.74)return -6000.;return -3200.*d/(1.-1.30612245*d);
}
vec3 film(vec3 c){
  c=max(vec3(0.),c);
  vec3 toe=c*(.86+.17*smoothstep(vec3(.055),vec3(.48),c));
  vec3 above=max(vec3(0.),toe-.68);
  return min(toe,vec3(.68))+.32*above/(.32+above);
}
vec3 developColour(vec2 uv,vec2 delta,float inside){
  vec2 sampleUV=uv+delta;
  float z=depthAt(sampleUV);
  float s=max(.58,scale);
  float outside=1.-inside;
  float coc=outside*(smoothstep(316.,700.,z)*6.1+smoothstep(520.,1380.,-z)*1.6);
  if(z< -3000.)coc=outside*.51;
  float level=max(0.,log2(max(1.,s*(.51+coc))));
  vec3 col=textureLod(sceneTex,sampleUV,level).rgb;
  if(inside>.5){
    col.r=textureLod(sceneTex,uv+1.075*delta,level).r;
    col.b=textureLod(sceneTex,uv+.925*delta,level).b;
  }
  if(abs(z)<790.){
    float occlusion=0.;
    vec2 direction=vec2(.925,.38);
    for(int i=0;i<10;i++){
      float rad=(2.3+float(i)*1.41);
      float dz=depthAt(sampleUV+direction*rad*s/screen)-z;
      occlusion+=smoothstep(rad*.36,rad*1.6,dz)*(1.-smoothstep(17.,65.,dz));
      direction=mat2(-.737,.676,-.676,-.737)*direction;
    }
    col*=1.-.054*occlusion;
  }
  vec3 bloom=vec3(0.);
  for(int i=0;i<4;i++){
    float l=float(i)+1.8+log2(s);
    vec3 bright=textureLod(sceneTex,sampleUV,l).rgb;
    float warmth=max(0.,bright.r-bright.b);
    bloom+=max(vec3(0.),bright-.59)*.145+warmth*vec3(1.,.47,.16)*.045;
  }
  col+=bloom;
  vec2 q=(uv-.5)*2.;
  col*=1.-.27*smoothstep(.52,1.42,length(q));
  col+=vec3(-.006,.007,.018)*(1.-smoothstep(.08,.45,col.g));
  return col;
}
`;
let develop = program(
  plane,
  optics + `
void main(){
  vec2 uv=gl_FragCoord.xy/screen;
  outC=vec4(film(developColour(uv,vec2(0.),0.)),1.);
}`,
);
let glass = program(
  `layout(location=0)in vec3 pos;layout(location=1)in vec3 norm;out vec3 n,q;
void main(){n=view(norm);q=view(pos);gl_Position=proj(q);}`,
  optics + `
in vec3 n,q;
void main(){
  vec3 N=normalize(n),I=normalize(q-vec3(0.,-100.,2450.));
  float f=-dot(I,N);
  vec2 uv=gl_FragCoord.xy/screen;
  if(f<=0.||depthAt(uv)>q.z+1.)discard;
  vec3 R=reflect(I,N);
  float rz=R.z*cos(tilt)-R.y*sin(tilt);
  vec3 E=vec3(R.x*cos(a)-rz*sin(a),R.y*cos(tilt)+R.z*sin(tilt),R.x*sin(a)+rz*cos(a));
  vec2 delta=-N.xy*(2.1+15.*pow(1.-f,2.3))*scale/screen;
  vec3 col=developColour(uv,delta,1.);
  float edge=pow(1.-f,3.);
  float b=atan(E.x,E.z);
  float window=pow(max(0.,cos(b+2.2)),27.)*(1.-smoothstep(.06,.081,abs(E.y-.56)));
  float vertical=pow(max(0.,cos(b-1.88)),190.)*(1.-smoothstep(.16,.2,abs(E.y-.42)));
  float spec=pow(max(0.,dot(E,normalize(vec3(-.7,.72,.018)))),53.);
  vec3 env=vec3(.27,.49,.65)+vec3(.95,.51,.15)*pow(max(0.,cos(b*7.+E.y*5.)),14.);
  float fresnel=.024+.96*pow(1.-f,4.1);
  col=mix(col,env,fresnel);
  col+=vec3(1.,.76,.46)*(.74*window+.43*spec)+vec3(.69,.88,1.)*.54*vertical;
  col+=vec3(1.,.91,.76)*(.36*exp(-abs(f-.205)*60.)+.67*exp(-abs(f-.091)*76.));
  col+=vec3(1.,.61,.28)*edge*(.24+.21*sin(E.x*17.+E.y*8.));
  outC=vec4(film(col),1.);
}`,
);
