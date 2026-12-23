import { job, record, installCTA, count } from "./keepsake.js";
import { unseal } from "./private-link.js";
import { postcard } from "./postcard.js";
import {
  readCard,
  makeLink,
  onDownload,
  offline,
  fallback,
} from "./delivery.js";
import { duration, replayMix } from "./flight.js";
import { flurries } from "./snowfall.js";
import { fireworks } from "./fireworks.js";
import * as T from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { solstice } from "./solstice.js";
import { album } from "./album.js";
import { gesture } from "./team.js";
let initial = readCard();
if (!offline && location.hash.startsWith("#c=")) {
  const prompt = document.createElement("dialog");
  prompt.style.cssText =
    "background:#190f1f;color:#ffe7e0;border:0;border-radius:18px;padding:24px";
  prompt.textContent = "正在拆开贺卡…";
  document.body.append(prompt);
  prompt.showModal();
  try {
    initial = readCard(await unseal(location.hash));
    if (!initial) throw Error();
    prompt.remove();
  } catch {
    prompt.textContent = "贺卡已过期、链接不完整或网络暂时不可用。 ";
    const retry = document.createElement("button");
    retry.textContent = "重试";
    retry.onclick = () => location.reload();
    prompt.append(retry);
    const home = document.createElement("a");
    home.href = location.pathname;
    home.textContent = " 自己制作";
    home.style.color = "inherit";
    prompt.append(home);
    await new Promise(() => {});
  }
}
const tickCTA = installCTA(!!initial);

const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(41, 1, 0.04, 90),
  renderer = new T.WebGLRenderer({
    antialias: false,
    depth: false,
    stencil: false,
  });
