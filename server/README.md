# 可选的照片短链接

默认静态部署无需后端。自建需在 private-link.js 和 server/cards.mjs 同时替换域名白名单，并按实际部署路径修改 /tree/。启用前先确认 EdgeOne Blob 与云函数额度。在 server 目录运行

```sh
npm ci
npx esbuild cards.mjs --bundle --platform=node --format=esm --outfile=../dist/cloud-functions/api/tree-cards.js
npx esbuild sweep.mjs --bundle --platform=node --format=esm --outfile=../dist/cloud-functions/api/tree-sweep.js
```

先构建前端，再执行以上步骤，部署 dist 根目录。GET /api/tree-cards 应返回 tree-v1。分享后在新浏览器中验证收件人内容。

单份密文最多 340000 字节，约 2000 份的软限制与单实例每分钟 30 次写入限制都不能替代全站限流。上线时另配平台流量告警和访问控制。每次写入尝试清理最多 20 条过期数据，可另行定时调用 /api/tree-sweep。七天后禁止读取，物理清理时间取决于调用频率。避免在日志中记录完整分享链接。
