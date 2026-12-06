import "./lobby-home.css";
import { normalizeAncestry, RACES } from "./lib/ancestry.js";
import { levelLabel } from "./lib/characters.js";
import { getActiveCharacter, loadGameSave } from "./lib/save.js";

export function mountLobbyHome(home, { onContinue, onChoose, onCreate }) {
  const art = home.querySelector("#recent-disciple");
  const name = home.querySelector("#recent-name");
  const level = home.querySelector("#recent-level");
  const resume = home.querySelector("#continue-character");
  const choose = home.querySelector("#choose-character");
  const create = home.querySelector("#create-from-menu");
  let activeId;

  resume.addEventListener("click", () => onContinue(activeId));
  choose.addEventListener("click", onChoose);
  create.addEventListener("click", onCreate);

  return {
    refresh() {
      const character = getActiveCharacter(loadGameSave());
      const hasCharacter = Boolean(character);
      activeId = character?.id;
      resume.hidden = !hasCharacter;
      choose.hidden = !hasCharacter;
      home.classList.toggle("has-character", hasCharacter);
      const { appearance, race } = normalizeAncestry(character ?? {});
      art.dataset.appearance = appearance;
      art.setAttribute("aria-label", hasCharacter
        ? "Ngoại hình nhân vật " + character.name
        : "Đệ tử Tiên Đạo");
      name.textContent = character?.name ?? "Bắt đầu tu hành";
      level.hidden = !hasCharacter;
      level.textContent = hasCharacter ? RACES[race].name + " · " + levelLabel(character) : "";
    },
  };
}
