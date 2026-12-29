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
document.querySelector('a[href="#replay"]').hidden = false;
