export function validate(o) {
  const err = (m) => {
    throw new Error(m);
  };
  const cnt = (s) => [...s].length;
  if (!o || typeof o !== "object" || Array.isArray(o)) err("invalid card");
  const from = typeof o.from === "string" ? o.from : "";
  const to = typeof o.to === "string" ? o.to : "";
  if (typeof o.message !== "string") err("message");
  if (cnt(from) > 12 || cnt(to) > 12) err("name too long");
  const lines = o.message.split("\n");
  if (lines.length < 1 || lines.length > 2) err("message lines");
  if (lines.some((l) => cnt(l) > 20)) err("line too long");
  if (!lines.some((l) => l.trim() !== "")) err("message empty");
  const raw = Array.isArray(o.photos) ? o.photos : [];
  if (raw.length > 12) err("too many photos");
  const photos = [];
  for (const p of raw) {
    if (
      typeof p !== "string" ||
      /^data:/.test(p) ||
      p.length % 4 !== 0 ||
      !/^[A-Za-z0-9+/]*={0,2}$/.test(p)
    )
      err("bad photo");
    let buf;
    try {
      buf = Uint8Array.from(atob(p), (c) => c.charCodeAt(0));
    } catch {
      err("bad photo");
    }
    if (buf.length > 65536) err("photo too big");
    if (buf.length < 2 || buf[0] !== 0xff || buf[1] !== 0xd8) err("not JPEG");
    photos.push(p);
  }
  return {
    from,
    to,
    message: o.message,
    photos,
  };
}