document.body.append(renderer.domElement);
renderer.setClearColor(0x000106);
const fx = new EffectComposer(renderer);
fx.addPass(new RenderPass(scene, camera));
fx.addPass(new UnrealBloomPass(new T.Vector2(640, 480), 0.235, 0.15, 1.05));
fx.addPass(new OutputPass());
function resize(width, height) {
  if (width && height) {
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    fx.setSize(width, height);
    if (Math.max(width, height) > 1920)
      fx.passes[1].setSize(width / 2, height / 2);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    document.getElementById("tree-writing").dataset.exportSize =
      width + "," + height;
    return;
  }
  const layer = document.getElementById("tree-writing");
  if (layer) delete layer.dataset.exportSize;
  let w = innerWidth,
    h = innerHeight,
    d = Math.min(devicePixelRatio, 2, 3840 / Math.max(w, h));
  renderer.setSize(w, h);
  renderer.setPixelRatio(d);
  fx.setSize(w * d, h * d);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
resize();
onresize = () => {
  if (!job) resize();
};
const sky = fireworks(camera),
  snowing = flurries(camera),
  celebrate = solstice(scene, camera);
const $ = (id) => document.getElementById(id);
let greeting = fallback,
  paused = false,
  t = 0,
  yaw = 0,
  pitch = 0,
  zoom = 1,
  last = performance.now(),
  audio,
  beat = -1;

function pause(v) {
  paused = v;
  $("pause").textContent = v ? "▷ 继续" : "Ⅱ 定格";
}
$("pause").onclick = () => pause(!paused);
$("tools").onclick = () => document.body.classList.toggle("tools-open");
canvasExit();
function canvasExit() {
  let lastTap = -Infinity;
  renderer.domElement.addEventListener("touchend", () => {
    const now = performance.now();
    if (now - lastTap < 330) document.body.classList.remove("clean");
    lastTap = now;
  });
}
$("hide").onclick = () => document.body.classList.toggle("clean");
let resume = false;
function open(index) {
  if ($("card").open) return;
  const pic = memories.photo(index);
  if (!pic) return;
  resume = !paused;
  pause(true);
  $("pic").src = pic.toDataURL("image/jpeg", 0.95);
  $("words").textContent = greeting;
  $("card").showModal();
}
$("closeCard").onclick = () => $("card").close();
$("card").onclose = () => pause(!resume);
function seek(n) {
  t = n;
  zoom = 1;
  yaw = pitch = 0;
}
$("seek").oninput = (e) => seek(+e.target.value);
document.querySelectorAll("[data-t]").forEach(
  (b) =>
    (b.onclick = () => {
      seek(+b.dataset.t);
      pause(false);
    }),
);
onkeydown = (e) => {
  if (job || document.querySelector("dialog[open]")) return;
  if (e.code == "KeyH") $("hide").click();
  if (e.code == "Space") {
    e.preventDefault();
    pause(!paused);
  }
  if (e.code == "KeyR") {
    seek(0);
    pause(false);
  }
};
let drag,
  canvas = renderer.domElement;
canvas.onpointerdown = (e) => {
  drag = [e.clientX, e.clientY, yaw, pitch];
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (drag) {
    yaw = drag[2] + (drag[0] - e.clientX) * 0.006;
    pitch = T.MathUtils.clamp(
      drag[3] + (e.clientY - drag[1]) * 0.005,
      -0.15,
      1,
    );
  }
};
canvas.onpointerup = (e) => {
  if (drag && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 6) {
    if (canOpen()) {
      const i = memories.pick(e.clientX, e.clientY);
      if (i >= 0) {
        open(i);
        drag = null;
        return;
      }
    }
    sky.launch(t, e.clientX, e.clientY);
    if (paused) pause(false);
  }
  drag = null;
};
canvas.onwheel = (e) =>
  (zoom = T.MathUtils.clamp(zoom * Math.exp(0.001 * e.deltaY), 0.15, 2.1));
$("sound").onclick = async () => {
  if (!audio) audio = new AudioContext();
  else if (audio.state === "running") {
    await audio.suspend();
    $("sound").textContent = "♫ 配乐";
    return;
  }
  await audio.resume();
  $("sound").textContent = "♫ 静音";
};
function music() {
  if (!paused && audio?.state === "running") score(audio, t);
}
import { gestureGate } from "./gestureGate.js";
let cameraEpoch = 0;
function stopHands(label = "开启手势") {
  cameraEpoch++;
  $("hands").disabled = false;
  const cam = $("cam");
  cam.srcObject?.getTracks().forEach((track) => track.stop());
  cam.srcObject = null;
  $("hands").textContent = label;
  gate = gestureGate();
}
addEventListener("pagehide", () => stopHands());
document.addEventListener("visibilitychange", () => {
  if (document.hidden && ($("cam").srcObject || $("hands").disabled))
    stopHands("手势已暂停 · 重新开启");
});
let detector,
  gate = gestureGate(),
  stamp = 0;
$("hands").onclick = async () => {
  let btn = $("hands"),
    cam = $("cam");
  if (cam.srcObject) return stopHands();
  if (!navigator.mediaDevices?.getUserMedia)
    return stopHands("请用系统浏览器打开 HTTPS");
  const request = ++cameraEpoch;
  btn.disabled = true;
  btn.textContent = "正在准备手势…";
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
      audio: false,
    });
    if (request !== cameraEpoch) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    cam.srcObject = stream;
    stream.getVideoTracks()[0].onended = () =>
      request === cameraEpoch && stopHands("摄像头中断 · 重试");
    await cam.play();
    if (request !== cameraEpoch) return;
    btn.textContent = "正在加载识别模型…";
    const { HandLandmarker, FilesetResolver } =
      await import("@mediapipe/tasks-vision");
    detector ??= await HandLandmarker.createFromOptions(
      await FilesetResolver.forVisionTasks("."),
      {
        baseOptions: { modelAssetPath: "./hand.task" },
        runningMode: "VIDEO",
        numHands: 2,
      },
    );
    if (request !== cameraEpoch || !cam.srcObject) return;
    btn.textContent = "关闭手势";
  } catch (e) {
    if (request !== cameraEpoch) return;
    console.error(e);
    stopHands(
      e.name === "NotAllowedError"
        ? "请允许相机权限 · 重试"
        : cam.srcObject
          ? "模型加载失败 · 重试"
          : "相机不可用 · 重试",
    );
  } finally {
    if (request === cameraEpoch) btn.disabled = false;
  }
};
function hands(now) {
  if (
    !detector ||
    $("hands").disabled ||
    !$("cam").srcObject ||
    !$("cam").videoWidth ||
    $("cam").readyState < 2 ||
    now - stamp < 90
  )
    return;
  stamp = now;
  let points;
  try {
    points = detector.detectForVideo($("cam"), now).landmarks;
  } catch (e) {
    console.error(e);
    stopHands("识别中断 · 重试");
    return;
  }
  const list = points.map(gesture);
  let state =
    list.filter((x) => x === "open").length === 2
      ? "stop"
      : list.includes("pinch")
        ? "gift"
        : "";
  const action = gate(state, now);
  if (!action || document.querySelector("dialog[open]")) return;
  if (action === "stop") pause(!paused);
  else if (canOpen()) open();
  else {
    const tip = points[list.indexOf("pinch")][8];
    sky.launch(t, (1 - tip.x) * innerWidth, tip.y * innerHeight);
    if (paused) pause(false);
  }
}
const memories = album(scene, camera);

