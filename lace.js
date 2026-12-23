// Outer sprays only. Each whorl has a different pitch, offset and droop.
// Tangential sweep makes the curved rachis visible from the front as well
// as at the silhouette. Alternate vanes fold up from opposite sides.
export function lace(dot, r) {
  const { sin, cos, PI } = Math;
  const tau = PI * 2;
  for (let tier = 0; tier < 12; tier++) {
    const h = (tier + 0.32) / 12,
      scale = 1 - h;
    const count = Math.round(5 + 14 * scale);
    const phase = tier * 2.399963 + 0.36 * r();
    for (let arm = 0; arm < count; arm++) {
      const a = phase + (tau * (arm + 0.6 * r())) / count;
      const reach = 2.03 * scale ** 0.91 * (0.89 + 0.21 * r());
      const rootY =
        0.045 +
        5.12 * h +
        (0.085 * sin(3 * a + phase) + 0.138 * (r() - 0.5)) * (0.36 + scale);
      const curl = (r() < 0.5 ? -1 : 1) * (0.13 + 0.22 * r());
      const height = (0.29 + 0.28 * r()) * scale ** 0.58;
      const sag = height * (0.43 + 0.48 * r()),
        tip = height * (0.32 + 0.44 * r());
      const glow = (0.62 + 0.46 * r()) * (0.55 + 0.51 * scale);
      const width = (0.115 + 0.145 * r()) * scale ** 0.61;
      const ribs = 16,
        steps = 12;
      // t follows the outer 60% of a branch. Collar and tips are deliberately
      // staggered so that there is no horizontal ring of equally bright points.
      function particle(t, side, v, spread) {
        const angle = a + curl * (1 - t * t);
        const s = sin(angle),
          c = cos(angle);
        const d = spread * v;
        const rad = reach * (0.38 + 0.62 * t) + d * (0.39 + 0.31 * v);
        const offset = side * d * (1 - 0.21 * v);
        const y =
          rootY +
          sag * (1 - t) ** 2 +
          tip * t ** 4 +
          0.04 * scale * sin(5 * t + phase) +
          d * (0.38 + 0.38 * v + side * 0.24) +
          0.016 * (r() - 0.5);
        const shimmer = 0.62 + 0.48 * r();
        const brightness =
          glow * (0.31 + 0.71 * t) * shimmer * (side ? 0.66 + 0.65 * v : 1.17);
        dot(
          s * rad + c * offset + 0.012 * (r() - 0.5),
          y,
          c * rad - s * offset + 0.012 * (r() - 0.5),
          Math.min(1.5, brightness),
          0.016 + 0.017 * r() + 0.007 * t,
          4,
        );
      }
      for (let k = 0; k < 50; k++) particle((k + r()) / 50, 0, 0, 0);
      for (let j = 0; j < ribs; j++) {
        const t = (j + 0.52 * r()) / ribs;
        const spread =
          width *
          (0.32 + 0.68 * sin(PI * (0.12 + 0.88 * t))) *
          (0.76 + 0.45 * r());
        for (let k = 0; k < steps; k++) {
          particle(t, j % 2 ? 1 : -1, (k + r()) / steps, spread);
        }
      }
    }
  }
}
