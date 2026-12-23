# Stardust Christmas

**[Try it online](https://heydong-stardust-christmas.sweden1003.chatgpt.site/)** · [中文](README.md) · [Download HD MP4](https://raw.githubusercontent.com/heydongai/stardust-christmas/main/docs/demo.mp4) · [Source ZIP](https://github.com/heydongai/stardust-christmas/archive/refs/heads/main.zip)

[![21.6-second silent loop with gifts and fireworks. Open the interactive tree](docs/demo.webp)](https://heydong-stardust-christmas.sweden1003.chatgpt.site/)

**21.6-second silent loop** · Select the animation to open the interactive tree. Choose **送给 TA** to make a card.

On mobile, open **照片与设置** first. In your browser, select **开启手势** and allow camera access. Show both palms to pause, lower them and repeat to resume. Pinch to launch fireworks or enlarge a visible photo. Release your hands for about half a second between gestures.

**Just watching?** Download [Stardust.html](docs/Stardust.html) using **Download raw file** and open it in Chrome with WebGL 2. No installation or internet needed. The demo video is silent. The site has optional synthesized music. The original soundtrack, narration and sound effects are not distributed.

## Make a card

Use Node.js 24, npm and Chrome. The interface is in Chinese.

```sh
git clone https://github.com/heydongai/stardust-christmas.git
cd stardust-christmas
npm ci
npm run assets
npm run dev
```

If the model download fails, [download the model](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task), save it as `public/hand.task` and rerun `npm run assets` to verify it. If port 5178 is busy, run `npm run dev -- --port 5180` and use the printed URL.

Open http://localhost:5178/ and click **送给 TA**. Enter a greeting, optionally add up to four photos, then choose **预览** (preview) or **保存离线贺卡** (save an offline HTML card). Localhost links only work on your machine. To share a link, host the complete build on a public HTTPS site.

**Privacy:** Links and exported files contain the greeting, names and any attached images. They are not encrypted. Anyone with a copy can read or forward them. Use only photos you have permission to share.

Drag to orbit, scroll to zoom, click to launch fireworks. Space pauses, R replays and H toggles the controls. Use `/?pure` for a clean view.

## Optional setup and checks

- For hand controls, run `npm run assets` before starting the server. This requires network access. It copies MediaPipe WASM and downloads the hand model. Camera access requires localhost or HTTPS.
- With those assets and Chrome installed, run `npm test`. It starts and stops its own local server. The tests cover timing, gesture debounce, simulated camera initialization and online/offline cards.
- Run `npm run build` and serve the whole `dist/` directory, including `postcard-template.txt`. Run `node offline.mjs` after building to refresh the standalone viewer.
- With Chrome installed and the server running, `node render.cjs http://localhost:5178/` writes 648 UHD JPEGs to `frames-4k/`. Start with an empty output directory. Playback at 30 fps lasts 21.6 seconds. The interactive loop lasts 26 seconds.

## Make it yours

Edit the particles in [solstice.js](solstice.js), the presents in [gifts.js](gifts.js), the sky in [fireworks.js](fireworks.js), and the lettering in [starWriting.js](starWriting.js).

[MIT](LICENSE) for project code. Dependencies and optional models retain their respective licenses.

Optional gesture tracking uses MediaPipe. Its privacy notice describes on-device input processing and the collection of performance and usage metrics by Google. Gestures are off by default.
