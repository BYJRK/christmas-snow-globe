const header = `#version 300 es
precision highp float;
uniform float a,t,tilt;uniform int mirrorPass;uniform vec2 screen;uniform float scale;
vec4 sun(vec3 p){vec3 L=normalize(vec3(-.52,.91,.55)),X=normalize(cross(vec3(0,1,0),L)),Y=cross(L,X);return vec4(dot(X,p)/920.,dot(Y,p)/920.,-dot(L,p)/1500.,1.);}
vec3 view(vec3 p){
vec3 q=vec3(p.x*cos(a)+p.z*sin(a),p.y,p.z*cos(a)-p.x*sin(a));
return vec3(q.x,q.y*cos(tilt)-q.z*sin(tilt),q.z*cos(tilt)+q.y*sin(tilt));}
vec4 proj(vec3 q){float w=1.-q.z/2450.;return vec4((q.xy+vec2(0.,100.))*scale*2./screen,-q.z/3200.,w);}
float pulse(float phase,int type){
float flicker=.5+.5*sin(phase*7.2+t*(1.9+.42*cos(phase*11.))+1.2*sin(phase+t*1.3));
if(type==1)return .09+.22*flicker+1.28*pow(flicker,4.);
if(type==2)return .81+.33*sin(2.4*t)+.25*pow(.5+.5*sin(4.8*t),6.);
if(type==3)return .83+.08*sin(2.71*t)+.07*sin(t*5.38)+.035*sin(t*8.7);
return .47+.43*flicker;
}
float shell(vec2 pixel){
vec3 ray=normalize(vec3((pixel-.5*screen)/scale,-2450.));
return length(cross(ray,vec3(0.,-100.,2450.)))/409.;
}
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
`;
const startYaw = .39, startTilt = .135;
let reflecting = false, yaw = startYaw, tilt = startTilt, t = 0;
function program(v, f) {
  let p = gl.createProgram();
  for (let [k, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, "out vec4 outC;\n" + f]]) {
    let h = gl.createShader(k);
    gl.shaderSource(h, header + src);
    gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h));
    gl.attachShader(p, h);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  let u = [
    "a",
    "tilt",
    "t",
    "screen",
    "scale",
    "shadowTex",
    "sceneTex",
    "zTex",
    "mirrorTex",
    "mirrorPass",
  ].map((n) => gl.getUniformLocation(p, n));
  return () => {
    gl.useProgram(p);
    gl.uniform1f(u[0], yaw);
    gl.uniform1f(u[1], tilt);
    gl.uniform1f(u[2], t);
    gl.uniform2f(u[3], canvas.width, canvas.height);
    gl.uniform1f(u[4], scale);
    gl.uniform1i(u[5], 1);
    gl.uniform1i(u[6], 0);
    gl.uniform1i(u[7], 2);
    gl.uniform1i(u[8], 3);
    gl.uniform1i(u[9], reflecting ? 1 : 0);
  };
}
function buffer(arr, sizes) {
  let vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  let b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    arr instanceof Float32Array ? arr : new Float32Array(arr),
    gl.STATIC_DRAW,
  );
  let stride = sizes.reduce((a, b) => a + b), offset = 0;
  sizes.forEach((n, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, offset * 4);
    offset += n;
  });
  return (update) => {
    gl.bindVertexArray(vao);
    if (update) {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, update);
    }
  };
}
let mesh = buffer(data.subarray(0, cursor), [3, 3, 3, 1]), count = ic;
if (cursor > data.length || ic > indices.length) throw Error("geometry capacity");
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices.subarray(0, ic), gl.STATIC_DRAW);
indices = data = null;
let geom = program(
  `
layout(location=0)in vec3 pos;layout(location=1)in vec3 normal;layout(location=2)in vec3 col;layout(location=3)in float mat;
out vec3 p,n,base;flat out int k;
void main(){p=pos;n=view(normal);base=col;k=int(mat);vec3 q=pos;if(mirrorPass==1)q.y=-1000.-q.y;gl_Position=proj(view(q));}`,
  `
in vec3 p,n,base;flat in int k;
uniform highp sampler2DShadow shadowTex;uniform sampler2D mirrorTex;
float visibility(vec3 p){
vec3 d=sun(p).xyz*.5+.5;float v=0.;
for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)v+=texture(shadowTex,d+vec3(vec2(i,j)/1700.,-.00068));
return v/9.;}
float ao(vec2 x,vec2 o,float radius){return smoothstep(radius*.52,radius*1.38,length(x-o));}
void main(){
vec3 N=normalize(n),V=vec3(0,0,1),L=view(normalize(vec3(-.52,.91,.55)));
float alpha=1.;float vis=visibility(p),l=max(dot(N,L),0.)*(.14+.86*vis),rim=pow(1.-abs(N.z),3.);
float noise=hash(floor(p*1.8));
vec3 light=vec3(.24,.29,.4)+vec3(.81,.72,.57)*l+vec3(.19,.26,.39)*max(0.,N.y)+.12*rim;
vec3 color=base*light;
vec3 q=p-vec3(-104.,-217.,-17.);vec2 house=mat2(.978,-.208,.208,.978)*q.xz;
float heat=exp(-length(vec3(abs(house.x)-61.,q.y-70.,abs(house.y)-103.))*.019);
heat*=pulse(0.,3)*1.23;color+=base*heat*vec3(1.15,.66,.26);
vec3 lampGlow=vec3(1.,.51,.16)*(exp(-distance(p,vec3(-224.,-115.,146.))*.019)+exp(-distance(p,vec3(179.,-117.,-167.))*.019));
color+=.36*lampGlow;
if(k==1||k== -1){
float shade=1.;
if(k== -1){
shade*=.4+.6*smoothstep(0.,50.,length(max(abs(house)-vec2(100.,88.),0.)));
shade*=.52+.48*ao(p.xz,vec2(146.,12.),127.);
shade*=.55+.45*ao(p.xz,vec2(22.,167.),59.);
shade*=.6+.4*ao(p.xz,vec2(155.,157.),72.);
shade*=.78+.22*ao(p.xz,vec2(-249.,75.),65.);
shade*=1.-.3*smoothstep(240.,389.,length(p.xz));
}
color=(vec3(.285,.358,.517)+vec3(.42,.42,.43)*l+vec3(.145,.15,.163)*max(N.y,0.)+rim*.15)*shade;
color+=vec3(1.,.48,.11)*heat*1.52;if(k== -1)color+=vec3(.35,.17,.046)*exp(-length(house-vec2(0.,135.))*.009);
color+=.096*(noise-.5)+.32*step(.985,noise)*max(N.y,0.);
}
if(k==1||k== -1){
color*=.75+.25*vis;color+=lampGlow*.99;
vec2 off=p.xz-vec2(146.,12.);
float dist=length(off);
float row=(p.y+157.)/46.2;
float band=fract(row+.5)-.5;
float local=exp(-abs(dist-(126.-12.7*floor(row+.5)))*.044-abs(band)*2.8);
float blink=.5+.5*sin(t*2.5+atan(off.y,off.x)*4.+floor(row+.5)*3.);
color+=vec3(.36,.17,.038)*local*(.19+.81*blink)*smoothstep(-205.,-155.,p.y);
}
if(k==2||k==5){
vec3 R=reflect(normalize(view(p)-vec3(0.,-100.,2450.)),N);
vec3 E=vec3(R.x*cos(a)-R.z*sin(a),R.y,R.x*sin(a)+R.z*cos(a));
float b=atan(E.x,E.z);
float streak=pow(max(0.,cos(b*3.+.55)),9.)+.35*pow(max(0.,sin(b*5.)),12.);
float sheen=.39+.46*l+.11*sin(b*3.)+.23*rim+.36*exp(-abs(E.y-.17)*8.);
color=base*(max(.13,sheen*.84)+streak*.55)+vec3(1.,.77,.41)*pow(max(dot(R,L),0.),37.)*1.6;
if(k==5)color=base*(.21+.37*l+.13*sin(b*3.)+.37*streak)+vec3(1.,.78,.69)*streak*.17+vec3(.1,.1,.13)*rim+vec3(.38,.19,.08)*exp(-abs(E.y-.45)*54.);
else color+=vec3(.49,.31,.125)*streak;
// Curved ornament enamel catches the warm window and two softbox highlights.
if(k==2&&(p.y> -260.||length(p.xz)>385.)){
float up=dot(R,view(vec3(0,1,0)));
float highlight=pow(max(0.,dot(R,view(normalize(vec3(-.64,.7,.43))))),33.);
float amber=pow(max(0.,dot(R,view(normalize(vec3(.52,.39,-.82))))),14.);
float band=exp(-abs(up+.21)*10.);
color=base*(.52+.51*l+.2*rim+.3*band+.25*max(0.,up))+
vec3(1.,.94,.81)*highlight+vec3(1.,.51,.12)*amber+
vec3(.95,.61,.37)*(.28*rim+.1*band);
}
}
if(k==6){
vec2 xy=((gl_FragCoord.xy-screen*.5)/scale-vec2(0.,100.))/410.;
if(shell(gl_FragCoord.xy)<1.&&view(p).z<0.)discard;
alpha=1.-smoothstep(835.,1490.,length(p.xz));
if(alpha<.001)discard;
/*WOOD*/
}
if(k==7){color*=.86+.13*sin(atan(p.x-22.,p.z-167.)*75.+sin(p.y*2.))+.1*noise; color+=vec3(.16,.046,.025)*rim;}

if(k== -1){
float sparkle=pow(max(0.,sin(t*2.1+noise*215.)),11.)*smoothstep(.965,1.,noise);
color+=sparkle*vec3(.52,.4,.21);
}
if(k==3){
float f=p.y>176.?pulse(0.,2):pulse(0.,3);
color=base*(.61+.56*f)+vec3(.68,.2,.04)*f;
if(p.y<0.)color*=.925+.075*cos(q.y*.145)+.06*noise;
}
if(k==4){
float axis=house.x+house.y;
float grain=p.y+.63*sin(axis*.06+p.y*.2)+.21*sin(axis*.16);
float seam=smoothstep(0.,1.65,abs(mod(q.y+6.,12.)-6.));
color*=(.92+.085*sin(grain*2.)+.091*noise+.045*sin(grain*4.))*(.68+.32*seam);
}
if(k==8)color=mix(vec3(.063,.109,.105),base,.78)*light+vec3(.065,.084,.06)*rim;
if(k==9)color=base*(.47+.37*l+.12*noise)+lampGlow*.63+vec3(.18,.08,.018)*exp(-abs(p.z-160.)*.01);
if(k<5&&k!=2)color+=vec3(.036,.075,.123)*smoothstep(80.,360.,-view(p).z);
if(k>=10){
float f=pulse(float((k-10)%1000)*.01,(k-10)/1000);
color=mix(vec3(.49,.21,.028),vec3(1.9,1.39,.72),min(1.,f*1.04));
}
outC=vec4(color,alpha);}`,
);
const plane =
  `out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(u,0.,1.);}`;
const depth = program(
  `layout(location=0)in vec3 pos;void main(){gl_Position=sun(pos);}`,
  `void main(){outC=vec4(1.);}`,
);
const fb = gl.createFramebuffer(), shadow = gl.createTexture();
gl.activeTexture(gl.TEXTURE1);
gl.bindTexture(gl.TEXTURE_2D, shadow);
gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
function texSettings() {
  for (let k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
    gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  }
  for (let k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  }
}
texSettings();
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadow, 0);
gl.drawBuffers([gl.NONE]);
gl.readBuffer(gl.NONE);
gl.viewport(0, 0, 2048, 2048);
gl.enable(gl.DEPTH_TEST);
gl.clear(gl.DEPTH_BUFFER_BIT);
mesh();
depth();
gl.drawElements(gl.TRIANGLES, glassStart, gl.UNSIGNED_INT, 0);
gl.bindFramebuffer(gl.FRAMEBUFFER, null);
gl.viewport(0, 0, canvas.width, canvas.height);
/*TARGETS*/
