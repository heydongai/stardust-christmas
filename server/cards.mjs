import { getStore } from "@edgeone/pages-blob";
import { randomBytes } from "node:crypto";
const week = 604800000,
  limit = 340000;
const headers = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "content-type": "application/octet-stream",
};
const reply = (status, data = null) => new Response(data, { status, headers });
let minute = 0,
  writes = 0;
export async function onRequest({ request }) {
  const u = new URL(request.url),
    id = u.searchParams.get("id"),
    now = Date.now();
  try {
    const store = getStore({ name: "holiday-v1", consistency: "strong" });
    if (request.method === "GET" && id) {
      if (!/^[0-9]{13}_[a-f0-9]{32}$/.test(id)) return reply(400);
      if (+id.slice(0, 13) + week <= now) return reply(410);
      const x = await store.get("c/" + id, { type: "arrayBuffer" });
      return x ? reply(200, x) : reply(404);
    }
    if (request.method === "GET" && !id) return reply(200, "tree-v1");
    if (request.method !== "POST") return reply(405);
    if (u.searchParams.has("sweep")) return reply(404);
    if (
      !["https://heydongai.com", "https://www.heydongai.com"].includes(
        request.headers.get("origin"),
      ) ||
      request.headers.get("content-type") !== "application/octet-stream"
    )
      return reply(403);
    if (Number(request.headers.get("content-length")) > limit)
      return reply(413);
    if (minute !== Math.floor(now / 60000)) {
      writes = 0;
      minute = Math.floor(now / 60000);
    }
    if (++writes > 30) return reply(429);
    const data = await request.arrayBuffer();
    if (data.byteLength < 40 || data.byteLength > limit) return reply(413);
    const { blobs } = await store.list({ prefix: "c/", limit: 2000 });
    const expired = blobs
      .filter(
        (x) =>
          /^c\/[0-9]{13}_[a-f0-9]{32}$/.test(x.key) &&
          Number(x.key.slice(2, 15)) + week <= now,
      )
      .slice(0, 20);
    if (expired.length)
      await Promise.all(expired.map((x) => store.delete(x.key)));
    if (blobs.length - expired.length >= 2000) return reply(507);
    const key = now + "_" + randomBytes(16).toString("hex");
    await store.set("c/" + key, data, { cacheControl: "no-store" });
    return reply(201, key);
  } catch {
    return reply(503);
  }
}
