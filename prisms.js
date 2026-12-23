export function prisms(T, parent) {
  const group = new T.Group(),
    gems = [],
    TAU = Math.PI * 2;
  parent.add(group);
  group.visible = false;
  let seed = 73129;
  const R = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: { fade: { value: 0 }, time: { value: 0 } },
    vertexShader: `
      attribute vec3 bary;
      attribute float facet;
      varying vec3 B,N,V;
      varying float F;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        B=bary;N=normalMatrix*normal;V=-p.xyz;F=facet;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      varying vec3 B,N,V;
      varying float F;
      uniform float fade,time;
      void main(){
        vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
        float fres=pow(max(0.,1.-abs(dot(n,v))),2.);
        float k=.5+.5*sin(8.*r.x+5.*r.y-3.*r.z+F*7.+time*.65);
        float flash=pow(max(0.,dot(r,normalize(vec3(-.45,.72,.53)))),18.);
        float strip=pow(max(0.,1.-abs(r.y+.38*r.x-.24)),22.);
        vec3 w=smoothstep(vec3(0.),fwidth(B)*1.05,B);
        float edge=1.-min(w.x,min(w.y,w.z));
        vec3 c=mix(vec3(.006,.12,.16),vec3(.07,1.,.58),k*k);
        c=mix(c,vec3(.53,1.1,1.42),fres*.75+F*.16);
        c+=vec3(1.,.84,.96)*(flash*3.+strip*1.7+edge*(.65+1.65*k));
        gl_FragColor=vec4(c,fade*(.68+.27*k+.05*edge));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  for (let i = 0; i < 38; i++) {
    const p = [],
      b = [],
      f = [],
      a = [],
      c = [],
      n = 5 + Math.floor(R() * 4);
    const tri = (x, y, z) => {
      let q = R();
      p.push(...x, ...y, ...z);
      b.push(1, 0, 0, 0, 1, 0, 0, 0, 1);
      f.push(q, q, q);
    };
    for (let j = 0; j < n; j++) {
      let h = (TAU * (j + 0.18 * R())) / n,
        r = 0.78 + 0.22 * R();
      a.push([r * Math.cos(h), r * Math.sin(h), -0.12 + R() * 0.15]);
      c.push([
        0.57 * Math.cos(h + 0.17),
        0.57 * Math.sin(h + 0.17),
        0.39 + 0.15 * R(),
      ]);
    }
    const tip = [R() * 0.4 - 0.2, R() * 0.4 - 0.2, -0.85 - R() * 0.65],
      top = [0.08, -0.06, 0.64];
    for (let j = 0; j < n; j++) {
      let l = (j + 1) % n;
      tri(a[j], a[l], c[j]);
      tri(c[j], a[l], c[l]);
      tri(a[l], a[j], tip);
      tri(c[j], c[l], top);
    }
    const g = new T.BufferGeometry();
    for (const [key, data, s] of [
      ["position", p, 3],
      ["bary", b, 3],
      ["facet", f, 1],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(data, s));
    g.computeVertexNormals();
    const m = new T.Mesh(g, mat);
    group.add(m);
    gems.push({
      m,
      h: (TAU * (i + R())) / 38,
      u: R(),
      s: 0.45 + 0.55 * R(),
      v: 0.34 + 0.28 * R(),
      x: R() * 6,
      y: R() * 6,
      z: R() * 6,
    });
  }
  return (t, dive) => {
    group.visible = dive > 0;
    if (!group.visible) return;
    const dt = t - 10.15,
      A = parent.aspect,
      H = Math.tan((parent.fov * Math.PI) / 360) / parent.zoom;
    mat.uniforms.fade.value = Math.min(1, dive * 1.6);
    mat.uniforms.time.value = dt;
    for (const { m, h, u, s, v, x, y, z } of gems) {
      const q = (((u + dt * v) % 1) + 1) % 1,
        r = 0.255 * Math.pow(5.6, q),
        D = 2.8 / Math.pow(5.6, q);
      const th = h + 0.12 * Math.sin(dt * 1.8 + x),
        X = Math.cos(th),
        Y = Math.sin(th),
        L = r / Math.max(Math.abs(X), Math.abs(Y));
      m.position.set(X * L * D * H * A, Y * L * D * H, -D);
      m.scale.setScalar(
        D *
          H *
          A *
          (0.013 + 0.096 * s * q * q) *
          Math.min(1, q * 12, (1 - q) * 10) *
          Math.sqrt(dive),
      );
      m.rotation.set(x + dt * (0.7 + s), y - dt * (1.2 + v), z + dt * 0.85);
      m.renderOrder = 1000 + Math.floor(q * 1000);
    }
  };
}
