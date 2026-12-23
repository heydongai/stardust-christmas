import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export function gifts(scene) {
  const boxes = 360,
    balls = 190;
  let seed = 391;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const layer = new T.Group();
  scene.add(layer);
  layer.add(new T.HemisphereLight(0xfff9ef, 0x9baeee, 1.35));
  for (const [x, y, z, c, p] of [
    [-4, 6, 4, 0xffebc7, 2.25],
    [2, 3, -3, 0xc2efff, 3.2],
    [3, 0, 4, 0xffe9c4, 1.1],
  ]) {
    const l = new T.DirectionalLight(c, p);
    l.position.set(x, y, z);
    layer.add(l);
  }
  const parts = [],
    box = new RoundedBoxGeometry(1, 1, 1, 1, 0.045),
    sphere = new T.SphereGeometry(0.5, 24, 16);
  function part(geo, ball, color, x, y, z, w, h, d, angle = 0) {
    const mesh = new T.InstancedMesh(
      geo,
      new T.MeshPhongMaterial({
        transparent: true,
        shininess: 60,
        specular: 0x555555,
      }),
      ball ? balls : boxes,
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = 10;
    layer.add(mesh);
    const o = new T.Object3D();
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.rotation.z = angle;
    o.updateMatrix();
    parts.push({ mesh, ball, color, local: o.matrix });
  }
  part(box, false, null, 0, -0.075, 0, 1, 0.77, 1);
  part(box, false, null, 0, 0.405, 0, 1.055, 0.21, 1.055);
  part(box, false, 1, 0, 0.03, 0, 0.119, 0.98, 1.062);
  part(box, false, 1, 0, 0.03, 0, 1.062, 0.99, 0.119);
  for (const sign of [-1, 1])
    part(
      new T.TorusGeometry(0.16, 0.034, 8, 24),
      false,
      1,
      sign * 0.161,
      0.633,
      0,
      1.14,
      0.54,
      1.65,
      sign * 0.43,
    );
  part(sphere, false, 1, 0, 0.6, 0, 0.19, 0.18, 0.19);
  part(sphere, true, null, 0, 0, 0, 1, 1, 1);
  part(box, true, 1, 0, 0.51, 0, 0.23, 0.14, 0.23);
  // Folded ribbon tails and a raised lid seam.
  for (const sign of [-1, 1])
    part(
      box,
      false,
      1,
      sign * 0.14,
      0.533,
      -0.21,
      0.108,
      0.028,
      0.4,
      sign * 0.09,
    );
  part(
    new T.TorusGeometry(0.1, 0.021, 8, 20),
    true,
    1,
    0,
    0.68,
    0,
    0.86,
    1,
    1,
    0,
  );
  const items = Array.from({ length: boxes + balls }, (_, i) => ({
    ball: i >= boxes,
    lon: rand() * 6.283,
    h: rand() * 2 - 1,
    r: 0.2 + 0.91 * Math.sqrt(rand()),
    rate: 0.32 + 0.25 * rand(),
    size: i < boxes ? 0.067 + 0.121 * rand() ** 4 : 0.046 + 0.119 * rand() ** 3,
    body: new T.Color(
      (i < boxes
        ? [0xd5122e, 0x008869, 0xac071e, 0x137b9a, 0xbcdff7]
        : [0xffb529, 0xc80919, 0xffd56d, 0x098cb9, 0xeefaff])[i % 5],
    ),
    ribbon: new T.Color(i % 5 === 4 ? 0x315394 : i % 3 ? 0xffdc89 : 0xfff4d5),
  }));
  const obj = new T.Object3D(),
    matrix = new T.Matrix4(),
    color = new T.Color(),
    smooth = T.MathUtils.smoothstep;
  return (t, aspect) => {
    layer.visible = t > 5.65 && t < 16.6;
    if (!layer.visible) return;
    for (const { mesh } of parts) mesh.count = 0;
    for (const item of items) {
      const { ball, lon, h, r, rate, size, body, ribbon } = item;
      const u = t - 0.065 * r * Math.abs(h),
        back = smooth(u, 13.42, 15.86),
        k =
          (1 -
            (1 - T.MathUtils.clamp((u - 6.18) / (0.23 + 0.49 * r), 0, 1)) **
              3) *
          (1 - back);
      const a = lon + (u - 6) * rate + back * 1.45,
        d = Math.sqrt(1 - 0.58 * h * h) * r;
      const x = Math.cos(a) * d * (0.6 + k * 4.58) * Math.min(1, aspect * 0.7),
        z = Math.sin(a) * d * (0.55 + 3.95 * k);
      const y =
        2.62 + h * (2.18 + 1.24 * k) + 0.33 * k * Math.sin(a + lon + t * 0.48);
      const edge = smooth(Math.abs(x) - 0.36 * (5.45 - y), -0.22, 0.2);
      const scale =
        size *
        (ball ? 1 : 1 + 0.15 * smooth(z, 2.55, 4.48)) *
        smooth(k, 0.03, 0.62) *
        (0.42 + 0.65 * r) *
        (0.88 + 0.12 * edge);
      if (scale < 0.002) continue;
      obj.position.set(x, y, z);
      obj.scale.setScalar(scale);
      obj.rotation.set(
        0.34 * Math.sin(a),
        lon + t * 0.36,
        0.41 * Math.sin(a * 1.56 + lon),
      );
      obj.updateMatrix();
      for (const p of parts)
        if (p.ball === ball) {
          const m = p.mesh,
            i = m.count++;
          m.setMatrixAt(i, matrix.multiplyMatrices(obj.matrix, p.local));
          m.setColorAt(
            i,
            color
              .copy(p.color ? ribbon : body)
              .multiplyScalar(0.37 + 0.62 * smooth(z, -3, 2)),
          );
        }
    }
    for (const { mesh } of parts) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  };
}
