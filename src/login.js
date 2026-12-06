import "./login.css";
import { supabase } from "./lib/supabase.js";

const login = document.querySelector("#login-screen");
const form = document.querySelector("#login-form");
const submit = document.querySelector("#login-submit");
const status = document.querySelector("#login-status");
const password = document.querySelector("#password");
const toggle = document.querySelector("#toggle-password");
const container = document.querySelector("#game-container");

toggle.addEventListener("click", () => {
  const reveal = password.type === "password";
  password.type = reveal ? "text" : "password";
  toggle.textContent = reveal ? "Ẩn" : "Hiện";
  toggle.setAttribute("aria-pressed", String(reveal));
});

let game;
let sessionRevision = 0;

async function showSession(session) {
  const revision = ++sessionRevision;
  if (!session) {
    game?.destroy(true);
    game = undefined;
    container.hidden = true;
    login.hidden = false;
    return;
  }

  if (game) return;
  try {
    const { startGame } = await import("./main.js");
    if (revision !== sessionRevision) return;
    container.hidden = false;
    game = startGame();
    login.hidden = true;
  } catch {
    container.hidden = true;
    status.textContent = "Không thể tải game. Vui lòng thử lại.";
  }
}

if (!supabase) {
  status.textContent = "Máy chủ đăng nhập chưa được cấu hình.";
} else {
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === "INITIAL_SESSION" || event === "SIGNED_IN" || event === "SIGNED_OUT") {
      void showSession(session);
    }
  });

  submit.disabled = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    status.textContent = "Đang đăng nhập…";
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: form.elements.email.value.trim(),
        password: password.value,
      });
      status.textContent = error
        ? error.code === "invalid_credentials"
          ? "Email hoặc mật khẩu chưa đúng."
          : "Không thể đăng nhập lúc này. Vui lòng thử lại."
        : "";
      if (!error) password.value = "";
    } catch {
      status.textContent = "Không thể kết nối. Vui lòng thử lại.";
    } finally {
      submit.disabled = false;
    }
  });
}
