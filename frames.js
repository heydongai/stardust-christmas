import { Muxer, ArrayBufferTarget } from "mp4-muxer";
// Only the production 44.1kHz stereo AAC-LC master. One chunk, 1024 priming samples.
function original(mux, b) {
  const a = new Uint8Array(b),
    v = new DataView(b);
  function box(name) {
    const i = a.findIndex(
      (x, i) =>
        x === name.charCodeAt(0) &&
        [...name].every((c, j) => a[i + j] === c.charCodeAt(0)),
    );
    if (i < 0) throw Error(name);
    return i;
  }
  const sizes = box("stsz"),
    offset = box("stco");
  if (v.getUint32(offset + 8) !== 1 || v.getUint32(sizes + 12) !== 932)
    throw Error("音轨不匹配");
  let p = v.getUint32(offset + 12);
  const stamp = (i) => Math.round((i * 1024e6) / 44100);
  for (let i = 0; i < 932; i++) {
    const n = v.getUint32(sizes + 16 + i * 4);
    if (i)
      mux.addAudioChunkRaw(
        a.subarray(p, p + n),
        "key",
        stamp(i - 1),
        stamp(i) - stamp(i - 1),
        i === 1
          ? {
              decoderConfig: {
                codec: "mp4a.40.2",
                sampleRate: 44100,
                numberOfChannels: 2,
                description: new Uint8Array([18, 16]),
              },
            }
          : undefined,
      );
    p += n;
  }
}
export async function encode({
  out,
  source,
  seconds,
  map,
  notify,
  install,
  paint,
}) {
  const fps = 24,
    total = Math.round(seconds * fps),
    stamp = (i) => Math.round((i * 1e6) / fps);
  const config = {
    codec: "avc1.420028",
    width: out.width,
    height: out.height,
    bitrate: 4600000,
    framerate: fps,
    latencyMode: "quality",
    avc: { format: "avc" },
  };
  if (!(await VideoEncoder.isConfigSupported(config)).supported)
    throw Error("编码格式不支持");
  const target = new ArrayBufferTarget(),
    mux = new Muxer({
      target,
      video: { codec: "avc", width: out.width, height: out.height },
      audio: { codec: "aac", sampleRate: 44100, numberOfChannels: 2 },
      fastStart: "in-memory",
    });
  original(mux, await (await fetch(source)).arrayBuffer());
  let i = 0,
    received = 0,
    fail,
    timer,
    last = performance.now();
  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      try {
        mux.addVideoChunk(chunk, meta);
        received++;
      } catch (e) {
        fail(e);
      }
    },
    error: (e) => fail(e),
  });
  const hidden = () => {
    if (document.hidden) fail(Error("请保持页面打开"));
  };
  try {
    await new Promise((resolve, reject) => {
      fail = reject;
      encoder.configure(config);
      document.addEventListener("visibilitychange", hidden);
      timer = setInterval(() => {
        if (performance.now() - last > 8000) reject(Error("编码超时"));
      }, 1000);
      install({
        time: () => map(Math.min(i, total - 1) / fps),
        paint(canvas, t) {
          if (i === total || encoder.encodeQueueSize >= 4) return;
          try {
            paint(canvas, t);
            const f = new VideoFrame(out, {
              timestamp: stamp(i),
              duration: stamp(i + 1) - stamp(i),
            });
            try {
              encoder.encode(f, { keyFrame: i % fps === 0 });
            } finally {
              f.close();
            }
            last = performance.now();
            i++;
            if (i % 12 === 0)
              notify("正在逐帧生成 · " + Math.floor((i * 100) / total) + "%");
            if (i === total) encoder.flush().then(resolve, reject);
          } catch (e) {
            reject(e);
          }
        },
      });
    });
    if (received !== total) throw Error("帧数不足");
    mux.finalize();
    return new Blob([target.buffer], { type: "video/mp4" });
  } finally {
    install(null);
    clearInterval(timer);
    document.removeEventListener("visibilitychange", hidden);
    if (encoder.state !== "closed") encoder.close();
  }
}
