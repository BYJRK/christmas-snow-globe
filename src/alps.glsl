float longitude=atan(world.x,world.z);
for(int i=0;i<2;i++){
  float k=float(i);
  float x=longitude+k*1.17;
  float y=.182+.108*cos(6.*x+1.56)+.058*cos(12.*x+2.9)+.023*cos(27.*x)+.009*sin(86.*x)+.004*cos(204.*x)-.136*k;
  float h=y-world.y;
  float ridge=x+sin(7.*x)*h*.77+.032*sin(x*35.+h*13.);
  float slope=.65*sin(6.*ridge+1.56)+.44*sin(12.*ridge+2.9)+.32*sin(27.*ridge)+.16*sin(88.*ridge);
  float summit=1.-smoothstep(.0,.112,h+.042*sin(ridge*66.)+.021*cos(ridge*138.));
  vec3 rock=mix(vec3(.065,.12,.19),vec3(.23,.32,.425),.5+.49*tanh(1.5*slope));
  rock+=vec3(.4,.48,.51)*summit*(.54+.42*tanh(2.*slope));
  rock=mix(rock,vec3(.064,.131,.201),smoothstep(.011,.235,h));
  col=mix(col,rock*(1.-.27*k),smoothstep(-.009,.007,h)*.73);
}
