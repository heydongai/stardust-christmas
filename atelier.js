export function fade(age) {
  if (age < 0 || age > 2.4) return 0;
  return Math.max(0, 1 - age / 2.4);
}

export const flightGLSL = `const float TAU = 6.283185307179586;

void fireworkParticle(float age, vec3 seed, float tail, float mode, out vec2 offset, out float sparkle) {
    float t = clamp(age, 0.0, 2.4);
    float m = clamp(mode, 0.0, 2.0);
    float willow = step(0.5, m) * step(m, 1.5);
    float chrys = step(1.5, m);
    float layer = chrys * step(0.5, fract(seed.z * 1.61803398875));

    float delay = chrys * layer * 0.16;
    float lt = max(t - delay, 0.0);
    float life = mix(1.15, 2.25, willow);
    life = mix(life, mix(1.35, 1.85, layer), chrys);
    float q = clamp(lt / life, 0.0, 1.0);

    float ang = seed.x * TAU + m * 2.39996323;
    float rad = sqrt(fract(seed.y + 0.19 * layer));
    vec2 dir = vec2(cos(ang), sin(ang));
    dir = normalize(mix(dir, vec2(0.0, 1.0), willow * 0.30));
    rad *= mix(1.0, mix(0.38, 1.0, layer), chrys);

    float speed = mix(1.05, 1.65, fract(seed.z * 7.0));
    speed *= mix(1.0, 0.75, willow);
    speed *= mix(1.0, mix(0.62, 1.0, layer), chrys);
    float drag = mix(1.15, 0.80, willow);
    drag = mix(drag, 1.00, chrys);

    float travel = speed * (1.0 - exp(-drag * lt)) / drag;
    vec2 vel = dir * speed * exp(-drag * lt);
    vec2 grav = vec2(0.0, mix(-0.34, -0.48, willow));
    vec2 head = dir * rad * travel + 0.5 * grav * lt * lt;

    float trailLen = mix(0.26, 0.62, willow);
    trailLen = mix(trailLen, mix(0.18, 0.34, layer), chrys);
    float tail01 = clamp(tail, 0.0, 1.0);
    offset = head - (vel*rad+grav*lt)*min(lt,tail01*trailLen);

    float flick = 0.72 + 0.28 * sin((seed.x + seed.y) * 41.0 + t * 31.0 + tail01 * 17.0);
    float ember = (1.-smoothstep(.18,1.,q)) * pow(1.0 - tail01, 1.7);
    ember *= mix(1.0, (1.-smoothstep(.55,1.,q)) * 1.15, willow);
    sparkle = clamp(ember * flick, 0.0, 1.0);
}`;
const PALETTES = [
  [0x2e5bff, 0x8b5cf6, 0xff6fa5],
  [0x1e3a8a, 0x7c3aed, 0xf59e0b],
  [0x38bdf8, 0xa78bfa, 0xf472b6],
  [0x0f172a, 0x6366f1, 0xfbbf24],
  [0x2563eb, 0xc084fc, 0xfde68a],
  [0x1d4ed8, 0x9333ea, 0xfb7185],
];

export function palette(i) {
  return PALETTES[
    ((i % PALETTES.length) + PALETTES.length) % PALETTES.length
  ].slice();
}

