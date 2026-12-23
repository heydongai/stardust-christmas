// Original pen paths. Coordinates use the writing baseline as y=0.
// Each array contains the advance followed by the individual pen strokes.
const script = {
  M: [
    67,
    "M-10 -22 C-25 -12 -13 -3 1 -22 S19 -60 18 -46 C17 -32 9 3 1 2 C-8 1 21 -40 32 -48 C38 -52 31 -10 29 -2 C34 -16 49 -46 58 -51 C66 -55 41 14 67 -9",
  ],
  e: [23, "M0 -9 C19 -13 17 -28 8 -21 C-3 -13 0 14 23 -9"],
  r: [
    24,
    "M0 -9 Q10 -22 9 -24 C7 -31 2 -20 13 -21 Q20 -22 18 -18 C10 1 16 3 24 -9",
  ],
  y: [
    29,
    "M0 -9 Q10 -32 8 -19 C5 -4 5 11 23 -20 L22 -22 C21 9 15 34 5 28 C-4 22 20 5 29 -9",
  ],
  C: [
    49,
    "M37 -31 C54 -45 43 -65 17 -44 C-10 -21 -1 21 33 -4 C60 -23 21 -12 14 1",
  ],
  h: [
    32,
    "M0 -9 C26 -30 21 -66 13 -45 C9 -36 6 -12 4 0 C10 -13 28 -37 23 -12 C21 1 25 3 32 -9",
  ],
  i: [16, "M0 -9 Q14 -34 8 -15 C5 -3 8 5 16 -9", "M11 -31 l.3 -1.4"],
  s: [23, "M0 -9 Q15 -30 12 -23 C7 -18 24 -6 11 -1 C3 2 0 -5 5 -4 Q16 0 23 -9"],
  t: [18, "M0 -9 L13 -37 C8 -22 1 15 18 -9", "M-1 -24 Q16 -26 23 -25"],
  m: [
    46,
    "M0 -9 C11 -31 9 -18 5 0 C18 -30 26 -28 20 -1 C30 -25 42 -31 37 -12 Q34 8 46 -9",
  ],
  a: [
    30,
    "M0 -9 C10 -30 24 -22 17 -17 C13 -33 -5 -3 7 0 Q13 2 21 -21 C19 -10 18 6 30 -9",
  ],
  " ": [24],
};
const ease = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
};
function strokes() {
  const points = [];
  let x = 0,
    len = 0;
  for (const char of "Merry Christmas") {
    const [width, ...paths] = script[char];
    for (const path of paths) {
      const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
      el.setAttribute("d", path);
      const L = el.getTotalLength(),
        n = Math.ceil(L / 1.25);
      for (let j = 0; j <= n; j++) {
        const pt = el.getPointAtLength((L * j) / n),
          prev = points.at(-1);
        const a = x + pt.x - 0.24 * pt.y,
          b = pt.y - 0.027 * x;
        const d = prev ? Math.hypot(a - prev.x, b - prev.y) : 0;
        if (j === 0 && d > 2) len += Math.min(22, d * 0.56);
        else len += d;
        points.push({
          x: a,
          y: b,
          l: len,
          move: j === 0,
          w:
            1.15 +
            2.25 *
              ease(0.13 + (0.8 * (b - (prev?.y ?? b))) / Math.max(0.01, d)),
        });
      }
    }
    x += width;
  }
  return { points, len, width: x + 21 };
}
export function starWriting() {
  const canvas = document.createElement("canvas");
  canvas.id = "tree-writing";
  canvas.style.cssText =
    "position:fixed;inset:0;pointer-events:none;width:100%;height:100%;z-index:1";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const ctx = canvas.getContext("2d"),
    { points, len, width } = strokes();
  let visible = false;
  return (t, origin, slim, greeting) => {
    if (t < 19.9 || t >= 26) {
      if (visible) ctx.clearRect(0, 0, canvas.width, canvas.height);
      visible = false;
      return;
    }
    const [ew, eh] = (canvas.dataset.exportSize || "").split(",").map(Number);
    const W = ew || innerWidth,
      H = eh || innerHeight,
      dpr = ew ? 1 : Math.min(2, devicePixelRatio || 1);
    if (
      canvas.width !== Math.round(W * dpr) ||
      canvas.height !== Math.round(H * dpr)
    ) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    visible = true;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const span = Math.min(W * (slim ? 0.8 : 0.428), H * (slim ? 0.72 : 1.28));
    const scale = span / width,
      cx = W * (slim ? 0.5 : 0.742),
      x0 = cx - span / 2 + 17 * scale,
      base = H * (slim ? 0.118 : 0.454) + 19 * scale;
    const fade = 1 - ease((t - 25.22) / 0.78);
    const pathPoint = (time) => {
      const f = (time - 20.55) / 2.65;
      if (f < 0) {
        const p = ease((time - 19.9) / 0.65),
          q = 1 - p;
        return {
          x:
            origin.x * q +
            (x0 + points[0].x * scale) * p +
            W * (slim ? -0.062 : 0.05) * Math.sin(Math.PI * p),
          y:
            origin.y * q +
            (base + points[0].y * scale) * p -
            H * (slim ? 0.012 : 0.069) * Math.sin(Math.PI * p),
          index: 0,
        };
      }
      const u = Math.min(1, f) * len;
      let lo = 0,
        hi = points.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (points[mid].l > u) hi = mid;
        else lo = mid;
      }
      const a = points[lo],
        b = points[hi],
        v = (u - a.l) / Math.max(0.0001, b.l - a.l);
      return {
        x: x0 + scale * (a.x + v * (b.x - a.x)),
        y: base + scale * (a.y + v * (b.y - a.y)),
        index: hi,
      };
    };
    const tip = pathPoint(t);
    ctx.save();
    ctx.translate(x0, base);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#fff2f7";
    ctx.globalAlpha = fade;
    // Filled nib stamps overlap without accumulating alpha while fading out.
    ctx.beginPath();
    for (let j = 0; j < tip.index; j++) {
      const a = points[j],
        r = Math.max(0.68 / scale, a.w * 0.58);
      ctx.moveTo(a.x + r, a.y);
      ctx.arc(a.x, a.y, r, 0, 2 * Math.PI);
    }
    ctx.shadowBlur = 7 * dpr;
    ctx.shadowColor = "#ffbe59bb";
    ctx.fill();
    ctx.restore();
    if (t < 23.6) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const shine =
        fade * ease((t - 19.9) / 0.085) * (1 - ease((t - 23.2) / 0.4));
      const size = Math.min(19, Math.max(10, span * 0.034));
      for (let j = 1; j < 76; j++) {
        const k = j / 76,
          at = t - k * (t < 20.55 ? 0.24 : 0.15);
        if (at < 19.9) continue;
        const p = pathPoint(at);
        ctx.fillStyle = "#ffb0d2";
        ctx.globalAlpha =
          shine * (1 - k) * (0.48 + 0.32 * Math.sin(j * 11 + t * 42));
        ctx.beginPath();
        ctx.arc(
          p.x + size * k * 0.48 * Math.cos(j * 3.72),
          p.y + size * k * 0.66 * Math.sin(j * 2.36),
          0.48 + 1.11 * (1 - k),
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.translate(tip.x, tip.y);
      ctx.globalAlpha = shine;
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 1.95);
      g.addColorStop(0, "#ffe7ee");
      g.addColorStop(0.2, "#ffbd697f");
      g.addColorStop(1, "#ffad5400");
      ctx.fillStyle = g;
      ctx.fillRect(-2 * size, -2 * size, 4 * size, 4 * size);
      ctx.fillStyle = "#fffaff";
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(-1.7, 0);
        ctx.lineTo(0, size * (1 + 0.21 * Math.sin(21 * t)));
        ctx.lineTo(1.7, 0);
        ctx.fill();
      }
      ctx.restore();
    }
    if (t > 23.2) {
      greeting ??= "如果星星可以许愿，\n那今晚的每一颗，都送给你。";
      ctx.save();
      const fs = Math.max(11, Math.min(43, span * 0.052));
      ctx.font = "400 " + fs + 'px "Songti SC","Noto Serif CJK SC",serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffedbd";
      ctx.shadowColor = "#ffbc64";
      ctx.shadowBlur = 6 * dpr;
      if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
      const lines = greeting.trim().split(/\r?\n/);
      if (lines.length === 1 && Array.from(lines[0]).length > 20) {
        const text = Array.from(lines[0]),
          mid = Math.ceil(text.length / 2);
        lines.splice(
          0,
          1,
          text.slice(0, mid).join(""),
          text.slice(mid).join(""),
        );
      }
      if (lines.length > 2)
        lines.splice(1, lines.length - 1, lines.slice(1).join(" "));
      const chars = Math.max(
        1,
        ...lines.map((line) => Math.min(20, Array.from(line).length)),
      );
      if ("letterSpacing" in ctx)
        ctx.letterSpacing =
          Math.max(0, Math.min(fs * 0.19, (span * 0.95) / chars - fs)) + "px";
      lines.forEach((line, j) => {
        line = Array.from(line).slice(0, 20).join("");
        const f = ease((t - 23.2 - j * 0.16) / 0.42);
        ctx.globalAlpha = fade * f;
        ctx.fillText(
          line,
          cx,
          base + 32 * scale + fs * (1 + j * 1.52) + 5 * (1 - f),
          span * 0.96,
        );
      });
      ctx.restore();
    }
  };
}
