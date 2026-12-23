// A single faceted mesh and a single batch of travelling pinlights.
export function filigree(T, parent) {
  let seed = 0x51c0ffee;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const xyz = [],
    params = [],
    tips = [],
    sparks = [];
  const up = new T.Vector3(0, 1, 0);
  function needle(a, b, width, phase, start, end, power) {
    const d = b.clone().sub(a).normalize(),
      side = d.clone().cross(up).setLength(width);
    const normal = d
      .clone()
      .cross(side)
      .setLength(width * 0.76);
    const c = a.clone().lerp(b, 0.42);
    const ring = [
      c.clone().add(side),
      c.clone().add(normal),
      c.clone().sub(side),
      c.clone().sub(normal),
    ];
    for (let i = 0; i < 4; i++) {
      const gain = power * (0.44 + 0.68 * rand());
      for (const v of [
        a,
        ring[i],
        ring[(i + 1) % 4],
        b,
        ring[(i + 1) % 4],
        ring[i],
      ]) {
        xyz.push(v.x, v.y, v.z);
        params.push(
          phase,
          v === a ? start : v === b ? end : start + 0.42 * (end - start),
          gain,
          v === a ? 0.16 : v === b ? 0.42 : 1,
        );
      }
    }
  }
  for (let i = 0; i < 292; i++) {
    const y = 0.23 + 4.98 * (1 - Math.pow(1 - (i + rand()) / 292, 0.68));
    const r = 1.9 * (1 - y / 5.35) ** 0.9;
    const angle = i * 2.399963 + rand() * 0.65;
    const radial = new T.Vector3(Math.sin(angle), 0, Math.cos(angle));
    const tangent = radial.clone().cross(up);
    const size = (0.37 + 0.63 * Math.sqrt(r / 1.9)) * (0.74 + rand() * 0.51);
    const a = radial
      .clone()
      .multiplyScalar(r - 0.19 * size)
      .addScaledVector(up, y);
    const d = radial
      .clone()
      .multiplyScalar(0.29 + rand() * 0.09)
      .addScaledVector(tangent, (rand() - 0.5) * 0.37)
      .addScaledVector(up, Math.max(0.14 - y, rand() * 0.22 - 0.134))
      .multiplyScalar(size);
    const phase = rand(),
      power = 0.45 + 0.54 * rand(),
      b = a.clone().add(d);
    needle(a, b, 0.014 * size, phase, 0, 1, power);
    const count = 4 + Math.floor(rand() * 4);
    for (let j = 0; j < count; j++) {
      const u = 0.18 + (0.66 * (j + rand())) / count;
      const p = a.clone().addScaledVector(d, u);
      const q = p
        .clone()
        .addScaledVector(d, 0.25 + rand() * 0.18)
        .addScaledVector(
          tangent,
          (j % 2 ? 1 : -1) * (0.048 + 0.101 * rand()) * size,
        )
        .addScaledVector(up, (rand() - 0.35) * 0.19 * size);
      q.y = Math.max(0.12, q.y);
      needle(p, q, (0.006 + 0.01 * rand()) * size, phase, u, u + 0.36, power);
      if (rand() < 0.42) {
        tips.push(q.x, q.y, q.z);
        sparks.push(phase, u + 0.36, power, rand());
      }
    }
  }
  const uniforms = {
    canopyLight: { value: 1 },
    time: { value: 0 },
    height: { value: 1080 },
  };
  function batch(pos, attr, point) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("detail", new T.Float32BufferAttribute(attr, 4));
    const material = new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      blending: T.AdditiveBlending,
      toneMapped: false,
      vertexShader: `
       uniform float time,height;
       attribute vec4 detail;
       varying vec3 tint;
       void main(){
         vec4 mv=modelViewMatrix*vec4(position,1.);
         gl_Position=projectionMatrix*mv;
         float p=6.2831853*(detail.x+time*(7.+floor(6.*detail.x))-detail.y*.29);
         float flash=pow(max(0.,cos(p)),13.);
         float front=smoothstep(-.6,.35,(modelViewMatrix*vec4(position.x,0.,position.z,0.)).z);
         float lum=detail.z*(.33+.67*front);
         vec3 rose=mix(vec3(.06,.61,.36),vec3(.98,.94,.71),.25*detail.y+.68*flash);
         ${
           point
             ? `
         float px=height*projectionMatrix[1][1]*length(modelViewMatrix[0].xyz)*.5/max(.1,-mv.z);
         gl_PointSize=clamp(px*(.032+(.07+.08*detail.w)*flash),1.,26.);
         tint=rose*lum*(.38+2.4*flash);
         `
             : `
         tint=rose*lum*detail.w*(.34+1.12*flash);
         `
         }
       }`,
      fragmentShader: `
       uniform float canopyLight;
       varying vec3 tint;
       void main(){
         float k=1.;
         ${
           point
             ? `
         vec2 q=abs(gl_PointCoord*2.-1.);
         float d=dot(q,q);
         k=(exp(-10.*d)+.42*exp(-28.*min(q.x,q.y)-3.*d))*(1.-smoothstep(.62,1.,d));`
             : ""
         }
         gl_FragColor=vec4(tint*k*canopyLight,1.);
       }`,
    });
    const obj = point ? new T.Points(g, material) : new T.Mesh(g, material);
    if (point) {
      const viewport = new T.Vector4();
      obj.onBeforeRender = (renderer) => {
        uniforms.height.value = renderer.getCurrentViewport(viewport).w;
      };
    }
    parent.add(obj);
  }
  batch(xyz, params, false);
  batch(tips, sparks, true);
  return (t, light = 1) => {
    uniforms.canopyLight.value = light;
    uniforms.time.value = (((t % 26) + 26) % 26) / 26;
  };
}
