// Eight individually bevelled ice blades around a rose-cut heart.
export function diadem(T, parent) {
  const group = new T.Group();
  group.position.y = 5.45;
  parent.add(group);
  const phase = { value: 0 },
    vertices = [],
    tones = [];
  function point(i, radius, z) {
    const a = (i * Math.PI) / 8;
    return [radius * Math.cos(a), radius * Math.sin(a) * 1.11, z];
  }
  function facet(a, b, c, tone) {
    vertices.push(...a, ...b, ...c);
    tones.push(tone, tone, tone);
  }
  for (let j = 0; j < 16; j += 2) {
    const r = j % 4 ? 0.228 : j % 8 ? 0.322 : 0.281;
    const tip = point(j, r, 0);
    for (const side of [-1, 1]) {
      const root = point(j + side, 0.104, 0);
      const bevel = point(j + side * 0.41, 0.151, 0.029);
      const ridge = point(j, r * 0.56, 0.069);
      const inner = point(j + side, 0.079, 0.087);
      const table = point(j, 0.095, 0.11);
      const lit = side > 0 ? 0.74 : 0.15;
      facet(tip, root, bevel, 0.96);
      facet(tip, bevel, ridge, lit);
      facet(ridge, bevel, inner, 1 - lit);
      facet(bevel, root, inner, lit * 0.55);
      facet(ridge, inner, table, lit + 0.04);
      facet(table, inner, [0, 0, 0.144], 0.48 + 0.39 * Math.sin(j + side));
      facet(root, tip, [0, 0, -0.112], lit);
    }
    // Loose shards echo the silhouette without turning into continuous flare rays.
    const end = r + 0.028;
    for (const s of [-1, 1]) {
      const edge = point(j + s * 0.075, end, 0);
      facet(
        edge,
        point(j, end - 0.015, 0.004),
        point(j, end + 0.021, 0.004),
        s > 0 ? 0.97 : 0.52,
      );
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute("tone", new T.Float32BufferAttribute(tones, 1));
  g.computeVertexNormals();
  const jewel = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: { phase },
      side: T.DoubleSide,
      vertexShader: `attribute float tone;uniform float phase;varying vec3 light;
      void main(){
        vec3 n=normalize(normalMatrix*normal);
        if(n.z<0.) n=-n;
        vec3 key=normalize(vec3(.51*sin(phase*4.),.4*cos(phase*3.),.85));
        float shine=pow(max(dot(n,key),0.),32.);
        light=mix(vec3(.64,.19,.012),vec3(1.65,1.05,.33),tone*tone);
        light+=vec3(.86,.78,.83)*shine+vec3(.23,.09,.14)*max(n.y,0.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `varying vec3 light; void main(){gl_FragColor=vec4(light,1.);}`,
    }),
  );
  group.add(jewel);
  const glow = new T.Mesh(
    new T.PlaneGeometry(1.36, 1.36),
    new T.ShaderMaterial({
      uniforms: { phase },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 p;
    void main(){
      p=position.xy;
      vec4 q=modelViewMatrix[3];
      q.xy+=p*length(modelViewMatrix[0].xyz);
      gl_Position=projectionMatrix*q;
    }`,
      fragmentShader: `varying vec2 p;uniform float phase;
    void main(){
      float r=length(p);
      float pulse=.85+.15*cos(phase*7.);
      vec3 col=vec3(1.,.46,.06)*.16*exp(-r*6.)+vec3(1.,.86,.53)*.83*exp(-r*r*650.);
      gl_FragColor=vec4(col*pulse*(1.-smoothstep(.45,.67,r)),1.);
    }`,
    }),
  );
  glow.renderOrder = 8;
  group.add(glow);
  return (t) => {
    phase.value = (t * Math.PI) / 13;
    group.rotation.y = -(parent.parent?.rotation.y ?? 0);
    jewel.rotation.y = 0.34 * Math.sin(phase.value * 3);
    jewel.rotation.x = 0.13 * Math.sin(phase.value * 2);
  };
}
