// Inline the production entry for a self-contained local card. Camera tracking
// is opt-in on the web only; its lazy MediaPipe chunk is never requested offline.
function template(output) {
  const html = output.find((o) => o.fileName === "index.html").source;
  const entry =
    output.find(
      (o) =>
        o.type === "chunk" &&
        o.isEntry &&
        o.facadeModuleId?.endsWith("index.html"),
    ) || output.find((o) => o.isEntry);
  if (!entry || !html.includes(entry.fileName))
    throw Error("Missing card entry");
  return html.replace(
    /<script type="module"[^>]*src="[^"]+"><\/script>/,
    () =>
      '<meta name="gift" content="__GIFT_PAYLOAD__"><script type="module">' +
      entry.code.replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
}
export default {
  base: "./",
  server: { port: 5178, strictPort: true },
  plugins: [
    {
      name: "offline-postcard",
      enforce: "post",
      generateBundle: {
        order: "post",
        handler(_, bundle) {
          this.emitFile({
            type: "asset",
            fileName: "postcard-template.txt",
            source: template(Object.values(bundle)),
          });
        },
      },
      configureServer(server) {
        server.middlewares.use(
          "/postcard-template.txt",
          async (req, res, next) => {
            try {
              const { build } = await import("vite");
              const result = await build({
                configFile: false,
                base: "./",
                publicDir: false,
                logLevel: "error",
                build: { write: false },
              });
              res.setHeader("Content-Type", "text/plain; charset=utf-8");
              res.end(template(result.output));
            } catch (e) {
              next(e);
            }
          },
        );
      },
    },
  ],
};
