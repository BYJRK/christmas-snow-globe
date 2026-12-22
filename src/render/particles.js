import { C, createRandom, hypot, max, S, sqrt, T } from "../core/math.js";
import { state } from "../core/state.js";
import { lights } from "../scene/geometry.js";
import { chimney } from "../scene/index.js";
import { floorHeight } from "../scene/snowfield.js";
import { buffer, program } from "./gl.js";

export const lightBuffer = buffer(lights, [3, 1, 1, 1]);
export const lamp = program(
  `layout(location=0)in vec3 pos;layout(location=1)in float size;layout(location=2)in float phase;layout(location=3)in float style;out float h;flat out int type;
void main(){
type=int(style);h=pulse(phase,type);
vec3 q=view(pos);q.z+=type==2?16.:6.;gl_Position=proj(q);
float k=type==1?1.03+h*.29:type==2?1.65:1.12;
gl_PointSize=size*scale*k/gl_Position.w;
}`,
  `in float h;flat in int type;
void main(){
vec2 p=abs(gl_PointCoord-.5);float d=length(p);
float v=exp(-d*(type==1?8.6:7.))*(1.-smoothstep(.35,.5,d));
if(type==2)v+=1.22*exp(-min(p.x,p.y)*151.-4.2*d);
if(type==1)v+=.62*pow(max(h-.6,0.),2.)*exp(-min(p.x,p.y)*161.-10.*d);
outC=vec4(lamps(.3)*vec3(1.,.51,.106)*h*v*(type==1?.82:.85),0.);
}`,
);
// A drifting plume follows the chimney and uses the building's depth buffer.
export const plumes = [];
for (let i = 0; i < 48; i++) plumes.push(...chimney, i / 48);
export const smokeBuffer = buffer(plumes, [3, 1]);
export const smoke = program(
  `layout(location=0)in vec3 origin;layout(location=1)in float seed;
out float opacity;out float age;
void main(){
float f=fract(t*.154+seed);
float h=f*142.;
vec3 p=origin+vec3(-f*f*46.+(4.+9.*f)*sin(t*1.32-f*7.)+4.*sin(seed*165.),h,12.*sin(5.*f-.7*t)*f);
vec3 q=view(p);gl_Position=proj(q);gl_PointSize=(22.+66.*f+6.*sin(seed*144.))*scale/gl_Position.w;
opacity=.068*(1.-smoothstep(.14,1.,f))*smoothstep(.0,.1,f);age=f;
}`,
  `in float opacity;in float age;
void main(){
vec2 q=gl_PointCoord-.5;
float d=length(q);
float k=exp(-11.*d*d)*(1.-smoothstep(.31,.5,d));
outC=vec4(vec3(.82,.83,.88)*(1.+.2*day),opacity*k*(1.+.1*day));
}`,
);

export const snowPoints = program(
  `layout(location=0)in vec3 pos;layout(location=1)in float size;
out float alpha,blur,spin;
void main(){
  vec3 q=view(pos);
  gl_Position=proj(q);
  blur=smoothstep(155.,380.,q.z);
  spin=t*(.8+fract(size*15.))+size*68.;
  gl_PointSize=scale*size*(1.18+q.z*.0019+2.35*blur);
  alpha=(.52+.45*size*.21)*(.88+.12*sin(spin*1.5))*(1.-.48*blur);
}`,
  `in float alpha,blur,spin;
void main(){
  vec2 q=gl_PointCoord-.5;
  float d=length(q);
  float arms=pow(.5+.5*cos(atan(q.y,q.x)*6.+spin),5.);
  float star=1.-smoothstep(.09,.26+arms*.22,d);
  float s=mix(star,exp(-17.*d*d),blur);
  outC=vec4(vec3(.91,.965,1.)*(1.+.5*day),s*alpha);
}`,
);
const flakes = 1490, r = createRandom(133841207);
export const snowData = new Float32Array(flakes * 4), snowBuffer = buffer(snowData, [3, 1]);
const resting = new Float32Array(flakes);
function reset(i, init) {
  const a = r() * T, d = sqrt(r()) * 368, h = sqrt(394 ** 2 - d * d), x = d * C(a), z = d * S(a);
  const low = max(-h, floorHeight(x, z) + 2);
  snowData.set([x, init ? h - r() * (h - low) : h, z, .95 + 3.32 * r() ** 1.8], i);
  resting[i / 4] = 0;
}
for (let i = 0; i < snowData.length; i += 4) reset(i, true);
export function update(dt) {
  const p = snowData, { t, shake } = state;
  for (let i = 0; i < p.length; i += 4) {
    const k = i / 4, x = p[i], z = p[i + 2], y = p[i + 1];
    if (resting[k] > 0 && shake < .055) {
      resting[k] -= dt;
      if (resting[k] <= 0) reset(i, false);
      continue;
    }
    resting[k] = 0;
    const a = dt * shake * (.4 + i % 9 * .16);
    const wind = 5.4 * S(t * .66 + y * .013) + 3.8 * C(t * 1.1 + z * .03);
    p[i] = x * C(a) + z * S(a) + dt * (wind + (6 + shake * 69) * S(i + t));
    p[i + 2] = z * C(a) - x * S(a) + dt * 7 * C(i + t);
    p[i + 1] += dt * (shake * (174 + i % 241) - 10 - p[i + 3] * 9);
    const d = hypot(p[i], p[i + 1], p[i + 2]);
    if (d > 397 || p[i + 1] < -228) {
      if (shake > .14 && p[i + 1] > 0) {
        for (let j = 0; j < 3; j++) p[i + j] *= 390 / d;
      } else reset(i, false);
    } else if (p[i + 1] <= y) {
      const surface = floorHeight(p[i], p[i + 2]) + 1;
      if (surface >= p[i + 1] && surface < y + 3) {
        p[i + 1] = surface;
        resting[k] = .35 + 1.55 * r();
      }
    }
  }
}