let current = initial ?? { from: "", to: "", message: fallback, photos: [] };
async function onPreview(data) {
  if (data.photos.length) {
    if (!(await memories.load(data.photos))) throw Error("无法读取回忆照片");
  } else memories.set([]);
  current = { ...data, message: data.message || fallback };
  greeting = current.message;
  $("mode").hidden = !data.photos.length;
  $("mode").textContent = "隐藏回忆";
  document.body.classList.remove("tools-open");
  seek(0);
  pause(false);
  last = performance.now();
}
const card = postcard({
  onRecord: (draft, notify, quality) => {
    stopHands();
    return record({
      seconds: 26,
      quality,
      resize,
      map: (x) => x,
      score,
      pause,
      seek,
      draft,
      notify,
    });
  },
  initial,
  makeLink: (d) => makeLink({ ...d }),
  onPreview,
  onDownload: (d) => onDownload({ ...d }),
});
$("wish").onclick = () => card.edit(current);
if (offline) {
  $("hands").hidden = true;
  $("wish").hidden = true;
}

$("mode").hidden = true;
if (initial) {
  try {
    await onPreview(initial);
  } catch {
    await onPreview({ ...initial, photos: [] });
  }
}
if (initial || new URLSearchParams(location.search).has("pure"))
  document.body.classList.add("clean");
const canOpen = () => memories.active();
$("mode").onclick = () => {
  $("mode").textContent = memories.toggle() ? "隐藏回忆" : "显示回忆";
};
$("photo").onchange = async (e) => {
  const files = Array.from(e.target.files);
  e.target.value = "";
  if (await memories.load(files)) {
    $("mode").hidden = false;
    current.photos = files.slice(0, 12);
    seek(6.25);
    pause(false);
    document.body.classList.remove("tools-open");
    $("mode").textContent = "隐藏回忆";
  } else if (files.length) alert("没能读取照片，请尝试 JPG 或 PNG。");
};
// Crossfade to the first rendered frame without reversing the closing shot.
const opening = document.createElement("canvas");
opening.style.cssText =
  "position:fixed;inset:0;width:100%;height:100%;opacity:0;pointer-events:none;z-index:1";
document.body.append(opening);
let openingKey;

