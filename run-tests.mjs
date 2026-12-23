// Never reuse a stale dev server by accident. URL is an explicit integration-test override.
import { createServer } from "vite";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { access } from "node:fs/promises";

let server;
try {
  if (!process.env.URL) {
    for (const file of [
      "hand.task",
      "vision_wasm_internal.js",
      "vision_wasm_internal.wasm",
    ]) {
      await access("public/" + file).catch(() => {
        throw Error(
          "Missing " + file + ". Run npm run assets before npm test.",
        );
      });
    }
    server = await createServer({
      server: { host: "127.0.0.1", port: 5219, strictPort: false },
    });
    await server.listen();
    process.env.URL = server.resolvedUrls.local[0];
  }
  console.log("Testing", new URL(process.env.URL).origin);
  for (const file of [
    "flight.test.js",
    "gesture.test.js",
    "test.js",
    "sharing.test.js",
    "clipboard.test.js",
  ]) {
    const child = spawn(process.execPath, [file], { stdio: "inherit" });
    const [status] = await once(child, "exit");
    if (status !== 0) {
      process.exitCode = status || 1;
      break;
    }
  }
} finally {
  await server?.close();
}
