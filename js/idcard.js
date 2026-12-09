// 길드 직원 증표 발급 — 서명란에 이름을 쓰면 마력 감정 의식(마법진) 뒤에 증표 뒷면에 재능이 적힌다.
// 중세 판타지: 사원증·검사 같은 현대어 안 씀. 모든 수치는 F~S 재능 등급(모험가 등급과 별개).
// 같은 이름은 같은 결과. "다시 감정받기"를 누르면 다른 결과.
// 근거: 세계관 설정집(속성 분포), 기사의 기술 1장(신체 강화 4요소), 도시 설정집 7장(거처). "할 수 있는 것" 목록은 12-09 사용자 요청으로 뺌(검사 기술엔 이름이 없음).
(function () {
  const $ = s => document.querySelector(s);

  // ---------- 난수 ----------
  function hash(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    return h1 >>> 0;
  }
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const wpick = (r, table) => { let x = r() * table.reduce((s, t) => s + t[1], 0); for (const t of table) if ((x -= t[1]) < 0) return t[0]; return table[0][0]; };
  const clamp = v => Math.max(0, Math.min(6, v));
  function shuffle(r, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ---------- 등급 ----------
  const G = ["F", "E", "D", "C", "B", "A", "S"];
  const MANA_MEANS = [
    "생활 마법 한두 번이면 지침",
    "생활 마법 몇 번은 거뜬함",
    "생활 마법은 하루 종일, 공격 주문은 한두 번",
    "기초 주문을 여러 번. 보통 마법사 수준",
    "현장에서 한나절은 버팀",
    "큰 주문도 여러 번. 숙련 마법사급",
    "재앙룡 토벌에서 큰 주문을 몇 번이고 쏟아부을 양",
  ];

  const GRADE_TALK = [
    ["…음. 장부 정리에는 마력이 필요 없지요.", "괜찮습니다. 길드 직원 절반이 이렇습니다.", "마력은 조용한데, 손이 참 따뜻하시네요.", "마도구는 누구나 씁니다. 걱정 마세요."],
    ["소박한 흐름이군요. 생활하기엔 충분합니다.", "등잔 하나쯤은 거뜬히 켜시겠어요.", "작지만 끊기지 않는 마력입니다. 좋은 징조예요."],
    ["평범하지만 단단합니다. 기본기만 잡으면 돼요.", "흔한 결과지만, 흔한 게 제일 쓸모 있지요.", "꾸준히 하시면 한 단계는 오를 겁니다."],
    ["오, 제법인데요? 모험가였어도 먹고살았겠어요.", "보통 마법사만큼은 됩니다. 접수원치고는 귀하네요.", "흐름이 깨끗해요. 잘 다듬으면 쓸 만하겠습니다."],
    ["이건… 창구에 앉혀 두기 아까운데요?", "손끝이 찌릿하네요. 좋은 재능입니다.", "현장 의뢰에 따라가도 짐은 안 되겠어요."],
    ["잠깐, 다시 볼게요… 맞네요. A입니다.", "기사단이나 마법사단이 알면 데려가려 할 거예요.", "감정 십 년에 몇 번 못 본 결과입니다."],
    ["에, 에스?! 잠깐만요, 펜이… 제 펜 어디 갔죠?!", "S등급?! 누가 길드장님 좀 불러 주세요! 지금 당장요!", "감정 도구가 고장 난 게 아니라면… 이건 S입니다!!", "세상에, 제 감정 장부에 S를 적는 날이 오다니! 손이 떨려요!", "이걸 3번 창구에 앉힌다고요? 길드장님 제정신이세요?!"],
  ];
  const RITUAL_GRADE = [
    ["…빛이 희미하게 깜빡입니다.", "…조용합니다. 아주 조용합니다."],
    ["작은 불빛이 반짝입니다.", "감정판 가장자리에 빛이 고입니다."],
    ["금선에 고르게 빛이 돕니다.", "잔잔한 빛이 차오릅니다."],
    ["빛이 또렷하게 번져 갑니다!", "인장의 문양이 선명하게 떠오릅니다."],
    ["금빛 파문이 탁자 밖으로 번집니다!", "감정판 안쪽에서 낮은 울림이 납니다."],
    ["금빛이 천장까지 솟아오릅니다!", "감정실 창문이 가볍게 떨립니다!"],
  ];
  const RITUAL_S = [
    "금선마다 차오른 빛이 감정판 밖으로 번집니다!",
    "온 방이 금빛으로 뒤덮입니다!!",
    "감정관: 에… 에스…?!",
  ];
  const MEMO_GRADE = {
    6: ["S요?! 첫 출근 날 맞죠?! 저 지금 소름 돋았어요!!", "길드장님이 뒷마당에서 뛰어오시는 거 처음 봤어요…"],
    5: ["A라니! 오늘 점심은 제가 살게요 ♪", "카엘 님이 들으면 표정 볼만하겠다 ♪"],
    0: ["괜찮아요! 창구 일엔 장부랑 미소면 충분해요 ♪"],
  };
  const BODY_MEANS = [
    "신체능력이 평범함",
    "짐을 들고 오래 걷는 정도",
    "밀려도 버티고 짧게 뛰어드는 정도",
    "호위 일을 맡을 만함",
    "검에 힘을 실을 수 있는 감",
    "소드 마스터를 바라볼 감",
    "홀로 재앙룡 앞을 막아설 검의 재능. 오라가 보일 감",
  ];

  // ---------- 원소와 할 수 있는 것 ----------
  const ELEMENTS = [
    { k: "불", icon: "fire", c: "#C8452B", title: "불꽃을 부르는 손", glow: "붉은 불티가 번집니다!",
      life: ["불씨", "등잔·화덕에 불을 붙이고 화로 온도를 맞춤"],
      field: ["파이어볼", "불덩이를 모아 한 방향으로 날림"],
      high: ["화벽", "불길을 세워 길을 막음"] },
    { k: "물", icon: "water", c: "#2F6E95", title: "물길을 읽는 손", glow: "푸른 물결이 일렁입니다!",
      life: ["냉기함", "물길을 다루고 얼음을 만들어 음식을 지킴"],
      field: ["워터 실드", "가까운 물로 한 사람 앞을 막는 막을 세움"],
      high: ["빙결", "물을 얼려 붙잡아 둠"] },
    { k: "바람", icon: "wind", c: "#3F8763", title: "바람을 여는 손", glow: "초록 바람이 휘감깁니다!",
      life: ["환기", "방을 환기하고 빨래를 말리고 연기를 뺌"],
      field: ["윈드 푸시", "짧은 바람으로 연기나 가벼운 물건을 밀어냄"],
      high: ["바람 칼날 · 낙하 완화", "바람을 날카롭게 벼리거나 떨어지는 몸을 받침"] },
    { k: "땅", icon: "earth", c: "#8A6332", title: "땅을 다지는 손", glow: "황토빛 기운이 솟습니다!",
      life: ["바닥 굳히기", "질척한 흙길을 단단하게 다짐"],
      field: ["스톤 월", "흙과 돌을 일으켜 몸을 가릴 벽을 세움"],
      high: ["지반 고정 · 낙석 방지", "무너지려는 땅과 돌을 붙잡음"] },
    { k: "빛", icon: "light", c: "#B8892E", title: "빛을 밝히는 손", glow: "금빛이 터져 나옵니다!",
      life: ["라이트", "손끝을 밝혀 어두운 곳을 비춤"],
      field: ["힐", "가벼운 상처를 아물게 도움"],
      high: ["섬광 · 정화", "눈부신 빛을 터뜨리거나 더러운 기운을 씻어냄"] },
    { k: "어둠", icon: "dark", c: "#55467A", title: "그늘을 드리우는 손", glow: "보랏빛 그늘이 내려앉습니다!",
      life: ["암막", "서류가 밖에서 보이지 않게 가리고 눈부심을 누름"],
      field: ["섀도 커튼", "한 자리를 그늘로 덮어 눈에 덜 띄게 함"],
      high: ["야간 은폐", "밤 수색 때 움직임을 가림"] },
  ];
  // 원소 칩에 손을 대면 뜨는 말: 원소별 F~S (같은 순서: 불, 물, 바람, 땅, 빛, 어둠)
  const ELEMENT_TIPS = [
    ["불씨 하나 붙이기도 버거워요.", "등잔 심지에 불씨를 붙일 수 있어요.", "화덕 불 조절쯤은 손쉬워요.", "파이어볼을 날릴 수 있어요.", "불길을 원하는 쪽으로 몰 수 있어요.", "불의 벽으로 길을 막을 수 있어요.", "재앙룡의 비늘까지 녹일 불길을 부를 재능이에요."],
    ["컵 속 물이 살짝 흔들리는 정도예요.", "물동이 물을 맑게 거를 수 있어요.", "냉기함에 얼음을 채울 수 있어요.", "물막으로 한 사람을 지킬 수 있어요.", "물길을 돌려 불을 끌 수 있어요.", "강물을 얼려 길을 낼 수 있어요.", "강 하나를 얼려 마조를 통째로 막아 세울 재능이에요."],
    ["촛불이 살짝 흔들려요.", "방 안 공기를 갈아 줄 수 있어요.", "빨래를 금방 말릴 수 있어요.", "연기와 가벼운 물건을 밀어낼 수 있어요.", "바람 칼날로 밧줄을 끊을 수 있어요.", "떨어지는 사람을 바람으로 받아 내요.", "폭풍을 길들여 재앙룡의 날개를 꺾을 재능이에요."],
    ["흙이 손에 조금 덜 묻어요.", "질척한 발밑을 다질 수 있어요.", "무너진 돌담을 맞춰 쌓을 수 있어요.", "돌벽을 세워 몸을 숨길 수 있어요.", "무너지려는 갱도를 붙잡아요.", "떨어지는 바위를 공중에서 멈춰요.", "땅을 일으켜 재앙룡을 묶어 둘 재능이에요."],
    ["손끝이 반딧불만큼 밝아요.", "손끝으로 어두운 골목을 비춰요.", "가벼운 생채기를 아물게 도와요.", "힐로 웬만한 상처를 아물게 해요.", "섬광으로 마물의 눈을 멀게 해요.", "더러운 마력을 정화할 수 있어요.", "끊어진 팔다리를 잇고 전장 하나를 정화할 재능이에요."],
    ["그림자가 조금 짙어 보여요.", "눈부신 햇빛을 누그러뜨려요.", "서류를 밖에서 안 보이게 가려요.", "한 자리를 그늘로 덮어 숨어요.", "밤 수색 때 일행을 가려 줘요.", "광장 하나를 통째로 어둡게 해요.", "도시 하나를 밤으로 덮어 재앙룡의 눈을 가릴 재능이에요."],
  ];
  // 마법진 위 자리: 마주 보는 원소끼리 반대편(불-물, 바람-땅, 빛-어둠)
  const NODE_POS = [[150, 50], [150, 250], [236.6, 100], [63.4, 200], [236.6, 200], [63.4, 100]];

  const BODY = ["체력", "근력", "민첩"];
  const BODY_TITLE = ["지치지 않는 몸", "장사 같은 힘", "바람 같은 발"];
  const BODY_COLOR = "#7A3B2A";

  const TYPES = {
    magic: { label: "마법 재능", w: 35 },
    body: { label: "신체능력 재능", w: 35 },
    even: { label: "고른 재능", w: 22 },
    none: { label: "마력 재능 낮음", w: 5 },
    both: { label: "마검사 재능 · 희귀", short: "마검사 재능", w: 3 },
  };

  // [긴 설명, 페르소나용 짧은 말]
  const ORIGINS = [
    ["루덴 장터 상인 집안에서 자랐다. 셈이 빠르다.", "장터 상인 집안"],
    ["우물골에서 나고 자랐다. 골목마다 아는 얼굴이 있다.", "우물골 토박이"],
    ["수레마당 짐꾼 집안 출신. 새벽 수레 소리에 익숙하다.", "수레마당 짐꾼 집안"],
    ["남쪽 곡창 지대에서 일자리를 찾아 올라왔다.", "남쪽 곡창 지대"],
    ["북쪽 은광 마을 출신. 루덴은 처음이다.", "북쪽 은광 마을"],
    ["상단 호위를 따라다니며 자랐다. 길 위의 소문을 많이 안다.", "상단 호위를 따라 자람"],
  ];
  const ORIGIN_MAGE = ["아카데미 입학시험에 떨어진 뒤, 시중 마법서로 독학했다.", "아카데미 낙방 후 독학"];
  const HOMES = ["우물골 셋방", "종달새 광장 근처 셋집"];
  const MEMO = {
    magic: "어머, 마법 쪽이네요! 카엘 님 앞에선 모른 척해 두세요 ♪",
    body: "펜릭 님한테 연습장 같이 가자고 해 보세요. 친절하게 알려 줄걸요?",
    even: "딱 고르게! 이런 분이 창구에선 제일 오래 가요.",
    none: "마법 몰라도 창구 일은 다 돼요. 우리 무기는 장부죠 ♪",
    both: "…이건 길드장님께 먼저 보고해야 할 것 같은데요?",
  };

  // ---------- 감정 ----------
  function roll(name, salt) {
    const r = rng(hash(name.trim() + "#" + salt));
    const typeId = wpick(r, Object.entries(TYPES).map(([k, v]) => [k, v.w]));
    const g = ELEMENTS.map(() => 0);
    const o = shuffle(r, [0, 1, 2, 3, 4, 5]);
    let body, mana;
    if (typeId === "magic") {
      const main = wpick(r, [[3, 25], [4, 40], [5, 27], [6, 8]]);
      const p = r();
      if (p < 0.55) { g[o[0]] = main; g[o[1]] = wpick(r, [[0, 30], [1, 40], [2, 30]]); g[o[2]] = wpick(r, [[0, 50], [1, 50]]); }
      else if (p < 0.9) { g[o[0]] = main; g[o[1]] = Math.max(2, main - wpick(r, [[0, 40], [1, 60]])); g[o[2]] = wpick(r, [[0, 50], [1, 50]]); }
      else { for (let i = 0; i < 6; i++) g[i] = wpick(r, [[2, 50], [3, 50]]); g[o[0]] = wpick(r, [[3, 60], [4, 40]]); }
      body = wpick(r, [[0, 30], [1, 50], [2, 20]]);
      mana = clamp(Math.max(...g) + wpick(r, [[-1, 30], [0, 50], [1, 20]]));
    } else if (typeId === "body") {
      body = wpick(r, [[3, 25], [4, 40], [5, 27], [6, 8]]);
      g[o[0]] = wpick(r, [[0, 40], [1, 40], [2, 20]]);
      mana = clamp(body + wpick(r, [[-1, 40], [0, 60]]));
    } else if (typeId === "even") {
      for (let i = 0; i < 6; i++) g[i] = wpick(r, [[0, 30], [1, 40], [2, 30]]);
      g[o[0]] = wpick(r, [[2, 50], [3, 50]]); g[o[1]] = wpick(r, [[2, 50], [3, 50]]);
      body = wpick(r, [[2, 40], [3, 60]]); mana = wpick(r, [[2, 50], [3, 50]]);
    } else if (typeId === "none") {
      g[o[0]] = wpick(r, [[0, 50], [1, 50]]);
      body = wpick(r, [[0, 50], [1, 50]]); mana = wpick(r, [[0, 50], [1, 50]]);
    } else {
      g[o[0]] = wpick(r, [[4, 50], [5, 40], [6, 10]]); g[o[1]] = wpick(r, [[2, 50], [3, 50]]);
      body = wpick(r, [[4, 50], [5, 40], [6, 10]]); mana = wpick(r, [[5, 70], [6, 30]]);
    }
    const bodySub = BODY.map(() => clamp(body + wpick(r, [[-1, 35], [0, 50], [1, 15]])));
    r(); // Keep the original seed sequence for origin and home.
    const spec = bodySub.indexOf(Math.max(...bodySub));
    const topEl = g.indexOf(Math.max(...g));
    const topG = g[topEl];

    let title, color, glow;
    if (typeId === "magic") { title = ELEMENTS[topEl].title; color = ELEMENTS[topEl].c; glow = ELEMENTS[topEl].glow; }
    else if (typeId === "body") { title = BODY_TITLE[spec]; color = BODY_COLOR; glow = "몸 안에서 힘이 차오릅니다!"; }
    else if (typeId === "even") { title = "고루 갖춘 손"; color = "#1F5A44"; glow = "여러 빛이 고르게 번집니다!"; }
    else if (typeId === "none") { title = "장부를 지키는 손"; color = "#6B5A4A"; glow = "…조용합니다. 아주 조용합니다."; }
    else { title = "검에 원소를 품는 자"; color = ELEMENTS[topEl].c; glow = "원소와 강화가 한꺼번에 깨어납니다!"; }
    const overall = typeId === "body" ? body : typeId === "none" ? Math.max(body, topG, mana) : (typeId === "both" || typeId === "even") ? Math.max(body, topG) : topG;


    const origin = topG >= 3 && r() < 0.3 ? ORIGIN_MAGE : ORIGINS[Math.floor(r() * ORIGINS.length)];
    const home = HOMES[Math.floor(r() * HOMES.length)];
    const dialogue = rng(hash(name.trim() + "#" + salt + "#talk"));
    const pick = lines => lines[Math.floor(dialogue() * lines.length)];
    return { typeId, type: TYPES[typeId], g, body, bodySub, mana, topEl, title, color, glow, overall, origin, home,
             talk: pick(GRADE_TALK[overall]), ritualLines: overall === 6 ? RITUAL_S : [pick(RITUAL_GRADE[overall])],
             memo: MEMO_GRADE[overall] ? pick(MEMO_GRADE[overall]) : MEMO[typeId], no: String(hash(name) % 9000 + 1000) };
  }

  // ---------- 그리기 ----------
  const badge = (v, extra = "") => `<b class="gr g${v} ${extra}">${G[v]}</b>`;
  const elementIcon = (E, layout = "") => `<use href="#el-${E.icon}" ${layout}/>`;
  const elementSeal = (E, v) => `<span class="element-seal${v ? "" : " dim"}" aria-hidden="true"><svg viewBox="0 0 24 24">${elementIcon(E)}</svg></span>`;

  // 유저노트용: 글자 수 최소. 등급 뜻·참고 설명은 로어북(루덴_종달새길드_로어북_재능감정.md)으로 뺌.
  function personaText(name, R) {
    const els = R.g.map((v, i) => ({ v, k: ELEMENTS[i].k })).filter(e => e.v > 0).sort((a, b) => b.v - a.v);
    return [
      `이름: ${name}`,
      `3번 창구 신입 접수원`,
      `재능: ${R.type.short || R.type.label} ${G[R.overall]} · ${R.title}`,
      `마력량 ${G[R.mana]} · 신체능력 ${G[R.body]}`,
      `원소: ${els.length ? els.map(e => `${e.k} ${G[e.v]}`).join(" · ") : "없음"}`,
      `출신: ${R.origin[1]}`,
      `거처: ${R.home}`,
    ].join("\n");
  }

  function render(name, R) {
    document.documentElement.style.setProperty("--aura", R.color);
    // 증표 뒷면
    $("#back-name").textContent = name;
    $("#back-no").textContent = "No. " + R.no;
    $("#back-title").textContent = R.title;
    $("#back-type").textContent = R.type.label;
    $("#back-seal").textContent = G[R.overall];
    $("#back-els").innerHTML = R.g.map((v, i) =>
      `<li style="--c:${ELEMENTS[i].c}">${elementSeal(ELEMENTS[i], v)}<span class="el-label">${ELEMENTS[i].k}</span>${badge(v, "sm")}</li>`).join("") +
      `<li style="--c:${BODY_COLOR}" class="${R.body ? "" : "dim"}"><span>신체능력</span>${badge(R.body)}</li>` +
      `<li style="--c:#1F5A44"><span>마력량</span>${badge(R.mana)}</li>`;
    // 상세
    $("#r-hero").innerHTML = `
      <div class="hero-grade">${badge(R.overall, "big")}<small>종합</small></div>
      <p class="hero-type">${R.type.label}</p>
      <h3 class="hero-title">${R.title}</h3>
      <p class="hero-talk${R.overall === 6 ? " hero-talk--s" : ""}"><strong>감정관:</strong> “${R.talk}”</p>`;
    $("#r-mana").innerHTML = `${badge(R.mana)}<span>${MANA_MEANS[R.mana]}</span>`;
    $("#r-body").innerHTML = `${badge(R.body)}<span>${BODY_MEANS[R.body]}</span>`;
    $("#r-bodysub").innerHTML = BODY.map((b, i) => `<span>${b} ${badge(R.bodySub[i], "sm")}</span>`).join("");
    $("#r-els").innerHTML = R.g.map((v, i) =>
      `<span class="chip ${v ? "" : "dim"}" style="--c:${ELEMENTS[i].c}" tabindex="0" data-tip="${ELEMENTS[i].k} ${G[v]} — ${ELEMENT_TIPS[i][v]}">${elementSeal(ELEMENTS[i], v)}<span class="el-label">${ELEMENTS[i].k}</span>${badge(v, "sm")}</span>`).join("");
    $("#r-origin").textContent = R.origin[0];
    $("#r-home").textContent = R.home;
    $("#r-memo").textContent = R.memo;
    $("#persona").value = personaText(name, R);
  }

  // ---------- 감정 의식 연출 ----------
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0, timers = [], skipFn = null;

  function buildCircle(R) {
    $("#rc-grade").textContent = G[R.overall];
    $("#rc-nodes").innerHTML = ELEMENTS.map((E, i) => {
      const [x, y] = NODE_POS[i], v = R.g[i];
      return `<g class="node ${i === R.topEl && v >= 2 ? "top" : ""}" style="--c:${E.c};--d:${1650 + i * 310}ms;--o:${(0.45 + v * 0.09).toFixed(2)}">
        <rect class="plate" x="${x - 17}" y="${y - 17}" width="34" height="34" rx="9"/>
        <rect class="rim" x="${x - 14}" y="${y - 14}" width="28" height="28" rx="7"/>
        ${elementIcon(E, `x="${x - 10}" y="${y - 10}" width="20" height="20"`)}
        <text x="${x}" y="${y + 29}">${E.k}</text></g>`;
    }).join("");
  }

  function motes(R) {
    const cv = $("#motes"), ctx = cv.getContext("2d");
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
    const cx = W / 2, cy = H * 0.42;
    const ps = Array.from({ length: R.overall === 0 ? 10 : 39 }, () => ({
      a: Math.random() * Math.PI * 2, d: (0.35 + Math.random() * 0.4) * Math.min(W, H),
      s: 0.004 + Math.random() * 0.01, z: (1 + Math.random() * 2.2) * dpr, gold: Math.random() < 0.35,
    }));
    const t0 = performance.now();
    let lastFrame = t0, burstAt = null, sparks = [], dust = [];
    const burst = () => {
      if (R.overall === 0) return;
      burstAt = performance.now();
      sparks = Array.from({ length: 16 + R.overall * 13 }, (_, i) => ({
        angle: Math.random() * Math.PI * 2, speed: (0.03 + Math.random() * 0.17) * dpr,
        size: (0.6 + Math.random() * 1.2) * dpr, color: i % 3 === 0 ? "#FFF0AF" : "#c39957",
      }));
      if (R.overall === 6) {
        dust = Array.from({ length: 52 }, () => ({
          x: Math.random() * W, y: Math.random() * H * 0.65,
          speed: (0.06 + Math.random() * 0.18) * dpr,
        }));
      }
    };
    (function frame(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / 4000));
      const step = Math.min(3, Math.max(0, (t - lastFrame) / (1000 / 60)));
      lastFrame = t;
      ctx.clearRect(0, 0, W, H);
      if (burstAt === null) {
        for (const p of ps) {
          p.a += p.s * (1 + k * 2) * step; p.d *= Math.pow(0.995 - k * 0.005, step);
          const x = cx + Math.cos(p.a) * p.d, y = cy + Math.sin(p.a) * p.d * 0.9;
          ctx.globalAlpha = 0.35 + 0.6 * k;
          ctx.fillStyle = p.gold ? "#F2D27A" : "#9e7951";
          ctx.beginPath(); ctx.arc(x, y, p.z, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        const elapsed = Math.max(0, t - burstAt);
        ctx.globalAlpha = Math.max(0, 1 - elapsed / 1530);
        if (ctx.globalAlpha > 0) for (const p of sparks) {
          const vx = Math.cos(p.angle) * p.speed, vy = Math.sin(p.angle) * p.speed;
          const x = cx + vx * elapsed, y = cy + vy * elapsed;
          ctx.strokeStyle = p.color; ctx.lineWidth = p.size;
          ctx.beginPath(); ctx.moveTo(x - vx * 80, y - vy * 80); ctx.lineTo(x, y); ctx.stroke();
        }
        ctx.globalAlpha = 0.78; ctx.fillStyle = "#F2D27A";
        for (const p of dust) ctx.fillRect(p.x, p.speed * elapsed - p.y, 2 * dpr, 2 * dpr);
      }
      raf = requestAnimationFrame(frame);
    })(t0);
    return burst;
  }

  // Spring Spring, Magic Words + Healing Sound Effect (CC0).
  const appraisalChime = new Audio("appraisal-chime.mp3");
  appraisalChime.preload = "auto";

  function playAppraisalChime() {
    let volume = 14;
    try {
      if (sessionStorage.getItem("ruden-bgm") === "off") return;
      const stored = localStorage.getItem("ruden-bgm-volume");
      if (stored != null && /^\d{1,3}$/.test(stored) && Number(stored) <= 100) volume = Number(stored);
    } catch (_) {}
    if (volume === 0) return;
    appraisalChime.volume = Math.min(0.3, volume / 100);
    appraisalChime.currentTime = 0;
    appraisalChime.play().catch(() => {});
  }

  function ritual(R, done) {
    if (motion.matches) { done(); return; }
    const box = $("#ritual"), txt = $("#ritual-text");
    buildCircle(R);
    box.style.setProperty("--aura", R.color);
    box.hidden = false; box.className = "ritual fx-" + G[R.overall].toLowerCase();
    void box.offsetWidth; box.classList.add("on");
    playAppraisalChime();
    $(".ritual-skip").focus({ preventScroll: true });
    const burst = motes(R);
    const say = s => { txt.classList.remove("in"); void txt.offsetWidth; txt.textContent = s; txt.classList.add("in"); };
    let finished = false;
    const finish = () => {
      if (finished) return; finished = true; skipFn = null;
      appraisalChime.pause();
      timers.forEach(clearTimeout); timers = [];
      cancelAnimationFrame(raf); box.hidden = true; box.className = "ritual"; done();
    };
    const after = (ms, fn) => timers.push(setTimeout(fn, ms));
    skipFn = finish;
    say("감정관이 당신의 손을 잡습니다");
    after(1550, () => say("마력이 흐릅니다…"));
    after(3800, () => { box.classList.add("peak"); say(R.glow); });
    R.ritualLines.forEach((line, i) => after(5200 + i * 1500, () => {
      if (i === 0) { box.classList.add("burst"); burst(); }
      say(line);
    }));
    if (R.overall !== 0) after(R.overall === 6 ? 9700 : 7200, () => box.classList.add("flash"));
    after(R.overall === 6 ? 10300 : 7800, finish);
  }

  // ---------- 흐름 ----------
  const RECORD_KEY = "ruden-idcard-v1";
  const card = $("#card"), res = $("#result"), nameField = $("#name");
  let salt = 0, curName = "", scrollTimer = 0;

  function showResult(animate) {
    clearTimeout(scrollTimer);
    $("#issue-actions").hidden = true;
    card.classList.add("flipped");
    card.classList.toggle("stamping", animate);
    res.hidden = false; res.classList.remove("show");
    if (animate) {
      void res.offsetWidth; res.classList.add("show");
      res.focus({ preventScroll: true });
    }
    const still = !animate || motion.matches;
    scrollTimer = setTimeout(() => res.scrollIntoView({ behavior: still ? "instant" : "smooth", block: "start" }), still ? 0 : 1400);
  }

  function issue(e) {
    e && e.preventDefault();
    if (skipFn) return;
    const name = nameField.value.trim();
    if (!name) { nameField.focus(); $("#name-err").hidden = false; return; }
    document.dispatchEvent(new Event("ruden:appraisal-start"));
    $("#name-err").hidden = true;
    if (name !== curName) { salt = 0; curName = name; }
    const R = roll(name, salt);
    render(name, R);
    clearTimeout(scrollTimer);
    card.classList.remove("flipped", "stamping");
    ritual(R, () => {
      try { localStorage.setItem(RECORD_KEY, JSON.stringify({ name, salt })); } catch (_) {}
      showResult(true);
    });
  }

  function restoreResult() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(RECORD_KEY)); } catch (_) { return; }
    if (!saved || typeof saved.name !== "string" || !saved.name.trim() || saved.name.length > nameField.maxLength ||
        !Number.isSafeInteger(saved.salt) || saved.salt < 0) return;
    curName = nameField.value = saved.name.trim();
    salt = saved.salt;
    render(curName, roll(curName, salt));
    showResult(false);
  }

  $("#issue-form").addEventListener("submit", issue);
  $("#ritual").addEventListener("click", () => skipFn && skipFn());
  $("#ritual").addEventListener("keydown", e => {
    if (e.key === "Tab") e.preventDefault();
    if (e.key === "Escape" && skipFn) { e.preventDefault(); skipFn(); }
  });
  $("#reroll").addEventListener("click", () => { salt++; window.scrollTo({ top: 0 }); issue(); });
  $("#rewrite").addEventListener("click", () => {
    try { localStorage.removeItem(RECORD_KEY); } catch (_) {}
    clearTimeout(scrollTimer);
    curName = ""; salt = 0;
    card.classList.remove("flipped", "stamping"); res.hidden = true;
    $("#issue-actions").hidden = false;
    window.scrollTo({ top: 0, behavior: motion.matches ? "instant" : "smooth" }); setTimeout(() => nameField.focus(), motion.matches ? 0 : 500);
  });
  $("#copy").addEventListener("click", async () => {
    const t = $("#persona"); t.select();
    try { await navigator.clipboard.writeText(t.value); } catch (err) { document.execCommand("copy"); }
    $("#copy").textContent = "복사했어요 ✓"; setTimeout(() => $("#copy").textContent = "유저노트 복사", 1800);
  });
  // 원소 칩 말풍선 (마우스 올리기·누르기·키보드 포커스)
  const tip = document.createElement("div");
  tip.className = "el-tip"; tip.setAttribute("role", "tooltip"); tip.hidden = true;
  document.body.appendChild(tip);
  function showTip(el) {
    tip.textContent = el.dataset.tip; tip.style.setProperty("--c", el.style.getPropertyValue("--c"));
    tip.hidden = false;
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    const x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
    const y = r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8;
    tip.style.left = x + scrollX + "px"; tip.style.top = y + scrollY + "px";
  }
  const hideTip = () => { tip.hidden = true; };
  const els = $("#r-els");
  els.addEventListener("pointerover", e => { const c = e.target.closest(".chip"); if (c) showTip(c); });
  els.addEventListener("pointerout", e => {
    const c = e.target.closest(".chip");
    if (e.pointerType === "mouse" && c && !c.contains(e.relatedTarget)) hideTip();
  });
  els.addEventListener("click", e => { const c = e.target.closest(".chip"); if (c) showTip(c); });
  els.addEventListener("focusin", e => { const c = e.target.closest(".chip"); if (c) showTip(c); });
  els.addEventListener("focusout", hideTip);
  addEventListener("scroll", hideTip, { passive: true });
  restoreResult();
})();