function frame(now) {
  if (!job) hands(now);
  if (job) t = job.time();
  else if (!paused)
    t = (t + Math.max(0, Math.min(0.2, (now - last) / 1000))) % duration;
  last = now;
  music();
  $("seek").value = t;
  const blend = replayMix(t);
  const key = [innerWidth, innerHeight, yaw, pitch, zoom].join("/");
  if (!job && blend > 0 && openingKey !== key) {
    celebrate(0, { yaw, pitch, zoom, greeting });
    memories.tick(0);
    sky.tick(0, true);
    snowing(0);
    fx.render();
    opening.width = canvas.width;
    opening.height = canvas.height;
    opening.getContext("2d").drawImage(canvas, 0, 0);
    openingKey = key;
  }
  opening.style.opacity = job ? 0 : blend;
  celebrate(t, { yaw, pitch, zoom, greeting });
  card.tick(t);
  memories.tick(t, yaw);
  sky.tick(t);
  snowing(t);
  let mobile = innerWidth < 620;
  const tips = [
    mobile ? "滑动环视 · 点定格暂停" : "拖动环视 · 点击放烟花 · 空格定格",
    $("cam").srcObject
      ? "点照片或捏合看回忆 · 双掌定格"
      : "点照片放大 · 拖动环视",
    mobile ? "已定格 · 滑动环视" : "已定格 · 拖动环视 · 滚轮穿行",
  ];
  $("hint").textContent =
    $("cam").srcObject && !$("hands").disabled
      ? paused
        ? "放下再张开双掌继续"
        : canOpen()
          ? "捏合看照片 · 双掌定格"
          : "捏合放烟花 · 双掌定格"
      : tips[paused ? 2 : canOpen() ? 1 : 0];
  fx.render();
  if (job && renderer.getContext().isContextLost()) job.abort();
  else job?.paint(canvas, t);
  tickCTA(t);
  requestAnimationFrame(frame);
}
last = performance.now();
requestAnimationFrame(frame);
function score(audio, t, output = audio.destination, horizon = 0.18) {
  const a = audio,
    n = a.currentTime;
  let s = score._;
  if (!s || s.a !== a || t < s.t - 0.03 || Math.abs(t - s.t - n + s.n) > 0.18) {
    if (s) s.g.disconnect();
    const g = a.createGain();
    g.gain.value = 0.24;
    g.connect(output);
    s = score._ = { a, g, t, n, end: t - 0.001 };
  }
  s.t = t;
  s.n = n;
  if (t < 0 || t >= 60) return;
  const end = Math.min(60, t + horizon);
  function note(p, x, d, v, w = "sine", r = 0.008) {
    if (x < s.end || x >= end || x < t - 0.03) return;
    const o = a.createOscillator(),
      g = a.createGain(),
      b = n + Math.max(0, x - t),
      e = b + Math.min(d, 60 - x + 0.3);
    o.type = w;
    o.frequency.value = 440 * 2 ** ((p - 69) / 12);
    g.gain.setValueAtTime(0.0001, b);
    g.gain.exponentialRampToValueAtTime(v, Math.min(b + r, e - 0.001));
    g.gain.exponentialRampToValueAtTime(0.0001, e);
    o.connect(g);
    g.connect(s.g);
    o.start(b);
    o.stop(e + 0.01);
  }
  const chords = [
    0, 7, 9, 5, 2, 7, 0, 7, 9, 4, 5, 7, 0, 9, 5, 7, 0, 4, 9, 7, 5, 2, 7, 7, 0,
    5, 9, 2, 5, 7, 0, 5, 7, 0,
  ];
  const melody = [
    [4, 7, 12, 11, 7, 4],
    [2, 7, 11, 14, 11, 7],
    [0, 4, 9, 12, 11, 9],
    [5, 9, 12, 16, 12, 9],
    [2, 5, 9, 14, 12, 9],
    [7, 11, 14, 17, 14, 11],
    [12, 7, 4, 7, 12, 16],
    [11, 9, 7, 2, 5, 7],
  ];
  for (let i = 0; i < 34; i++) {
    const fast = i >= 12 && i < 24,
      warm = i >= 30,
      L = i < 12 ? 23 / 12 : fast ? 16 / 12 : warm ? 2.5 : 11 / 6,
      x =
        i < 12
          ? i * L
          : fast
            ? 23 + (i - 12) * L
            : warm
              ? 50 + (i - 30) * L
              : 39 + (i - 24) * L;
    if (x >= end || x + L < s.end) continue;
    const c = chords[i],
      q = [0, [2, 4, 9].includes(c) ? 3 : 4, 7],
      m = melody[[0, 7, 9, 5, 2, 4].indexOf(c)];
    note(36 + c, x, L * 0.85, 0.42, "triangle");
    for (const h of q) {
      note(48 + c + h, x, L * 1.4, 0.085, "triangle", 0.19);
      for (let j = 1; j < 3; j++)
        note(60 + c + h, x + (j * L) / 3, L * 0.32, 0.075);
    }
    for (let j = 0; j < 6; j++) {
      if ((!fast && j % 2 && j !== 5) || (warm && j % 2) || (i === 33 && j))
        continue;
      const p = 72 + (i === 33 ? 12 : m[i % 2 ? 5 - j : j]),
        b = x + (j * L) / 6;
      note(p, b, warm ? 2.5 : 1.1, 0.31);
      note(p + 12, b, 0.43, 0.09);
      note(p + 19, b, 0.21, 0.035);
    }
  }
  s.end = end;
}

if (!initial && new URLSearchParams(location.search).has("create")) {
  const gateDialog = document.querySelector("dialog[open]");
  const begin = () => {
    count("remake-start");
    card.edit(current);
  };
  if (gateDialog) gateDialog.addEventListener("close", begin, { once: true });
  else begin();
}

let filmPaused;
document.addEventListener("film-open", () => {
  filmPaused = paused;
  pause(true);
});
document.addEventListener("film-close", () => pause(filmPaused));
