import { BLOODLINES, normalizeAncestry, RACES } from "./lib/ancestry.js";
import { getCultivationThreshold, getRootName, levelLabel } from "./lib/characters.js";
import { loadTrialSword } from "./lib/trial-sword.js";
import { calculateCombatStats, ELEMENTS } from "./lib/combat-stats.js";
import "./character-info.css";

export function openCharacterInfo(character) {
  document.querySelector(".character-info-dialog")?.remove();
  const dialog = document.createElement("dialog");
  dialog.className = "character-info-dialog";
  dialog.setAttribute("aria-labelledby", "character-info-title");
  const header = document.createElement("header");
  const title = document.createElement("h2");
  title.id = "character-info-title";
  title.textContent = "Thông tin nhân vật";
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "Đóng";
  close.addEventListener("click", () => dialog.close());
  header.append(title, close);
  dialog.append(header);
  dialog.addEventListener("close", () => dialog.remove(), { once: true });

  function section(label, rows) {
    const group = document.createElement("section");
    const heading = document.createElement("h3");
    heading.textContent = label;
    const list = document.createElement("dl");
    for (const [name, value] of rows) {
      const term = document.createElement("dt");
      const detail = document.createElement("dd");
      term.textContent = name;
      detail.textContent = value;
      list.append(term, detail);
    }
    group.append(heading, list);
    dialog.append(group);
    return list;
  }

  const { race, bloodline, appearance } = normalizeAncestry(character);
  const origin = RACES[race];
  const lineage = BLOODLINES[bloodline];
  const threshold = getCultivationThreshold(character);
  const showcase = document.createElement("section");
  showcase.className = "character-showcase";
  const portrait = document.createElement("div");
  portrait.className = "character-showcase-portrait";
  const image = document.createElement("img");
  image.src = `/assets/pixel/disciple-${appearance}.png`;
  image.alt = `Tạo hình nhân vật ${character.name}`;
  const portraitName = document.createElement("strong");
  portraitName.textContent = character.name;
  portrait.append(image, portraitName);
  const gear = document.createElement("div");
  gear.className = "character-gear";
  const gearTitle = document.createElement("h3");
  gearTitle.textContent = "Trang bị";
  const gearGrid = document.createElement("div");
  gearGrid.className = "character-gear-grid";
  function gearSlot(label) {
    const slot = document.createElement("div");
    slot.className = "character-slot";
    const icon = document.createElement("span");
    icon.className = "character-slot-icon";
    icon.setAttribute("aria-hidden", "true");
    const name = document.createElement("span");
    name.textContent = label;
    const state = document.createElement("small");
    state.textContent = "Trống";
    slot.append(icon, name, state);
    gearGrid.append(slot);
    return { icon, state };
  }
  const mainHand = gearSlot("Vũ khí chính");
  gearSlot("Pháp bào");
  gearSlot("Pháp bảo");
  gear.append(gearTitle, gearGrid);
  showcase.append(portrait, gear);
  dialog.append(showcase);

  section("Thân thế", [
    ["Đạo hiệu", character.name], ["Ngoại hình", appearance === "female" ? "Nữ" : "Nam"],
    ["Chủng tộc", origin.name], ["Huyết mạch", lineage.name + (lineage.race ? " · Chưa thức tỉnh" : "")],
    ["Linh căn", getRootName(character.rootCode)], ["Ngộ tính", String(character.talent ?? 50)],
    ["Thiên phú", `${origin.talent} · ${origin.description} (mô tả dự kiến)`],
  ]);
  section("Tu luyện", [
    ["Cảnh giới", levelLabel(character)],
    ["Tu vi", threshold === undefined ? `${character.cultivation ?? 0} · Tối đa` : `${character.cultivation ?? 0} / ${threshold}`],
  ]);
  const equipment = section("Trang bị thử nghiệm", [["Vũ khí chính", "Đang tải…"], ["Công kích cộng thêm", "Đang tải…"]]);
  const skillSection = document.createElement("section");
  skillSection.className = "character-skills";
  const skillTitle = document.createElement("h3");
  skillTitle.textContent = "Công pháp & kỹ năng";
  const skillNote = document.createElement("p");
  skillNote.textContent = "Các ô dự kiến · hệ thống chưa triển khai";
  const skillGrid = document.createElement("div");
  skillGrid.className = "character-skill-grid";
  for (const [label, count] of [["Chủ tu", 1], ["Chiến kỹ", 5], ["Thần thông", 3], ["Thân pháp", 1]]) {
    for (let i = 0; i < count; i++) {
      const slot = document.createElement("div");
      slot.className = "character-skill-slot";
      slot.textContent = count > 1 ? `${label} ${i + 1}` : label;
      const empty = document.createElement("small");
      empty.textContent = "Chưa mở";
      slot.append(empty);
      skillGrid.append(slot);
    }
  }
  skillSection.append(skillTitle, skillNote, skillGrid);
  dialog.append(skillSection);
  const stats = calculateCombatStats(character);
  const combat = section("Chỉ số chiến đấu · thử nghiệm", [
    ["Sinh mệnh tối đa", String(stats.maxHealth)], ["Linh lực tối đa", String(stats.maxMana)],
    ["Công kích", "Đang tải trang bị…"], ["Phòng ngự", String(stats.defense)],
    ["Tốc độ", String(stats.speed)], ["Thần thức", String(stats.perception)], ["Tỉ lệ bạo kích", `${stats.criticalChance}%`],
  ]);
  section("Thuộc tính ngũ hành", ELEMENTS.map(element => [element, "Chưa xác định"]));
  const note = document.createElement("p");
  note.className = "character-info-note";
  note.textContent = "Chỉ số và công thức đang thử nghiệm, chưa dùng trong trận đấu. Ngũ hành và hiệu ứng thiên phú chưa được xác định.";
  dialog.append(note);
  document.body.append(dialog);
  dialog.showModal();
  close.focus();

  loadTrialSword(character.id).then(sword => {
    const values = equipment.querySelectorAll("dd");
    values[0].textContent = sword?.equipped ? "Thanh Trúc Kiếm" : "Chưa trang bị";
    values[1].textContent = sword?.equipped ? "+12 · thử nghiệm" : "0";
    const calculated = calculateCombatStats(character, { trialSwordEquipped: sword?.equipped === true });
    combat.querySelectorAll("dd")[2].textContent = `${calculated.attack} (${calculated.attackBase} cơ bản + ${calculated.attackBonus} trang bị)`;
    mainHand.state.textContent = sword?.equipped ? "Thanh Trúc Kiếm" : "Trống";
    mainHand.icon.classList.toggle("is-trial-sword", Boolean(sword?.equipped));
  }).catch(() => {
    equipment.querySelectorAll("dd").forEach(value => { value.textContent = "Không tải được"; });
    mainHand.state.textContent = "Không tải được";
    combat.querySelectorAll("dd")[2].textContent = `${stats.attackBase} cơ bản · không tải được trang bị`;
  });
  return () => { if (dialog.open) dialog.close(); else dialog.remove(); };
}
