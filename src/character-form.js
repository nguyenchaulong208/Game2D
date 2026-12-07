import { bloodlinesFor, RACES } from "./lib/ancestry.js";
import { DEFAULT_ROOT, ROOT_NAMES } from "./lib/characters.js";
import "./character-form.css";

const NAMES = {
  male: ["Lâm Vân", "Trần Mặc", "Tạ Trường An"],
  female: ["Bạch Vân", "Tô Thanh Nguyệt", "Vân Chi"],
};

function pick(options) {
  return options[Math.floor(Math.random() * options.length)];
}

export function mountCharacterForm(form, onCreate) {
  const { appearance, race, bloodline, root } = form.elements;
  const talent = form.querySelector("#race-talent");
  const art = form.querySelector("#character-art");
  const previewName = form.querySelector("#creation-preview-name");
  const previewDetail = form.querySelector("#creation-preview-detail");

  for (const [code, name] of Object.entries(ROOT_NAMES)) {
    root.add(new Option(name, code, code === DEFAULT_ROOT, code === DEFAULT_ROOT));
  }

  for (const [code, entry] of Object.entries(RACES)) {
    race.add(new Option(entry.name, code));
  }

  function updateRace() {
    const previous = bloodline.value;
    bloodline.replaceChildren(...bloodlinesFor(race.value).map(([code, entry]) => new Option(entry.name, code)));
    if (Array.from(bloodline.options).some(option => option.value === previous)) bloodline.value = previous;
    const entry = RACES[race.value];
    talent.textContent = `${entry.talent} · ${entry.description} (dự kiến)`;
    updatePreview();
  }

  function updateArt() {
    art.dataset.appearance = appearance.value;
    art.setAttribute("aria-label", appearance.value === "female" ? "Đệ tử nữ" : "Đệ tử nam");
  }

  function updatePreview() {
    const name = form.elements.name.value.trim() || "Đệ tử vô danh";
    previewName.textContent = name;
    previewDetail.textContent = `${RACES[race.value].name} · ${ROOT_NAMES[root.value]}`;
  }

  race.addEventListener("change", updateRace);
  appearance.addEventListener("change", updateArt);
  bloodline.addEventListener("change", updatePreview);
  root.addEventListener("change", updatePreview);
  form.elements.name.addEventListener("input", updatePreview);
  form.querySelector("#random-character").addEventListener("click", () => {
    appearance.value = pick(Object.keys(NAMES));
    form.elements.name.value = pick(NAMES[appearance.value]);
    race.value = pick(Object.keys(RACES));
    updateRace();
    bloodline.value = pick(bloodlinesFor(race.value))[0];
    root.value = pick(Object.keys(ROOT_NAMES));
    updateArt();
    updatePreview();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onCreate({
      name: form.elements.name.value,
      rootCode: root.value,
      appearance: appearance.value,
      race: race.value,
      bloodline: bloodline.value,
    });
  });

  return {
    reset() {
      form.reset();
      updateRace();
      bloodline.value = "common";
      updateArt();
      updatePreview();
    },
  };
}
