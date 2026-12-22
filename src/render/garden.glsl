float noise(vec3 p){
  vec3 i=floor(p),f=p-i;
  f*=f*(3.-2.*f);
  vec2 o=vec2(0,1);
  return mix(mix(mix(hash(i),hash(i+o.yxx),f.x),mix(hash(i+o.xyx),hash(i+o.yyx),f.x),f.y),
    mix(mix(hash(i+o.xxy),hash(i+o.yxy),f.x),mix(hash(i+o.xyy),hash(i+1.),f.x),f.y),f.z);
}
float fbm(vec3 p){return .53*noise(p)+.27*noise(p*2.1+7.)+.13*noise(p*4.3+3.)+.07*noise(p*8.9+5.);}
// The snowy garden behind the windows, lit by its own sky. q is in centimetres.
vec3 garden(vec3 q,vec3 N,vec3 base,int k){
  float grain=fbm(k==25?vec3(q.xy*vec2(.0035,.008),2.):q*.11);
  if(k==25){
    float up=q.y/1000.,cloud=smoothstep(.42,.70,grain);
    vec3 bright=mix(mix(vec3(1.10,1.13,1.16),vec3(.60,.80,1.08),smoothstep(.12,.75,up)),vec3(1.28),.75*cloud);
    vec3 dark=mix(vec3(.13,.20,.33),vec3(.035,.07,.15),smoothstep(.1,.8,up))+.04*cloud;
    dark+=.8*step(.9985,hash(floor(vec3(q.xy*.22,1.))));
    return mix(dark,bright,day);
  }
  float snow=k==26?1.:smoothstep(.50,.62,grain+.22*N.y-.05);
  vec3 body=mix(base*.75,vec3(.93,.95,1.),snow);
  float sunlit=max(0.,dot(N,vec3(-.46,.72,.52)));
  vec3 light=mix(vec3(.12,.17,.28)+vec3(.09,.12,.18)*sunlit,vec3(.62,.72,.90)+vec3(.62,.55,.42)*sunlit,day);
  light+=(1.-day)*vec3(.62,.36,.14)*exp(-(abs(q.z)-280.)/75.);
  float mist=1.-exp(-max(0.,abs(q.z)-330.)*.0013);
  return mix(body*light*(.9+.2*grain),mix(vec3(.12,.18,.30),vec3(1.02,1.07,1.12),day),mist);
}
