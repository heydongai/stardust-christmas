export function shimmer(T, scene) {
  let seed = 251225;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const n = 1200,
    pos = new Float32Array(n * 3),
    attr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2,
      r = 0.12 + 3.65 * Math.pow(rand(), 0.68);
    pos.set([Math.cos(a) * r, -0.215 + rand() * 0.009, Math.sin(a) * r], i * 3);
    attr.set([rand(), rand(), rand()], i * 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new T.BufferAttribute(attr, 3));
  const m = new T.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDpr: { value: Math.min(devicePixelRatio, 2) },
    },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float uTime,uDpr;
      attribute vec3 aSeed;
      varying vec4 vGlow;
      float ring(float d,float w){return exp(-d*d/(w*w));}
      void main(){
        float t=uTime-12., r=length(position.xz), p=aSeed.x*6.283185;
        float d=r+.035*sin(p+t*2.);
        float wave=ring(d-t*.94,.21)+.68*ring(d-(t-1.35)*1.02,.16);
        wave+=.55*ring(d-(t-2.7)*1.08,.14);
        float q=max(t-4.,0.);
        float wake=step(4.,t)*(ring(d-q*1.55,.19)+.58*ring(d-(q-.48)*1.38,.15));
        float fade=smoothstep(0.,.32,t)*(1.-smoothstep(5.3,7.,t));
        float glow=(wave*.72+wake*exp(-q*.38))*fade*(.48+.52*aSeed.y);
        glow*=.76+.24*sin(p+t*(2.4+aSeed.z*2.));
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=uDpr*(1.25+1.55*aSeed.z+glow*.65)*10./max(1.,-mv.z);
        vGlow=vec4(mix(vec3(.93,.68,.24),vec3(.76,.81,.94),aSeed.x),glow*.62);
      }`,
    fragmentShader: `
      varying vec4 vGlow;
      void main(){
        float d=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(vGlow.rgb,vGlow.a*exp(-3.8*d*d)*(1.-smoothstep(.72,1.,d)));
      }`,
  });
  const dust = new T.Points(g, m);
  dust.visible = false;
  scene.add(dust);
  return (t) => {
    dust.visible = t >= 12 && t < 19;
    m.uniforms.uTime.value = t;
  };
}
