// Lights the living room once at startup. The results are stored as pictures of the room seen from the
// middle of the globe: night, day and the glow of the fire. backdrop.js draws the room's real
// geometry every time the view changes and only takes its colours from here. Alpha stores the distance,
// which tells whether a point could be seen from the middle; the others use colours stored per vertex.
import { canvas, gl } from "../core/canvas.js";
import { C, PI, S } from "../core/math.js";
import { state } from "../core/state.js";
import { daylight, firelight, lamplight } from "../scene/room/lighting.js";
import { cm, floor } from "../scene/room/space.js";
import garden from "./garden.glsl?raw";
import { plane, program, texSettings } from "./gl.js";
import { roomMesh } from "./mesh.js";
import room from "./room.glsl?raw";

const small = matchMedia("(pointer: coarse)").matches || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 8192;
const width = small ? 4096 : 6144, low = -1.15, high = .96;
const height = Math.round(width * (high - low) / (2 * PI) / 8) * 8;
// Firelight is soft, so its pictures are half the size.
const pictures = [
  { unit: 6, width, height, lights: [lamplight, daylight] },
  { unit: 8, width: width / 2, height: height / 2, lights: firelight },
];
const parts = [lamplight, daylight, ...firelight];

const shadowSize = small ? 512 : 768, near = 4, far = 1300;
const most = Math.max(...parts.map((lights) => lights.length));
// The picture is drawn in slices, then bent into the panorama.
const slices = 8, reach = Math.tan(PI / slices) + .02;
const bottom = Math.tan(low - .01) / C(PI / slices), top = Math.tan(high + .01) / C(PI / slices);
const litWidth = 2048;

const glsl = (x) => x < 0 ? `(${x.toFixed(6)})` : x.toFixed(6);
const toRoom = `(pos/${glsl(cm)}+vec3(0.,${glsl(-floor)},0.))`;
const attributes = `layout(location=0)in vec3 pos;layout(location=1)in vec3 normal;layout(location=2)in vec3 col;
layout(location=3)in float mat;
out vec3 q,n,base;flat out int k;
`;
const sliceVertex = attributes + `uniform vec4 slice;
invariant gl_Position;
void main(){
  q=${toRoom};n=normal;base=col;k=int(mat);
  vec3 v=q-vec3(0.,${glsl(-floor)},0.);
  float z=dot(v,vec3(slice.x,0.,slice.y)),x=dot(v,vec3(-slice.y,0.,slice.x));
  gl_Position=vec4(x/${glsl(reach)},(v.y-slice.z*z)/slice.w,z*1.0168-30.25,z);
}`;
// One pixel for each vertex.
const spotVertex = attributes + `uniform vec2 size;
void main(){
  q=${toRoom};n=normal;base=col;k=int(mat);
  gl_Position=vec4((vec2(gl_VertexID%${litWidth},gl_VertexID/${litWidth})+.5)/size*2.-1.,0.,1.);
  gl_PointSize=1.;
}`;

// The same materials and lights, for whole surfaces or for single vertices.
function painter(vertex, spots) {
  const constants = [
    ["3*LIGHTS", 3 * most],
    ["LIGHTS", most],
    ["NEAR", glsl(near)],
    ["FAR", glsl(far)],
    ["SPOTS", spots],
  ];
  const code = constants.reduce((code, [name, value]) => code.replaceAll(name, value), room);
  return program(vertex, code.replace("uniform highp", garden + "uniform highp"));
}
const surfaces = painter(sliceVertex, false), spots = painter(spotVertex, true);
const depthOnly = program(sliceVertex, `void main(){outC=vec4(0.);}`);
const cast = program(
  `layout(location=0)in vec3 pos;uniform vec4 at,aim;
void main(){
vec3 v=${toRoom}-at.xyz;
vec3 right=normalize(cross(aim.xyz,abs(aim.y)>.9?vec3(0,0,1):vec3(0,1,0))),up=cross(right,aim.xyz);
float z=dot(v,aim.xyz);
gl_Position=vec4(dot(v,right)/aim.w,dot(v,up)/aim.w,(z*${glsl(far + near)}-${glsl(2 * far * near)})/${glsl(far - near)},z);
}`,
  `void main(){outC=vec4(1.);}`,
);
const bend = program(
  plane,
  `in vec2 u;uniform sampler2D strip;uniform float middle,level;
void main(){
vec2 at=vec2(u.x*${glsl(PI)},mix(${glsl(low)},${glsl(high)},u.y*.5+.5));
float x=at.x-middle;
vec2 s=vec2(-tan(x)/${glsl(reach)}*.5+.5,(tan(at.y)/cos(x)-${glsl(bottom)})/${glsl(top - bottom)});
outC=textureLod(strip,s,level);
}`,
);

