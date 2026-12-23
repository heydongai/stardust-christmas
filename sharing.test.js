import { chromium } from "playwright";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const tmp = mkdtempSync(join(tmpdir(), "wish-"));
mkdirSync("screens", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
function monitor(p) {
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 160));
  });
}
async function seek(p, t) {
  await p.locator("#seek").evaluate((el, t) => {
    el.value = t;
    el.dispatchEvent(new Event("input"));
  }, t);
  await p.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      ),
  );
}
try {
  const p = await browser.newPage({ viewport: { width: 1000, height: 700 } });
  monitor(p);
  await p.goto(process.env.URL || "http://localhost:5178");
  await p.waitForSelector("#postcard", { state: "attached" });
  await p.keyboard.press("Space");
  await p.click("#wish");
  await p.fill("[name=to]", "小鹿");
  await p.fill("[name=from]", "星星");
  const message = "如果星星可以许愿，\n那今晚的每一颗，都送给你。";
  await p.fill("#postcard textarea", message);
  await p
    .locator("#pc-files")
    .setInputFiles(["docs/preview.jpg", "docs/preview.jpg"]);
  await p.waitForSelector(".pc-strip img");
  await p
    .locator(".pc-strip img")
    .evaluateAll((imgs) => Promise.all(imgs.map((i) => i.decode())));
  await p.screenshot({ path: "screens/editor.jpg" });
  await p.click(".pc-primary");
  await p.waitForSelector(".pc-link input");
  const url = await p.inputValue(".pc-link input");
  assert.ok(url.includes("#gift="));
  const saved = p.waitForEvent("download");
  await p.click(".pc-save");
  const file = join(tmp, "card.html");
  await (await saved).saveAs(file);
  await p.click(".pc-preview");
  await p.waitForSelector("#postcard-intro");
  await p.close();
  for (const offline of [false, true]) {
    const ctx = await browser.newContext({
      viewport: { width: 1000, height: 660 },
      offline,
    });
    const page = await ctx.newPage();
    monitor(page);
    const external = [];
    if (offline)
      page.on("request", (req) => {
        if (/^https?:/.test(req.url())) external.push(req.resourceType());
      });
    await page.goto(offline ? pathToFileURL(file).href : url);
    await page.waitForSelector("#postcard-intro");
    await page.keyboard.press("Space");
    const text = await page.innerText("#postcard-intro");
    assert.ok(text.includes("小鹿") && text.includes("星星"));
    await seek(page, 1);
    await page.screenshot({ path: "screens/recipient.jpg" });
    await seek(page, 14);
    await page.mouse.click(500, 435);
    await page.waitForSelector("#card[open]");
    await page.waitForFunction(
      () => document.querySelector("#pic").naturalWidth > 0,
    );
    assert.equal(await page.textContent("#words"), message);
    await page.click("#closeCard");
    await seek(page, 24.9);
    await page.screenshot({
      path: "screens/" + (offline ? "offline" : "link") + ".jpg",
    });
    assert.deepEqual(external, []);
    await ctx.close();
    console.log(
      offline ? "Offline file passed" : "New browser context link passed",
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
