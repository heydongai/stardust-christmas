# 星尘圣诞夜 · 3D 粒子圣诞树

[![在线体验圣诞树](docs/try-zh.svg)](https://heydongai.com/tree/)

手机、电脑都能玩，无需安装。点上方按钮或下方动画直达圣诞树，选「拆开礼物 · 听原声」或「静音观看」。

[![星尘聚成圣诞树，礼盒飞舞，烟花照亮祝福。点击进入互动版](docs/demo.webp)](https://heydongai.com/tree/)

## 三步送出你的圣诞树

1. **开始制作**　 手机点「照片与设置」→「送给 TA」，电脑直接点「送给 TA」。
2. **写下祝福**　 试试「明年也一起看雪，好不好？」照片可不加，最多选 4 张。
3. **发给对方**　 点「预览贺卡」看对方收到的效果，确认后点「加密分享」（纯文字点「复制分享链接」），粘贴到微信发送。点「修改」可返回编辑。

如果浏览器没能自动复制，手动复制输入框里的链接即可。

预览和保存视频时，照片留在本机。在线版点「加密分享」才上传加密贺卡，链接有效 7 天。拿到完整链接的人都能看。若聊天软件截断了链接，可改用「保存离线贺卡」发送 HTML 文件。

### 想隔空放烟花？

用手机系统浏览器或电脑浏览器[打开互动版](https://heydongai.com/tree/)，点「开启手势」并允许使用摄像头。手机先点「照片与设置」。不授权也能看动画、制作贺卡。

- 拇指和食指捏合可以放烟花，回忆照片出现时捏合可以放大照片。
- 双掌张开暂停，放下再张开继续。两次动作之间松手约半秒。

### 下载与其他版本

[English](README.en.md) · [离线演示 HTML](https://raw.githubusercontent.com/heydongai/stardust-christmas/main/docs/Stardust.html) · [高清 MP4](https://raw.githubusercontent.com/heydongai/stardust-christmas/main/docs/demo.mp4) · [源码 ZIP](https://github.com/heydongai/stardust-christmas/archive/refs/heads/main.zip)

首页动画是 21.6 秒无声循环预览。高清 MP4 不含短视频配乐、配音和音效。离线演示可用支持 WebGL 2 的 Chrome 打开，无需网络，不含手势和制卡功能。

## 本机运行（开发者）

项目使用 Three.js。建议使用 Node.js 24、Chrome 和支持 WebGL 2 的设备。在项目目录执行以下命令。

```sh
git clone https://github.com/heydongai/stardust-christmas.git
cd stardust-christmas
npm ci
npm run assets
npm run dev
```

首次安装和准备资源需要联网。`npm run assets` 使用 Node.js 将 MediaPipe 的 WASM 运行文件复制到 `public/`，并从 Google Storage 下载 `hand.task`。仅播放动画时可以跳过此步，手势功能及相关测试需要这些资源。

如果模型下载失败，[手动下载模型](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task)，保存为项目里的 `public/hand.task`，再运行 `npm run assets` 校验。若 5178 端口被占用，运行 `npm run dev -- --port 5180`，打开终端显示的地址。

| 本地地址 | 画面 |
| --- | --- |
| [默认版](http://localhost:5178/) | 粒子树和控制栏 |
| [净屏版](http://localhost:5178/?pure) | 隐藏控制栏 |

拖动环视，滚轮缩放，点击空白处放烟花。拖进度条或点底部章节可以跳转。空格暂停或继续，R 重播，H 切换净屏。手机双击画布可恢复控制栏，通过「照片与设置」展开菜单。

- 「加入回忆照片」可在本机预览最多 12 张照片，载入后从第 6.25 秒开始播放。点击照片放大，关闭后恢复此前的播放状态。
- 本地源码版配乐和手势默认关闭，线上版的音乐和烟花录音未包含在仓库中。「开启手势」需在 localhost 或 HTTPS 下授权摄像头。双掌张开可暂停或继续，捏合可放烟花或放大正在展示的照片。摄像头画面在本机处理。

## 制作与分享贺卡

点「送给 TA」，填写收件人和署名（各最多 12 字）、祝福（最多两行，每行 20 字），可选最多 12 张照片。点「预览贺卡」从头播放。含照片时，复制后可另存离线贺卡。复制链接和下载文件都不会自动发给别人。

| 方式 | 适用场景与限制 |
| --- | --- |
| 复制分享链接 | 收件人需要能访问同一个网站。`localhost` 只供本机预览。生成链接时会清除查询参数，包括 `tree` 和 `pure`，接收页自动净屏。含照片的长链接容易被聊天软件截断。 |
| 保存离线贺卡 | 下载「我为你摘了一颗星.html」。保存时需能从当前站点读取模板。文件内嵌播放器、文字和压缩照片，收件人可用支持 WebGL 2 的浏览器断网打开。离线版隐藏手势和制卡入口。 |

**隐私提醒**　自行部署默认不启用云分享，昵称、祝福和压缩后的 JPEG 照片直接保存在链接的 `#gift=` 片段或离线 HTML 内。网页在浏览器端打包，URL 片段不会随常规 HTTP 请求发送给服务器。编码不提供加密或访问控制，拿到完整链接或文件的人都能读取和转发内容。请只分享已获授权的照片，公开截图或提交代码前检查地址栏、下载文件和测试截图。

## 视频和分享服务

预览后点「保存视频」，页面在本机实时录制，请保持前台。生成后点「点击查看」可在当前页播放。手机录制长边最多 1280 像素。格式依浏览器而定，支持 MP4 或 WebM。可修改 keepsake.js 中的 brand，enabled 设为 false 可关闭视频水印。分享链接末尾的制作入口会打开空白贺卡。

在线版照片贺卡在浏览器用 AES-GCM 加密，密钥随 #c= 片段分享。请勿公开私人链接。过期后接口拒绝读取，密文分批清理。自建步骤见 [服务端说明](server/README.md)。

## 构建与验证

运行 `npm run build` 生成 `dist/`。将整个目录部署到静态站点，保留 `postcard-template.txt` 供下载贺卡使用。开发或构建入口需要 HTTP 服务，单文件贺卡和 `docs/Stardust.html` 可直接打开。

完成 `npm ci` 和 `npm run assets` 后执行以下命令。需安装 Chrome。测试会自动启动并关闭独立的本地服务器。

```sh
npm test
```

- `npm test` 运行 `flight.test.js` 检查时间曲线、运行 `gesture.test.js` 检查手势触发与释放，再运行 `test.js` 检查横竖屏、暂停、照片和模拟摄像头初始化，截图写入 `screens/`。实际手势识别和手机流畅度仍需真机验证。
- `sharing.test.js` 使用仓库自带的 `docs/preview.jpg`，在新浏览器上下文验证链接，在断网环境验证下载的 HTML，核对昵称、祝福及照片。
- 测试已部署版本时可通过环境变量 `URL` 指定地址。

## 代码导览

- `main.js` 管理播放、交互、配乐与后期光晕。`flight.js` 定义镜头时序，`solstice.js` 组织主场景。
- `lace.js`、`filigree.js`、`diadem.js` 绘制羽状枝梢、光丝和树顶星。`lake.js`、`shimmer.js`、`wishFlight.js` 负责水面光影与摘星轨迹。`starWriting.js` 控制星光寄语。
- `album.js` 负责本机相册。`postcard.js`、`delivery.js`、`mini.js`、`validate.js` 分别处理编辑、交付、照片压缩和内容校验。`vite.config.js` 生成离线模板。

- `gifts.js` 控制礼盒和缎带，`comet.js` 控制星尘，`fireworks.js` 控制烟花。

源码采用 [MIT](LICENSE)。第三方依赖和手势模型遵循各自许可。


## 横版逐帧渲染

运行 `npm run build` 后，执行 `node offline.mjs` 可更新离线演示。

启动 npm run dev 后，在另一终端运行 node render.cjs http://localhost:5178/ （端口按实际替换）。需要安装 Chrome。输出目录 frames-4k 应为空。生成 648 张 3840×2160 JPEG，按 30 fps 播放为 21.6 秒。音乐不随源码分发。

手势识别使用 MediaPipe。根据依赖自带的隐私说明，输入图像在设备上处理，MediaPipe 可能向 Google 发送性能与使用指标。手势默认关闭。

### 导出检查

导出后浏览器会重新解码本地视频，逐秒检查画面。检测失败时请保持页面在前台重试。默认合成配乐通过 MediaRecorder 录制。线上版另有固定原声母带，支持 WebCodecs 的设备按 24 fps 逐帧生成 MP4。frames.js 的音频读取仅适用于这一特定母带结构，不能直接替换为任意音频。仓库不含原声文件。