export async function bakeRoom() {
  const { day } = state, temporary = [];
  const make = (create, remove) => {
    const x = create.call(gl);
    temporary.push(() => remove.call(gl, x));
    return x;
  };
  const texture = () => make(gl.createTexture, gl.deleteTexture);
  const framebuffer = () => make(gl.createFramebuffer, gl.deleteFramebuffer);
  // Pausing keeps the page responsive and the draws short enough for slow GPUs.
  const pause = () => {
    gl.flush();
    return new Promise((resolve) => setTimeout(resolve));
  };
  const array = gl.TEXTURE_2D_ARRAY;
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);

  // Shadow maps, one for each light.
  const shadows = texture(), all = parts.flat();
  gl.activeTexture(gl.TEXTURE14);
  gl.bindTexture(array, shadows);
  gl.texStorage3D(array, 1, gl.DEPTH_COMPONENT24, shadowSize, shadowSize, all.length);
  gl.texParameteri(array, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(array, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(array, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(array, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(array, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  const at = cast.uniform("at"), aim = cast.uniform("aim");
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer());
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.viewport(0, 0, shadowSize, shadowSize);
  roomMesh.bind();
  cast();
  for (const [i, light] of all.entries()) {
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, shadows, 0, i);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(at, ...light.at, 0);
    gl.uniform4f(aim, ...light.aim, light.spread);
    roomMesh.drawShadows();
    if (i % 12 === 11) await pause();
  }

  const packed = parts.map((lights) => {
    const data = new Float32Array(12 * most).fill(-1);
    lights.forEach((light, i) => {
      const { at, aim, color, spread, flat, sun } = light;
      data.set([...at, sun ? 2 : flat, ...aim, spread, ...color, all.indexOf(light)], 12 * i);
    });
    return data;
  });
  function paint(program, i) {
    state.day = i === 1 ? 1 : 0;
    program();
    state.day = day;
    gl.uniform4fv(program.uniform("lights"), packed[i]);
    gl.uniform1i(program.uniform("roomShadow"), 14);
    gl.uniform1i(program.uniform("part"), i);
  }

  // Colours for each vertex.
  const size = spots.uniform("size");
  const litHeight = Math.ceil(roomMesh.vertexCount / litWidth), lit = gl.createTexture();
  gl.activeTexture(gl.TEXTURE9);
  gl.bindTexture(array, lit);
  gl.texStorage3D(array, 1, gl.RGBA8, litWidth, litHeight, parts.length);
  gl.texParameteri(array, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(array, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer());
  gl.viewport(0, 0, litWidth, litHeight);
  gl.disable(gl.DEPTH_TEST);
  for (const i of parts.keys()) {
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, lit, 0, i);
    paint(spots, i);
    gl.uniform2f(size, litWidth, litHeight);
    gl.drawArrays(gl.POINTS, 0, roomMesh.vertexCount);
    await pause();
  }

  // Slices of the picture, antialiased. All parts share one depth buffer.
  const density = width / (2 * PI) * (small ? 1.1 : 1.35), rows = 3;
  const w = Math.ceil(2 * reach * density), h = Math.ceil((top - bottom) * density / rows);
  const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
  const tile = framebuffer(), resolved = framebuffer();
  for (const [format, attachment] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) {
    const buffer = make(gl.createRenderbuffer, gl.deleteRenderbuffer);
    gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, tile);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, attachment, gl.RENDERBUFFER, buffer);
  }
  const flat = make(gl.createRenderbuffer, gl.deleteRenderbuffer);
  gl.bindRenderbuffer(gl.RENDERBUFFER, flat);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, w, h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, resolved);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, flat);
  for (const i of parts.keys()) {
    gl.activeTexture(gl.TEXTURE10 + i);
    gl.bindTexture(gl.TEXTURE_2D, texture());
    gl.texStorage2D(gl.TEXTURE_2D, 4, gl.RGBA8, w, h * rows);
    texSettings();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }
  const [paintSlice, depthSlice] = [surfaces, depthOnly].map((p) => p.uniform("slice"));

  for (const picture of pictures) {
    picture.texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + picture.unit);
    gl.bindTexture(array, picture.texture);
    gl.texStorage3D(array, 9, gl.RGBA8, picture.width, picture.height, 2);
    gl.texParameteri(array, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(array, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(array, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(array, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  const bent = framebuffer(), [strip, middle, level] = ["strip", "middle", "level"].map(bend.uniform);

  for (let i = 0; i < slices; i++) {
    const a = (i + .5) * 2 * PI / slices - PI, tall = (top - bottom) / rows;
    for (let row = 0; row < rows; row++) {
      const slice = [S(a), C(a), bottom + tall * (row + .5), tall / 2];
      gl.bindFramebuffer(gl.FRAMEBUFFER, tile);
      gl.viewport(0, 0, w, h);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.colorMask(false, false, false, false);
      roomMesh.bind();
      depthOnly();
      gl.uniform4f(depthSlice, ...slice);
      roomMesh.draw();
      gl.colorMask(true, true, true, true);
      gl.depthFunc(gl.EQUAL);
      gl.depthMask(false);
      for (const part of parts.keys()) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, tile);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        paint(surfaces, part);
        gl.uniform4f(paintSlice, ...slice);
        roomMesh.draw();
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, tile);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, resolved);
        gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, resolved);
        gl.activeTexture(gl.TEXTURE10 + part);
        gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, row * h, 0, 0, w, h);
      }
      await pause();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, bent);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
    gl.enable(gl.SCISSOR_TEST);
    bend();
    gl.uniform1f(middle, a);
    for (const part of parts.keys()) {
      const { texture, width, height } = pictures[part >> 1];
      gl.activeTexture(gl.TEXTURE10 + part);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, texture, 0, part & 1);
      gl.viewport(0, 0, width, height);
      gl.scissor(i * width / slices, 0, width / slices, height);
      gl.uniform1i(strip, 10 + part);
      gl.uniform1f(level, .4 + (part >> 1));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.SCISSOR_TEST);
    await pause();
  }
  for (const { unit } of pictures) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.generateMipmap(array);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.depthFunc(gl.LESS);
  gl.depthMask(true);
  temporary.forEach((remove) => remove());
  gl.viewport(0, 0, canvas.width, canvas.height);
}

