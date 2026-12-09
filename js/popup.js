// 공통 팝업: Popup.open(html). 바깥(배경) 누르기·× ·Esc로 닫힘.
window.Popup = (function () {
  const d = document.getElementById("pop");
  if (!d) return { open() {} };
  const body = d.querySelector("#pop-body");
  d.querySelector(".pop-x").addEventListener("click", () => d.close());
  d.addEventListener("click", e => { if (e.target === d) d.close(); });
  return {
    open(html) {
      body.innerHTML = html;
      if (typeof d.showModal === "function") { if (!d.open) d.showModal(); } else d.setAttribute("open", "");
      d.scrollTop = 0;
    },
  };
})();
