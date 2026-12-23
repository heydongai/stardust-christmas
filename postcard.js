// Static markup only. Names, URLs and messages are assigned through DOM properties.
export function postcard({ initial, makeLink, onPreview, onDownload }) {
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
  #postcard .pc-strip{display:flex;gap:10px;margin:7px 0 12px}
  #postcard .pc-strip button{width:min(19vw,76px);aspect-ratio:1;position:relative;overflow:hidden;padding:0;border-radius:12px;font-size:24px;border-style:dashed}
  #postcard .pc-strip img{width:100%;height:100%;object-fit:cover;display:block}
  #postcard .pc-strip span{position:absolute;right:3px;top:3px;border-radius:50%;background:#190f1bca;color:white;font:19px/24px system-ui;width:24px}
  #postcard .pc-primary{background:linear-gradient(110deg,#ffdfda,#f5acc6);color:#391522;font-weight:600}
  #postcard .pc-note,#postcard .pc-info{font:12px/1.65 system-ui;color:#ceb7c4;margin:10px 0}
  #postcard .pc-info{color:#ffcfad;margin-bottom:0}
  #postcard .pc-info:empty{display:none}
  #postcard .pc-save{width:100%;margin-top:9px}
  #postcard .pc-link{margin-top:12px}
  #postcard .pc-link input{font-size:16px!important;margin-bottom:6px!important;-webkit-user-select:text;user-select:text}
  #postcard .pc-link button{width:100%}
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
    <label for="pc-files">回忆照片　·　可选，最多 4 张</label>
    <input type="file" multiple accept="image/*" hidden id="pc-files">
    <div class="pc-strip"></div>
    <div class="pc-note">拿到链接或贺卡的人都能看到照片和祝福。长链接可能被聊天软件截断，含照片时建议保存离线贺卡。</div>
    <div class="pc-rows"><button class="pc-preview">预览</button><button class="pc-primary">生成并复制链接</button></div>
    <button class="pc-save">保存离线贺卡</button>
    <div class="pc-info" role="status" aria-live="polite"></div>
    <div class="pc-link" hidden><input readonly aria-label="贺卡链接"><div class="pc-rows"><button>复制完整链接</button><button class="pc-open">打开贺卡</button></div></div>`;
  document.head.append(style);
  document.body.append(intro, dialog);
  const $ = (sel) => dialog.querySelector(sel);
  const to = $("[name=to]"),
    from = $("[name=from]"),
    message = $("textarea"),
    files = $("#pc-files"),
    strip = $(".pc-strip"),
    info = $(".pc-info"),
    result = $(".pc-link"),
    link = $(".pc-link input");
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
    result.hidden = true;
    link.value = "";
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
    if (photos.length < 4) {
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
    if (photos.length + valid.length > 4)
      info.textContent = "最多 4 张，已忽略超出的照片。";
    photos.push(...valid.slice(0, 4 - photos.length));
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
  $(".pc-save").hidden = !onDownload;
  // Start the browser write during the tap, even if images are still encoding.
  function copyPhotoLink(pending, id) {
    if (
      typeof pending === "string" ||
      !window.ClipboardItem ||
      !navigator.clipboard?.write
    )
      return null;
    try {
      const text = pending.then((url) => {
        if (id !== revision) throw new Error("贺卡内容已更改");
        return new Blob([url], { type: "text/plain" });
      });
      text.catch(() => {});
      return navigator.clipboard
        .write([new ClipboardItem({ "text/plain": text })])
        .then(
          () => true,
          () => false,
        );
    } catch {
      return null;
    }
  }
  async function copy(id, retry = false, early = null) {
    const url = link.value;
    const host = new URL(url).hostname;
    const local = /^(?:localhost|127(?:\.\d+){3}|0\.0\.0\.0|\[::1\]|)$/.test(
      host,
    );
    const warning = local
      ? " 本机地址仅供本机预览，发给别人请用离线贺卡。"
      : " 请自行粘贴发送。";
    function selectAll() {
      link.focus({ preventScroll: true });
      link.select();
      link.setSelectionRange(0, url.length);
      link.scrollLeft = 0;
    }
    function legacy() {
      try {
        selectAll();
        return document.execCommand("copy");
      } catch {
        return false;
      }
    }
    let copied = early ? await early : false;
    if (revision !== id) return;
    const firstLegacy = retry || /MicroMessenger/i.test(navigator.userAgent);
    if (!copied && firstLegacy) copied = legacy();
    if (!copied) {
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch {
        if (revision !== id) return;
        if (!firstLegacy) copied = legacy();
      }
    }
    if (revision !== id) return;
    if (copied) {
      link.blur();
      link.scrollLeft = 0;
      info.textContent = "链接已复制，尚未发送。" + warning;
    } else {
      info.textContent =
        "自动复制受限。长按下方链接，选择「全选」再点「复制」，或点「打开贺卡」。";
      selectAll();
      result.scrollIntoView({ block: "nearest" });
    }
  }
  $(".pc-link button").onclick = () => copy(revision, true);
  $(".pc-open").onclick = () => {
    if (!link.value) return;
    // A fragment-only navigation would leave the editor mounted.
    const target = new URL(link.value);
    target.search = "?card=1";
    location.assign(target.href);
  };
  async function submit(kind) {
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
    info.textContent =
      kind === "preview"
        ? "正在预览…"
        : kind === "download"
          ? "正在准备离线贺卡…"
          : "正在生成链接…";
    try {
      if (kind === "preview") {
        await onPreview(data);
        if (id === revision) {
          setData(data);
          dialog.close();
        }
      } else if (kind === "download") {
        await onDownload(data);
        if (id === revision)
          info.textContent = "已请求下载，请在下载列表中确认。贺卡尚未发送。";
      } else {
        const pending = makeLink(data);
        const early = copyPhotoLink(pending, id);
        const url = typeof pending === "string" ? pending : await pending;
        if (id !== revision) return;
        link.value = new URL(url).href;
        result.hidden = false;
        await copy(id, false, early);
        if (id === revision && data.photos.length)
          info.textContent += " 含照片的长链接可能被截断，建议另存离线贺卡。";
      }
    } catch (e) {
      if (id === revision)
        info.textContent = e?.message || "操作未完成，请稍后重试。";
    } finally {
      if (id === revision) {
        busy(false);
        info.scrollIntoView({ block: "nearest" });
      }
    }
  }
  $(".pc-preview").onclick = () => submit("preview");
  $(".pc-primary").onclick = () => submit("link");
  $(".pc-save").onclick = () => submit("download");
  function edit(data = initial) {
    reset();
    busy(false);
    to.value = data?.to ?? "";
    from.value = data?.from ?? "";
    message.value = data?.message ?? "";
    photos = Array.from(data?.photos ?? [])
      .filter((f) => f instanceof Blob)
      .slice(0, 4);
    render();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  return { edit, tick, setData };
}
