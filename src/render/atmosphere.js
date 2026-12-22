import { gl } from "../core/canvas.js";
import { createRandom, T } from "../core/math.js";
import { roomLights } from "../scene/room/space.js";
import "./alps.js";
import { buffer, plane, program } from "./gl.js";
import "./mesh.js";
import { roomView } from "./room.js";

export const sky = program(
  plane,
  roomView + `in vec2 u;
uniform sampler2D alpsTex;
float puff(vec2 p){
vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
return mix(mix(hash(vec3(i,1.)),hash(vec3(i+vec2(1,0),1.)),f.x),mix(hash(vec3(i+vec2(0,1),1.)),hash(vec3(i+1.,1.)),f.x),f.y);}
vec3 daySky(vec3 w){
vec3 col=mix(vec3(.66,.83,.98),vec3(.10,.32,.72),smoothstep(-.1,.85,w.y));
// Clouds lie on a flat layer overhead.
vec2 p=w.xz/(max(w.y,0.)+.22)*1.5+vec2(t*.012,0.);
float cloud=0.,size=.5;
for(int i=0;i<5;i++){cloud+=size*puff(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.;size*=.5;}
return mix(col,vec3(1.2,1.23,1.3),.8*smoothstep(.47,.76,cloud)*smoothstep(.02,.3,w.y));}
void main(){
vec2 q=(u*screen*.5/scale-vec2(0.,100.))/410.;
vec3 eye=vec3(0.,-100.,2450.),ray=normalize(vec3(u*screen*.5/scale,-2450.)),col;
// Stops just short of the glass, whose own edge is smooth.
if(shell(gl_FragCoord.xy)<.997){
col=mix(vec3(.125,.282,.39),vec3(.004,.037,.081),smoothstep(-.5,.82,q.y));
float b=dot(eye,ray);
vec3 v=normalize(eye+ray*(-b+sqrt(max(0.,410.*410.-dot(eye,eye)+b*b))));
vec3 world=unview(v);
if(day>0.){
col=mix(col,daySky(world),day);
// Dawn and dusk pass quickly along the horizon.
col+=day*(1.-day)*vec3(2.4,.85,.25)*exp(-5.*abs(world.y-.08));
}
vec2 f=vec2(atan(world.x,world.z)*35.01408748,world.y*36.);
float h=hash(vec3(mod(floor(f),vec2(220.,200.)),6.));
// Pick the longitude without a jump, or mipmapping draws a seam behind the globe.
float turn=atan(world.x,world.z)/6.2831853,other=fract(turn);
vec4 alps=texture(alpsTex,vec2(fwidth(turn)<=fwidth(other)+1e-5?turn+.5:other+.5,world.y/1.1+.5));
if(abs(world.y)>.54)alps=vec4(0.);
col+=(1.-day)*pow(1.-alps.a,3.)*vec3(.73,.84,1.)*smoothstep(.75,1.,h)*exp(-length(fract(f)-.5)*19.)*(.82+.33*sin(t*2.+h*75.));
col=col*(1.-alps.a)+alps.rgb*mix(vec3(1.),vec3(1.5,1.36,1.2),day);
vec3 moon=view(vec3(-62.,273.,-265.));
float m=length((gl_FragCoord.xy-.5*screen)/scale-(moon.xy+vec2(0.,100.))/(1.-moon.z/2450.))/410.;
col+=(1.-day)*smoothstep(0.,155.,-moon.z)*(vec3(.65,.365,.11)*exp(-10.*m)+vec3(.89,.73,.51)*(1.-smoothstep(.077,.081,m))*(.92+.08*hash(floor(vec3(q*105.,1.)))));
// The sun stands where the shadows say it does.
vec3 star=view(vec3(-168.,294.,178.));
float s=length((gl_FragCoord.xy-.5*screen)/scale-(star.xy+vec2(0.,100.))/(1.-star.z/2450.))/410.;
col+=day*smoothstep(0.,110.,-star.z)*(vec3(1.,.82,.52)*(.75*exp(-7.*s)+.3*exp(-2.4*s))+vec3(3.,2.8,2.3)*(1.-smoothstep(.055,.075,s)));
}else col=room(unview(eye),unview(ray),0.);
outC=vec4(col,1.);}`,
);
// Fairy lights in the room, out of focus. Each lamp is an instanced quad.
const rnd = createRandom(721);
export const garlands = roomLights.flatMap(([x, y, z, size, strength]) => [
  x,
  y,
  z,
  74 * size ** .7,
  Math.min(1, strength * (.8 + .5 * rnd())),
  rnd() * T,
]);
export const garlandBuffer = buffer(garlands, [3, 1, 1, 1]);
for (let i = 0; i < 4; i++) gl.vertexAttribDivisor(i, 1);
export const bokeh = program(
  roomView + `layout(location=0)in vec3 pos;layout(location=1)in float size;layout(location=2)in float strength;layout(location=3)in float phase;
out vec2 uv;out float h;out vec3 tint;
void main(){
vec3 q=view(pos);
h=strength*(.96+.04*sin(t*.81+phase))*smoothstep(200.,935.,-q.z)*lamps(.22);
tint=mix(vec3(1.,.46,.132),vec3(1.,.795,.397),.5+.5*sin(phase));
// Lamps behind something stay dark.
h*=smoothstep(900.,300.,length(pos)-roomDistance(pos,1.5));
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
