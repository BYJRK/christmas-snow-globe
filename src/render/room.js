// The living room is a full 3D scene, but it is far away and never changes. So it is lit and drawn once
// at startup into two panoramas, night and day, seen from the middle of the globe. Alpha stores the
// distance, which lets the view shift correctly as the camera moves around the table.
import { canvas, gl } from "../core/canvas.js";
import { C, PI, S } from "../core/math.js";
import { state } from "../core/state.js";
import { daylight, lamplight } from "../scene/room/lighting.js";
import { cm, floor } from "../scene/room/space.js";
import { plane, program, texSettings } from "./gl.js";
import { roomMesh } from "./mesh.js";
import room from "./room.glsl?raw";

const small = matchMedia("(pointer: coarse)").matches || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 8192;
const width = small ? 4096 : 6144, low = -.87, high = .96;
const height = Math.round(width * (high - low) / (2 * PI) / 8) * 8;
const farthest = 500 * cm;

// Shadow maps, one for each light.
const shadowSize = small ? 512 : 768, near = 4, far = 1300;
const most = Math.max(daylight.length, lamplight.length);
// The picture is drawn in slices, then bent into the panorama and thrown slightly out of focus.
const slices = 8, reach = Math.tan(PI / slices) + .02, focus = .0036;
const bottom = Math.tan(low - .01) / C(PI / slices), top = Math.tan(high + .01) / C(PI / slices);

const glsl = (x) => x < 0 ? `(${x.toFixed(6)})` : x.toFixed(6);
const toRoom = `(pos/${glsl(cm)}+vec3(0.,${glsl(-floor)},0.))`;
const vertex = `layout(location=0)in vec3 pos;layout(location=1)in vec3 normal;layout(location=2)in vec3 col;
layout(location=3)in float mat;
uniform vec4 slice;
out vec3 q,n,base;flat out int k;
invariant gl_Position;
void main(){
  q=${toRoom};n=normal;base=col;k=int(mat);
  vec3 v=q-vec3(0.,${glsl(-floor)},0.);
  float z=dot(v,vec3(slice.x,0.,slice.y)),x=dot(v,vec3(-slice.y,0.,slice.x));
  gl_Position=vec4(x/${glsl(reach)},(v.y-slice.z*z)/slice.w,z*1.0168-30.25,z);
}`;

