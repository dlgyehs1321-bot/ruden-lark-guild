// 지도 확대: <svg data-zoom> 를 감싼 .zoombox 에 + − ⤢ 버튼을 붙인다.
// 두 손가락 벌리기·마우스 휠로 확대, 확대한 뒤엔 한 손가락/마우스로 끌어 이동. 끌었을 때는 클릭(팝업)이 안 열림.
(function () {
  document.querySelectorAll("svg[data-zoom]").forEach(svg => {
    const [X0, Y0, W0, H0] = svg.getAttribute("viewBox").split(/\s+/).map(Number);
    let v = { x: X0, y: Y0, w: W0, h: H0 };
    const MAX = 4;
    const box = svg.parentElement;
    box.classList.add("zoombox");
    box.insertAdjacentHTML("beforeend",
      `<div class="zoom-ui" role="group" aria-label="지도 확대">
        <button type="button" data-z="in" aria-label="확대">+</button>
        <button type="button" data-z="out" aria-label="축소">−</button>
        <button type="button" data-z="reset" aria-label="원래 크기">⤢</button></div>`);
    const apply = () => {
      v.w = Math.min(W0, Math.max(W0 / MAX, v.w)); v.h = v.w * H0 / W0;
      v.x = Math.min(X0 + W0 - v.w, Math.max(X0, v.x)); v.y = Math.min(Y0 + H0 - v.h, Math.max(Y0, v.y));
      svg.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);
      const zoomed = v.w < W0 - 0.5;
      box.classList.toggle("zoomed", zoomed);
      svg.style.touchAction = zoomed ? "none" : "pan-y";
    };
    // 화면 좌표 → svg 좌표 기준으로 k배 확대
    const zoomAt = (k, cx, cy) => {
      const r = svg.getBoundingClientRect();
      const px = v.x + (cx - r.left) / r.width * v.w, py = v.y + (cy - r.top) / r.height * v.h;
      v.w /= k; v.h /= k;
      v.x = px - (cx - r.left) / r.width * v.w; v.y = py - (cy - r.top) / r.height * v.h;
      apply();
    };
    const mid = () => { const r = svg.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    box.querySelector(".zoom-ui").addEventListener("click", e => {
      const z = e.target.closest("button")?.dataset.z; if (!z) return;
      if (z === "in") zoomAt(1.6, ...mid());
      else if (z === "out") zoomAt(1 / 1.6, ...mid());
      else { v = { x: X0, y: Y0, w: W0, h: H0 }; apply(); }
    });
    svg.addEventListener("wheel", e => {
      if (!e.ctrlKey && !box.classList.contains("zoomed") && e.deltaY > 0) return; // 확대 전 아래로 굴리면 페이지 스크롤
      e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX, e.clientY);
    }, { passive: false });

    const pts = new Map(); let start = null, moved = false;
    svg.addEventListener("pointerdown", e => {
      pts.set(e.pointerId, [e.clientX, e.clientY]); moved = false;
      start = { v: { ...v }, pts: new Map(pts) };
    });
    svg.addEventListener("pointermove", e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      const r = svg.getBoundingClientRect();
      if (pts.size === 2 && start.pts.size === 2) {           // 두 손가락: 벌리면 확대
        const [a, b] = [...pts.values()], [a0, b0] = [...start.pts.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]), d0 = Math.hypot(a0[0] - b0[0], a0[1] - b0[1]) || 1;
        v = { ...start.v }; zoomAt(d / d0, (a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2); moved = true;
      } else if (pts.size === 1 && box.classList.contains("zoomed")) {   // 한 손가락: 끌어 이동
        const [p0] = [...start.pts.values()], [p] = [...pts.values()];
        const dx = p[0] - p0[0], dy = p[1] - p0[1];
        if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
        v.x = start.v.x - dx / r.width * start.v.w; v.y = start.v.y - dy / r.height * start.v.h; apply();
      }
    });
    const end = e => { pts.delete(e.pointerId); start = { v: { ...v }, pts: new Map(pts) }; };
    svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
    svg.addEventListener("click", e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    apply();
  });
})();
