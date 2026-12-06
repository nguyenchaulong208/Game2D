import { bloodlinesFor, RACES } from "./lib/ancestry.js";
import { DEFAULT_ROOT, ROOT_NAMES } from "./lib/characters.js";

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
  }

  function updateArt() {
    art.dataset.appearance = appearance.value;
    art.setAttribute("aria-label", appearance.value === "female" ? "Đệ tử nữ" : "Đệ tử nam");
  }

  race.addEventListener("change", updateRace);
  appearance.addEventListener("change", updateArt);
  form.querySelector("#random-character").addEventListener("click", () => {
    appearance.value = pick(Object.keys(NAMES));
    form.elements.name.value = pick(NAMES[appearance.value]);
    race.value = pick(Object.keys(RACES));
    updateRace();
    bloodline.value = pick(bloodlinesFor(race.value))[0];
    root.value = pick(Object.keys(ROOT_NAMES));
    updateArt();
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
    },
  };
}
