export const nebula = `float nbHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nbNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(nbHash(i),nbHash(i+vec2(1,0)),f.x),mix(nbHash(i+vec2(0,1)),nbHash(i+vec2(1,1)),f.x),f.y);}
float nbFbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*nbNoise(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
vec3 nebula(vec2 uv,float phase,float k){
  vec2 p=uv-.5; p.x*=1.78;
  float ang=.62+.06*sin(phase);
  mat2 R=mat2(cos(ang),-sin(ang),sin(ang),cos(ang));
  vec2 q=R*p;                                     // diagonal frame
  vec2 drift=vec2(cos(phase),sin(phase))*.22;     // 26s seamless loop
  float f1=nbFbm(q*vec2(2.1,6.8)+drift);          // high-altitude silk
  float f2=nbFbm(q*vec2(3.8,11.5)-drift*1.7+3.7);
  float fil=pow(smoothstep(.45,.88,f1*.62+f2*.38),2.4);
  float mist=pow(smoothstep(.48,.92,nbFbm(q*1.35-drift*.5+7.3)),2.2);
  float dust=nbFbm(q*6.5+drift*2.1+1.9);
  float hole=smoothstep(.14,.66,length(p*vec2(1.,1.3)));  // center kept for tree
  float hi=.45+.55*smoothstep(-.6,.35,p.y);       // upper-sky weighting
  vec3 col=vec3(.006,.043,.16)*fil;              // blackberry silk
  col+=vec3(.004,.022,.084)*mist*.85;             // wine-red pink mist
  col+=vec3(.011,.005,.013)*dust*dust*.7;         // interstellar dust
  col*=hole*hi*(.8+.2*k);                         // k=0 tree, k=1 ring lift
  return min(col,vec3(.025,.07,.16));
}
`;
