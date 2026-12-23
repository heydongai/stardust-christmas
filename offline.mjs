import { readFile, writeFile, mkdir } from "node:fs/promises";
const read = (path) => readFile(path, "utf8");
const template = await read("dist/postcard-template.txt");
const marker = 'content="__GIFT_PAYLOAD__"';
if (!template.includes(marker)) throw Error("Missing postcard template");
const notices = await Promise.all(
  [
    "LICENSE",
    "node_modules/three/LICENSE",
    "node_modules/@mediapipe/tasks-vision/LICENSE",
    "node_modules/@mediapipe/tasks-vision/NOTICE",
  ].map(read),
);
await mkdir("docs", { recursive: true });
await writeFile(
  "docs/Stardust.html",
  template.replace(marker, 'content=""') +
    "\n<!--\n" +
    notices.join("\n").replaceAll("--", "- -") +
    "\n-->",
);
