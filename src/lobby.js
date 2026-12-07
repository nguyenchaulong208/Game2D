import { mountLobbyHome } from "./lobby-home.js";
import { mountCharacterProfile } from "./character-profile.js";
import { mountCharacterForm } from "./character-form.js";
import { normalizeAncestry, RACES } from "./lib/ancestry.js";
import { createCharacter, getRootName, levelLabel } from "./lib/characters.js";
import { createCharacterAndSave, loadGameSave, openAccountSave, closeAccountSave, setSaveStatusListener, hasLegacySave, importLegacySave } from "./lib/save.js";

export function mountLobby() {
  const element = document.querySelector("#lobby");
  const title = document.querySelector("#lobby-title");
  const home = document.querySelector("#lobby-home");
  const selection = document.querySelector("#character-selection");
  const list = document.querySelector("#character-list");
  const profilePanel = document.querySelector("#character-profile");
  const form = document.querySelector("#character-form");
  const status = document.querySelector("#lobby-status");
  const container = document.querySelector("#game-container");
  const loading = document.querySelector("#game-loading");
  const syncStatus = document.querySelector("#sync-status");
  const importButton = document.querySelector("#import-legacy");
  let userGeneration = 0;
  setSaveStatusListener(message => { syncStatus.textContent = message; });
  let game;
  let userId;
  let opening = false;
  let selectedId;
  const profile = mountCharacterProfile(profilePanel, { onEnter: enter, onBack: showCharacters });

  function show(view, heading) {
    home.hidden = view !== home;
    element.classList.toggle("lobby-at-home", view === home);
    if (view === home) lobbyHome.refresh();
    selection.hidden = view !== selection;
    form.hidden = view !== form;
    profilePanel.hidden = view !== profilePanel;
    if (view !== profilePanel) selectedId = undefined;
    title.textContent = heading;
    status.textContent = "";
    title.focus();
  }

  function showCharacters() {
    list.replaceChildren();
    const { characters } = loadGameSave();
    for (const character of characters) {
      const row = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      const name = document.createElement("strong");
      name.textContent = character.name;
      const detail = document.createElement("small");
      detail.textContent = `${RACES[normalizeAncestry(character).race].name} · ${levelLabel(character)} · ${getRootName(character.rootCode)}`;
      button.append(name, detail);
      button.addEventListener("click", () => showProfile(character.id));
      row.append(button);
      list.append(row);
    }
    show(selection, "Chọn nhân vật");
    if (!characters.length) status.textContent = "Chưa có nhân vật.";
  }

  function showProfile(id) {
    const character = loadGameSave().characters.find((item) => item.id === id);
    if (!character) {
      showCharacters();
      return;
    }
    selectedId = id;
    profile.render(character);
    show(profilePanel, "Hồ sơ nhân vật");
  }

  function closeGame() {
    loading.hidden = true;
    game?.destroy(true);
    game = undefined;
    container.hidden = true;
  }

  async function enter(characterId) {
    if (opening || game || !userId || characterId !== selectedId) return;
    opening = true;
    loading.hidden = false;
    profile.setLoading(true);
    const owner = userId;
    status.textContent = "Đang tải bản đồ…";
    try {
      const { startGame } = await import("./main.js");
      if (owner !== userId || selectedId !== characterId) return;
      element.hidden = true;
      container.hidden = false;
      game = startGame({
        characterId,
        onReady: () => { loading.hidden = true; },
        onBack: () => {
          closeGame();
          element.hidden = false;
          showCharacters();
        },
      });
    } catch {
      closeGame();
      element.hidden = !userId;
      status.textContent = "Không thể tải bản đồ. Vui lòng thử lại.";
    } finally {
      opening = false;
      profile.setLoading(false);
    }
  }

  function showCreation() {
    creator.reset();
    show(form, "Tạo nhân vật");
  }

  const lobbyHome = mountLobbyHome(home, {
    onContinue: showProfile,
    onChoose: showCharacters,
    onCreate: showCreation,
  });
  document.querySelector("#new-character").addEventListener("click", showCreation);
  document.querySelector("#back-to-lobby").addEventListener("click", () => show(home, "Tiên Đạo"));
  document.querySelector("#cancel-character").addEventListener("click", showCharacters);
  importButton.addEventListener("click", () => {
    if (!window.confirm("Chuyển các nhân vật cũ trong trình duyệt này vào tài khoản đang đăng nhập? Dữ liệu gốc sẽ được giữ lại.")) return;
    try {
      const count = importLegacySave();
      importButton.hidden = true;
      show(home, "Tiên Đạo");
      status.textContent = count ? `Đã thêm ${count} nhân vật cũ; đang đồng bộ.` : "Các nhân vật cũ đã có trong tài khoản.";
    } catch {
      status.textContent = "Không thể chuyển dữ liệu cũ. Dữ liệu gốc vẫn được giữ trên trình duyệt.";
    }
  });
  const creator = mountCharacterForm(form, (attributes) => {
    if (opening || !userId) return;
    const character = createCharacter(attributes);
    try {
      createCharacterAndSave(character);
      showProfile(character.id);
    } catch {
      status.textContent = "Không thể lưu nhân vật trên trình duyệt.";
    }
  });

  return {
    async setUser(id) {
      if (userId === id) return;
      const current = ++userGeneration;
      userId = id;
      closeGame();
      closeAccountSave();
      element.hidden = !id;
      syncStatus.textContent = "";
      importButton.hidden = true;
      if (!id) return;
      home.hidden = selection.hidden = form.hidden = profilePanel.hidden = true;
      status.textContent = "Đang tải dữ liệu tài khoản…";
      try {
        const ready = await openAccountSave(id);
        if (!ready || current !== userGeneration) return;
        show(home, "Tiên Đạo");
        importButton.hidden = !hasLegacySave();
      } catch {
        if (current !== userGeneration) return;
        status.textContent = "Không thể tải dữ liệu tài khoản. Kiểm tra kết nối và tải lại trang; dữ liệu trên thiết bị vẫn được giữ.";
      }
    },
  };
}
