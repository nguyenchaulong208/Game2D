import { bloodlinesFor, RACES } from "./lib/ancestry.js";
import { DEFAULT_ROOT, ROOT_NAMES } from "./lib/characters.js";
import { ELEMENT_CONTENT, ROOT_CONTENT } from "./lib/cultivation-content.js";
import { validRootElements } from "./lib/spiritual-roots.js";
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
  const elementsContainer = form.querySelector("#root-elements-options");
  const elementsHint = form.querySelector("#root-elements-hint");
  for (const [id, element] of Object.entries(ELEMENT_CONTENT)) {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = id;
    const text = document.createElement("span");
    text.textContent = element.name;
    label.append(checkbox, text);
    elementsContainer.append(label);
  }
  const elementInputs = [...elementsContainer.querySelectorAll("input")];
  const selectedElements = () => elementInputs.filter(input => input.checked).map(input => input.value);
  function updateElements() {
    const count = ROOT_CONTENT[root.value]?.elementCount;
    elementInputs.forEach(input => { input.disabled = count === null; if (count === null) input.checked = false; });
    elementsHint.textContent = count === null ? "Linh căn biến dị chưa xác định hệ." : `Chọn đúng ${count} hệ · Đã chọn ${selectedElements().length}.`;
  }
  elementsContainer.addEventListener("change", updateElements);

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
  root.addEventListener("change", updateElements);
  form.elements.name.addEventListener("input", updatePreview);
  form.querySelector("#random-character").addEventListener("click", () => {
    appearance.value = pick(Object.keys(NAMES));
    form.elements.name.value = pick(NAMES[appearance.value]);
    race.value = pick(Object.keys(RACES));
    updateRace();
    bloodline.value = pick(bloodlinesFor(race.value))[0];
    root.value = pick(Object.keys(ROOT_NAMES));
    const count = ROOT_CONTENT[root.value].elementCount ?? 0;
    const shuffled = elementInputs.map(input => input.value);
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    elementInputs.forEach(input => { input.checked = shuffled.slice(0, count).includes(input.value); });
    updateElements();
    updateArt();
    updatePreview();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const rootElements = selectedElements();
    if (!validRootElements(root.value, rootElements)) {
      elementsHint.textContent = `Vui lòng chọn đúng ${ROOT_CONTENT[root.value].elementCount} hệ khác nhau.`;
      elementInputs.find(input => !input.disabled)?.focus();
      return;
    }
    onCreate({
      name: form.elements.name.value,
      rootCode: root.value,
      rootElements,
      appearance: appearance.value,
      race: race.value,
      bloodline: bloodline.value,
    });
  });

  return {
    reset() {
      form.reset();
      updateRace();
      elementInputs.forEach(input => { input.checked = false; });
      updateElements();
      bloodline.value = "common";
      updateArt();
      updatePreview();
    },
  };
}
