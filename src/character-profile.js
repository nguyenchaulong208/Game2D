import { BLOODLINES, normalizeAncestry, RACES } from "./lib/ancestry.js";
import { getCultivationThreshold, getRootName, levelLabel } from "./lib/characters.js";

const number = new Intl.NumberFormat("vi-VN");

export function mountCharacterProfile(panel, { onEnter, onBack }) {
  let characterId;
  const art = panel.querySelector(".disciple-art");
  const progress = panel.querySelector("progress");
  const enterButton = panel.querySelector("#enter-world");
  const set = (id, value) => { panel.querySelector("#" + id).textContent = value; };

  enterButton.addEventListener("click", () => onEnter(characterId));
  panel.querySelector("#back-from-profile").addEventListener("click", onBack);

  return {
    render(character) {
      characterId = character.id;
      const { appearance, race, bloodline } = normalizeAncestry(character);
      const lineage = BLOODLINES[bloodline];
      const origin = RACES[race];
      art.dataset.appearance = appearance;
      art.setAttribute("aria-label", appearance === "female" ? "Đệ tử nữ" : "Đệ tử nam");
      set("profile-name", character.name);
      set("profile-level", levelLabel(character));
      set("profile-race", origin.name);
      set("profile-root", getRootName(character.rootCode));
      set("profile-bloodline", lineage.race ? lineage.name + " · Chưa thức tỉnh" : lineage.name);
      set("profile-talent", origin.talent);
      set("profile-talent-detail", origin.description);
      set("profile-insight", number.format(character.talent ?? 50));
      const threshold = getCultivationThreshold(character);
      const cultivation = character.cultivation ?? 0;
      progress.hidden = threshold === undefined;
      if (threshold !== undefined) {
        progress.max = threshold;
        progress.value = cultivation;
      }
      set("profile-cultivation", threshold === undefined
        ? number.format(cultivation) + " tu vi · Bậc cuối cảnh giới"
        : number.format(cultivation) + " / " + number.format(threshold) + " tu vi");
    },
    setLoading(loading) {
      enterButton.disabled = loading;
    },
  };
}
