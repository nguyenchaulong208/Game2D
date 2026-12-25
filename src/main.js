import { createClient } from "@supabase/supabase-js";
import "./style.css";

const app = document.querySelector("#app");
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = url && key ? createClient(url, key) : null;
let authGeneration = 0;
let worldGame = null;

function closeWorld() {
  worldGame?.destroy(true);
  worldGame = null;
}

function shell(content) {
  return `<div class="app-frame">
    <div class="frame-border" aria-hidden="true"></div>
    <header class="brand"><span class="brand-seal" aria-hidden="true">道</span><span>THIÊN ĐỊA · TU HÀNH</span></header>
    ${content}
    <footer class="footer"><span>✦</span> VÂN CHÂU <span>✦</span><small>Hành trình vạn dặm bắt đầu từ một bước chân</small></footer>
  </div>`;
}

function renderError() {
  app.innerHTML = shell(`<section class="panel compact"><p class="eyebrow">CHƯA THỂ KẾT NỐI</p>
    <h1>Thiếu cấu hình</h1><p>Hãy cấu hình URL và khóa công khai Supabase trong <code>.env.local</code>, sau đó khởi động lại máy chủ.</p></section>`);
  app.setAttribute("aria-busy", "false");
}

function renderLogin() {
  app.innerHTML = shell(`<section class="landing">
    <div class="intro"><p class="eyebrow"><span></span> BƯỚC VÀO TIÊN LỘ <span></span></p>
      <h1>Tiên Đạo</h1><p class="intro-subtitle">Một niệm nhập đạo · Vạn dặm tu hành</p>
      <div class="intro-ornament" aria-hidden="true">─── ◇ ───</div>
      <p class="intro-description">Giữa thiên địa mênh mang, mỗi cuộc gặp gỡ đều là một phần của con đường tu tiên.</p>
    </div>
    <section class="panel auth-panel" aria-labelledby="auth-title">
      <div class="panel-top"><p class="eyebrow">KHỞI ĐẦU HÀNH TRÌNH</p><h2 id="auth-title">Kết nối tiên duyên</h2>
        <p>Đăng nhập để tiếp tục hành trình của bạn.</p></div>
      <form id="auth-form">
        <label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" placeholder="email@example.com" required>
        <label for="password">Mật khẩu</label><input id="password" name="password" type="password" autocomplete="current-password" placeholder="Nhập mật khẩu" required>
        <p id="auth-status" class="status" role="status" aria-live="polite"></p>
        <button class="button primary" type="submit">Đăng nhập <span aria-hidden="true">→</span></button>
        <button id="signup" class="button secondary" type="button">Tạo tài khoản</button>
      </form>
      <p class="panel-foot">Tài khoản được bảo vệ bởi Supabase Auth</p>
    </section>
  </section>`);
  app.setAttribute("aria-busy", "false");

  const form = app.querySelector("#auth-form");
  const status = app.querySelector("#auth-status");
  const signup = app.querySelector("#signup");
  async function authenticate(isSignup) {
    if (!form.reportValidity()) return;
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    const generation = authGeneration;
    const buttons = form.querySelectorAll("button");
    buttons.forEach(button => { button.disabled = true; });
    status.textContent = isSignup ? "Đang tạo tài khoản…" : "Đang đăng nhập…";
    try {
      const result = isSignup
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
      if (generation !== authGeneration || !status.isConnected) return;
      if (result.error) throw result.error;
      if (isSignup && !result.data.session) status.textContent = "Nếu đăng ký thành công, hãy kiểm tra email để xác nhận tài khoản.";
    } catch (error) {
      if (generation === authGeneration && status.isConnected) status.textContent = error.message || "Không thể kết nối. Vui lòng thử lại.";
    } finally {
      if (status.isConnected) buttons.forEach(button => { button.disabled = false; });
    }
  }
  form.addEventListener("submit", event => { event.preventDefault(); authenticate(false); });
  signup.addEventListener("click", () => authenticate(true));
}

