// Two short arcs rise from the jewel. The inner and outer fibres sit at
// different depths so the silhouette follows a shallow turn of the crown.
export function flourish(T, parent) {
  const geom = new T.BufferGeometry(),
    data = [];
  for (let i = 0; i < 2200; i++)
    data.push((i % 1100) / 1099, i < 1100 ? -1 : 1, (i * 0.61803399) % 1);
  geom.setAttribute("position", new T.Float32BufferAttribute(data, 3));
  const progress = { value: 0 },
    alpha = { value: 0 },
    time = { value: 0 },
    scale = { value: 1 };
  const mat = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: { progress, alpha, time, scale },
    vertexShader: `
 uniform float progress,alpha,time,scale;
 varying float light;
 void main(){
 float u=position.x,h=position.z,side=position.y,a=(1.-u)*3.141593;
 float jitter=(h-.5)*(.015+.055*pow(fract(h*79.),3.));
 vec3 p=vec3(.37*side*pow(abs(sin(a)),3.),.022*(17.+13.*cos(a)-5.*cos(2.*a)-2.*cos(3.*a)-cos(4.*a)),.11*sin(a*2.)*side);
 p.xy+=jitter*vec2(cos(h*72.+time),sin(h*72.+time));
 float glint=exp(-65.*abs(progress-u));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 gl_PointSize=(1.1+1.7*h+5.*glint)*scale;
 light=alpha*(1.-smoothstep(progress,progress+.01,u))*(.12+.28*h+.56*glint);
 }`,
    fragmentShader: `varying float light;void main(){
 vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(vec3(1.,.76,.29)*light*exp(-14.*dot(p,p)),1.);}`,
  });
  const path = new T.Points(geom, mat);
  path.frustumCulled = false;
  path.position.y = 5.45;
  parent.add(path);
  const vp = new T.Vector4();
  path.onBeforeRender = (r) =>
    (scale.value = Math.min(1.8, r.getCurrentViewport(vp).w / 700));
  return (t) => {
    alpha.value = T.MathUtils.smoothstep(t, 21.87, 22.16);
    path.visible = alpha.value > 0;
    time.value = t;
    progress.value = T.MathUtils.smoothstep(t, 21.87, 23.42);
    path.rotation.y = -parent.rotation.y + 0.42 * Math.sin((t - 23.4) * 1.45);
  };
}
