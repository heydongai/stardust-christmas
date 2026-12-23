import { getStore } from "@edgeone/pages-blob";
export async function onRequest() {
  const store = getStore({ name: "holiday-v1", consistency: "strong" });
  const { blobs } = await store.list({ prefix: "c/", limit: 2200 });
  const expired = blobs.filter(
    (x) =>
      /^c\/[0-9]{13}_[a-f0-9]{32}$/.test(x.key) &&
      Number(x.key.slice(2, 15)) <= Date.now() - 604800000,
  );
  for (let i = 0; i < expired.length; i += 20)
    await Promise.all(expired.slice(i, i + 20).map((x) => store.delete(x.key)));
  return new Response(null, { status: 204 });
}
