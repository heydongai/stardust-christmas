import { webkit } from "playwright";
const b = await webkit.launch();
try {
  const p = await b.newPage();
  await p.setContent("<input type=file><video muted playsinline></video>");
  await p.locator("input").setInputFiles(process.argv[2]);
  const result = await p.evaluate(async () => {
    const v = document.querySelector("video");
    v.src = URL.createObjectURL(document.querySelector("input").files[0]);
    let last = 0,
      max = 0,
      n = 0;
    function tick(_, m) {
      n++;
      max = Math.max(max, m.mediaTime - last);
      last = m.mediaTime;
      v.requestVideoFrameCallback(tick);
    }
    v.requestVideoFrameCallback(tick);
    await v.play();
    await new Promise((ok, bad) => {
      v.onended = ok;
      setTimeout(() => bad(Error("timeout")), 30000);
    });
    return { n, max, last, duration: v.duration };
  });
  console.log(result);
  if (result.n < 2 || result.max > 0.5 || result.duration - result.last > 0.5)
    throw Error("Playback stalled");
} finally {
  await b.close();
}