export async function bakeRoom() {
  const { day } = state, drawn = [];
  const make = (create, remove) => {
    const x = create.call(gl);
    drawn.push(() => remove.call(gl, x));
    return x;
  };
  const texture = () => make(gl.createTexture, gl.deleteTexture);
  const framebuffer = () => make(gl.createFramebuffer, gl.deleteFramebuffer);
  // Pausing keeps the page responsive and the draws short enough for slow GPUs.
  const pause = () => {
    gl.flush();
    return new Promise((resolve) => setTimeout(resolve));
  };
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);

  // Shadows.
  const shadows = texture(), array = gl.TEXTURE_2D_ARRAY, all = [...lamplight, ...daylight];
  gl.activeTexture(gl.TEXTURE8);
  gl.bindTexture(array, shadows);
  gl.texStorage3D(array, 1, gl.DEPTH_COMPONENT24, shadowSize, shadowSize, all.length);
  gl.texParameteri(array, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(array, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(array, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(array, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(array, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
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
  const shadowTarget = framebuffer(), at = cast.uniform("at"), aim = cast.uniform("aim");
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowTarget);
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

  // Slices of the picture, antialiased. Night and day share one depth buffer.
  const density = width / (2 * PI) * (small ? 1.1 : 1.35), rows = 2;
  const w = Math.ceil(2 * reach * density), h = Math.ceil((top - bottom) * density / rows);
  const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
  const tile = framebuffer(), resolved = framebuffer(), flat = texture();
  for (const [format, attachment] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) {
    const buffer = make(gl.createRenderbuffer, gl.deleteRenderbuffer);
    gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, tile);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, attachment, gl.RENDERBUFFER, buffer);
  }
  gl.activeTexture(gl.TEXTURE9);
  gl.bindTexture(gl.TEXTURE_2D, flat);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, resolved);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, flat, 0);
  for (const layer of [0, 1]) {
    gl.activeTexture(gl.TEXTURE9 + layer);
    gl.bindTexture(gl.TEXTURE_2D, texture());
    gl.texStorage2D(gl.TEXTURE_2D, 4, gl.RGBA8, w, h * rows);
    texSettings();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }

  const constants = [["3*LIGHTS", 3 * most], ["LIGHTS", most], ["NEAR", glsl(near)], ["FAR", glsl(far)]];
  const paint = program(vertex, constants.reduce((code, [name, value]) => code.replaceAll(name, value), room));
  const depthOnly = program(vertex, `void main(){outC=vec4(0.);}`);
  const [paintSlice, depthSlice] = [paint, depthOnly].map((p) => p.uniform("slice"));
  const list = paint.uniform("lights"), shadowUnit = paint.uniform("roomShadow");
  const packed = [lamplight, daylight].map((lights, day) => {
    const data = new Float32Array(12 * most).fill(-1), first = day ? lamplight.length : 0;
    lights.forEach(({ at, aim, color, spread, flat, sun }, i) =>
      data.set([...at, sun ? 2 : flat, ...aim, spread, ...color, first + i], 12 * i)
    );
    return data;
  });

  // The panorama.
  const picture = gl.createTexture(), levels = 9;
  gl.activeTexture(gl.TEXTURE6);
  gl.bindTexture(array, picture);
  gl.texStorage3D(array, levels, gl.RGBA8, width, height, 2);
  gl.texParameteri(array, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(array, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(array, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(array, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const bend = program(
    plane,
    `in vec2 u;uniform sampler2D strip;uniform float middle;
void main(){
  vec2 at=vec2(u.x*${glsl(PI)},mix(${glsl(low)},${glsl(high)},u.y*.5+.5));
  vec4 sum=vec4(0.);
  for(int i=0;i<44;i++){
    float turn=2.39996*float(i),r=${glsl(focus)}*sqrt((float(i)+.5)/44.);
    vec2 v=at+r*vec2(cos(turn)/cos(at.y),sin(turn));
    float x=v.x-middle;
    vec2 s=vec2(-tan(x)/${glsl(reach)}*.5+.5,(tan(v.y)/cos(x)-${glsl(bottom)})/${glsl(top - bottom)});
    vec4 c=textureLod(strip,s,.4);
    // Bright spots stay bright when blurred.
    float weight=1.+1.5*dot(c.rgb*c.rgb,vec3(.6));
    sum+=vec4(c.rgb*c.rgb,1.)*weight;
    if(i==0)outC.a=c.a;
  }
  outC=vec4(sqrt(sum.rgb/sum.a)+(hash(vec3(gl_FragCoord.xy,2.))-.5)/255.,outC.a);
}`,
  );
  const bent = framebuffer(), strip = bend.uniform("strip"), middle = bend.uniform("middle");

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
      for (const layer of [0, 1]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, tile);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        state.day = layer;
        paint();
        gl.uniform4f(paintSlice, ...slice);
        gl.uniform4fv(list, packed[layer]);
        gl.uniform1i(shadowUnit, 8);
        roomMesh.draw();
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, tile);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, resolved);
        gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, resolved);
        gl.activeTexture(gl.TEXTURE9 + layer);
        gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, row * h, 0, 0, w, h);
      }
      state.day = day;
      await pause();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, bent);
    gl.viewport(0, 0, width, height);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(i * width / slices, 0, width / slices, height);
    bend();
    gl.uniform1f(middle, a);
    for (const layer of [0, 1]) {
      gl.activeTexture(gl.TEXTURE9 + layer);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, picture, 0, layer);
      gl.uniform1i(strip, 9 + layer);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.SCISSOR_TEST);
    await pause();
  }
  gl.activeTexture(gl.TEXTURE6);
  gl.generateMipmap(array);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.depthFunc(gl.LESS);
  gl.depthMask(true);
  drawn.forEach((remove) => remove());
  roomMesh.free();
  gl.viewport(0, 0, canvas.width, canvas.height);
}

// For shaders that look into the room: what a ray from `o` towards `d` meets.
export const roomView = `
uniform highp sampler2DArray roomTex;
vec2 roomAt(vec3 h){
  return vec2(atan(h.x,h.z)/6.2831853+.5,(atan(h.y,length(h.xz))-${glsl(low)})/${glsl(high - low)});
}
float roomDistance(vec3 h,float blur){return textureLod(roomTex,vec3(roomAt(h),0.),blur).a*${glsl(farthest)};}
vec3 room(vec3 o,vec3 d,float blur){
  vec3 middle=vec3(0.,${glsl((floor + 120) * cm)},0.),size=vec3(${glsl(260 * cm)},${glsl(120 * cm)},${glsl(260 * cm)});
  vec3 side=(size-sign(d)*(o-middle))/(abs(d)+1e-5);
  vec3 h=o+d*min(side.x,min(side.y,side.z));
  if(blur==0.){
    // Walk towards the stored distance, smoothed so that outlines do not tear.
    float b=dot(o,d),c=dot(o,o);
    for(int i=0;i<4;i++){
      float r=roomDistance(h,6.5);
      h=o+d*(sqrt(max(0.,b*b-c+r*r))-b);
    }
  }
  vec2 uv=roomAt(h);
  float level=blur==0.?0.:blur+${glsl(Math.log2(width / 1536))};
  vec3 c=mix(textureLod(roomTex,vec3(uv,0.),level).rgb,textureLod(roomTex,vec3(uv,1.),level).rgb,day);
  return 2.*c*c;
}
`;
