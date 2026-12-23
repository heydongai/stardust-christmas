# Stardust Christmas

[![Try the live tree](docs/try-en.svg)](https://heydongai.com/tree/)

Open the interactive tree in your browser. Choose “拆开礼物 · 听原声” for music and fireworks or “静音观看” for silent playback. The live soundtrack is not bundled with the source code. [中文](README.md)

[![Select the animation to open the interactive tree](docs/demo.webp)](https://heydongai.com/tree/)

## Send a Christmas card

1. On mobile, tap **照片与设置** (photos and settings), then **送给 TA** (make a card). On desktop, select **送给 TA** directly.
2. Write a greeting. Optionally add up to 12 photos.
3. Select **预览贺卡** to preview the card, then **加密分享** for photos or **复制分享链接** for text to copy the link. Paste it into your chat. Use **修改** to return to the editor.

If copying fails, copy the link from the text field manually. Anyone with the link can view its contents. If a chat app cuts the link short, choose **保存离线贺卡** to send an HTML file instead.

### Optional hand controls

[Open the live tree](https://heydongai.com/tree/) and select **开启手势**. On mobile, open **照片与设置** first. Allow camera access for gestures only. Pinch to launch fireworks or enlarge a visible photo. Show both palms to pause, lower them and repeat to resume. Release your hands for about half a second between gestures.

### Downloads

[Offline HTML](https://raw.githubusercontent.com/heydongai/stardust-christmas/main/docs/Stardust.html) · [HD MP4](https://raw.githubusercontent.com/heydongai/stardust-christmas/main/docs/demo.mp4) · [Source ZIP](https://github.com/heydongai/stardust-christmas/archive/refs/heads/main.zip)

The 21.6-second loop and MP4 are silent. The offline viewer works in Chrome with WebGL 2 and excludes gestures and card creation.

## Run locally (developers)

Use Node.js 24, npm and Chrome. The interface is in Chinese.

```sh
git clone https://github.com/heydongai/stardust-christmas.git
cd stardust-christmas
npm ci
npm run assets
npm run dev
```

If the model download fails, [download the model](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task), save it as `public/hand.task` and rerun `npm run assets` to verify it. If port 5178 is busy, run `npm run dev -- --port 5180` and use the printed URL.

Open http://localhost:5178/ and click **送给 TA**. Enter a greeting, optionally add up to 12 photos, then choose **预览贺卡** (preview) and **复制分享链接** (copy link). For offline use, choose **保存离线贺卡** after copying. Localhost links only work on your machine. To share a link, host the complete build on a public HTTPS site.

**Live demo:** Preview and video recording run locally. Photo sharing uploads an encrypted card for seven days. Anyone with the full link can decrypt it.

**Default self-hosted privacy:** Links and exported files contain the greeting, names and any attached images. They are not encrypted. Anyone with a copy can read or forward them. Use only photos you have permission to share.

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
