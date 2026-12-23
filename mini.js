export async function mini(blob, budget) {
  if (!(budget >= 4000 && budget <= 65536)) throw new Error("bad budget");
  const bmp = await createImageBitmap(blob);
  const k = Math.min(
    1,
    (budget > 16000 ? 960 : 360) / Math.max(bmp.width, bmp.height),
  );
  const w = Math.max(1, Math.round(bmp.width * k));
  const h = Math.max(1, Math.round(bmp.height * k));
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const cx = cv.getContext("2d");
  cx.fillStyle = "#fff";
  cx.fillRect(0, 0, w, h);
  cx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const enc = (q) =>
    new Promise((res, rej) =>
      cv.toBlob(
        (b) => (b ? res(b) : rej(new Error("encode failed"))),
        "image/jpeg",
        q,
      ),
    );
  let out;
  for (let attempt = 0; attempt < 5; attempt++) {
    out = await enc(0.89);
    if (out.size <= budget) break;
    let lo = 0.38,
      hi = 0.89;
    out = await enc(lo);
    if (out.size <= budget) {
      for (let i = 0; i < 5; i++) {
        const q = (lo + hi) / 2,
          candidate = await enc(q);
        if (candidate.size <= budget) {
          lo = q;
          out = candidate;
        } else hi = q;
      }
      break;
    }
    const small = document.createElement("canvas");
    small.width = Math.max(1, Math.round(cv.width * 0.72));
    small.height = Math.max(1, Math.round(cv.height * 0.72));
    small.getContext("2d").drawImage(cv, 0, 0, small.width, small.height);
    cv.width = small.width;
    cv.height = small.height;
    cx.drawImage(small, 0, 0);
  }
  if (out.size > budget) {
    cv.width = cv.height = 0;
    throw new Error("over budget");
  }
  const u8 = new Uint8Array(await out.arrayBuffer());
  cv.width = cv.height = 0;
  let bin = "";
  for (let i = 0; i < u8.length; i += 0x8000)
    bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(bin);
}
