// Read the encoded file, independently of the animation clock.
export async function verifyFilm(blob, seconds) {
  const video = document.createElement("video"),
    url = URL.createObjectURL(blob),
    c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  function wait(event, run) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error("视频读取超时")), 7000);
      video["on" + event] = () => {
        clearTimeout(timer);
        resolve();
      };
      video.onerror = () => {
        clearTimeout(timer);
        reject(Error("无法读取视频"));
      };
      run();
    });
  }
  try {
    await wait("loadedmetadata", () => (video.src = url));
    if (video.duration < seconds - 0.6) throw Error("视频不完整");
    let prev;
    for (let t = 1; t < seconds; t += 1) {
      await wait("seeked", () => (video.currentTime = t));
      ctx.drawImage(video, 0, 0, 64, 64);
      const data = ctx.getImageData(0, 0, 64, 64).data;
      if (prev && !data.some((x, i) => Math.abs(x - prev[i]) > 5))
        throw Error("检测到画面停顿");
      prev = data;
    }
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  }
}