// Everything the shaders need to look things up in the pictures.
export const pictureWidth = width;
export const roomPictures = `
uniform highp sampler2DArray roomTex,fireTex;
uniform vec2 fire;
vec2 roomAt(vec3 h){
  return vec2(atan(h.x,h.z)/6.2831853+.5,(atan(h.y,length(h.xz))-${glsl(low)})/${glsl(high - low)});
}
`;
const wall = glsl(260 * cm), tall = glsl(120 * cm);
// A soft reflection of the room: what a ray from `o` towards `d` meets.
export const roomView = roomPictures + `
vec3 room(vec3 o,vec3 d,float blur){
  vec3 side=(vec3(${wall},${tall},${wall})-sign(d)*(o-vec3(0.,${glsl((floor + 120) * cm)},0.)))/(abs(d)+1e-5);
  vec2 uv=roomAt(o+d*min(side.x,min(side.y,side.z)));
  float level=blur+${glsl(Math.log2(width / 1536))};
  vec3 c=mix(textureLod(roomTex,vec3(uv,0.),level).rgb,textureLod(roomTex,vec3(uv,1.),level).rgb,day);
  vec3 l=textureLod(fireTex,vec3(uv,0.),level-1.).rgb,r=textureLod(fireTex,vec3(uv,1.),level-1.).rgb;
  vec3 v=vec3(${glsl(236 * cm)},${glsl((floor + 32) * cm)},${glsl(-20 * cm)})-o;
  float away=length(cross(d,v))/${glsl(30 * cm)};
  float flames=exp(-away*away)*step(0.,dot(d,v));
  return 2.*c*c+lamps(.4)*(2.*(fire.x*l*l+fire.y*r*r)+(fire.x+fire.y)*flames*vec3(.75,.33,.08));
}
`;
