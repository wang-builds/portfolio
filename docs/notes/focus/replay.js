"use strict";
// Recorded first clicks in a fresh, closed date picker. No date or answer is submitted.
const outcomes = {
  start: [false, true, "点的是开始日期。改前输入框没拿到焦点，改后能拿到。"],
  separator: [true, true, "点的是“至”。就算两个日期都点不动，这里也能打开。"],
  end: [false, true, "点的是结束日期。它和开始日期遇到了同一个问题。"],
  calendar: [true, true, "点的是日历图标。只测这里，两次看起来完全一样。"]
};
const replay = document.getElementById("replay");
const taps = replay.querySelectorAll("button[data-slot]");
function report(id, shown) {
  const line = document.getElementById(id);
  line.textContent = shown ? "日历展开了" : "没展开";
  line.className = shown ? "open" : "closed";
}
for (const tap of taps) {
  tap.addEventListener("click", () => {
    const [before, after, text] = outcomes[tap.dataset.slot];
    for (const button of taps) button.setAttribute("aria-pressed", String(button === tap));
    report("before", before);
    report("after", after);
    document.getElementById("explain").textContent = text;
  });
}
replay.hidden = false;

// A file share can only contain this published clip. No form, answer or URL is included.
function enableClip() {
  const section = document.getElementById("watch");
  if (!section) return;
  section.querySelector('a[href="#replay"]').hidden = false;
  const share = document.getElementById("share-clip");
  const save = document.getElementById("get-clip");
  const message = document.getElementById("file-note");
  const video = section.querySelector("video");
  const fallback = "可点“保存视频”，或直接打开 MP4。";
  video.addEventListener("error", () => { message.textContent = "当前浏览器无法播放。" + fallback; });
  if (!navigator.share || !navigator.canShare || !window.File) return;
  const file = contents => new File([contents], save.download, { type: "video/mp4" });
  try {
    if (!navigator.canShare({ files: [file("")] })) return;
  } catch { return; }

  share.hidden = false;
  let ready;
  share.addEventListener("click", async () => {
    share.disabled = true;
    let preparing = !ready;
    try {
      if (!ready) {
        message.textContent = "正在准备视频…";
        const response = await fetch("date.mp4", { credentials: "omit", redirect: "error", referrerPolicy: "no-referrer" });
        if (!response.ok || response.status !== 200) throw new Error("File unavailable");
        const blob = await response.blob();
        if (blob.type !== "video/mp4" || await blob.slice(4, 8).text() !== "ftyp") {
          throw new Error("Unexpected media");
        }
        const clip = file(blob);
        if (!navigator.canShare({ files: [clip] })) throw new Error("Unsupported file");
        ready = clip;
        preparing = false;
        if (navigator.userActivation?.isActive === false) {
          message.textContent = "视频已备好，再点一次“转发视频”即可选择应用。";
          return;
        }
      }
      message.textContent = "";
      video.pause();
      await navigator.share({ files: [ready] });
    } catch (e) {
      if (preparing || e.name !== "AbortError") {
        message.textContent = (preparing ? "未能准备视频。" : "没能打开分享面板。") + fallback;
      }
    } finally { share.disabled = false; }
  });
}
enableClip();
