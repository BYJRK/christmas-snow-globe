let sky = program(
  plane,
  `in vec2 u;void main(){
vec2 q=(u*screen*.5/scale-vec2(0.,100.))/410.;
float d=length(q);
vec3 col=mix(vec3(.053,.157,.19),vec3(.013,.025,.04),smoothstep(.52,2.5,d));
if(shell(gl_FragCoord.xy)<1.){
col=mix(vec3(.125,.282,.39),vec3(.004,.037,.081),smoothstep(-.5,.82,q.y));
vec3 ray=normalize(vec3(u*screen*.5/scale,-2450.));
vec3 eye=vec3(0.,-100.,2450.);
float b=dot(eye,ray);
vec3 v=normalize(eye+ray*(-b+sqrt(max(0.,410.*410.-dot(eye,eye)+b*b))));
vec3 w=vec3(v.x,v.y*cos(tilt)+v.z*sin(tilt),v.z*cos(tilt)-v.y*sin(tilt));
vec3 world=vec3(w.x*cos(a)-w.z*sin(a),w.y,w.x*sin(a)+w.z*cos(a));
vec2 f=vec2(atan(world.x,world.z)*35.01408748,world.y*36.);
float h=hash(vec3(mod(floor(f),vec2(220.,200.)),6.));
col+=vec3(.73,.84,1.)*smoothstep(.75,1.,h)*exp(-length(fract(f)-.5)*19.)*(.82+.33*sin(t*2.+h*75.));
/*RIDGES*/
vec3 moon=view(vec3(-62.,273.,-265.));
float m=length((gl_FragCoord.xy-.5*screen)/scale-(moon.xy+vec2(0.,100.))/(1.-moon.z/2450.))/410.;
col+=smoothstep(0.,155.,-moon.z)*(vec3(.65,.365,.11)*exp(-10.*m)+vec3(.89,.73,.51)*(1.-smoothstep(.077,.081,m))*(.92+.08*hash(floor(vec3(q*105.,1.)))));
}
outC=vec4(col,1.);}`,
);
// Irregular strings of distant lights, attached to the world. Each lamp is an instanced quad.
const garlands = [];
let state = 721;
function rnd() {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
}
for (let layer = 0; layer < 3; layer++) {
  let n = [62, 89, 155][layer], offset = rnd() * T;
  for (let j = 0; j < n; j++) {
    let a = offset + T * (j + rnd() * .69) / n;
    let d = [1190, 1620, 2220][layer] + 90 * S(6 * a) + rnd() * 165;
    let y = layer === 0
      ? 146 + 170 * S(4 * a + .34) + 72 * S(8 * a) + 87 * rnd()
      : layer === 1
      ? -346 + 137 * S(6 * a + .8) + 128 * rnd()
      : rnd() * 1270 - 486;
    let s = layer === 0 ? 36 + rnd() * 45 : layer === 1 ? 25 + rnd() * 29 : 12 + rnd() * 31;
    if (rnd() < .17) continue;
    garlands.push(
      d * S(a),
      y,
      d * C(a),
      s,
      (.29 + .71 * rnd()) * (layer === 2 ? .77 : 1),
      rnd() * T,
    );
  }
}
let garlandBuffer = buffer(garlands, [3, 1, 1, 1]);
for (let i = 0; i < 4; i++) gl.vertexAttribDivisor(i, 1);
let bokeh = program(
  `layout(location=0)in vec3 pos;layout(location=1)in float size;layout(location=2)in float strength;layout(location=3)in float phase;
out vec2 uv;out float h;out vec3 tint;
void main(){
vec3 q=view(pos);
h=strength*(.96+.04*sin(t*.81+phase))*smoothstep(200.,935.,-q.z);
tint=mix(vec3(1.,.46,.132),vec3(1.,.795,.397),.5+.5*sin(phase));
if(phase>5.85)tint=vec3(.33,.68,.84);
uv=vec2((gl_VertexID&1)*2-1,(gl_VertexID>>1)*2-1);
gl_Position=proj(q);gl_Position.xy+=uv*size*3.8*scale/screen;
}`,
  `in vec2 uv;in float h;in vec3 tint;
void main(){
float d=length(uv);
if(h<.002||shell(gl_FragCoord.xy)<1.)discard;
float mask=1.-smoothstep(.20,.36,d);
float radiance=.76*mask+.46*exp(-d*d*10.)+.17*exp(-d*d*3.9);
outC=vec4(h*tint*radiance*(1.-smoothstep(.79,1.,d)),0.);
}`,
);

/*LENS*/
