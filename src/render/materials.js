import { C, S } from "../core/math.js";
import { ground } from "../scene/geometry.js";
import {
  candles,
  chalet,
  frontFir,
  giftPile,
  lanterns,
  snowman,
  tableTop,
  tree,
} from "../scene/layout.js";
import { fireLight } from "./fire.js";
import { program } from "./gl.js";
import { roomView } from "./room.js";
import tabletop from "./table.glsl?raw";
import { boards } from "./wood.js";

// Scene positions as GLSL constants.
const vec = (...v) => `vec${v.length}(${v.map((x) => x.toFixed(4))})`;
const at = ({ x, z }) => vec(x, z);
const contact = (object, radius, strength) =>
  `shade*=1.-${strength}*(1.-ao(p.xz,${at(object)},${radius}.));`;
const lanternGlow = lanterns.map(({ x, z }) =>
  `exp(-distance(p,${vec(x, ground + 96, z)})*.019)`
).join("+");
const flames = candles.map(({ x, z, height }) =>
  `flame(N,${vec(x, tableTop + height + 34, z)})`
).join("+");
const waxGlow = candles.map(({ x, z, height }) =>
  `exp(-distance(p,${vec(x, tableTop + height + 4, z)})*.021)`
).join("+");
const turn = `mat2(${vec(C(chalet.angle), S(chalet.angle))},${vec(-S(chalet.angle), C(chalet.angle))})`;