function renderLobby(user) {
  app.innerHTML = shell(`<section class="lobby">
    <div class="lobby-heading"><p class="eyebrow"><span></span> HÀNH TRÌNH MỚI <span></span></p><h1>Tiên lộ khai mở</h1>
      <p>Thiên địa đã chờ sẵn, câu chuyện của bạn sắp bắt đầu.</p></div>
    <section class="panel lobby-panel" aria-labelledby="lobby-title">
      <div class="lobby-symbol" aria-hidden="true">◇</div><p class="eyebrow">TÀI KHOẢN ĐÃ KẾT NỐI</p>
      <h2 id="lobby-title">Chào mừng đạo hữu</h2><p class="account-email"></p>
      <div class="divider" aria-hidden="true"><span>✦</span></div>
      <h3>Nhân vật của bạn</h3>
      <div id="characters" class="character-list" aria-live="polite"><p>Đang tải danh sách nhân vật…</p></div>
      <p id="selected-character" class="selected-character" role="status" aria-live="polite">Chưa chọn nhân vật.</p>
      <button type="button" id="enter-world" class="button secondary" disabled>Vào thế giới</button>
      <form id="character-form">
        <label for="character-name">Tên nhân vật</label>
        <input id="character-name" name="name" type="text" minlength="2" maxlength="24" autocomplete="off" required placeholder="Nhập tên đạo hữu">
        <label for="appearance">Tạo hình</label>
        <select id="appearance" name="appearance"><option value="male">Nam</option><option value="female">Nữ</option></select>
        <p class="character-help">Bắt đầu tại Luyện Khí Sơ kỳ tầng 1. Linh căn và ngộ tính sẽ được hoàn thiện sau.</p>
        <button type="submit" class="button primary">Tạo nhân vật <span aria-hidden="true">→</span></button>
      </form>
      <button type="button" class="button secondary" id="signout">Đăng xuất</button>
      <p class="status" role="status" aria-live="polite"></p>
    </section>
    <p class="lobby-note"><span aria-hidden="true">✧</span> BẢN DỰNG NỀN TẢNG · THẾ GIỚI ĐANG PHÁT TRIỂN</p>
  </section>`);
  app.querySelector(".account-email").textContent = user.email || "Tài khoản đã đăng nhập";
  const list = app.querySelector("#characters");
  const selection = app.querySelector("#selected-character");
  const enterButton = app.querySelector("#enter-world");
  let selectedCharacter = null;
  const characterForm = app.querySelector("#character-form");
  const status = app.querySelector(".status");
  const generation = authGeneration;

  async function loadCharacters() {
    list.textContent = "Đang tải danh sách nhân vật…";
    try {
      const { data, error } = await supabase.from("characters")
        .select("id,name,appearance,cultivation,cultivation_levels(level_index,cultivation_realms(name))")
        .eq("player_id", user.id).order("created_at", { ascending: true });
      if (!list.isConnected || generation !== authGeneration) return;
      if (error) throw error;
      list.replaceChildren();
      selectedCharacter = null;
      enterButton.disabled = true;
      selection.textContent = "Chưa chọn nhân vật.";
      if (!data.length) { list.textContent = "Chưa có nhân vật. Hãy tạo nhân vật đầu tiên."; return; }
      for (const character of data) {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "character-row";
        row.setAttribute("aria-pressed", "false");
        const name = document.createElement("strong");
        name.textContent = character.name;
        const detail = document.createElement("span");
        const level = character.cultivation_levels;
        const index = level?.level_index;
        const phase = Number.isInteger(index) && index >= 1 && index <= 9
          ? `${["Sơ kỳ", "Trung kỳ", "Hậu kỳ"][Math.floor((index - 1) / 3)]} · Tầng ${(index - 1) % 3 + 1}`
          : "Chưa xác định tầng";
        detail.textContent = `${level?.cultivation_realms?.name ?? "Chưa xác định cảnh giới"} · ${phase}`;
        row.append(name, detail);
        row.addEventListener("click", () => {
          list.querySelectorAll(".character-row").forEach(item => item.setAttribute("aria-pressed", "false"));
          row.setAttribute("aria-pressed", "true");
          selectedCharacter = character;
          enterButton.disabled = false;
          selection.textContent = `Đã chọn: ${character.name} · ${detail.textContent}.`;
        });
        list.append(row);
      }
    } catch {
      if (list.isConnected && generation === authGeneration) list.textContent = "Không tải được nhân vật. Kiểm tra kết nối và schema Supabase.";
    }
  }

  characterForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!characterForm.reportValidity()) return;
    const button = characterForm.querySelector("button");
    const name = characterForm.elements.name.value.trim();
    if ([...name].length < 2 || [...name].length > 24) { status.textContent = "Tên nhân vật cần từ 2 đến 24 ký tự."; return; }
    button.disabled = true;
    status.textContent = "Đang tạo nhân vật…";
    try {
      const { error } = await supabase.rpc("create_foundation_character", {
        p_name: name, p_appearance: characterForm.elements.appearance.value,
      });
      if (error) throw error;
      if (!characterForm.isConnected || generation !== authGeneration) return;
      characterForm.reset();
      status.textContent = "Đã tạo nhân vật. Chức năng vào thế giới sẽ mở sau.";
      await loadCharacters();
    } catch (error) {
      if (characterForm.isConnected && generation === authGeneration) {
        status.textContent = error.code === "PGRST202"
          ? "Chưa cài RPC tạo nhân vật. Hãy chạy migration 005 trên project thử."
          : (error.message || "Không thể tạo nhân vật. Vui lòng thử lại.");
      }
    } finally {
      if (characterForm.isConnected) button.disabled = false;
    }
  });
  enterButton.addEventListener("click", async () => {
    if (!selectedCharacter || enterButton.disabled) return;
    const character = selectedCharacter;
    enterButton.disabled = true;
    status.textContent = "Đang mở Vân Châu…";
    try {
      const { mountWorld } = await import("./world.js");
      if (!enterButton.isConnected || generation !== authGeneration) return;
      renderWorld(user, character, mountWorld);
    } catch {
      if (enterButton.isConnected && generation === authGeneration) {
        status.textContent = "Không thể tải bản đồ. Vui lòng thử lại.";
        enterButton.disabled = false;
      }
    }
  });
  // Không gọi Supabase đồng bộ trong callback onAuthStateChange.
  setTimeout(() => { if (list.isConnected && generation === authGeneration) loadCharacters(); }, 0);
  app.querySelector("#signout").addEventListener("click", async event => {
    const button = event.currentTarget;
    const status = app.querySelector(".status");
    button.disabled = true;
    status.textContent = "Đang đăng xuất…";
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error) {
      if (status.isConnected) { status.textContent = error.message || "Không thể đăng xuất."; button.disabled = false; }
    }
  });
  app.setAttribute("aria-busy", "false");
}

