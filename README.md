# Stardust Christmas · 星尘圣诞夜

**[在线体验](https://heydong-stardust-christmas.sweden1003.chatgpt.site/)** · [English](README.en.md) · [下载离线演示](https://raw.githubusercontent.com/heydongai/stardust-christmas/main/docs/Stardust.html) · [观看 21 秒演示](docs/demo.mp4) · [下载源码](https://github.com/heydongai/stardust-christmas/archive/refs/heads/main.zip)

点击右上角「开启手势」，允许摄像头访问。双掌张开可暂停，放下再张开可继续。拇指和食指捏合可放烟花，回忆照片出现时捏合可放大照片。离线演示仅供播放，不含手势。

**如果星星可以许愿，那今晚的每一颗，都送给你。**

用 Three.js 做的一棵 3D 粒子圣诞树。礼盒从枝头飞向四周，金色光带留在树上。等星星写完祝福，两朵烟花会在夜空里绽开。

[![绿树、礼物与金色灯带，点击观看视频](docs/preview.jpg)](docs/demo.mp4)

### 只想看动画？

下载 [Stardust.html](docs/Stardust.html)（在 GitHub 文件页选 **Download raw file**），用支持 WebGL 2 的 Chrome 打开，不用装环境。离线演示只供播放。仓库中的视频无声，不包含短视频配乐、配音和音效。网页自带可选的合成音乐。

### 想送给一个人？

运行下方完整版，点「送给 TA」，写一句祝福，点「预览」。满意后选择「保存离线贺卡」，将下载的 HTML 文件发给对方。试试写一句「明年也一起看雪，好不好？」

## 本机运行

建议使用 Node.js 24、Chrome 和支持 WebGL 2 的设备。在项目目录执行以下命令。

```sh
git clone https://github.com/heydongai/stardust-christmas.git
cd stardust-christmas
npm ci
npm run assets
npm run dev
```

首次安装和准备资源需要联网。`npm run assets` 使用 Bash 和 curl，将 MediaPipe 的 WASM 运行文件复制到 `public/`，并从 Google Storage 下载 `hand.task`。仅播放动画时可以跳过此步，手势功能及相关测试需要这些资源。

| 本地地址 | 画面 |
| --- | --- |
| [默认版](http://localhost:5178/) | 粒子树和控制栏 |
| [净屏版](http://localhost:5178/?pure) | 隐藏控制栏 |

拖动环视，滚轮缩放，点击空白处放烟花。拖进度条或点底部章节可以跳转。空格暂停或继续，R 重播，H 切换净屏。手机双击画布可恢复控制栏，通过「照片与设置」展开菜单。

- 「加入回忆照片」可在本机预览最多 8 张照片，载入后从第 6.25 秒开始播放。点击照片放大，关闭后恢复此前的播放状态。制作贺卡时只带入前 4 张。
- 配乐和手势默认关闭。「开启手势」需在 localhost 或 HTTPS 下授权摄像头。双掌张开可暂停或继续，捏合可放烟花或放大正在展示的照片。摄像头画面在本机处理。

## 制作与分享贺卡

点「送给 TA」，填写收件人和署名（各最多 12 字）、祝福（最多两行，每行 20 字），可选最多 4 张照片。点「预览」从头播放。复制链接和下载文件都不会自动发给别人。

| 方式 | 适用场景与限制 |
| --- | --- |
| 生成并复制链接 | 收件人需要能访问同一个网站。`localhost` 只供本机预览。生成链接时会清除查询参数，包括 `tree` 和 `pure`，接收页自动净屏。含照片的长链接容易被聊天软件截断。 |
| 保存离线贺卡 | 下载「我为你摘了一颗星.html」。保存时需能从当前站点读取模板。文件内嵌播放器、文字和压缩照片，收件人可用支持 WebGL 2 的浏览器断网打开。离线版隐藏手势和制卡入口。 |

**隐私提醒**　昵称、祝福和压缩后的 JPEG 照片直接保存在链接的 `#gift=` 片段或离线 HTML 内。网页在浏览器端打包，URL 片段不会随常规 HTTP 请求发送给服务器。编码不提供加密或访问控制，拿到完整链接或文件的人都能读取和转发内容。请只分享已获授权的照片，公开截图或提交代码前检查地址栏、下载文件和测试截图。

## 构建与验证

运行 `npm run build` 生成 `dist/`。将整个目录部署到静态站点，保留 `postcard-template.txt` 供下载贺卡使用。开发或构建入口需要 HTTP 服务，只有导出的单文件贺卡适合直接打开。

保持开发服务器运行，在另一终端依次执行以下命令。浏览器测试通过 Playwright 启动已安装的 Chrome。

```sh
npm test
```

- `npm test` 运行 `flight.test.js` 检查时间曲线，再运行 `test.js` 检查横竖屏、暂停、照片和模拟摄像头初始化，截图写入 `screens/`。实际手势识别和手机流畅度仍需真机验证。
- `sharing.test.js` 复用前一步生成的 `screens/1.jpg` 和 `screens/14.jpg`，在新浏览器上下文验证链接，在断网环境验证下载的 HTML，核对昵称、祝福及照片。
- 两项浏览器测试默认访问 `http://localhost:5178`。测试已部署版本时可通过环境变量 `URL` 指定地址。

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
