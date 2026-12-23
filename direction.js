export function warmth(t) {
  return 0.95 + 0.05 * Math.sin(t * Math.PI * 2);
}

export function veil(T, scene) {
  const x0 = 0,
    zT = -0.65,
    zC = 1.5,
    y0 = 0;
  const rx = 4.35,
    rz = 3.28;
  const cz = 0.87;
  const g = new T.PlaneGeometry(rx * 2, rz * 2, 1, 1);
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: T.AdditiveBlending,
    uniforms: {
      uT: { value: 0 },
      uG: { value: 0 },
      uGold: { value: new T.Color(0xffd98a) },
      uBlue: { value: new T.Color(0x102a6b) },
    },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vUv;uniform float uT,uG;uniform vec3 uGold,uBlue;
      void main(){vec2 e=(vUv-.5)*2.;float d=length(e);
      float body=(1.-smoothstep(.05,1.,d));body*=body;
      float breathe=.88+.12*sin(uT*1.35+d*4.);
      vec3 col=mix(uGold,uBlue,smoothstep(.08,.96,d));
      col*=1.18-.42*d;
      float a=body*uG*breathe;if(a<.004)discard;
      gl_FragColor=vec4(col*.092,a);}`,
  });
  const mesh = new T.Mesh(g, m);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x0, y0 + 0.018, cz);
  mesh.renderOrder = -2;
  mesh.frustumCulled = false;
  scene.add(mesh);
  return (t, ground) => {
    m.uniforms.uT.value = t || 0;
    m.uniforms.uG.value = Math.min(1, Math.max(0, ground || 0));
    mesh.visible = m.uniforms.uG.value > 0.001;
  };
}
export function embers(i) {
  const palette = [0xffd9a0, 0xffb6c1, 0xff8fa3];
  return palette.map((hex, k) => {
    const t = ((i * 7 + k * 13) % 256) / 255;
    const v = Math.round(255 * (1 - t * 0.35));
    return (
      (hex & 0xff0000) |
      (((((hex >> 8) & 0xff) * v) / 255) << 8) |
      (((hex & 0xff) * v) / 255)
    );
  });
}

export function respond(t, i) {
  const s = (a, b, e = 0.18) =>
    Math.max(0, Math.min(1, (t - a) / e, (b - t) / e));
  let stumble = 0,
    care = 0,
    pet = 0,
    watch = 0;

  // 10.05 落地：白熊踉跄，咖熊关心
  if (t >= 9.9 && t <= 11.1) {
    stumble =
      i === 0 ? s(9.95, 10.75) * (0.6 + 0.4 * Math.sin((t - 9.95) * 14)) : 0;
    care = i === 1 ? s(10.05, 11.05) : 0;
  }

  // 11.1-11.94 白熊摸狗弯腰，咖熊在侧看
  if (t >= 11.0 && t <= 12.1) {
    const e = s(11.05, 11.95, 0.22);
    pet = i === 0 ? e : 0;
    watch = i === 1 ? e * 0.9 : 0;
  }

  // 15.54-18.36 抬头看两侧烟花，平滑
  if (t >= 15.0 && t <= 18.36) {
    watch = Math.max(watch, s(15.54 + i * 0.13, 18.36, 0.4));
  }

  return { stumble, care, pet, watch };
}

// i 从 0 开始，tilt 单位为弧度
export function slot(t, i, n, portrait) {
  const side = i % 2 ? 1 : -1;
  // Alternate sides within each pair, giving even a full album a readable hold.
  const rowDuration = 3.68 / Math.ceil(n / 2);
  const start = (j) => 12.1 + Math.floor(j / 2) * rowDuration + (j % 2) * 0.18;
  const enter = start(i);
  const exit = i + 2 < n ? start(i + 2) : 15.96;
  const smooth = (v) => {
    v = Math.max(0, Math.min(1, v));
    return v * v * (3 - 2 * v);
  };
  const a = smooth((t - enter) / 0.3);
  const b = smooth((exit - t) / 0.3);
  const p = (t - enter) * 2 + i * 1.7;

  return {
    x: side * (portrait ? 0.49 : 0.59) + 0.012 * Math.sin(p),
    y: (portrait ? 0.59 : 0.12) + 0.018 * Math.cos(p) - 0.05 * (1 - a),
    alpha: i >= 0 && i < n ? a * b : 0,
    tilt: side * 0.045 + 0.012 * Math.sin(p),
  };
}
