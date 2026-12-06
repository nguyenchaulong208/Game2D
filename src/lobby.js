import { createCharacter, DEFAULT_ROOT, getRootName, levelLabel, ROOT_NAMES } from "./lib/characters.js";
import { createCharacterAndSave, loadGameSave } from "./lib/save.js";

export function mountLobby() {
  const element = document.querySelector("#lobby");
  const title = document.querySelector("#lobby-title");
  const home = document.querySelector("#lobby-home");
  const selection = document.querySelector("#character-selection");
  const list = document.querySelector("#character-list");
  const form = document.querySelector("#character-form");
  const root = document.querySelector("#character-root");
  const status = document.querySelector("#lobby-status");
  const container = document.querySelector("#game-container");
  let game;
  let userId;
  let opening = false;

  for (const [code, name] of Object.entries(ROOT_NAMES)) {
    root.add(new Option(name, code, code === DEFAULT_ROOT, code === DEFAULT_ROOT));
  }

  function show(view, heading) {
    home.hidden = view !== home;
    selection.hidden = view !== selection;
    form.hidden = view !== form;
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
      detail.textContent = `${levelLabel(character)} · ${getRootName(character.rootCode)}`;
      button.append(name, detail);
      button.addEventListener("click", () => void enter(character.id));
      row.append(button);
      list.append(row);
    }
    show(selection, "Chọn nhân vật");
    if (!characters.length) status.textContent = "Chưa có nhân vật.";
  }

  function closeGame() {
    game?.destroy(true);
    game = undefined;
    container.hidden = true;
  }

  async function enter(characterId) {
    if (opening || game || !userId) return;
    opening = true;
    const owner = userId;
    status.textContent = "Đang tải bản đồ…";
    try {
      const { startGame } = await import("./main.js");
      if (owner !== userId) return;
      element.hidden = true;
      container.hidden = false;
      game = startGame({
        characterId,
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
    }
  }

  document.querySelector("#choose-character").addEventListener("click", showCharacters);
  document.querySelector("#new-character").addEventListener("click", () => {
    form.reset();
    show(form, "Tạo nhân vật");
  });
  document.querySelector("#back-to-lobby").addEventListener("click", () => show(home, "Tiên Đạo"));
  document.querySelector("#cancel-character").addEventListener("click", showCharacters);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (opening || !userId) return;
    const character = createCharacter({ name: form.elements.name.value, rootCode: root.value });
    try {
      createCharacterAndSave(character);
      showCharacters();
      void enter(character.id);
    } catch {
      status.textContent = "Không thể lưu nhân vật trên trình duyệt.";
    }
  });

  return {
    setUser(id) {
      if (userId === id) return;
      userId = id;
      closeGame();
      element.hidden = !id;
      if (id) show(home, "Tiên Đạo");
    },
  };
}