export function ornaments(T, parent, rand) {
  const group = new T.Group();

  const gold = new T.MeshPhysicalMaterial({
    color: 0xffb733,
    metalness: 0.9,
    roughness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    emissive: 0x2b1900,
    emissiveIntensity: 0.3,
  });
  const ruby = new T.MeshPhysicalMaterial({
    color: 0xb20e2a,
    metalness: 0.1,
    roughness: 0.07,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    transmission: 0,
    emissive: 0x2a0008,
    emissiveIntensity: 0.45,
  });

  const geo = new T.SphereGeometry(1, 24, 16);
  const dummy = new T.Object3D();
  const COUNT = 65;
  const pts = [];

  for (let i = 0; i < COUNT; i++) {
    const t = rand() ** 1.55; // 0 底 → 1 顶
    const y = 0.49 + 4.46 * t;
    const surfaceR = 2.06 * (1 - t); // 半径线性收敛至顶点
    const r = 0.04 + rand() * 0.055; // .04–.095
    const a = rand() * Math.PI * 2;
    const rr = Math.max(surfaceR - r * 0.5, r * 1.05);
    pts.push({
      x: Math.cos(a) * rr,
      y,
      z: Math.sin(a) * rr,
      r,
      gold: rand() < 0.45,
    });
  }

  const goldPts = pts.filter((p) => p.gold);
  const rubyPts = pts.filter((p) => !p.gold);
  const imGold = new T.InstancedMesh(geo, gold, goldPts.length);
  const imRuby = new T.InstancedMesh(geo, ruby, rubyPts.length);

  goldPts.forEach((p, i) => {
    dummy.position.set(p.x, p.y, p.z);
    dummy.scale.setScalar(p.r);
    dummy.updateMatrix();
    imGold.setMatrixAt(i, dummy.matrix);
  });
  rubyPts.forEach((p, i) => {
    dummy.position.set(p.x, p.y, p.z);
    dummy.scale.setScalar(p.r);
    dummy.updateMatrix();
    imRuby.setMatrixAt(i, dummy.matrix);
  });

  imGold.instanceMatrix.needsUpdate = true;
  imRuby.instanceMatrix.needsUpdate = true;

  const pulse = 0.5 + 0.5 * 0.6; // 微光闪烁
  gold.emissiveIntensity = 0.2 + 0.25 * pulse;
  ruby.emissiveIntensity = 0.3 + 0.35 * pulse;

  group.add(imGold, imRuby);
  parent.add(group);
  return group;
}

export function branches(add, rand) {
  const R = rand,
    T = Math.PI * 2;
  let a = R() * T;
  for (let i = 0; i < 12; i++) {
    const n = Math.round(22 - (13 * i) / 11) + Math.floor(R() * 3);
    for (let j = 0; j < n; j++) {
      a += 2.39996323 + (R() - 0.5) * 0.38;
      const h = (i + (j + R() * 0.8) / n) / 12,
        H = 1 - h,
        L = 2.18 * H ** 0.79 * (0.78 + 0.22 * R()),
        Y = 0.65 + 4.73 * h,
        c = Math.cos(a),
        s = Math.sin(a),
        bend = (R() - 0.5) * 0.32,
        drop = (0.32 + 0.24 * R()) * H;
      for (let k = 0; k < 16; k++) {
        const t = (k + 0.3 + 0.7 * R()) / 16,
          side = k % 2 ? 1 : -1,
          b = side * L * (0.09 + 0.18 * R()) * (1 - t) ** 0.64,
          r = L * t,
          w = bend * L * t * t,
          y = Y - drop * (1.55 * t - 0.55 * t * t) + 0.15 * H * t ** 8,
          lift = (R() - 0.36) * 0.16 * H;
        for (let m = 0; m < 5; m++) {
          const u = (m + R()) / 5,
            f = r + Math.abs(b) * u * 0.56,
            g = w + b * u,
            v = y + lift * u - 0.09 * H * u * (1 - u),
            q = (m % 2 ? 1 : -1) * (0.035 + 0.075 * R()) * L * (1 - 0.65 * u);
          for (let p = 0; p < 5; p++) {
            const d = (p + R()) / 5,
              e = R() * T,
              l = (0.02 + 0.065 * R()) * H ** 0.45,
              x = f + Math.abs(q) * d * 0.68 + l * Math.cos(e),
              z = g + q * d + l * Math.sin(e),
              height = v + Math.abs(q) * d * d * 0.42 + l * (R() * 1.6 - 0.45),
              light = Math.min(
                1,
                0.09 +
                  0.29 * t +
                  0.19 * u +
                  0.15 * d +
                  0.17 * Math.max(0, c - s * 0.5) +
                  0.16 * R(),
              ),
              silver = R() < 0.035 + 0.13 * light ** 3;
            add(
              c * x - s * z,
              Math.max(0.25, Math.min(5.38, height)),
              s * x + c * z,
              silver
                ? 0x98dcd5
                : light > 0.72
                  ? 0x398f81
                  : light > 0.48
                    ? 0x176359
                    : 0x093e37,
              Math.min(0.55, 0.14 + 0.32 * light + (silver ? 0.09 : 0)),
            );
          }
        }
      }
    }
  }
}
