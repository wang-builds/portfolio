"use strict";
(() => {
  const player = document.querySelector("#watch video");
  const note = document.getElementById("playback-note");
  if (!player || !player.canPlayType("video/mp4")) return;
  const links = document.querySelectorAll("#watch [data-time]");
  let request = 0;
  for (const link of links) {
    link.addEventListener("click", async event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (player.error) return;
      const time = Number(link.dataset.time);
      if (!Number.isFinite(time)) return;
      event.preventDefault();
      const order = ++request;
      note.textContent = "";
      // On mobile, the play request has to originate in this same tap.
      const seek = () => {
        if (order === request && time < player.duration) player.currentTime = time;
      };
      try {
        if (player.readyState < 1) player.addEventListener("loadedmetadata", seek, {once:true});
        else seek();
        player.scrollIntoView({block:"nearest"});
        player.focus({preventScroll:true});
        await player.play();
        // Some proxies only return a full response, leaving the player unable to seek.
        window.setTimeout(() => {
          if (order !== request || player.seeking || player.error || Math.abs(player.currentTime - time) < 2) return;
          if (player.seekable.length && player.seekable.end(player.seekable.length-1) >= time) return;
          const stamp = String(Math.round(time)).padStart(2, "0");
          note.textContent = "暂时不能跳到这一段。可保存视频后拖到 00:" + stamp + "，或展开文字讲解。";
        }, 850);
      } catch {
        if (order === request && !player.error) note.textContent = "请点视频上的播放键，或在下方打开 MP4。";
      }
    });
  }
})();
