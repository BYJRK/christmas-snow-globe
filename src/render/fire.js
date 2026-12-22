// The fire in the living room. Its two halves flicker separately; the room, the table and the
// reflections all follow the same two numbers, state.fire.
import { gl } from "../core/canvas.js";
import { state } from "../core/state.js";
import { chimneyBreast, cm, floor, half } from "../scene/room/space.js";
import { inSight } from "./backdrop.js";
import { program } from "./gl.js";

function hash(n) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}
function noise(x) {
  const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f);
  return hash(i) + (hash(i + 1) - hash(i)) * s;
}
// Slow swells, quick flicker and now and then a gust that makes the fire duck.
function strength(t, seed) {
  const swell = noise(t * .9 + seed), quick = noise(t * 5.3 + seed * 3), flutter = noise(t * 12.7 + seed * 7);
  const gust = Math.max(0, noise(t * .55 + seed * 5) - .72) * 1.4;
  return .50 + .42 * swell + .36 * quick + .20 * flutter - gust;
}
export function updateFire() {
  const both = strength(state.t, 40);
  state.fire = [11, 73].map((seed) => .45 * both + .55 * strength(state.t, seed));
}

const vec = (...v) => `vec3(${v.map((x) => x.toFixed(2))})`;
const sheets = 6;
// Sheets of flame at different depths between the logs, turned towards the viewer.
const flames = program(
  `uniform vec2 fire;
out vec2 at;out float z;flat out float seed;
void main(){
  float i=float(gl_InstanceID);
  vec2 corner=vec2(gl_VertexID&1,gl_VertexID>>1);
  seed=i*17.3;
  float side=(i<5.?i-2.:0.)*7.5,wide=i<5.?14.:27.;
  // In centimetres: x into the chimney, z along the wall.
  vec3 middle=vec3(3.-6.*fract(i*.618)*2.,0.,side);
  vec3 foot=${vec(half - chimneyBreast.depth + 15, floor + 11, chimneyBreast.along)}+middle;
  vec3 away=unview(vec3(0.,-100.,2450.))-foot*${cm.toFixed(1)};
  vec2 across=normalize(vec2(away.z,-away.x));
  at=vec2(corner.x*2.-1.,corner.y);
  float tall=i<5.?50.-1.1*abs(side):40.;
  foot+=at.x*wide*vec3(across.x,0.,across.y);
  foot.y+=corner.y*tall;
  vec3 q=view(foot*${cm.toFixed(1)});
  z=q.z;
  gl_Position=proj(q);
}`,
  inSight + `uniform vec2 fire;
in vec2 at;in float z;flat in float seed;
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f*=f*(3.-2.*f);
  return mix(mix(hash(vec3(i,seed)),hash(vec3(i+vec2(1,0),seed)),f.x),
    mix(hash(vec3(i+vec2(0,1),seed)),hash(vec3(i+1.,seed)),f.x),f.y);
}
void main(){
  if(shell(gl_FragCoord.xy)<1.)discard;
  float h=at.y,power=.5*(fire.x+fire.y);
  // The flame sways more the higher it gets, and hot gas rises through it.
  float x=at.x+(noise(vec2(h*2.3-t*1.9,seed))-.5)*1.1*h+(noise(vec2(h*6.-t*4.6,seed+4.))-.5)*.45*h;
  float tongues=noise(vec2(x*2.6+seed,t*1.5))*.62+noise(vec2(x*5.7-seed,t*2.9))*.38;
  float reach=(1.-x*x)*(.42+.75*tongues)*(.55+.5*power);
  float rising=noise(vec2(x*4.5,h*4.2-t*4.2))*.6+noise(vec2(x*9.5,h*8.5-t*7.3))*.4;
  float heat=reach-h+.42*(rising-.5)*(.35+h);
  float body=smoothstep(.0,.26,heat)*smoothstep(0.,.10,h)*smoothstep(1.,.75,abs(at.x));
  if(body<.004)discard;
  float core=smoothstep(.10,.62,heat+.12*(rising-.5));
  vec3 color=mix(vec3(1.05,.20,.018),vec3(1.35,.62,.10),smoothstep(.0,.45,core));
  color=mix(color,vec3(1.45,1.10,.48),smoothstep(.45,1.,core));
  body*=inSight(gl_FragCoord.xy/screen,z,70.,6.*scale);
  outC=vec4(color*body*(.34+.24*power)*lamps(.85),0.);
}`,
);
// Expects additive blending.
export function drawFlames() {
  gl.bindVertexArray(null);
  flames();
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, sheets);
}

// For the globe's own shaders: light from the fire on something near the table.
export const fireLight = `
uniform vec2 fire;
const vec3 hearth=${vec((half - 40) * cm, (floor + 32) * cm, chimneyBreast.along * cm)};
vec3 fireLight(vec3 p,vec3 N){
  return lamps(.3)*.5*(fire.x+fire.y)*vec3(.62,.27,.085)*max(0.,.15+.85*dot(N,view(normalize(hearth-p))));
}
`;
