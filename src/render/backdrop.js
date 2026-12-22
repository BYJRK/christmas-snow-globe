// Draws the living room behind the globe. The geometry is real, so straight lines stay straight from
// every angle; the light on it was worked out at startup by room.js. The result is thrown out of
// focus and kept until the view changes. The fire has pictures of its own and can flicker for free.
import { canvas, gl } from "../core/canvas.js";
import { state } from "../core/state.js";
import { cm, floor } from "../scene/room/space.js";
import garden from "./garden.glsl?raw";
import { plane, program, texSettings } from "./gl.js";
import { roomMesh } from "./mesh.js";
import { pictureWidth, roomPictures } from "./room.js";

const outputs = [0, 1, 2].map((i) => `layout(location=${i})out vec4 out${i};\n`).join("");
const surfaces = program(
  `layout(location=0)in vec3 pos;layout(location=1)in vec3 normal;layout(location=2)in vec3 col;
layout(location=3)in float mat;
uniform highp sampler2DArray litTex;
out vec3 p,n,base,litNight,litDay,litLeft,litRight;flat out int k;
vec3 lit(int part){return texelFetch(litTex,ivec3(gl_VertexID%2048,gl_VertexID/2048,part),0).rgb;}
void main(){
  p=pos;n=normal;base=col;k=int(mat);
  litNight=lit(0);litDay=lit(1);litLeft=lit(2);litRight=lit(3);
  gl_Position=proj(view(pos));
}`,
  roomPictures + garden + `
in vec3 p,n,base,litNight,litDay,litLeft,litRight;flat in int k;
void main(){
  if(k>=25&&k<=27){
    vec3 q=p/${cm.toFixed(1)}-vec3(0.,${floor.toFixed(1)},0.);
    out0=vec4(sqrt(garden(q,normalize(n),base,k)*.5),1.);
    out1=out2=vec4(0.,0.,0.,1.);
    return;
  }
  vec2 uv=roomAt(p);
  // Texels of the picture per pixel here.
  float level=max(0.,log2(${(pictureWidth / 6.2831853).toFixed(1)}/(2450.*scale)));
  vec4 night=textureLod(roomTex,vec3(uv,0.),level);
  float hidden=abs(length(p)/${cm.toFixed(1)}-500.*night.a),slack=k==8?9.:4.;
  float seen=(1.-smoothstep(slack,2.2*slack,hidden))*step(.002,uv.y)*step(uv.y,.998);
  vec3 bright=textureLod(roomTex,vec3(uv,1.),level).rgb;
  out0=vec4(mix(mix(litNight,litDay,day),mix(night.rgb,bright,day),seen),1.);
  out1=vec4(mix(litLeft,textureLod(fireTex,vec3(uv,0.),level).rgb,seen),1.);
  out2=vec4(mix(litRight,textureLod(fireTex,vec3(uv,1.),level).rgb,seen),1.);
}`,
  outputs,
);

const pictures = `uniform sampler2D roomBase,roomLeft,roomRight;\n`;
// The size of the blur, in pixels of the canvas.
const blurSize = "8.8*scale";
const defocus = program(
  plane,
  pictures + `in vec2 u;
void add(sampler2D tex,vec2 at,float level,inout vec4 sum){
  vec3 c=textureLod(tex,at,level).rgb;
  c*=c;
  // Bright spots stay bright when blurred.
  sum+=vec4(c,1.)*(1.+1.5*dot(c,vec3(.6)));
}
void main(){
  vec2 at=u*.5+.5;
  float size=${blurSize},level=max(0.,log2(size*.16));
  vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);
  for(int i=0;i<28;i++){
    float turn=2.39996*float(i),r=size*sqrt((float(i)+.5)/28.);
    vec2 v=at+r*vec2(cos(turn),sin(turn))/screen;
    add(roomBase,v,level,a);add(roomLeft,v,level,b);add(roomRight,v,level,c);
  }
  out0=vec4(sqrt(a.rgb/a.a),1.);out1=vec4(sqrt(b.rgb/b.a),1.);out2=vec4(sqrt(c.rgb/c.a),1.);
}`,
  outputs,
);

