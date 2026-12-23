import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 393, height: 852 },
    hasTouch: true,
    isMobile: true,
    userAgent: "iPhone MicroMessenger/8",
    permissions: ["clipboard-read", "clipboard-write"],
  });
  p.setDefaultTimeout(12000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(process.env.URL || "http://localhost:5178");
  const gate = p.getByText("静音观看");
  if (await gate.count()) await gate.tap();
  await p.locator("#tools").tap();
  await p.locator("#wish").tap();
  await p.fill("[name=to]", "小鹿");
  await p.evaluate(() =>
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: () => Promise.reject(new Error("denied")),
    }),
  );
  await p.locator(".pc-primary").tap();
  const selected = p.locator('.pc-resolution button[aria-pressed="true"]');
  assert.equal(await selected.textContent(), "1080p");
  for (const label of ["4K", "720p", "1080p"]) {
    await p.getByRole("button", { name: label, exact: true }).tap();
    assert.equal(await selected.textContent(), label);
  }
  await p.locator(".pc-copy").tap();
  const field = p.locator(".pc-link input");
  const url = await field.inputValue();
  assert(url.includes("#gift="));
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), url);
  assert(await field.isHidden());
  await p.locator(".pc-back").tap();
  assert.equal(await p.inputValue("[name=to]"), "小鹿");
  await p.fill("[name=from]", "星星");
  assert(await field.isHidden());
  await p.evaluate(() => {
    document.execCommand = () => false;
  });
  await p.locator(".pc-primary").tap();
  await p.locator(".pc-copy").first().tap();
  const updated = await field.inputValue();
  assert.notEqual(updated, url);
  assert.match(await p.innerText(".pc-status"), /全选/);
  assert.deepEqual(
    await field.evaluate((e) => [
      e.selectionStart,
      e.selectionEnd,
      e.scrollLeft,
    ]),
    [0, updated.length, 0],
  );
  await p.goto(updated);
  await p.reload();
  await p.waitForSelector("body.clean", { state: "attached" });
  assert.equal(new URL(p.url()).hash, new URL(updated).hash);
  assert.match(await p.textContent("#postcard-intro"), /小鹿/);
  assert.deepEqual(errors, []);
  console.log(
    "Mobile copy, edit, manual selection and opening the card passed",
  );
} finally {
  await browser.close();
}
