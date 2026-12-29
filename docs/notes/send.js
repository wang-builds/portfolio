"use strict";
document.querySelectorAll(".share").forEach(box => {
  const { title, url } = box.dataset;
  const text = title + "\n贺洋的挑错本 · " + url;
  const system = box.querySelector(".share-native");
  const copy = box.querySelector(".copy");
  const status = box.querySelector('[role="status"]');
  const fallback = box.querySelector("label");
  const area = fallback.querySelector("textarea");
  function manual() {
    area.value = text;
    fallback.hidden = false;
    area.focus();
    area.select();
    status.textContent = "可手动复制下面的内容";
  }
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      fallback.hidden = true;
      status.textContent = "已复制到剪贴板";
    } catch { manual(); }
  });
  if (navigator.share) {
    system.hidden = false;
    system.addEventListener("click", async () => {
      status.textContent = "";
      try { await navigator.share({ title: document.title, text: title, url }); }
      catch (e) { if (e.name !== "AbortError") manual(); }
    });
  }
});
