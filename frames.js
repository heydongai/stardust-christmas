import { Muxer, StreamTarget } from "mp4-muxer";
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
  score,
  seconds,
  map,
  notify,
  install,
  paint,
}) {
  const fps = 24,
    total = Math.round(seconds * fps),
    stamp = (i) => Math.round((i * 1e6) / fps);
  const ultra = Math.max(out.width, out.height) > 1920;
  const config = {
    codec: ultra ? "avc1.420033" : "avc1.420028",
    width: out.width,
    height: out.height,
    bitrate: ultra ? 26000000 : 13000000,
    framerate: fps,
    latencyMode: "quality",
    avc: { format: "avc" },
  };
  if (!(await VideoEncoder.isConfigSupported(config)).supported)
    throw Error("编码格式不支持");
  // MP4 metadata is patched at the front on finalize. Keep immutable chunks
  // and splice only the affected byte ranges, including reserved gaps.
  let file = new Blob();
  const target = new StreamTarget({
      chunked: true,
      chunkSize: 2 * 1024 * 1024,
      onData(data, position) {
        const gap = Math.max(0, position - file.size);
        file = new Blob([
          file.slice(0, position),
          new Uint8Array(gap),
          data,
          file.slice(position + data.length),
        ]);
      },
    }),
    mux = new Muxer({
      target,
      video: { codec: "avc", width: out.width, height: out.height },
      audio: { codec: "aac", sampleRate: 44100, numberOfChannels: 2 },
      fastStart: {
        expectedVideoChunks: total,
        expectedAudioChunks: Math.ceil((seconds * 44100) / 1024) + 12,
      },
    });
  if (source) original(mux, await (await fetch(source)).arrayBuffer());
  else await music(mux, score, seconds);
  let i = 0,
    received = 0,
    fail,
    timer,
    last = performance.now();
  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      try {
        if (
          !chunk.byteLength ||
          Math.abs(chunk.timestamp - stamp(received)) > 2
        )
          throw Error("帧时间异常");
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
        if (performance.now() - last > 30000) reject(Error("编码超时"));
      }, 1000);
      install({
        abort: () => reject(Error("显存不足")),
        time: () => map(Math.min(i, total - 1) / fps),
        paint(canvas, t) {
          if (i === total || encoder.encodeQueueSize >= (ultra ? 1 : 2)) return;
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
              notify(Math.min(99, Math.floor((i * 100) / total)));
            if (i === total) encoder.flush().then(resolve, reject);
          } catch (e) {
            reject(e);
          }
        },
      });
    });
    if (received !== total) throw Error("帧数不足");
    notify(100);
    mux.finalize();
    if (!file.size) throw Error("封装失败");
    return file.slice(0, file.size, "video/mp4");
  } finally {
    install(null);
    clearInterval(timer);
    document.removeEventListener("visibilitychange", hidden);
    if (encoder.state !== "closed") encoder.close();
  }
}

async function music(mux, score, seconds) {
  if (!window.AudioEncoder) throw Error("需要支持 AAC 的浏览器");
  const rate = 44100,
    a = new OfflineAudioContext(2, seconds * rate, rate);
  score(a, 0, a.destination, seconds);
  const b = await a.startRendering();
  let error;
  const enc = new AudioEncoder({
    output: (data, meta) => mux.addAudioChunk(data, meta),
    error: (e) => (error = e),
  });
  try {
    enc.configure({
      codec: "mp4a.40.2",
      numberOfChannels: 2,
      sampleRate: rate,
      bitrate: 160000,
    });
    for (let i = 0; i < b.length; i += 1024) {
      const n = Math.min(1024, b.length - i),
        data = new Float32Array(n * 2);
      for (let c = 0; c < 2; c++)
        data.set(b.getChannelData(c).subarray(i, i + n), c * n);
      const f = new AudioData({
        format: "f32-planar",
        sampleRate: rate,
        numberOfFrames: n,
        numberOfChannels: 2,
        timestamp: Math.round((i * 1e6) / rate),
        data,
      });
      enc.encode(f);
      f.close();
      while (enc.encodeQueueSize > 64 && !error)
        await new Promise((resolve) => setTimeout(resolve, 5));
    }
    await enc.flush();
    if (error) throw error;
  } finally {
    if (enc.state !== "closed") enc.close();
  }
}
