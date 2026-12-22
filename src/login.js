import "./login.css";
import "./pixel-theme.css";
import "./login-entrance.css";
import { mountLobby } from "./lobby.js";
import { supabase } from "./lib/supabase.js";

const login = document.querySelector("#login-screen");
const form = document.querySelector("#login-form");
const submit = document.querySelector("#login-submit");
const status = document.querySelector("#login-status");
const password = document.querySelector("#password");
const toggle = document.querySelector("#toggle-password");
const lobby = mountLobby();

toggle.addEventListener("click", () => {
  const reveal = password.type === "password";
  password.type = reveal ? "text" : "password";
  toggle.textContent = reveal ? "Ẩn" : "Hiện";
  toggle.setAttribute("aria-pressed", String(reveal));
});

function showSession(session) {
  login.hidden = Boolean(session);
  lobby.setUser(session?.user.id);
}

if (!supabase) {
  status.textContent = "Máy chủ đăng nhập chưa được cấu hình.";
} else {
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === "INITIAL_SESSION" || event === "SIGNED_IN" || event === "SIGNED_OUT") {
      setTimeout(() => { void showSession(session); }, 0);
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
