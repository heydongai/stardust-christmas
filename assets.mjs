// Node.js 24. Keep the model out of git and validate even cached copies.
import {
  mkdir,
  copyFile,
  readFile,
  writeFile,
  rename,
  rm,
} from "node:fs/promises";
import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";

const url =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const target = "public/hand.task";
const valid = (bytes) =>
  createHash("sha256").update(bytes).digest("hex") ===
  "fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1";
await mkdir("public", { recursive: true });
for (const ext of ["js", "wasm"]) {
  const file = "vision_wasm_internal." + ext;
  await copyFile(
    "node_modules/@mediapipe/tasks-vision/wasm/" + file,
    "public/" + file,
  );
}
async function download() {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (!r.ok) throw Error("HTTP " + r.status);
      const bytes = new Uint8Array(await r.arrayBuffer());
      if (!valid(bytes)) throw Error("Unexpected model checksum");
      return bytes;
    } catch (e) {
      console.warn("hand.task", attempt, e.cause?.code ?? e.message);
      if (attempt === 3)
        throw Error(
          "Download " +
            url +
            " manually to " +
            target +
            " and retry npm run assets",
        );
      await delay(750 * attempt);
    }
  }
}
if (
  !(await readFile(target).then(valid, (e) => {
    if (e.code !== "ENOENT") throw e;
    return false;
  }))
) {
  const bytes = await download(),
    tmp = target + "." + process.pid + ".part";
  try {
    await writeFile(tmp, bytes);
    await rename(tmp, target);
  } finally {
    await rm(tmp, { force: true });
  }
}
console.log("Hand model verified. MediaPipe resources ready.");
