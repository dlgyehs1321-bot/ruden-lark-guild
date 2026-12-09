// 공통: 목차 리본·장식(모서리·문장·마법진)·잉크. 페이지별 그리기는 data-page로 나눔.
(function () {
  const D = window.RUDEN;
  const page = document.body.dataset.page;

  const TABS = [
    ["cover", "index.html", "표지"],
    ["1", "guide.html", "Ⅰ 근무지 안내"],
    ["2", "counter.html", "Ⅱ 업무 요령"],
    ["3", "regulars.html", "Ⅲ 고객 명단"],
    ["4", "map.html", "Ⅳ 출근길 약도"],
    ["cal", "calendar.html", "Ⅴ 일정표"],
    ["x", "appendix.html", "부록"],
  ];
  let startBgm = () => {};
  const nav = document.querySelector(".tabs");
  if (nav) {
    const ribbonTabs = [TABS[0], ["id", "idcard.html", "✒ 직원 증표"], ...TABS.slice(1)];
    nav.innerHTML = `<div class="tabs-track">${ribbonTabs.map(([k, href, label]) =>
        `<a class="tab tab--${k}" href="${href}" draggable="false"${k === page ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</div>
      <div class="bgm-controls">
        <button class="bgm-toggle" type="button" aria-label="배경 음악 재생 전환" aria-pressed="false"><span aria-hidden="true">▶</span> BGM</button>
      </div>`;
    document.body.insertAdjacentHTML("beforeend", `<label class="bgm-volume"><output for="bgm-volume">14%</output><input id="bgm-volume" type="range" min="0" max="100" value="14" aria-label="배경 음악 볼륨"></label>`);
    const track = nav.querySelector(".tabs-track");
    const cur = track.querySelector("[aria-current]");
    if (cur) track.scrollLeft = cur.offsetLeft;

    const button = nav.querySelector(".bgm-toggle");
    const audio = new Audio("morning-in-the-stone-room.mp3");
    audio.loop = true;
    audio.preload = "none";
    const volume = document.getElementById("bgm-volume");
    const volumeLabel = document.querySelector(".bgm-volume output");
    const volumeKey = "ruden-bgm-volume";
    const applyVolume = value => {
      volume.value = value;
      volumeLabel.textContent = volume.value + "%";
      volume.setAttribute("aria-valuetext", volume.value + "%");
      audio.volume = Number(volume.value) / 100;
    };
    const restoreVolume = () => {
      let saved;
      try { saved = localStorage.getItem(volumeKey); } catch (e) {}
      applyVolume(saved != null && /^\d{1,3}$/.test(saved) && Number(saved) <= 100 ? saved : 14);
    };
    restoreVolume();
    volume.addEventListener("input", () => {
      applyVolume(volume.value);
      try { localStorage.setItem(volumeKey, volume.value); } catch (e) {}
    });
    let preference, position, waitingForGesture = false;
    try {
      preference = sessionStorage.getItem("ruden-bgm");
      position = Number(sessionStorage.getItem("ruden-bgm-position"));
    } catch (e) {}
    audio.addEventListener("loadedmetadata", () => {
      if (position > 0 && position < audio.duration) audio.currentTime = position;
    }, { once: true });
    const syncBgm = () => {
      button.setAttribute("aria-pressed", String(!audio.paused));
      button.querySelector("span").textContent = audio.paused ? "▶" : "Ⅱ";
      button.title = audio.paused ? "배경 음악 재생" : "배경 음악 끄기";
    };
    const setPreference = value => {
      preference = value;
      try { sessionStorage.setItem("ruden-bgm", value); } catch (e) {}
    };
    const playBgm = () => {
      waitingForGesture = false;
      setPreference("on");
      audio.play().then(syncBgm, error => {
        waitingForGesture = preference === "on" && error.name === "NotAllowedError";
        syncBgm();
      });
    };
    const resumeAfterGesture = event => {
      if (!waitingForGesture || preference !== "on" || button.contains(event.target)) return;
      playBgm();
    };
    document.addEventListener("click", resumeAfterGesture);
    document.addEventListener("keydown", resumeAfterGesture);
    startBgm = () => { if (preference !== "off" && audio.paused) playBgm(); };
    document.addEventListener("ruden:appraisal-start", startBgm);
    button.addEventListener("click", () => {
      if (audio.paused) playBgm();
      else { setPreference("off"); audio.pause(); }
    });
    ["play", "pause", "error"].forEach(event => audio.addEventListener(event, syncBgm));
    window.addEventListener("pagehide", () => {
      const resumeAt = audio.readyState > 0 ? audio.currentTime : position;
      try { sessionStorage.setItem("ruden-bgm-position", String(resumeAt || 0)); } catch (e) {}
      audio.pause();
    });
    window.addEventListener("pageshow", event => {
      if (!event.persisted) return;
      restoreVolume();
      try {
        preference = sessionStorage.getItem("ruden-bgm");
        position = Number(sessionStorage.getItem("ruden-bgm-position"));
        if (position >= 0 && position < audio.duration) audio.currentTime = position;
      } catch (e) {}
      if (preference === "on") playBgm();
    });
    syncBgm();
    if (preference === "on") {
      audio.preload = "metadata";
      playBgm();
    }

    // Keep native touch scrolling and ordinary link clicks.
    let drag, suppressClick = false;
    track.addEventListener("pointerdown", e => {
      suppressClick = false;
      if (e.pointerType !== "mouse" || e.button !== 0 || track.scrollWidth <= track.clientWidth) return;
      drag = { id: e.pointerId, x: e.clientX, left: track.scrollLeft };
    });
    window.addEventListener("pointermove", e => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      if (!suppressClick && Math.abs(dx) < 6) return;
      if (!suppressClick) {
        suppressClick = true;
        track.classList.add("is-dragging");
      }
      track.scrollLeft = drag.left - dx;
    });
    const endDrag = e => {
      if (drag?.id !== e.pointerId) return;
      drag = null;
      track.classList.remove("is-dragging");
    };
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    track.addEventListener("click", e => {
      if (suppressClick && e.detail > 0) e.preventDefault();
    }, true);
  }

  // 금장 모서리 4개
  const CORNER = `<svg viewBox="0 0 46 46" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
    <path d="M3 44V14Q3 3 14 3H44"/><path d="M9 34Q9 9 34 9"/>
    <circle cx="14" cy="14" r="3" fill="currentColor" stroke="none"/>
    <path d="M20 3q2 7-5 9M3 20q7 2 9-5"/><path d="M26 9q3 4 0 7M9 26q4 3 7 0"/></svg>`;
  document.querySelectorAll(".sheet").forEach(s => {
    ["tl", "tr", "bl", "br"].forEach(k => s.insertAdjacentHTML("beforeend", `<span class="corner corner--${k}">${CORNER}</span>`));
  });

  // 종달새 길드 문장
  const CREST = `<svg class="crest" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor">
    <circle cx="32" cy="32" r="29" stroke-width="2"/><circle cx="32" cy="32" r="25" stroke-width=".8" stroke-dasharray="1.5 2.5"/>
    <path d="M18 41c0-7 7-12 15-11 3-4 8-5 12-2l7 1-6 3c0 7-6 13-14 13h-5l-8 6 3-7c-3-1-4-2-4-3z" fill="currentColor" stroke="none"/>
    <path d="M40 27l1-7 3 6" fill="currentColor" stroke="none"/>
    <circle cx="44" cy="29" r="1.3" fill="#F6EBD2" stroke="none"/>
    <path d="M24 39c5-4 12-4 16 0" stroke="#F6EBD2" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M31 45v5M36 45v5M27 50h14" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M32 9l1.2 3.3 3.3 1.2-3.3 1.2L32 18l-1.2-3.3-3.3-1.2 3.3-1.2z" fill="#B8892E" stroke="none"/></svg>`;
  document.querySelectorAll("[data-crest]").forEach(el => el.outerHTML = CREST);

  // 마법진 워터마크
  const SIGIL = `<svg class="sigil" viewBox="0 0 340 340" fill="none" stroke="currentColor" aria-hidden="true">
    <circle cx="170" cy="170" r="165" stroke-width="2"/><circle cx="170" cy="170" r="150" stroke-width="1" stroke-dasharray="2 6"/>
    <circle cx="170" cy="170" r="110" stroke-width="1.5"/>
    <path d="M170 60L265 225H75z M170 280L75 115H265z" stroke-width="1.5"/>
    <circle cx="170" cy="170" r="40" stroke-width="1"/></svg>`;
  document.querySelectorAll("[data-sigil]").forEach(el => el.outerHTML = SIGIL.replace('class="sigil"', `class="sigil" style="${el.getAttribute("style") || ""}"`));

  window.clipSVG = `<svg class="clip" viewBox="0 0 26 64" aria-hidden="true"><path d="M8 52V12a5 5 0 0 1 10 0v42a8 8 0 0 1-16 0V16" fill="none" stroke="#B8892E" stroke-width="3" stroke-linecap="round"/></svg>`;
  document.querySelectorAll("[data-clip]").forEach(el => el.outerHTML = window.clipSVG);

  // 첫 방문은 봉인을 열어 표지를 보여 준다.
  const gate = document.getElementById("gate");
  if (gate && document.documentElement.classList.contains("gated")) {
    let opening = false;
    const showCover = () => {
      try { sessionStorage.setItem("ruden-gate", "1"); } catch (e) {}
      document.documentElement.classList.remove("gated");
      document.getElementById("top").focus({ preventScroll: true });
    };
    const open = () => {
      if (opening) return;
      opening = true;
      startBgm();
      gate.classList.add("is-open");
      matchMedia("(prefers-reduced-motion: reduce)").matches ? showCover() : setTimeout(showCover, 1100);
    };
    document.getElementById("gate-seal").addEventListener("click", open);
    document.getElementById("gate-skip").addEventListener("click", () => {
      if (opening) return;
      opening = true;
      startBgm();
      showCover();
    });
    document.getElementById("gate-seal").focus();
  }

  const chapter = TABS.findIndex(([key]) => key === page);
  const sheet = document.querySelector("main.sheet");
  if (chapter >= 0 && sheet) {
    const previous = TABS[chapter - 1];
    const next = TABS[chapter + 1];
    sheet.insertAdjacentHTML("beforeend", `<nav class="chapter-nav" aria-label="장 이동">
      ${previous ? `<a href="${previous[1]}" rel="prev">← ${previous[2]}</a>` : ""}
      ${next ? `<a href="${next[1]}" rel="next">${next[2]} →</a>` : ""}
    </nav>`);
  }

  // 표지: 중점 응대 대상 띠
  const strip = document.querySelector("#strip");
  if (strip) {
    strip.innerHTML = D.people.map(p => `<a href="regulars.html#${p.id}" class="mini">
      <img src="img/${p.id}-360.webp" srcset="img/${p.id}-360.webp 360w, img/${p.id}-600.webp 600w, img/${p.id}-900.webp 900w" sizes="(max-width:480px) 30vw, 140px" alt="${p.name}" loading="lazy" width="360" height="480">
      <span>${p.name.split(" ")[0]}</span></a>`).join("");
  }

  // 고객 명단: 응대 카드
  const list = document.querySelector("#cards");
  if (list) {
    const infoRow = (label, value) => value ? `<tr class="profile-row"><th scope="row">${label}</th><td>${value}</td></tr>` : "";
    const talentDetail = t => `<details class="profile-talent">
      <summary><strong>${t.kind} ${t.grade}</strong><span>${t.title}</span></summary>
      <dl>
        <div><dt>마력량</dt><dd>${t.mana}</dd></div>
        <div><dt>신체능력</dt><dd>${t.body}</dd></div>
        <div class="talent-wide"><dt>세부</dt><dd>체력 ${t.stamina} · 근력 ${t.strength} · 민첩 ${t.agility}</dd></div>
        <div class="talent-wide"><dt>원소</dt><dd>${t.elements || "없음 (전부 F)"}</dd></div>
      </dl>${t.note ? `<p>${t.note}</p>` : ""}
    </details>`;
    list.innerHTML = D.people.map((p, i) => `
      <article class="card" id="${p.id}">
        <div class="card-photo">${window.clipSVG}<img src="img/${p.id}-600.webp" srcset="img/${p.id}-360.webp 360w, img/${p.id}-600.webp 600w, img/${p.id}-900.webp 900w" sizes="(max-width:480px) 80vw, 380px" alt="${p.name} 초상" loading="${i < 1 ? "eager" : "lazy"}" width="600" height="800">
          <span class="card-no">No.${String(i + 1).padStart(3, "0")}</span></div>
        <h3>${p.name}</h3>
        <p class="card-line">${p.line}</p>
        <table class="form">
          ${infoRow("직업·등급", p.job)}
          ${infoRow("검술·이력", p.training)}
          ${infoRow("타고난 재능", talentDetail(p.talent))}
          ${infoRow("오라", p.aura)}
          ${infoRow("나이", p.age && `${p.age}세`)}
          ${infoRow("외형", p.body)}
          ${infoRow("취미", p.hobby)}
          <tr><th>거주 구역</th><td>${p.area}</td></tr>
          <tr><th>응대 요령</th><td>${p.tips}</td></tr>
          <tr><th>주의 사항</th><td>${p.warn}</td></tr>
          <tr><th>관계란</th><td><span class="mood">${p.mood}</span> <span class="muted">첫 출근 기준</span></td></tr>
        </table>
        <p class="postit">${p.memo}<span class="by">— 리네</span></p>
      </article>`).join("");
  }
})();
