// 길드 일정표: 승인된 일정(events)을 실시간으로 달력에 얹고, 아래 폼으로 새 일정 제안(requests)을 올린다.
import { db, READY, EMU } from "./fb.js";
import { collection, onSnapshot, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const KIND = { event: "evt", birthday: "bd", request: "req", etc: "oth" };
const form = document.getElementById("suggest");
const msg = document.getElementById("sg-msg");
const say = (t, bad) => { msg.textContent = t; msg.dataset.bad = bad ? "1" : ""; };

if (!READY) {
  form.querySelector("fieldset").disabled = true;
  say("일정 올리기는 준비 중이에요.", true);
} else {
  if (EMU) document.getElementById("sg-emu").hidden = false;

  // 승인된 일정 → 달력
  onSnapshot(collection(db, "events"), snap => {
    const list = snap.docs.map(d => {
      const x = d.data();
      return { m: x.m, d: x.d, t: KIND[x.kind] || "oth", tag: x.title, txt: x.body || x.title, by: x.name || "", live: true };
    });
    window.RudenCal?.setLive(list);
  }, err => console.warn("일정을 불러오지 못함", err.code));

  // 제안 올리기
  const COOL = 60 * 1000;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const f = new FormData(form);
    if (f.get("website")) return;                                   // 봇이 채우는 숨은 칸
    const last = +localStorage.getItem("ruden-suggest-at") || 0;
    if (Date.now() - last < COOL) return say("방금 올렸어요. 1분 뒤에 다시 올릴 수 있어요.", true);
    const data = {
      m: +f.get("m"), d: +f.get("d"), kind: f.get("kind"),
      title: String(f.get("title")).trim(), body: String(f.get("body")).trim(), name: String(f.get("name")).trim(),
      status: "pending", createdAt: serverTimestamp(),
    };
    if (!data.title) return say("짧은 이름을 적어 주세요.", true);
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; say("올리는 중…");
    try {
      await addDoc(collection(db, "requests"), data);
      localStorage.setItem("ruden-suggest-at", String(Date.now()));
      form.reset(); window.RudenCal?.fillDays();
      say("올렸어요! 길드장(관리자)이 승인하면 달력에 나타나요.");
    } catch (err) {
      say("올리지 못했어요. 칸을 확인하고 다시 시도해 주세요. (" + (err.code || "error") + ")", true);
    } finally { btn.disabled = false; }
  });
}
