"use strict";
// A file share can only contain this published clip. No form, answer or URL is included.
function enableClip() {
  const section = document.getElementById("watch");
  if (!section) return;
  const share = document.getElementById("share-clip");
  const save = document.getElementById("get-clip");
  const message = document.getElementById("file-note");
  const video = section.querySelector("video");
  const clipUrl = new URL(save.getAttribute("href"), location.href);
  if (clipUrl.origin !== location.origin || clipUrl.href !== video.src ||
      !/\/(focus\/date|refund\/parcels)\.mp4$/.test(clipUrl.pathname)) return;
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
        const response = await fetch(clipUrl, { credentials: "omit", redirect: "error", referrerPolicy: "no-referrer" });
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