// For the sky shader: the finished backdrop at a point of the screen.
export const backdropView = pictures + `uniform vec2 fire;
vec3 backdrop(vec2 uv){
  vec3 c=texture(roomBase,uv).rgb,l=texture(roomLeft,uv).rgb,r=texture(roomRight,uv).rgb;
  return 2.*(c*c+lamps(.4)*(fire.x*l*l+fire.y*r*r));
}
`;
// For things in the room that are drawn afterwards: how much of a disc around the screen point is not
// hidden by furniture, for something at view depth z.
export const inSight = `
uniform highp sampler2D roomDepth;
float inSight(vec2 uv,float z,float slack,float radius){
  float sum=0.;
  for(int i=0;i<7;i++){
    float a=2.39996*float(i);
    vec2 at=uv+radius*sqrt(float(i)/7.)*vec2(cos(a),sin(a))/screen;
    float d=textureLod(roomDepth,at,0.).r*2.-1.;
    sum+=smoothstep(-slack,-.5*slack,z+3200.*d/(1.-1.30612245*d));
  }
  return sum/7.;
}
`;

const colors = [0, 1, 2], attachments = colors.map((i) => gl.COLOR_ATTACHMENT0 + i);
const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
const drawn = gl.createFramebuffer(), sharp = gl.createFramebuffer(), soft = gl.createFramebuffer();
const buffers = [...attachments, gl.DEPTH_ATTACHMENT].map(() => gl.createRenderbuffer());
let sharpTextures = [], softTextures = [], depth, width, height, last = "";

function resize(w, h) {
  width = w;
  height = h;
  [...sharpTextures, ...softTextures, depth].forEach((tex) => tex && gl.deleteTexture(tex));
  gl.activeTexture(gl.TEXTURE10);
  function texture(format, levels, attachment) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, levels, format, w, h);
    texSettings();
    gl.framebufferTexture2D(gl.FRAMEBUFFER, attachment, gl.TEXTURE_2D, tex, 0);
    return tex;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, soft);
  softTextures = attachments.map((attachment) => texture(gl.RGBA8, 1, attachment));
  gl.drawBuffers(attachments);
  gl.bindFramebuffer(gl.FRAMEBUFFER, sharp);
  sharpTextures = attachments.map((attachment) => {
    const tex = texture(gl.RGBA8, Math.min(4, 1 + Math.floor(Math.log2(Math.max(w, h)))), attachment);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return tex;
  });
  depth = texture(gl.DEPTH_COMPONENT24, 1, gl.DEPTH_ATTACHMENT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, drawn);
  [...attachments, gl.DEPTH_ATTACHMENT].forEach((attachment, i) => {
    gl.bindRenderbuffer(gl.RENDERBUFFER, buffers[i]);
    const format = i < 3 ? gl.RGBA8 : gl.DEPTH_COMPONENT24;
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, attachment, gl.RENDERBUFFER, buffers[i]);
  });
  gl.drawBuffers(attachments);
}
function bind(textures) {
  textures.forEach((tex, i) => {
    gl.activeTexture(gl.TEXTURE10 + i);
    gl.bindTexture(gl.TEXTURE_2D, tex);
  });
}

export function updateBackdrop() {
  const { yaw, tilt, scale, day } = state;
  const key = [canvas.width, canvas.height, yaw, tilt, scale, day].join("/");
  if (key === last) return;
  last = key;
  // Half the canvas's resolution is plenty for something out of focus.
  const w = canvas.width + 1 >> 1, h = canvas.height + 1 >> 1;
  if (w !== width || h !== height) resize(w, h);
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.viewport(0, 0, w, h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, drawn);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  roomMesh.bind();
  surfaces();
  roomMesh.drawVisible();

  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, drawn);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, sharp);
  for (const i of colors) {
    gl.readBuffer(attachments[i]);
    gl.drawBuffers(attachments.map((attachment, j) => i === j ? attachment : gl.NONE));
    const mask = i ? gl.COLOR_BUFFER_BIT : gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT;
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, mask, gl.NEAREST);
  }
  bind(sharpTextures);
  for (const i of colors) {
    gl.activeTexture(gl.TEXTURE10 + i);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, soft);
  gl.disable(gl.DEPTH_TEST);
  gl.bindVertexArray(null);
  defocus();
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  bind([...softTextures, depth]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