export const geom = program(
  `
layout(location=0)in vec3 pos;layout(location=1)in vec3 normal;layout(location=2)in vec3 col;layout(location=3)in float mat;
out vec3 p,n,base;flat out int k;
void main(){p=pos;n=view(normal);base=col;k=int(mat);vec3 q=pos;if(mirrorPass==1)q.y=-1000.-q.y;gl_Position=proj(view(q));}`,
  `
in vec3 p,n,base;flat in int k;
uniform highp sampler2DShadow shadowTex;
${roomView}
${fireLight.replace("uniform vec2 fire;\n", "")}
${tabletop.replace("BOARDS", boards)}
float visibility(vec3 p){
vec3 d=sun(p).xyz*.5+.5;float v=0.;
if(any(greaterThan(abs(d-.5),vec3(.497))))return 1.;
for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)v+=texture(shadowTex,d+vec3(vec2(i,j)/2125.,-.00068));
return v/9.;}
float ao(vec2 x,vec2 o,float radius){return smoothstep(radius*.52,radius*1.38,length(x-o));}
float diffuse(vec3 N,vec3 L,float vis){return max(dot(N,L),0.)*(.14+.86*vis);}
float flame(vec3 N,vec3 at){
vec3 v=at-p;float s=dot(v,v);
return (.35+.65*max(0.,dot(N,view(v))/sqrt(s)))/(1.+s/13000.);}
float fresnel(vec3 N){return pow(1.-abs(N.z),3.);}
vec3 metal(vec3 N,vec3 L,float vis){
N=normalize(N);
float l=diffuse(N,L,vis),rim=fresnel(N);
vec3 R=reflect(normalize(view(p)-vec3(0.,-100.,2450.)),N);
vec3 E=vec3(R.x*cos(a)-R.z*sin(a),R.y,R.x*sin(a)+R.z*cos(a));
float b=atan(E.x,E.z);
float streak=pow(max(0.,cos(b*3.+.55)),9.)+.35*pow(max(0.,sin(b*5.)),12.);
float sheen=.39+.46*l+.11*sin(b*3.)+.23*rim+.36*exp(-abs(E.y-.17)*8.);
vec3 color=base*(max(.13,sheen*.84)+streak*.55)+vec3(1.,.77,.41)*pow(max(dot(R,L),0.),37.)*1.6;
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
if(length(p.xz)>385.){
// Baubles on the table mirror the room above and the wood below.
vec3 W=unview(R),around=mix(vec3(.13,.075,.045)*(1.+2.5*day),room(p,W,2.2),smoothstep(-.12,.05,W.y));
color=base*(.20+.40*l+.12*up)+around*mix(base*1.25,vec3(1.),.10+.65*rim)+vec3(1.,.93,.80)*highlight*.8;
}
}
return color;
}
void main(){
vec2 dx=dFdx(p.xz),dy=dFdy(p.xz);
vec3 N=normalize(n),nx=dFdx(n),ny=dFdy(n),L=view(normalize(vec3(-.52,.91,.55)));
float alpha=1.;float vis=visibility(p),l=diffuse(N,L,vis),rim=fresnel(N);
float noise=hash(floor(p*1.8));
vec3 light=mix(vec3(.24,.29,.4),vec3(.42,.49,.60),day)+mix(vec3(.81,.72,.57),vec3(1.38,1.20,.93),day)*l+vec3(.19,.26,.39)*max(0.,N.y)+.12*rim;
vec3 color=base*light;
vec3 q=p-${vec(chalet.x, ground - 5, chalet.z)};vec2 house=${turn}*q.xz;
float heat=exp(-length(vec3(abs(house.x)-61.,q.y-70.,abs(house.y)-103.))*.019);
heat*=pulse(0.,3)*1.23*lamps(.12);color+=base*heat*vec3(1.15,.66,.26);
vec3 lampGlow=lamps(.12)*vec3(1.,.51,.16)*(${lanternGlow});
color+=.36*lampGlow;
bool inside=dot(p,p)<170000.;
vec3 flames=vec3(1.,.50,.17)*(${flames})*pulse(1.,3)*lamps(.3);
if(!inside){
flames+=.7*fireLight(p,N);
color+=base*flames*.8;
}
if(k==1||k== -1){
float shade=1.;
if(k== -1){
shade*=.4+.6*smoothstep(0.,50.,length(max(abs(house)-vec2(100.,88.),0.)));
${contact(tree, 127, .48)}
${contact(snowman, 59, .45)}
${contact(giftPile, 72, .4)}
${contact(frontFir, 65, .22)}
shade*=1.-.3*smoothstep(240.,389.,length(p.xz));
}
color=(mix(vec3(.285,.358,.517),vec3(.40,.52,.74),day)+mix(vec3(.42,.42,.43),vec3(.84,.71,.50),day)*l+vec3(.145,.15,.163)*max(N.y,0.)+rim*.15)*shade;
color+=vec3(1.,.48,.11)*heat*1.52;if(k== -1)color+=lamps(.12)*vec3(.35,.17,.046)*exp(-length(house-vec2(0.,135.))*.009);
color+=.096*(noise-.5)+.32*step(.985,noise)*max(N.y,0.);
}
if(k==1||k== -1){
color*=.75+.25*vis;color+=lampGlow*.99;
vec2 off=p.xz-${at(tree)};
float dist=length(off);
float row=(p.y+157.)/46.2;
float band=fract(row+.5)-.5;
float local=exp(-abs(dist-(126.-12.7*floor(row+.5)))*.044-abs(band)*2.8);
float blink=.5+.5*sin(t*2.5+atan(off.y,off.x)*4.+floor(row+.5)*3.);
color+=lamps(.25)*vec3(.36,.17,.038)*local*(.19+.81*blink)*smoothstep(-205.,-155.,p.y);
}
if(k==2||k==5){
// Highlights on thin gold are narrower than a pixel, so average them across it.
color=.25*(metal(n+.375*nx+.125*ny,L,vis)+metal(n-.125*nx+.375*ny,L,vis)+
metal(n-.375*nx-.125*ny,L,vis)+metal(n+.125*nx-.375*ny,L,vis));
color*=1.+.3*day;
}
if(k==6){
if(shell(gl_FragCoord.xy)<1.&&view(p).z<0.)discard;
color=tabletop(N,dx,dy,vis,l,flames);
}
if(k== -4){
// The table's apron, column and feet: the same walnut, in the shade of the top.
float turn=atan(p.x,p.z),d=length(p.xz);
vec2 grain=d>900.?vec2(.557+(p.y+600.)/2360.,turn*.42):vec2(.557+.028*sin(turn*2.),p.y/2360.);
vec3 wood=textureLod(woodTex,grain,1.2).rgb,W=unview(N);
float open=d>985.?1.:smoothstep(-560.,-1650.,p.y)*smoothstep(60.,420.,d+.35*(-560.-p.y));
vec3 sides=mix(vec3(.26,.19,.12)*max(0.,-W.x)+vec3(.05,.05,.07),vec3(.40,.41,.42)*abs(W.z)+vec3(.06),day);
color=wood*(mix(vec3(.13,.12,.135),vec3(.36,.37,.39),day)+sides)*(.22+.78*open)+wood*flames*1.3*open;
vec3 R=unview(reflect(normalize(view(p)-vec3(0.,-100.,2450.)),N));
color+=room(p,R,3.)*(.02+.22*rim)*open;
}
if(k==7){vec2 knit=p.xz-${at(snowman)};color*=.86+.13*sin(atan(knit.x,knit.y)*75.+sin(p.y*2.))+.1*noise; color+=vec3(.16,.046,.025)*rim;}

if(k== -1){
float sparkle=pow(max(0.,sin(t*2.1+noise*215.)),11.)*smoothstep(.965,1.,noise);
color+=sparkle*vec3(.52,.4,.21);
}
if(k==3){
float f=p.y>176.?pulse(0.,2):pulse(0.,3);
color=base*(.61+.56*f)+vec3(.68,.2,.04)*f;
if(p.y<0.)color*=.925+.075*cos(q.y*.145)+.06*noise;
// By day the panes mirror the sky, with a little lamplight behind them.
vec3 pane=mix(vec3(.13,.19,.25),vec3(.52,.66,.80),smoothstep(-.35,.75,sin(q.y*.085+(house.x+house.y)*.06)));
color=mix(color,p.y>176.?base*(.75+.75*l)+vec3(.3,.2,.06)*rim:pane+.16*base,.85*day);
}
if(k==4){
float axis=house.x+house.y;
float grain=p.y+.63*sin(axis*.06+p.y*.2)+.21*sin(axis*.16);
float seam=smoothstep(0.,1.65,abs(mod(q.y+6.,12.)-6.));
color*=(.92+.085*sin(grain*2.)+.091*noise+.045*sin(grain*4.))*(.68+.32*seam);
}
if(k==8)color=mix(vec3(.063,.109,.105),base,.78)*light+vec3(.065,.084,.06)*rim;
if(k==9)color=base*(.47+.37*l+.12*noise)*(1.+.7*day)+lampGlow*.63+vec3(.18,.08,.018)*exp(-abs(p.z-160.)*.01);
if(inside&&k<5&&k!=2)color+=vec3(.036,.075,.123)*smoothstep(80.,360.,-view(p).z);
if(k== -2||k== -3){
// Glaze, sugar and satin; wax lets the flame shine through.
vec3 R=reflect(normalize(view(p)-vec3(0.,-100.,2450.)),N),W=unview(R);
color+=mix(vec3(.10,.06,.04),room(p,W,3.),smoothstep(-.15,.1,W.y))*(.05+.45*rim)+
vec3(1.,.95,.86)*.30*pow(max(0.,dot(R,view(normalize(vec3(-.64,.7,.43))))),40.);
if(k== -3)color+=base*lamps(.4)*vec3(1.25,.62,.24)*(${waxGlow});
}
if(k>=10){
float f=pulse(float((k-10)%1000)*.01,(k-10)/1000);
color=mix(vec3(.49,.21,.028),vec3(1.9,1.39,.72),min(1.,f*1.04))*lamps(.75);
}
outC=vec4(color,alpha);}`,
);
