import { BLOODLINES, normalizeAncestry, RACES } from "./lib/ancestry.js";
import { getCultivationThreshold, getRootName, levelLabel } from "./lib/characters.js";
import { loadLegacyRoots } from "./lib/legacy-roots.js";
import { resolveRootElements, rootElementsLabel } from "./lib/spiritual-roots.js";

const number = new Intl.NumberFormat("vi-VN");

export function mountCharacterProfile(panel, { onEnter, onBack }) {
  let characterId;
  let renderVersion = 0;
  const art = panel.querySelector(".disciple-art");
  const progress = panel.querySelector("progress");
  const enterButton = panel.querySelector("#enter-world");
  const set = (id, value) => { panel.querySelector("#" + id).textContent = value; };

  enterButton.addEventListener("click", () => onEnter(characterId));
  panel.querySelector("#back-from-profile").addEventListener("click", onBack);

  return {
    render(character) {
      const version = ++renderVersion;
      characterId = character.id;
      const { appearance, race, bloodline } = normalizeAncestry(character);
      const lineage = BLOODLINES[bloodline];
      const origin = RACES[race];
      art.dataset.appearance = appearance;
      art.setAttribute("aria-label", appearance === "female" ? "Đệ tử nữ" : "Đệ tử nam");
      set("profile-name", character.name);
      set("profile-level", levelLabel(character));
      set("profile-race", origin.name);
      const rootName = getRootName(character.rootCode);
      const elements = resolveRootElements(character);
      const renderRoot = selected => set("profile-root", `${rootName} · ${rootElementsLabel({ ...character, rootElements: selected })}`);
      renderRoot(elements);
      if (!Object.hasOwn(character, "rootElements") && character.rootCode !== "bien_di") {
        const renderedId = character.id;
        loadLegacyRoots(renderedId).then(legacy => {
          if (renderVersion === version && characterId === renderedId) renderRoot(resolveRootElements(character, legacy));
        }).catch(() => {
          if (renderVersion === version && characterId === renderedId) set("profile-root", `${rootName} · Không tải được hệ`);
        });
      }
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
