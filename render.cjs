require("fs").mkdirSync("frames-4k", { recursive: true });
const { chromium } = require(process.cwd() + "/node_modules/playwright"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: [
      "--enable-unsafe-swiftshader",
      "--disable-background-timer-throttling",
    ],
  });
  try {
    let p = await b.newPage({
      deviceScaleFactor: 2,
      viewport: { width: 1920, height: 1080 },
    });
    p.on("pageerror", console.error);
    await p.addInitScript(() => {
      window.requestAnimationFrame = (f) => (window.step = f);
    });
    await p.goto(
      new URL("/?pure", process.argv[2] || "http://localhost:5178").href,
    );
    await p.waitForFunction(
      () => typeof window.step === "function",
      {},
      { polling: 100 },
    );
    console.log(
      await p.evaluate(() => {
        let gl = document.querySelector("canvas").getContext("webgl2");
        return [
          gl.getParameter(
            gl.getExtension("WEBGL_debug_renderer_info")
              .UNMASKED_RENDERER_WEBGL,
          ),
          document.querySelectorAll("canvas").length,
        ];
      }),
    );
    await p.keyboard.press("Space");
    await p.evaluate(() => {
      let [gl, title, fade] = document.querySelectorAll("canvas"),
        out = document.createElement("canvas");
      out.width = 3840;
      out.height = 2160;
      let ctx = out.getContext("2d"),
        s = document.getElementById("seek");
      if (gl.width !== 3840 || gl.height !== 2160)
        throw Error(gl.width + "x" + gl.height);
      window.snap = (i) => {
        s.step = "any";
        s.value =
          i < 105
            ? (i * 5.45) / 105
            : i < 548
              ? 5.45 + ((i - 105) * 17.8) / 443
              : 23.25 + ((i - 548) * 1.9) / 100;
        s.dispatchEvent(new Event("input"));
        window.step(performance.now());
        ctx.drawImage(gl, 0, 0, 3840, 2160);
        if (i > 449) ctx.drawImage(title, 0, 0, 3840, 2160);
        return out.toDataURL("image/jpeg", 0.975).split(",")[1];
      };
    });
    for (let i of [...Array.from({ length: 648 }, (_, i) => i)]) {
      const file = "frames-4k/" + String(i).padStart(4, "0") + ".jpg";
      if (fs.existsSync(file)) continue;
      const data = await p.evaluate((i) => snap(i), i);
      fs.writeFileSync(file, Buffer.from(data, "base64"));
      if (i % 50 === 0) console.log(i, new Date());
    }
  } finally {
    await b.close();
  }
})();
