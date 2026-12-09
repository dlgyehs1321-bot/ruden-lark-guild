// Firebase 연결 공통. 이 PC(127.0.0.1·localhost)에서 열면 로컬 에뮬레이터에 붙는다(실제 데이터에 안 씀).
// 주소 끝에 ?live 를 붙이면 이 PC에서도 실제 Firebase에 붙는다.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getFirestore, connectFirestoreEmulator } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { getAuth, connectAuthEmulator } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";

export const EMU = ["127.0.0.1", "localhost"].includes(location.hostname) && !new URLSearchParams(location.search).has("live");
const cfg = EMU ? { apiKey: "demo-key", projectId: "demo-ruden", authDomain: "demo-ruden.firebaseapp.com" } : firebaseConfig;
export const READY = Boolean(cfg.projectId);

const app = READY ? initializeApp(cfg) : null;
export const db = READY ? getFirestore(app) : null;
if (db && EMU) connectFirestoreEmulator(db, "127.0.0.1", 8085);

let auth = null;
export function getAuthOnce() {
  if (!READY) return null;
  if (!auth) {
    auth = getAuth(app);
    if (EMU) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  }
  return auth;
}
