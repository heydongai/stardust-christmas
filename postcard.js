import { count } from "./keepsake.js";
import { cloud, shareCard } from "./private-link.js";
import { readCard } from "./delivery.js";
// Static markup only. Names, URLs and messages are assigned through DOM properties.
export function postcard({
  onRecord,
  initial,
  makeLink,
  onPreview,
  onDownload,
}) {
  const style = document.createElement("style");
  style.textContent = `
  #postcard {color-scheme:dark;box-sizing:border-box;width:min(450px,94vw);max-height:92vh;max-height:92dvh;padding:24px;border:1px solid #f9b8cb50;border-radius:23px;text-align:left;color:#ffe7eb;background:radial-gradient(ellipse at 70% -15%,#61304490,transparent 53%),#170f1b;box-shadow:0 28px 108px #0009;letter-spacing:.04em;overflow:auto}
  #postcard::backdrop{background:#06020caa;backdrop-filter:blur(7px)}
  #postcard *{box-sizing:border-box}
  #postcard h2{font:500 23px/1.45 Georgia,"Songti SC",serif;letter-spacing:.09em;margin:0 0 16px}
  #postcard button{background:#ffe4ed09;border-color:#f1b3c239;color:#ffebf0;font:13px/1.4 system-ui;padding:11px 9px;cursor:pointer}
  #postcard button:hover{background:#ffbbcf25}
  #postcard button:disabled{opacity:.55;cursor:wait}
  #postcard .pc-close{position:absolute;right:18px;top:18px;font:21px/1 system-ui;width:36px;height:36px;padding:0}
  #postcard .pc-rows{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  #postcard label{display:block;cursor:text;color:#edbfca;font:13px/1.55 system-ui;text-align:left;background:none;border:0;padding:0;letter-spacing:.045em}
  #postcard input:not([type=file]),#postcard textarea{display:block;color:#fff3f6;background:#0c071161;border:1px solid #ffd9e222;border-radius:11px;font:16px/1.5 system-ui;width:100%;min-width:0;margin:5px 0 12px;padding:8px 11px;accent-color:#efafc1}
  #postcard textarea{resize:vertical;min-height:68px}
  #postcard :focus-visible{outline:2px solid #ffbdca;outline-offset:1px}
  #postcard .pc-strip{display:flex;overflow-x:auto;padding-bottom:3px;gap:10px;margin:7px 0 12px}
  #postcard .pc-strip button{flex:none;width:min(19vw,76px);aspect-ratio:1;position:relative;overflow:hidden;padding:0;border-radius:12px;font-size:24px;border-style:dashed}
  #postcard .pc-strip img{width:100%;height:100%;object-fit:cover;display:block}
  #postcard .pc-strip span{position:absolute;right:3px;top:3px;border-radius:50%;background:#190f1bca;color:white;font:19px/24px system-ui;width:24px}
  #postcard .pc-primary{background:linear-gradient(110deg,#ffdfda,#f5acc6);color:#391522;font-weight:600}
  #postcard .pc-note,#postcard .pc-info{font:12px/1.65 system-ui;color:#ceb7c4;margin:10px 0}
  #postcard .pc-info{color:#ffcfad;margin-bottom:0}
  #postcard .pc-info:empty{display:none}
  #postcard .pc-preview{width:100%;min-height:48px;font-size:16px}
  #postcard .pc-note{margin:12px 0;color:#ddc4cd}
  #postcard .pc-info{margin:8px 0}
  #postcard .pc-close{top:14px;right:14px}
  body.pc-view :is(header,aside,footer,#tools){display:none!important}
  #pc-share{position:fixed;bottom:max(14px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:30;width:min(92vw,380px);box-sizing:border-box;text-align:center;color:#fff1ef;font:14px/1.5 system-ui;pointer-events:none}
  #pc-share [hidden]{display:none!important}
  #pc-share button,#pc-share input{pointer-events:auto}
  #pc-share .pc-resolution{display:flex;align-items:center;background:#160e20ed;border:1px solid #ffdcd036;border-radius:26px;padding:3px 5px;margin-bottom:6px}
  #pc-share .pc-resolution span{font-size:12px;color:#e8cbd1;padding:0 10px}
  #pc-share .pc-resolution button{flex:1;min-height:44px;padding:6px 0;font-size:15px;border-radius:22px;touch-action:manipulation}
  #pc-share .pc-resolution button[aria-pressed=true]{background:#ffcfdd;color:#38162a;font-weight:650}
  #pc-share .pc-back{font-size:13px;color:#ffdcda;padding:10px}
  #pc-share .pc-bar button{padding:11px 8px;font-size:14px}
  #pc-share .pc-bar .pc-film{flex:1;border:1px solid #ffdfd64d;border-radius:26px}
  body.recording canvas{pointer-events:none}
  #pc-share .pc-bar{display:flex;align-items:center;gap:8px;border-radius:32px;background:#180f20e6;border:1px solid #f7c9d333;box-shadow:0 6px 24px #04020b66;padding:5px;backdrop-filter:blur(12px)}
  #pc-share button{-webkit-tap-highlight-color:transparent;font:500 15px/1.4 system-ui;color:#ffedee;padding:12px 16px;background:transparent;border:0;white-space:nowrap}
  #pc-share .pc-copy{flex:1;background:linear-gradient(110deg,#ffe1d8,#f4a8c1);border-radius:26px;color:#351425;font-weight:650}
  #pc-share .pc-status:has(span:not(:empty)){display:inline-block;padding:7px 12px;margin-bottom:7px;border-radius:14px;background:#130d1ee8;font-size:13px}
  #pc-share .pc-save{font-size:13px;text-decoration:underline;padding:4px 7px}
  #pc-share input{box-sizing:border-box;width:100%;background:#200f21;color:white;border:1px solid #efc9da;border-radius:12px;padding:9px;font-size:16px;user-select:text;-webkit-user-select:text;margin-bottom:8px}
  @media(max-height:480px){#pc-share{width:min(310px,72vw);left:auto;right:10px;bottom:6px;transform:none}#pc-share button{padding:8px 12px}}
  #postcard-intro{pointer-events:none;position:fixed;z-index:1;top:max(4%,env(safe-area-inset-top));left:50%;width:min(90vw,520px);transform:translateX(-50%);text-align:center;color:#ffe7e5;font:clamp(15px,2.1vw,23px)/1.6 Georgia,"Songti SC",serif;text-shadow:0 1px 10px #210717,0 0 17px #f388ae80;letter-spacing:.08em}
  #postcard-intro div{font:italic 15px/1.9 Georgia,"Songti SC",serif;color:#ffc4d2;letter-spacing:.12em}
  @media(max-width:760px){#postcard-intro{top:13%;font-size:clamp(13px,3.7vw,18px)}#postcard{padding:19px}#postcard .pc-close{top:15px;right:14px}}
  @media(max-height:480px){#postcard-intro{top:3%;font-size:14px}}
  `;
  const intro = document.createElement("div");
  intro.id = "postcard-intro";
  const toLine = document.createElement("div"),
    byLine = document.createElement("span");
  intro.append(toLine, byLine);
  const dialog = document.createElement("dialog");
  dialog.id = "postcard";
  dialog.setAttribute("aria-labelledby", "pc-heading");
  dialog.innerHTML = `
    <button class="pc-close" aria-label="关闭">×</button>
    <h2 id="pc-heading">✧　送一棵圣诞树</h2>
    <div class="pc-rows"><label>送给<input name="to" placeholder="收件人昵称" autocomplete="off"></label>
    <label>来自<input name="from" placeholder="你的昵称" autocomplete="off"></label></div>
    <label>想对 TA 说　·　最多两行，每行 20 字<textarea name="message" rows="2" placeholder="愿你的每个心愿，都有回音"></textarea></label>
    <label for="pc-files">回忆照片　·　可选，最多 12 张</label>
    <input type="file" multiple accept="image/*" hidden id="pc-files">
    <div class="pc-strip"></div>
    <div class="pc-note">拿到链接的人都能看到你的祝福和照片。</div>
    <div class="pc-info" role="status"></div>
    <button class="pc-preview pc-primary">预览贺卡</button>`;
  const panel = document.createElement("section");
  panel.id = "pc-share";
  panel.hidden = true;
  panel.innerHTML = `<div class="pc-status" role="status"><span></span><button class="pc-save" hidden>保存离线贺卡</button></div>
    <div class="pc-link" hidden><input readonly aria-label="贺卡链接"></div>
    <button class="pc-watch" hidden style="color:#ffdec6;font-size:15px;padding:10px">视频已生成　▷ 点击查看</button>
    <div class="pc-resolution" role="group" aria-label="视频清晰度"><span>清晰度</span><button type="button" value="720" aria-pressed="false">720p</button><button type="button" value="1080" aria-pressed="true">1080p</button><button type="button" value="2160" aria-pressed="false">4K</button></div>
    <div class="pc-bar"><button class="pc-back">‹　修改</button><button class="pc-film" style="background:#ffcbd5;color:#351425">保存视频</button><button class="pc-copy">复制分享链接</button></div>`;
  document.body.append(panel);
  document.head.append(style);
  document.body.append(intro, dialog);
  const $ = (sel) => dialog.querySelector(sel);
  const to = $("[name=to]"),
    from = $("[name=from]"),
    message = $("textarea"),
    files = $("#pc-files"),
    strip = $(".pc-strip"),
    info = $(".pc-info"),
    result = panel.querySelector(".pc-link"),
    link = result.querySelector("input"),
    status = panel.querySelector("span"),
    save = panel.querySelector(".pc-save"),
    send = panel.querySelector(".pc-copy");
  const fileMode = location.protocol === "file:";
  if (cloud)
    $(".pc-note").textContent = "预览和保存视频都在本机完成。照片不会上传。";
  const film = panel.querySelector(".pc-film"),
    back = panel.querySelector(".pc-back");
  const choices = panel.querySelectorAll(".pc-resolution button");
  let quality = 1080,
    videoFile;
  for (const choice of choices)
    choice.onclick = () => {
      if (choice.disabled || quality === Number(choice.value)) return;
      quality = Number(choice.value);
      for (const item of choices)
        item.setAttribute("aria-pressed", String(item === choice));
      videoFile = null;
      watch.hidden = true;
      film.textContent = "保存视频";
      status.textContent =
        quality === 2160 ? "4K 生成较慢，请保持页面打开" : "";
    };
  const watch = panel.querySelector(".pc-watch");
  watch.onclick = () => {
    if (!videoFile) return;
    const box = document.createElement("dialog"),
      player = document.createElement("video"),
      close = document.createElement("button");
    box.style.cssText =
      "padding:10px;border:1px solid #ffdcca55;background:#090914;border-radius:20px;color:white";
    player.controls = true;
    player.playsInline = true;
    player.style.cssText =
      "display:block;width:min(85vw,760px);max-height:72dvh;background:black";
    const url = URL.createObjectURL(videoFile);
    player.src = url;
    close.textContent = "关闭";
    close.style.cssText =
      "display:block;margin:8px auto 0;padding:10px 30px;color:white";
    close.onclick = () => box.close();
    box.onclose = () => {
      player.pause();
      player.removeAttribute("src");
      player.load();
      URL.revokeObjectURL(url);
      box.remove();
      document.dispatchEvent(new Event("film-close"));
    };
    box.append(player, close);
    document.body.append(box);
    box.showModal();
    document.dispatchEvent(new Event("film-open"));
    player.play().catch(() => {});
  };
  function lock(v) {
    for (const item of choices) item.disabled = v;
    back.disabled = send.disabled = film.disabled = v;
  }
  function progress(percent) {
    film.setAttribute("aria-busy", "true");
    film.style.background =
      "linear-gradient(90deg,#ffb5c9 " +
      percent +
      "%,#ffe9ee " +
      percent +
      "%)";
    film.style.opacity = "1";
    film.textContent =
      percent === 100
        ? "正在封装…"
        : percent === 0
          ? "准备中…"
          : "生成中 " + percent + "%";
  }
  film.onclick = async () => {
    const id = ++shareId;
    result.hidden = true;
    if (!videoFile) {
      lock(true);
      document.body.classList.add("recording");
      save.hidden = true;
      status.textContent = "";
      progress(0);
      try {
        videoFile = await onRecord(draft, progress, quality);
        watch.hidden = false;
        film.textContent = "保存到本地";
        status.textContent = "";
      } catch (e) {
        film.textContent = "重新生成";
        status.textContent = e.message || "生成失败，请尝试系统浏览器";
        save.hidden = false;
      } finally {
        film.style.background = "#ffcbd5";
        film.removeAttribute("aria-busy");
        lock(false);
        document.body.classList.remove("recording");
      }
    }
    if (!videoFile || id !== shareId) return;
    if (
      navigator.canShare?.({ files: [videoFile] }) &&
      navigator.maxTouchPoints
    ) {
      try {
        await navigator.share({ files: [videoFile] });
        status.textContent = "已打开系统分享";
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }
    const a = document.createElement("a");
    a.download = videoFile.name;
    a.href = URL.createObjectURL(videoFile);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    status.textContent = "已发起下载";
  };
  let draft = null,
    shareId = 0;
  if (fileMode) send.textContent = "保存离线贺卡";
  let photos = [],
    urls = [],
    revision = 0,
    active = false;
  const name = (value) =>
    Array.from(String(value ?? "").trim())
      .slice(0, 12)
      .join("");
  function setData(data) {
    active = !!data;
    intro.hidden = true;
    toLine.textContent = "✧　致 " + (name(data?.to) || "你") + "　✧";
    byLine.textContent = (name(data?.from) || "有人") + " 为你点亮了这棵圣诞树";
  }
  setData(initial);
  function tick(t) {
    const show = active && t >= 0 && t < 3 && !dialog.open;
    if (intro.hidden === show) intro.hidden = !show;
    if (show) intro.style.opacity = Math.min(1, (3 - t) / 0.55);
  }
  function clearURLs() {
    urls.forEach((u) => URL.revokeObjectURL(u));
    urls = [];
  }
  function busy(flag) {
    dialog
      .querySelectorAll("button:not(.pc-close)")
      .forEach((b) => (b.disabled = flag));
    to.readOnly = from.readOnly = message.readOnly = files.disabled = flag;
  }
  function reset() {
    revision++;

    info.textContent = "";
  }
  function render() {
    clearURLs();
    strip.replaceChildren();
    photos.forEach((photo, i) => {
      const b = document.createElement("button"),
        img = document.createElement("img"),
        x = document.createElement("span");
      b.setAttribute("aria-label", "删除照片 " + (i + 1));
      x.textContent = "×";
      img.alt = "";
      const url = URL.createObjectURL(photo);
      urls.push(url);
      img.src = url;
      img.onerror = () => {
        if (img.isConnected)
          info.textContent = "有照片无法读取，请删除并换用 JPG 或 PNG。";
      };
      b.append(img, x);
      strip.append(b);
      b.onclick = () => {
        photos.splice(i, 1);
        reset();
        render();
      };
    });
    if (photos.length < 12) {
      const add = document.createElement("button");
      add.textContent = "＋";
      add.setAttribute("aria-label", "添加照片");
      add.onclick = () => files.click();
      strip.append(add);
    }
  }
  files.onchange = () => {
    reset();
    const all = [...files.files],
      valid = all.filter((f) => f.type.startsWith("image/"));
    if (all.length !== valid.length) info.textContent = "仅支持图片文件。";
    if (photos.length + valid.length > 12)
      info.textContent = "最多 12 张，已忽略超出的照片。";
    photos.push(...valid.slice(0, 12 - photos.length));
    files.value = "";
    render();
  };
  for (const input of [to, from, message]) input.oninput = reset;
  dialog.onkeydown = (e) => e.stopPropagation();
  $(".pc-close").onclick = () => dialog.close();
  dialog.onclose = () => {
    if (!dialog.open) {
      reset();
      clearURLs();
      photos = [];
      strip.replaceChildren();
      busy(false);
    }
  };
  async function download() {
    const id = shareId;
    try {
      await onDownload(draft);
      if (id === shareId) status.textContent = "请在下载列表查看贺卡";
    } catch (e) {
      if (id === shareId) status.textContent = e.message;
    }
  }
  save.onclick = download;
  panel.querySelector(".pc-back").onclick = () => {
    shareId++;
    watch.hidden = true;
    videoFile = null;
    panel.hidden = true;
    document.body.classList.remove("pc-view");
    edit(draft);
  };
  send.onclick = async () => {
    if (send.hidden) return;
    if (fileMode) return download();
    const id = ++shareId;
    status.textContent = "";
    save.hidden = true;
    if (cloud && draft.photos.length && !link.value.includes("#c=")) {
      lock(true);
      status.textContent = "正在加密分享，链接 7 天有效…";
      try {
        link.value = await shareCard(link.value);
        send.textContent = "复制分享链接";
      } catch {
        status.textContent = "分享暂不可用，请保存视频或离线贺卡";
        save.hidden = false;
        return;
      } finally {
        lock(false);
      }
    }
    const url = link.value;
    function selectAll() {
      link.focus({ preventScroll: true });
      link.select();
      link.setSelectionRange(0, url.length);
      link.scrollLeft = 0;
    }
    function legacy() {
      try {
        result.hidden = false;
        selectAll();
        return document.execCommand("copy");
      } catch {
        return false;
      }
    }
    let ok = false;
    if (/MicroMessenger/i.test(navigator.userAgent)) ok = legacy();
    if (!ok) {
      try {
        await navigator.clipboard.writeText(url);
        ok = true;
      } catch {
        if (id !== shareId) return;
        ok = legacy();
      }
    }
    if (id !== shareId) return;
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(
      location.hostname,
    );
    save.hidden = !onDownload || (ok && !draft.photos.length && !local);
    result.hidden = ok;
    if (ok) {
      if (save.hidden)
        setTimeout(() => {
          if (id === shareId) status.textContent = "";
        }, 3000);
      count("copy");
      link.blur();
      window.getSelection()?.removeAllRanges();
      status.textContent = draft.photos.length
        ? cloud
          ? "链接已复制，7 天内有效"
          : "已复制，照片长链接可能被截断。"
        : "已复制，去微信粘贴发送吧";
      if (local) status.textContent = "仅本机可用，发给别人请用离线贺卡";
    } else {
      status.textContent = "长按链接，点「全选」再点「复制」";
      selectAll();
    }
  };
  async function submit() {
    reset();
    for (const input of [to, from]) {
      if (Array.from(input.value.trim()).length > 12) {
        info.textContent = "昵称最多 12 字。";
        input.focus();
        return;
      }
    }
    const text = message.value.trim();
    if (
      text.split("\n").length > 2 ||
      text.split("\n").some((s) => Array.from(s).length > 20)
    ) {
      info.textContent = "祝福最多两行，每行 20 字。";
      message.focus();
      return;
    }
    const data = {
      from: name(from.value),
      to: name(to.value),
      message: text,
      photos: photos.slice(),
    };
    const id = revision;
    busy(true);
    info.textContent = "正在准备贺卡…";
    try {
      const url = fileMode ? "" : await makeLink(data);
      if (id !== revision) return;
      const view = fileMode ? data : readCard(new URL(url).hash);
      if (!view) throw Error("无法预览，请重新生成");
      await onPreview(view);
      if (id !== revision) return;
      setData(view);
      draft = data;
      count("preview");
      watch.hidden = true;
      videoFile = null;
      film.textContent = "保存视频";
      if (!fileMode)
        send.textContent =
          cloud && data.photos.length ? "加密分享" : "复制分享链接";
      send.hidden = cloud && !!data.photos.length && !fileMode;
      shareId++;
      link.value = url;
      result.hidden = save.hidden = true;
      status.textContent = "";
      dialog.close();
      document.body.classList.add("pc-view");
      panel.hidden = false;
    } catch (e) {
      if (id === revision) info.textContent = e.message || "请重试";
    } finally {
      if (id === revision) busy(false);
    }
  }
  $(".pc-preview").onclick = submit;
  function edit(data = initial) {
    reset();
    busy(false);
    to.value = data?.to ?? "";
    from.value = data?.from ?? "";
    message.value = data?.message ?? "";
    photos = Array.from(data?.photos ?? [])
      .filter((f) => f instanceof Blob)
      .slice(0, 12);
    render();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  return { edit, tick, setData };
}
