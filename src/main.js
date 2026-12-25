import { createClient } from "@supabase/supabase-js";
import { describeRealm, formatCultivation } from "./realms.js";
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
      <section class="character-profile" aria-label="Hồ sơ nhân vật" hidden>
        <h3>Hồ sơ tu sĩ</h3>
        <dl><div><dt>Danh xưng</dt><dd data-profile-name></dd></div>
          <div><dt>Cảnh giới</dt><dd data-profile-realm></dd></div>
          <div><dt>Tu vi</dt><dd data-profile-cultivation></dd></div>
          <div><dt>Tạo hình</dt><dd data-profile-appearance></dd></div></dl>
        <p class="profile-note">Ngưỡng và hiệu ứng tu luyện chưa được áp dụng.</p>
      </section>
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
  const profile = app.querySelector(".character-profile");
  const enterButton = app.querySelector("#enter-world");
  let selectedCharacter = null;
  const characterForm = app.querySelector("#character-form");
  const status = app.querySelector(".status");
  const generation = authGeneration;

  async function loadCharacters() {
    list.textContent = "Đang tải danh sách nhân vật…";
    try {
      const { data, error } = await supabase.from("characters")
        .select("id,name,appearance,cultivation,cultivation_levels(level_index,cultivation_realms(code,name,levels_count))")
        .eq("player_id", user.id).order("created_at", { ascending: true });
      if (!list.isConnected || generation !== authGeneration) return;
      if (error) throw error;
      list.replaceChildren();
      selectedCharacter = null;
      profile.hidden = true;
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
        detail.textContent = describeRealm(level) ?? "Cảnh giới chưa đồng bộ với thiết kế 9 tầng";
        row.append(name, detail);
        row.addEventListener("click", () => {
          list.querySelectorAll(".character-row").forEach(item => item.setAttribute("aria-pressed", "false"));
          row.setAttribute("aria-pressed", "true");
          selectedCharacter = character;
          enterButton.disabled = false;
          profile.hidden = false;
          profile.querySelector("[data-profile-name]").textContent = character.name;
          profile.querySelector("[data-profile-realm]").textContent = detail.textContent;
          profile.querySelector("[data-profile-cultivation]").textContent = formatCultivation(character.cultivation);
          profile.querySelector("[data-profile-appearance]").textContent = character.appearance === "female"
            ? "Nữ" : character.appearance === "male" ? "Nam" : "Chưa xác định";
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
      status.textContent = "Đã tạo nhân vật. Hãy chọn nhân vật để vào thế giới.";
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
  app.innerHTML = `<main class="play-screen">
    <header class="play-hud">
      <div class="play-identity"><span class="play-seal" aria-hidden="true">道</span><div>
        <strong data-player-name></strong><span data-player-realm></span></div></div>
      <button type="button" class="play-menu" id="play-leave">Rời cảnh</button>
    </header>
    <div class="play-stage"><div id="play-canvas" class="play-canvas" role="img" aria-label="Cảnh Thanh Khê, chạm vào mặt đất để di chuyển"></div>
      <div class="play-location"><small>VÂN CHÂU</small><strong>Thanh Khê</strong><span>Ven suối · vùng an toàn</span></div>
      <div class="play-message" role="status" aria-live="polite">Chạm vào mặt đất để di chuyển</div>
    </div>
    <nav class="play-actions" aria-label="Điều khiển">
      <button type="button" data-direction="-55" aria-label="Đi sang trái">←<small>Trái</small></button>
      <button type="button" id="play-cultivate" disabled><span>☯</span><small>Tu luyện</small></button>
      <button type="button" data-direction="55" aria-label="Đi sang phải">→<small>Phải</small></button>
    </nav>
    <p class="play-disclaimer">Bản thử: tu vi hiển thị chưa được lưu.</p>
  </main>`;
  app.querySelector("[data-player-name]").textContent = character.name;
  app.querySelector("[data-player-realm]").textContent = describeRealm(character.cultivation_levels) ?? "Cảnh giới chưa đồng bộ";
  const message = app.querySelector(".play-message");
  const meditate = app.querySelector("#play-cultivate");
  const canvas = app.querySelector("#play-canvas");
  const setMeditation = (active, amount, reason) => {
    if (!meditate.isConnected) return;
    meditate.querySelector("small").textContent = active ? "Thu công" : "Tu luyện";
    message.textContent = active ? `Đang tu luyện · +${amount} tu vi thử`
      : amount === undefined ? "Chạm vào mặt đất để di chuyển"
        : `${reason ? "Đã dừng" : "Thu công"} · +${amount} tu vi thử, chưa lưu`;
  };
  app.querySelector("#play-leave").addEventListener("click", () => { closeWorld(); renderLobby(user); });
  app.querySelectorAll("[data-direction]").forEach(button => button.addEventListener("click", () => {
    if (worldGame?.scene.isActive("ThanhKhePreview")) worldGame.scene.getScene("ThanhKhePreview").moveBy(Number(button.dataset.direction));
  }));
  meditate.addEventListener("click", () => {
    if (!worldGame?.scene.isActive("ThanhKhePreview")) return;
    const scene = worldGame.scene.getScene("ThanhKhePreview");
    if (scene.isMeditating) scene.stopMeditation();
    else if (!scene.startMeditation()) message.textContent = "Không thể bắt đầu tu luyện. Hãy thử lại.";
  });
  worldGame = mountWorld(canvas, () => {
    setTimeout(() => {
      if (!canvas.isConnected || !worldGame) return;
      worldGame.scene.stop("WorldPreview");
      worldGame.scene.start("ThanhKhePreview");
      meditate.disabled = false;
    }, 0);
  }, character.appearance, setMeditation);
}

function renderPreviewWorld(user, character, mountWorld) {
  closeWorld();
  app.innerHTML = shell(`<section class="world-view">
    <header class="world-header">
      <div><p class="eyebrow">THIÊN ĐỊA · VÂN CHÂU</p><h1>Bản đồ thế giới</h1><p class="world-character"></p></div>
      <button class="button secondary world-back" type="button">Về chọn nhân vật</button>
    </header>
    <div id="world-canvas" class="world-canvas" role="img" aria-label="Bản đồ Vân Châu, bản xem trước"></div>
    <div class="movement-controls" aria-label="Điều khiển nhân vật" hidden>
      <button class="button secondary" type="button" data-move="-55" aria-label="Đi sang trái">← Sang trái</button>
      <button class="button secondary" type="button" data-move="55" aria-label="Đi sang phải">Sang phải →</button>
    </div>
    <div class="cultivation-controls" hidden>
      <button type="button" class="button primary" id="meditation-toggle">Tu luyện tại đây</button>
      <p id="meditation-status" role="status" aria-live="polite">Tốc độ thử: 2 tu vi/giây · Chỉ xem trước, không cộng vào nhân vật.</p>
    </div>
    <section class="world-destinations" aria-label="Điểm đến">
      <div><h2 data-place-title>Thanh Khê</h2><p data-place-description>Bãi cỏ ven suối, nơi dự kiến có thể tu luyện tại chỗ.</p></div>
      <button class="button primary world-place-button" type="button" disabled>Đến Thanh Khê</button>
      <button class="button secondary world-secret-button" type="button" disabled>Xem bí cảnh Vân Hạc</button>
    </section>
    <section class="secret-preview" aria-labelledby="secret-title" hidden>
      <h2 id="secret-title">Khảo sát Vân Hạc</h2>
      <p>Năm điểm theo bản thiết kế. Đây là xem trước, chưa mở một lượt bí cảnh.</p>
      <div class="secret-points" aria-label="Các điểm khảo sát"></div>
      <p class="secret-description" role="status" aria-live="polite">Chọn một điểm để xem giới thiệu.</p>
      <section class="stone-interaction" aria-label="Bia cổ" hidden>
        <blockquote>Hái lá chừa rễ, lấy nước chừa nguồn.<br>Hạc về theo bóng giữa dòng.</blockquote>
        <button type="button" class="button secondary" id="activate-stone">Chạm dấu hạc</button>
      </section>
      <section class="garden-interaction" aria-label="Dược viên" hidden>
        <h3>Thanh Tâm Thảo</h3>
        <p>Chọn cách thu hái, sau đó xác nhận. Túi bào tử tím dưới rễ đang phồng lên.</p>
        <div class="garden-options" role="group" aria-label="Cách thu hái">
          <button type="button" class="secret-point" data-harvest="leaves" aria-pressed="false">Cắt lá · 1 phần thử</button>
          <button type="button" class="secret-point" data-harvest="root" aria-pressed="false">Nhổ gốc · 3 phần thử</button>
        </div>
        <p id="garden-choice">Chưa chọn cách thu hái.</p>
        <button type="button" class="button primary" id="harvest-confirm" disabled>Xác nhận thu hái</button>
        <button type="button" class="button secondary" id="rinse-hands" disabled>Rửa tay ở suối</button>
        <p id="garden-status" role="status" aria-live="polite">Cây thuốc còn nguyên. Vật phẩm chỉ là mô phỏng, không được cấp.</p>
      </section>
      <section class="bridge-interaction" aria-label="Cầu Cửu Cung" hidden>
        <p>Đi từ hàng 1 gần bia đến hàng 3 gần cổng. Chọn từng ô để thử đường đi.</p>
        <div class="bridge-grid" aria-label="Chín ô cầu Cửu Cung"></div>
        <p id="bridge-status" role="status" aria-live="polite"></p>
      </section>
    </section>
    <p class="world-caption">Bản xem trước · Vị trí chưa được lưu, tọa thiền chưa cộng tu vi.</p>
  </section>`);
  app.querySelector(".world-character").textContent = `Đạo hữu: ${character.name}`;
  app.querySelector(".world-back").addEventListener("click", () => { closeWorld(); renderLobby(user); });
  const canvas = app.querySelector("#world-canvas");
  const placeButton = app.querySelector(".world-place-button");
  const title = app.querySelector("[data-place-title]");
  const description = app.querySelector("[data-place-description]");
  const movement = app.querySelector(".movement-controls");
  const cultivation = app.querySelector(".cultivation-controls");
  const secretButton = app.querySelector(".world-secret-button");
  const secretPreview = app.querySelector(".secret-preview");
  const secretPoints = app.querySelector(".secret-points");
  const secretDescription = app.querySelector(".secret-description");
  const stone = app.querySelector(".stone-interaction");
  const stoneButton = app.querySelector("#activate-stone");
  const garden = app.querySelector(".garden-interaction");
  const gardenChoice = app.querySelector("#garden-choice");
  const gardenStatus = app.querySelector("#garden-status");
  const harvestConfirm = app.querySelector("#harvest-confirm");
  const rinseButton = app.querySelector("#rinse-hands");
  const bridge = app.querySelector(".bridge-interaction");
  const bridgeGrid = app.querySelector(".bridge-grid");
  const bridgeStatus = app.querySelector("#bridge-status");
  const newSecretState = () => ({ awakened: false, progress: 0, mistakes: 0, opened: false, harvest: null, choice: null, poisoned: false });
  let secretState = newSecretState();
  const bridgeCells = [];

  function renderGarden(message = "") {
    garden.querySelectorAll("[data-harvest]").forEach(button => {
      button.disabled = Boolean(secretState.harvest);
      button.setAttribute("aria-pressed", String(button.dataset.harvest === secretState.choice));
    });
    harvestConfirm.disabled = !secretState.choice || Boolean(secretState.harvest);
    rinseButton.disabled = !secretState.poisoned;
    gardenChoice.textContent = secretState.harvest
      ? "Nguồn thảo dược đã được thu trong bản thử này."
      : secretState.choice === "leaves" ? "Đã chọn cắt lá, chừa lại gốc."
        : secretState.choice === "root" ? "Đã chọn nhổ gốc; bào tử có thể gây độc."
          : "Chưa chọn cách thu hái.";
    gardenStatus.textContent = message || (secretState.poisoned
      ? "Đang trúng độc thử; có thể rửa tay ở suối. Chưa áp dụng giảm tốc độ."
      : "Cây thuốc còn nguyên. Vật phẩm chỉ là mô phỏng, không được cấp.");
  }
  garden.querySelectorAll("[data-harvest]").forEach(button => button.addEventListener("click", () => {
    if (secretState.harvest) return;
    secretState.choice = button.dataset.harvest;
    renderGarden();
  }));
  harvestConfirm.addEventListener("click", () => {
    if (!secretState.choice || secretState.harvest) return;
    secretState.harvest = secretState.choice;
    secretState.poisoned = secretState.choice === "root";
    renderGarden(secretState.poisoned
      ? "Nhổ gốc: 3 phần mô phỏng · Bào tử gây độc. Rửa tay ở suối để giải độc thử; chưa cấp vật phẩm."
      : "Cắt lá: 1 phần mô phỏng · Gốc cây được giữ lại; chưa cấp vật phẩm.");
  });
  rinseButton.addEventListener("click", () => {
    if (!secretState.poisoned) return;
    secretState.poisoned = false;
    renderGarden("Đã rửa tay và giải độc thử tại suối. Không tiêu hao vật phẩm.");
  });
  renderGarden();

  function renderBridge(message = "") {
    stoneButton.disabled = secretState.awakened;
    stoneButton.textContent = secretState.awakened ? "Dấu hạc đã sáng" : "Chạm dấu hạc";
    bridgeCells.forEach(({ button, row, column }) => {
      button.disabled = !secretState.awakened || secretState.opened;
      button.classList.toggle("is-crossed", column === 2 && row <= secretState.progress);
      button.classList.toggle("is-hint", secretState.mistakes >= 2 && secretState.progress === 0 && row === 1 && column === 2);
      const label = `Hàng ${row}, ô ${["trái", "giữa", "phải"][column - 1]}`;
      button.setAttribute("aria-label", `${label}${column === 2 && row <= secretState.progress ? ", đã đi qua" : ""}${secretState.mistakes >= 2 && secretState.progress === 0 && row === 1 && column === 2 ? ", có dấu chân hạc" : ""}`);
    });
    const progress = `Dấu sáng: ${secretState.progress}/3.`;
    bridgeStatus.textContent = secretState.opened
      ? "Ba dấu sáng đã đủ, cổng mở trong bản thử. Chưa có phòng Hồ Ngọc hay phần thưởng."
      : !secretState.awakened
        ? "Hãy chạm dấu hạc ở Bia cổ trước."
        : `${message ? `${message} ` : ""}${progress}${secretState.mistakes >= 2 && secretState.progress === 0 ? " Một dấu chân hạc hiện ở ô đầu." : ""}`;
  }

  // Hàng 3 ở phía cổng (trên), hàng 1 ở phía bia (dưới).
  for (let row = 3; row >= 1; row--) {
    for (let column = 1; column <= 3; column++) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bridge-cell";
      button.setAttribute("aria-label", `Hàng ${row}, ô ${["trái", "giữa", "phải"][column - 1]}`);
      button.textContent = `${row} · ${["Trái", "Giữa", "Phải"][column - 1]}`;
      button.addEventListener("click", () => {
        if (!secretState.awakened || secretState.opened) return;
        if (row === secretState.progress + 1 && column === 2) {
          secretState.progress++;
          secretState.opened = secretState.progress === 3;
          renderBridge("Một dấu hạc sáng lên.");
          return;
        }
        const trap = (row === 1 && column === 3) || (row === 2 && column === 1) || (row === 3 && column === 3);
        secretState.progress = 0;
        secretState.mistakes++;
        renderBridge(trap ? "Lửa phun, bạn trở về chân cầu." : "Đường đi bị gián đoạn, hãy bắt đầu lại.");
      });
      bridgeCells.push({ button, row, column });
      bridgeGrid.append(button);
    }
  }
  stoneButton.addEventListener("click", () => {
    secretState.awakened = true;
    renderBridge();
    secretDescription.textContent = "Dấu hạc sáng lên. Trận pháp cầu đã thức tỉnh.";
  });
  renderBridge();
  const points = [
    ["Bia cổ", "Lời dặn của Vân Hạc chân nhân và dấu hạc trên bia mở đầu hành trình."],
    ["Dược viên", "Thanh Tâm Thảo mọc gần dòng suối; cách thu hái có thể dẫn tới những hệ quả khác nhau."],
    ["Tàng thư các", "Bút ký và chiếc rương giấu manh mối cho người quan sát cẩn thận."],
    ["Cầu Cửu Cung", "Đi qua cầu dựa vào lời dặn trên bia và những dấu vết tìm được."],
    ["Hồ Ngọc", "Bên hồ có truyền thừa của Vân Hạc; lựa chọn và phần thưởng chưa được triển khai."],
  ];
  points.forEach(([name, text], index) => {
    const button = document.createElement("button");
    button.className = "secret-point";
    button.type = "button";
    button.textContent = name;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      secretPoints.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", "false"));
      button.setAttribute("aria-pressed", "true");
      secretDescription.textContent = text;
      stone.hidden = index !== 0;
      garden.hidden = index !== 1;
      bridge.hidden = index !== 3;
    });
    secretPoints.append(button);
  });
  const meditationButton = app.querySelector("#meditation-toggle");
  const meditationStatus = app.querySelector("#meditation-status");
  const onMeditationChange = (active, preview, reason) => {
    if (!meditationButton.isConnected) return;
    meditationButton.textContent = active ? "Thu công" : "Tu luyện tại đây";
    meditationStatus.textContent = active
      ? `Đang tọa thiền · Xem trước +${preview} tu vi · Không lưu hay cộng vào nhân vật.`
      : preview === undefined
        ? "Tốc độ thử: 2 tu vi/giây · Chỉ xem trước, không cộng vào nhân vật."
        : `${reason ? `${reason} · Đã dừng` : "Đã thu công"} · Xem trước +${preview} tu vi; không được lưu.`;
  };
  let place = "map";
  function changePlace(next) {
    if (!worldGame) return;
    if (place === "van-hac" && next !== "van-hac") {
      secretState = newSecretState();
      stone.hidden = true;
      garden.hidden = true;
      bridge.hidden = true;
      secretPoints.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", "false"));
      secretDescription.textContent = "Chọn một điểm để xem giới thiệu.";
      renderBridge();
      renderGarden();
    }
    const currentScene = place === "thanh-khe" ? "ThanhKhePreview" : place === "van-hac" ? "VanHacPreview" : "WorldPreview";
    worldGame.scene.stop(currentScene);
    place = next;
    const atThanhKhe = place === "thanh-khe";
    const atVanHac = place === "van-hac";
    worldGame.scene.start(atThanhKhe ? "ThanhKhePreview" : atVanHac ? "VanHacPreview" : "WorldPreview");
    movement.hidden = !atThanhKhe;
    cultivation.hidden = !atThanhKhe;
    secretPreview.hidden = !atVanHac;
    secretButton.hidden = place !== "map";
    onMeditationChange(false);
    canvas.setAttribute("aria-label", atThanhKhe ? "Cảnh Thanh Khê, bản xem trước" : atVanHac ? "Cảnh Vân Hạc, bản xem trước" : "Bản đồ Vân Châu, bản xem trước");
    title.textContent = atThanhKhe ? "Đang xem Thanh Khê" : atVanHac ? "Đang xem Vân Hạc" : "Thanh Khê";
    description.textContent = atThanhKhe
      ? "Chạm vào cảnh hoặc dùng nút để di chuyển ngang và thử tọa thiền."
      : atVanHac ? "Khảo sát bí cảnh theo bản thiết kế; chưa tiêu hao lệnh hay nhận thưởng."
      : "Bãi cỏ ven suối, nơi dự kiến có thể tu luyện tại chỗ.";
    placeButton.textContent = place === "map" ? "Đến Thanh Khê" : "Về bản đồ Vân Châu";
  }
  placeButton.addEventListener("click", () => changePlace(place === "map" ? "thanh-khe" : "map"));
  secretButton.addEventListener("click", () => changePlace("van-hac"));
  movement.querySelectorAll("[data-move]").forEach(button => button.addEventListener("click", () => {
    if (place === "thanh-khe" && worldGame?.scene.isActive("ThanhKhePreview")) {
      worldGame.scene.getScene("ThanhKhePreview").moveBy(Number(button.dataset.move));
    }
  }));
  meditationButton.addEventListener("click", () => {
    if (place !== "thanh-khe" || !worldGame?.scene.isActive("ThanhKhePreview")) return;
    const scene = worldGame.scene.getScene("ThanhKhePreview");
    if (scene.isMeditating) scene.stopMeditation();
    else if (!scene.startMeditation()) meditationStatus.textContent = "Không thể bắt đầu. Hãy kiểm tra cửa sổ đang hoạt động và tạo hình đã tải.";
  });
  worldGame = mountWorld(canvas, () => { if (placeButton.isConnected) { placeButton.disabled = false; secretButton.disabled = false; } }, character.appearance, onMeditationChange);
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