function renderWorld(user, character, mountWorld) {
  closeWorld();
  app.innerHTML = shell(`<section class="world-view">
    <header class="world-header">
      <div><p class="eyebrow">THIÊN ĐỊA · VÂN CHÂU</p><h1>Bản đồ thế giới</h1><p class="world-character"></p></div>
      <button class="button secondary world-back" type="button">Về chọn nhân vật</button>
    </header>
    <div id="world-canvas" class="world-canvas" role="img" aria-label="Bản đồ Vân Châu, bản xem trước"></div>
    <p class="world-caption">Bản đồ xem trước · Chưa có di chuyển, hoạt động hoặc lưu tiến trình.</p>
  </section>`);
  app.querySelector(".world-character").textContent = `Đạo hữu: ${character.name}`;
  app.querySelector(".world-back").addEventListener("click", () => { closeWorld(); renderLobby(user); });
  worldGame = mountWorld(app.querySelector("#world-canvas"));
}

async function start() {
  if (!supabase) { renderError(); return; }
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === "TOKEN_REFRESHED" && session?.user) return;
    authGeneration++;
    closeWorld();
    if (session?.user) renderLobby(session.user);
    else renderLogin();
  });
  try {
    const generation = authGeneration;
    const { data, error } = await supabase.auth.getSession();
    if (generation !== authGeneration) return;
    if (error) throw error;
    if (data.session?.user) renderLobby(data.session.user);
    else renderLogin();
  } catch {
    renderLogin();
    const status = app.querySelector("#auth-status");
    status.textContent = "Không thể khôi phục phiên. Hãy kiểm tra kết nối và đăng nhập lại.";
  }
}

start();
