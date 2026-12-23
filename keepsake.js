import { encode } from "./frames.js";
import { verifyFilm } from "./verify-film.js";
export const brand = {
  name: "HeyDong",
  address: "heydongai.com/tree",
  enabled: true,
};
export function count(event) {
  try {
    const k = "tree.stats." + event;
    localStorage.setItem(k, String((Number(localStorage.getItem(k)) || 0) + 1));
  } catch {}
}
export function installCTA(recipient) {
  if (!recipient) return () => {};
  const link = document.createElement("a");
  link.textContent = "我也想制作一棵  ›";
  link.rel = "noreferrer";
  const url = new URL(
    location.protocol === "file:"
      ? "https://" + brand.address + "/"
      : location.href,
  );
  url.hash = "";
  url.search = "?create=1";
  link.href = url.href;
  link.style.cssText =
    "position:fixed;left:50%;bottom:max(5%,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:14;color:#ffead4;font:15px system-ui;text-align:center;text-decoration:none;white-space:nowrap;padding:10px 21px;background:#140d1aca;border:1px solid #ffd2ae70;border-radius:25px;transition:opacity .45s;opacity:0;pointer-events:none";
  if (brand.enabled) {
    const label = document.createElement("small");
    label.textContent = "✦   Made with " + brand.name;
    label.style.cssText =
      "display:block;font:italic 13px Georgia;color:#ffdbb7;margin:0 0 4px";
    link.prepend(label);
  }
  link.onclick = () => count("remake-click");
  document.body.append(link);
  link.inert = true;
  let shown = false;
  return (t) => {
    if (t >= 21.92 && !shown) {
      shown = true;
      link.inert = false;
      link.style.opacity = 1;
      link.style.pointerEvents = "auto";
    }
  };
}
export let job = null;
export async function record({
  source,
  seconds,
  map,
  score,
  pause,
  seek,
  draft,
  notify,
}) {
  if (job) throw Error("正在录制");
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream)
    throw Error("浏览器不支持录制，可保存离线贺卡");
  const mime = [
    "video/mp4;codecs=avc1.42E01F,mp4a.40.2",
    "video/mp4",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ].find((x) => MediaRecorder.isTypeSupported(x));
  if (!mime) throw Error("当前浏览器无法编码视频");
  const audio = new AudioContext(),
    target = audio.createMediaStreamDestination(),
    out = document.createElement("canvas"),
    ctx = out.getContext("2d");
  const mobile = navigator.maxTouchPoints > 0;
  const scale = Math.min(
    (mobile ? 1280 : 1920) / Math.max(innerWidth, innerHeight),
    (mobile ? 720 : 1080) / Math.min(innerWidth, innerHeight),
    2,
  );
  out.width = Math.round((innerWidth * scale) / 2) * 2;
  out.height = Math.round((innerHeight * scale) / 2) * 2;
  if (source && window.VideoEncoder && window.VideoFrame) {
    pause(true);
    seek(0);
    try {
      const blob = await encode({
        out,
        source,
        seconds,
        map,
        notify,
        install: (v) => (job = v),
        paint(canvas, t) {
          ctx.drawImage(canvas, 0, 0, out.width, out.height);
          const writing = document.getElementById("tree-writing");
          if (writing && t >= 19.9)
            ctx.drawImage(writing, 0, 0, out.width, out.height);
          drawBrand(ctx, t, draft);
        },
      });
      notify("正在检查成片…");
      await verifyFilm(blob, seconds);
      count("export");
      await audio.close();
      seek(0);
      pause(false);
      return new File([blob], "星尘圣诞夜.mp4", { type: "video/mp4" });
    } catch (e) {
      console.warn("逐帧编码失败", e.message);
      if (document.hidden) {
        await audio.close();
        pause(false);
        throw e;
      }
      notify("切换兼容录制…");
    }
  }
  const stream = out.captureStream(mobile ? 24 : 30);
  stream.addTrack(target.stream.getAudioTracks()[0]);
  const chunks = [];
  let rec, src, timer, stop, abort;
  const hidden = () => {
    if (document.hidden) abort?.(Error("离开页面，录制已取消"));
  };
  try {
    await audio.resume();
    if (source) {
      const buffer = await (await fetch(source)).arrayBuffer();
      src = audio.createBufferSource();
      src.buffer = await audio.decodeAudioData(buffer);
      src.connect(target);
    }
    pause(true);
    seek(0);
    rec = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: mobile ? 4200000 : 8000000,
      audioBitsPerSecond: 192000,
    });
    const done = new Promise((resolve, reject) => {
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      rec.onstop = resolve;
      rec.onerror = () => reject(Error("编码失败，请尝试系统浏览器"));
      abort = reject;
    });
    document.addEventListener("visibilitychange", hidden);
    const begin = audio.currentTime;
    let previous = -1,
      lastPaint = 0;
    const video = stream.getVideoTracks()[0];
    const stall = () => abort(Error("画面中断，请保持前台并重试"));
    video.onended = stall;
    const start = performance.now();

    rec.start();
    src?.start(begin);
    job = {
      time() {
        return map(Math.min(seconds - 0.01, audio.currentTime - begin));
      },
      paint(canvas, t) {
        const elapsed = audio.currentTime - begin;
        if (elapsed - lastPaint > 1.2 || video.muted) {
          stall();
          return;
        }
        if (lastPaint && elapsed - lastPaint < 1 / (mobile ? 26 : 33)) return;
        lastPaint = elapsed;
        if (score) score(audio, t, target);
        ctx.drawImage(canvas, 0, 0, out.width, out.height);
        const writing = document.getElementById("tree-writing");
        if (writing && t >= 19.9)
          ctx.drawImage(writing, 0, 0, out.width, out.height);
        drawBrand(ctx, t, draft);
        video.requestFrame?.();
        if (Math.floor(elapsed) !== previous) {
          previous = Math.floor(elapsed);
          notify(
            "正在生成视频 · " +
              Math.min(99, Math.round((elapsed * 100) / seconds)) +
              "%",
          );
        }
      },
    };
    timer = setInterval(() => {
      if (
        performance.now() - start > seconds * 1000 + 2500 ||
        audio.currentTime - begin - lastPaint > 1200 / 1000
      )
        return stall();
      if (audio.currentTime - begin >= seconds && rec.state === "recording") {
        if (lastPaint < seconds - 0.45) return stall();
        rec.stop();
      }
    }, 80);
    await done;
    const blob = new Blob(chunks, { type: mime.split(";")[0] });
    if (blob.size < 1024) throw Error("视频未生成，请重试");
    notify("正在检查成片…");
    await verifyFilm(blob, seconds);
    count("export");
    return new File(
      [blob],
      "星尘圣诞夜." + (mime.includes("mp4") ? "mp4" : "webm"),
      { type: blob.type },
    );
  } finally {
    job = null;
    clearInterval(timer);
    document.removeEventListener("visibilitychange", hidden);
    if (rec?.state === "recording") rec.stop();
    stream.getTracks().forEach((t) => t.stop());
    await audio.close();
    seek(0);
    pause(false);
  }
}
function drawBrand(ctx, t, draft) {
  const { width: w, height: h } = ctx.canvas;
  const size = Math.min(w * 0.045, h * 0.043);
  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff0d9";
  ctx.shadowColor = "#000";
  ctx.shadowBlur = 6;
  if (t < 3) {
    ctx.globalAlpha = Math.min(1, (3 - t) / 0.55);
    ctx.font = "500 " + size + "px system-ui";
    ctx.fillText(
      "✧  致 " + (draft.to || "你") + "  ✧",
      w / 2,
      h * 0.13,
      w * 0.88,
    );
    ctx.font = size * 0.78 + "px system-ui";
    ctx.fillText(
      (draft.from || "有人") + " 为你点亮了这棵圣诞树",
      w / 2,
      h * 0.13 + size * 1.45,
      w * 0.88,
    );
  }
  if (brand.enabled) {
    const fade = Math.min(1, Math.max(0, (t - 21.9) / 0.8));
    ctx.globalAlpha = 0.94 * fade;
    ctx.textAlign = "center";
    ctx.font = "italic " + size * 0.81 + "px Georgia";
    ctx.fillText("✦  Made with " + brand.name, w * 0.5, h * 0.88);
    ctx.font = size * 0.69 + "px system-ui";
    ctx.fillText(brand.address, w * 0.5, h * 0.88 + size * 1.08);
  }
  ctx.restore();
}
