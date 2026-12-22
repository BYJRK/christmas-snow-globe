#version 300 es
precision highp float;
uniform float a,t,tilt,day;uniform int mirrorPass;uniform vec2 screen;uniform float scale;
vec4 sun(vec3 p){vec3 L=normalize(vec3(-.52,.91,.55)),X=normalize(cross(vec3(0,1,0),L)),Y=cross(L,X);return vec4(dot(X,p)/1180.,dot(Y,p)/1180.,-dot(L,p)/1500.,1.);}
vec3 view(vec3 p){
vec3 q=vec3(p.x*cos(a)+p.z*sin(a),p.y,p.z*cos(a)-p.x*sin(a));
return vec3(q.x,q.y*cos(tilt)-q.z*sin(tilt),q.z*cos(tilt)+q.y*sin(tilt));}
vec3 unview(vec3 v){
vec3 w=vec3(v.x,v.y*cos(tilt)+v.z*sin(tilt),v.z*cos(tilt)-v.y*sin(tilt));
return vec3(w.x*cos(a)-w.z*sin(a),w.y,w.x*sin(a)+w.z*cos(a));}
vec4 proj(vec3 q){float w=1.-q.z/2450.;return vec4((q.xy+vec2(0.,100.))*scale*2./screen,-q.z/3200.,w);}
float pulse(float phase,int type){
float flicker=.5+.5*sin(phase*7.2+t*(1.9+.42*cos(phase*11.))+1.2*sin(phase+t*1.3));
if(type==1)return .09+.22*flicker+1.28*pow(flicker,4.);
if(type==2)return .81+.33*sin(2.4*t)+.25*pow(.5+.5*sin(4.8*t),6.);
if(type==3)return .83+.08*sin(2.71*t)+.07*sin(t*5.38)+.035*sin(t*8.7);
return .47+.43*flicker;
}
// Lamps fade to this strength in daylight.
float lamps(float atDay){return mix(1.,atDay,day);}
float shell(vec2 pixel){
vec3 ray=normalize(vec3((pixel-.5*screen)/scale,-2450.));
return length(cross(ray,vec3(0.,-100.,2450.)))/409.;
}
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
