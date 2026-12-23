export function tree(add) {
  const H = 5,
    R = 1.8,
    rnd = Math.random,
    PI2 = Math.PI * 2;
  const greens = [0x14532d, 0x1f7a33, 0x2f9e44];
  // ① 树冠：锥面均匀采样，半径随高度线性收分
  for (let i = 0; i < 2200; i++) {
    const y = rnd() * H,
      r = R * (1 - y / H),
      a = rnd() * PI2;
    add(Math.cos(a) * r, y, Math.sin(a) * r, greens[(rnd() * 3) | 0]);
  }
  // ② 金灯带：绕树螺旋5圈，半径外扩0.07防止埋进锥面
  for (let i = 0; i < 360; i++) {
    const t = i / 360,
      y = t * H,
      r = R * (1 - t) + 0.07,
      a = t * Math.PI * 10;
    add(Math.cos(a) * r, y, Math.sin(a) * r, 0xffd166);
  }
  // ③ 顶星：半径0.16球面簇，悬于树顶上方
  for (let i = 0; i < 50; i++) {
    const u = rnd() * 2 - 1,
      s = Math.sqrt(1 - u * u) * 0.16,
      a = rnd() * PI2;
    add(Math.cos(a) * s, H + 0.18 + u * 0.16, Math.sin(a) * s, 0xfff3b0);
  }
}
export function flight(t) {
  const lerp = (a, b, u) => a + (b - a) * u;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const smooth = (u) => u * u * (3 - 2 * u);

  // 世界坐标航点 [秒, x, y, z]。绕过树冠，正面留给空投特写。
  const K = [
    [0, -10, 20, -8],
    [18, -8, 12, -6],
    [23, -4.2, 5.55, -1.7],
    [26, -3.7, 5.3, 1.2],
    [29, -1.58, 6.55, 3.3],
    [32, 2.1, 6.46, 3.2],
    [35, 4.25, 5.52, 0.8],
    [39, 3.5, 5.76, -2.5],
    [44, 9, 14, -7],
    [60, 10, 25, -9],
  ];
  // 二分查找区间
  let i = 0;
  for (let j = 1; j < K.length; j++) {
    if (K[j][0] >= t) break;
    i = j;
  }
  if (i >= K.length - 1)
    return [K[K.length - 1][1], K[K.length - 1][2], K[K.length - 1][3]];

  const [t0, x0, y0, z0] = K[i];
  const [t1, x1, y1, z1] = K[i + 1];
  const u = smooth(clamp((t - t0) / (t1 - t0), 0, 1));

  return [lerp(x0, x1, u), lerp(y0, y1, u), lerp(z0, z1, u)];
}
export function gesture(p) {
  // 两点距离（z 若存在则计入，兼容 2D 点）
  const dist = (i, j) =>
    Math.hypot(p[i].x - p[j].x, p[i].y - p[j].y, (p[i].z || 0) - (p[j].z || 0));

  // 手部尺度：手腕(0) → 中指掌指关节(9)，用于归一化，避免远近误判
  const scale = dist(0, 9) + 1e-6;

  // 捏合：拇指尖(4) 与食指尖(8) 相距足够近
  const pinch = dist(4, 8) / scale;
  if (pinch < 0.4) return "pinch";

  // 四指伸直：指尖到手腕距离显著大于掌指关节到手腕距离
  const fingers = [
    [8, 5], // 食指尖 / 食指 MCP
    [12, 9], // 中指尖 / 中指 MCP
    [16, 13], // 无名指尖 / 无名指 MCP
    [20, 17], // 小指尖 / 小指 MCP
  ];
  const extended = fingers.filter(
    ([tip, mcp]) => dist(tip, 0) > dist(mcp, 0) * 1.2,
  ).length;

  if (extended >= 4 && pinch > 0.6) return "open";
  return "none";
}
export function heart() {
  // Two lobes with a continuous rounded front and back.
  const a = Math.random() * Math.PI * 2,
    z = Math.random() * 2 - 1;
  const r = Math.sqrt(1 - z * z),
    x = r * Math.sin(a);
  return [
    2.12 * x,
    1.65 * r * Math.cos(a) + 1.33 * Math.pow(Math.abs(x), 0.69) - 0.65,
    1.24 * z,
  ];
}
