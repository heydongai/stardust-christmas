export function lake(T, parent) {
  const L = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { time: { value: 0 }, visibleLight: { value: 1 } },
    vertexShader: `varying vec2 w;void main(){vec4 p=modelMatrix*vec4(position,1.0);w=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `
uniform float time,visibleLight;varying vec2 w;
void main(){
 float k=6.2831853/26.0;
 float x=w.x,z=w.y,r=length(w);
 float wave=sin(z*69.+sin(x*3.2+time*k*6.)*3.+time*k*7.)*.51+sin(123.*z-2.*x+time*k*9.)*.31+.18*sin(z*259.+x*9.);
 float f=exp(-r*.48)*smoothstep(-1.8,.25,z);
 float gold=f*exp(-abs(x+.38*wave)*1.7);
 float shim=smoothstep(.21,.93,wave);
 vec3 c=vec3(.002,.02,.075)*f+vec3(.09,.71,.55)*gold*(.025+shim*.62);
 float hh=fract(sin(floor(x*8.)*12.9898+floor(z*78.)*78.233)*43758.5453);
 c+=vec3(1.,.75,.36)*gold*step(.93,hh)*(.4+shim*3.);
 c+=vec3(.08,.32,.58)*exp(-80.*abs(r-2.12-.025*wave))*.065;
 float release=smoothstep(6.18,6.52,time)*(1.-smoothstep(13.42,15.85,time));
 c+=release*vec3(1.,.54,.19)*exp(-r*r*.47)*(.48+.27*wave+step(.89,hh)*1.15);
  gl_FragColor=vec4(c*visibleLight,1.0);
}`,
  });
  const lake = new T.Mesh(new T.PlaneGeometry(42, 42), L);
  lake.rotation.x = -Math.PI / 2;
  lake.position.y = -0.22;
  parent.add(lake);
  return (t, k) => {
    lake.visible = k < 0.39;
    L.uniforms.visibleLight.value = 1 - T.MathUtils.smoothstep(k, 0, 0.39);
    const u = t % 26;
    L.uniforms.time.value = u;
  };
}
