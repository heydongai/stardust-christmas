import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("screens", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: [
    "--enable-unsafe-swiftshader",
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
});
try {
  const p = await browser.newPage({ viewport: { width: 1000, height: 640 } });
  let errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" && !m.text().startsWith("INFO:"))
      errors.push(m.text().slice(0, 280));
  });
  await p.goto(process.env.URL || "http://localhost:5178");
  await p.waitForFunction(() =>
    document.querySelector("#hint").innerText.includes("拖动"),
  );
  await p.locator("#sound").click();
  await p.keyboard.press("Space");
  async function frame(t, name = t) {
    await p.locator("#seek").evaluate((e, t) => {
      e.value = t;
      e.dispatchEvent(new Event("input"));
    }, t);
    await p.waitForTimeout(510);
    await p.screenshot({ path: "screens/" + name + ".jpg" });
  }
  await p.keyboard.press("h");
  for (let t of [
    0, 1, 2.4, 3.4, 4.5, 5.5, 6.4, 7.25, 7.6, 7.7, 8.2, 8.6, 8.85, 9.6, 10.5,
    14, 16, 16.6, 17.5, 17.8, 19.8, 20, 20.4, 21.5, 21.8, 24.99, 23.8, 25, 25.6,
    25.98,
  ]) {
    await frame(t);
    if (t === 16) {
      let a = await p.screenshot();
      await p.waitForTimeout(400);
      assert(a.equals(await p.screenshot()), "Paused pose drift");
    }
  }
  await p.setViewportSize({ width: 390, height: 844 });
  for (const t of [0, 2.4, 3.4, 5.5, 6.4, 7.7, 8.85, 10, 14, 17.5, 23.8, 25.98])
    await frame(t, "vertical-" + t);
  await p.setViewportSize({ width: 1000, height: 640 });
  await p.keyboard.press("h");
  await frame(14, "paused");
  await p.locator("#photo").setInputFiles(["screens/1.jpg", "screens/14.jpg"]);
  await p.waitForFunction(() => !document.querySelector("#mode").hidden);
  await p.keyboard.press("Space");
  await frame(14, "album");
  await p.mouse.click(500, 424);
  await p.waitForSelector("dialog[open]");
  await p.waitForFunction(
    () => document.querySelector("#pic").naturalWidth > 0,
  );
  await p.locator("#closeCard").click();
  await p.locator("#hands").click();
  await p.waitForFunction(() => !document.querySelector("#hands").disabled);
  assert.equal(await p.locator("#hands").innerText(), "关闭手势");
  await p.setViewportSize({ width: 390, height: 844 });
  await frame(14, "mobile");
  console.log("runtime errors", errors);
  assert.equal(errors.length, 0);
} finally {
  await browser.close();
}
