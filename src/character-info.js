import { BLOODLINES, normalizeAncestry, RACES } from "./lib/ancestry.js";
import { getCultivationThreshold, getRootName, levelLabel } from "./lib/characters.js";
import { loadTrialSword } from "./lib/trial-sword.js";
import { calculateCombatStats, ELEMENTS } from "./lib/combat-stats.js";
import { resolveRootElements, rootElementsLabel, validRootElements } from "./lib/spiritual-roots.js";
import { ELEMENT_CONTENT, ROOT_CONTENT } from "./lib/cultivation-content.js";
import { chooseLegacyRoots, loadLegacyRoots } from "./lib/legacy-roots.js";
import { inventoryEntries } from "./lib/items.js";
import { TECHNIQUES, TECHNIQUE_TYPES, trialTechniqueInventoryEntry } from "./lib/techniques.js";
import { loadTrialTechnique, updateTrialTechnique } from "./lib/trial-technique.js";
import "./character-info.css";

export function openCharacterInfo(character, { showInventory = false, onInventory, focusTechnique = false } = {}) {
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
  image.src = `/assets/pixel/generated/disciple-${appearance}.png`;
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

  let inventoryList;
  let inventoryEmpty;
  if (showInventory) {
    const inventory = document.createElement("section");
    inventory.className = "character-inventory";
    const heading = document.createElement("h3");
    heading.textContent = "Túi đồ";
    inventory.append(heading);
    const entries = inventoryEntries(character.inventory);
    inventoryList = document.createElement("ul");
    inventoryList.className = "character-inventory-list";
    for (const item of entries) {
      const entry = document.createElement("li");
      const name = document.createElement("strong");
      name.textContent = item.name;
      const detail = document.createElement("small");
      detail.textContent = `${item.type} · ${item.rarity} · ×${item.quantity}`;
      entry.append(name, detail);
      inventoryList.append(entry);
    }
    inventory.append(inventoryList);
    inventoryEmpty = document.createElement("p");
    inventoryEmpty.textContent = entries.length ? "" : "Đang kiểm tra vật phẩm…";
    inventory.append(inventoryEmpty);
    if (onInventory) {
      const detailButton = document.createElement("button");
      detailButton.type = "button";
      detailButton.textContent = "Mở túi đồ chi tiết";
      detailButton.addEventListener("click", () => { dialog.close(); onInventory(); });
      inventory.append(detailButton);
    }
    dialog.append(inventory);
  }

  const identity = section("Thân thế", [
    ["Đạo hiệu", character.name], ["Ngoại hình", appearance === "female" ? "Nữ" : "Nam"],
    ["Chủng tộc", origin.name], ["Huyết mạch", lineage.name + (lineage.race ? " · Chưa thức tỉnh" : "")],
    ["Linh căn", getRootName(character.rootCode)], ["Hệ linh căn", rootElementsLabel(character)], ["Ngộ tính", String(character.talent ?? 50)],
    ["Thiên phú", `${origin.talent} · ${origin.description} (mô tả dự kiến)`],
  ]);
  const rootChooser = document.createElement("div");
  rootChooser.className = "legacy-root-chooser";
  dialog.append(rootChooser);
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
  let mainTechniqueSlot;
  for (const [label, count] of [["Chủ tu", 1], ["Chiến kỹ", 5], ["Thần thông", 3], ["Thân pháp", 1]]) {
    for (let i = 0; i < count; i++) {
      const slot = document.createElement("div");
      slot.className = "character-skill-slot";
      slot.textContent = count > 1 ? `${label} ${i + 1}` : label;
      const empty = document.createElement("small");
      empty.textContent = "Chưa mở";
      if (label === "Chủ tu") mainTechniqueSlot = empty;
      slot.append(empty);
      skillGrid.append(slot);
    }
  }
  skillSection.append(skillTitle, skillNote, skillGrid);
  const trialPanel = document.createElement("div");
  trialPanel.className = "character-technique-preview";
  const trialTitle = document.createElement("strong");
  trialTitle.textContent = "Thanh Tâm Quyết";
  const trialStatus = document.createElement("p");
  trialStatus.setAttribute("role", "status");
  trialStatus.textContent = "Đang tải công pháp…";
  const trialAction = document.createElement("button");
  trialAction.type = "button";
  trialAction.hidden = true;
  let techniqueState;
  function renderTechnique(state) {
    techniqueState = state;
    trialAction.hidden = false;
    if (!state) {
      trialStatus.textContent = "Chưa nhận Ngọc giản Thanh Tâm Quyết.";
      trialAction.textContent = "Nhận ngọc giản mẫu";
      mainTechniqueSlot.textContent = "Chưa mở";
    } else if (!state.learned) {
      trialStatus.textContent = "Đã có ngọc giản. Lĩnh ngộ sẽ tiêu hao ngọc giản mẫu.";
      trialAction.textContent = "Lĩnh ngộ";
      mainTechniqueSlot.textContent = "Chưa học";
    } else {
      trialStatus.textContent = state.equipped
        ? "Đã học và đang lắp chủ tu. Thưởng tu vi bế quan +5% (thử nghiệm)."
        : "Đã học, chưa lắp chủ tu. Lắp để nhận thưởng tu vi bế quan +5% (thử nghiệm).";
      trialAction.textContent = state.equipped ? "Tháo chủ tu" : "Lắp chủ tu";
      mainTechniqueSlot.textContent = state.equipped ? "Thanh Tâm Quyết" : "Trống";
    }
    if (inventoryList) {
      inventoryList.querySelector('[data-trial-scroll]')?.remove();
      const entry = trialTechniqueInventoryEntry(state);
      if (entry) {
        const item = document.createElement("li");
        item.dataset.trialScroll = "true";
        const name = document.createElement("strong");
        name.textContent = entry.name;
        const detail = document.createElement("small");
        detail.textContent = `${entry.type} · ×1${state.learned ? (state.equipped ? " · Đang lắp" : " · Chưa lắp") : ""}`;
        item.append(name, detail);
        inventoryList.append(item);
      }
      if (inventoryList.children.length) inventoryEmpty.textContent = "";
    }
  }
  trialAction.addEventListener("click", async () => {
    trialAction.disabled = true;
    trialStatus.textContent = "Đang lưu…";
    const action = !techniqueState ? "claim" : !techniqueState.learned ? "learn" : techniqueState.equipped ? "unequip" : "equip";
    try {
      await updateTrialTechnique(character.id, action);
      const state = await loadTrialTechnique(character.id);
      if (dialog.isConnected) renderTechnique(state);
    } catch {
      if (dialog.isConnected) {
        trialStatus.textContent = "Không thể lưu công pháp. Kiểm tra kết nối và tải lại bảng để xác nhận trạng thái.";
        trialAction.hidden = true;
      }
    } finally {
      trialAction.disabled = false;
    }
  });
  trialPanel.append(trialTitle, trialStatus, trialAction);
  skillSection.append(trialPanel);
  const preview = document.createElement("details");
  preview.className = "character-technique-preview";
  const previewTitle = document.createElement("summary");
  previewTitle.textContent = "Xem công pháp mẫu";
  preview.append(previewTitle);
  const previewNote = document.createElement("p");
  previewNote.textContent = "Danh mục tham khảo; trạng thái đã học và lắp được hiển thị phía trên.";
  preview.append(previewNote);
  for (const technique of Object.values(TECHNIQUES)) {
    const card = document.createElement("article");
    const name = document.createElement("strong");
    name.textContent = `${technique.name} · ${TECHNIQUE_TYPES[technique.type]}`;
    const description = document.createElement("p");
    description.textContent = `${technique.description} ${technique.preview}`;
    card.append(name, description);
    preview.append(card);
  }
  skillSection.append(preview);
  dialog.append(skillSection);
  const stats = calculateCombatStats(character);
  const combat = section("Chỉ số chiến đấu · thử nghiệm", [
    ["Sinh mệnh tối đa", String(stats.maxHealth)], ["Linh lực tối đa", String(stats.maxMana)],
    ["Công kích", "Đang tải trang bị…"], ["Phòng ngự", String(stats.defense)],
    ["Tốc độ", String(stats.speed)], ["Thần thức", String(stats.perception)], ["Tỉ lệ bạo kích", `${stats.criticalChance}%`],
  ]);
  const rootLabel = rootElementsLabel(character);
  const elementList = section("Thuộc tính ngũ hành", ELEMENTS.map(element => [element, rootLabel === "Chưa xác định" ? "Chưa xác định" : rootLabel.split(" · ").includes(element) ? "Có linh căn" : "Không có linh căn"]));
  const note = document.createElement("p");
  note.className = "character-info-note";
  note.textContent = "Chỉ số và công thức đang thử nghiệm, chưa dùng trong trận đấu. Ngũ hành và hiệu ứng thiên phú chưa được xác định.";
  dialog.append(note);
  document.body.append(dialog);
  dialog.showModal();
  close.focus();
  if (focusTechnique) trialPanel.scrollIntoView({ block: "center" });

  loadTrialTechnique(character.id).then(state => {
    if (dialog.isConnected) renderTechnique(state);
  }).catch(() => {
    if (dialog.isConnected) trialStatus.textContent = "Chưa tải được công pháp. Kiểm tra kết nối và migration 003.";
  });

  function displayRoots(elements) {
    const label = rootElementsLabel({ ...character, rootElements: elements });
    identity.querySelectorAll("dd")[5].textContent = label;
    const names = label.split(" · ");
    elementList.querySelectorAll("dd").forEach((value, i) => {
      value.textContent = label === "Chưa xác định" ? "Chưa xác định" : names.includes(ELEMENTS[i]) ? "Có linh căn" : "Không có linh căn";
    });
  }
  async function setupLegacyRoots() {
    if (Object.hasOwn(character, "rootElements")) return;
    const count = ROOT_CONTENT[character.rootCode]?.elementCount;
    if (!count) return;
    rootChooser.textContent = "Đang tải lựa chọn linh căn…";
    try {
      const saved = await loadLegacyRoots(character.id);
      if (!dialog.isConnected) return;
      if (saved) {
        const elements = resolveRootElements(character, saved);
        rootChooser.textContent = elements
          ? "Hệ linh căn đã được chọn một lần." : "Dữ liệu linh căn không khớp; cần kiểm tra tài khoản.";
        if (elements) displayRoots(elements);
        return;
      }
      rootChooser.replaceChildren();
      const heading = document.createElement("strong");
      heading.textContent = `Chọn ${count} hệ linh căn một lần`;
      const choices = document.createElement("div");
      choices.className = "legacy-root-options";
      const inputs = Object.entries(ELEMENT_CONTENT).map(([id, element]) => {
        const label = document.createElement("label");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = id;
        label.append(input, document.createTextNode(element.name));
        choices.append(label);
        return input;
      });
      const confirmation = document.createElement("label");
      confirmation.className = "legacy-root-confirm";
      const confirmed = document.createElement("input");
      confirmed.type = "checkbox";
      confirmation.append(confirmed, document.createTextNode("Tôi xác nhận lựa chọn này không thể đổi."));
      const submit = document.createElement("button");
      submit.type = "button";
      submit.textContent = "Xác nhận linh căn";
      const status = document.createElement("p");
      status.setAttribute("role", "status");
      submit.addEventListener("click", async () => {
        const elements = inputs.filter(input => input.checked).map(input => input.value);
        if (!validRootElements(character.rootCode, elements) || !confirmed.checked) {
          status.textContent = `Chọn đúng ${count} hệ và xác nhận trước khi lưu.`;
          return;
        }
        submit.disabled = true;
        status.textContent = "Đang lưu…";
        try {
          await chooseLegacyRoots(character.id, elements);
          const result = await loadLegacyRoots(character.id);
          if (!result || result.root_code !== character.rootCode || !validRootElements(result.root_code, result.elements)) throw new Error("Không thể xác nhận dữ liệu.");
          if (dialog.isConnected) {
            displayRoots(result.elements);
            rootChooser.textContent = "Hệ linh căn đã được chọn một lần.";
          }
        } catch {
          if (dialog.isConnected) {
            status.textContent = "Không thể xác nhận lựa chọn. Kiểm tra kết nối và tải lại bảng trước khi thử lại.";
            submit.disabled = false;
          }
        }
      });
      rootChooser.append(heading, choices, confirmation, submit, status);
    } catch {
      if (dialog.isConnected) rootChooser.textContent = "Không tải được hệ linh căn cũ. Kiểm tra kết nối và migration 002.";
    }
  }
  setupLegacyRoots();

  loadTrialSword(character.id).then(sword => {
    const values = equipment.querySelectorAll("dd");
    values[0].textContent = sword?.equipped ? "Thanh Trúc Kiếm" : "Chưa trang bị";
    values[1].textContent = sword?.equipped ? "+12 · thử nghiệm" : "0";
    const calculated = calculateCombatStats(character, { trialSwordEquipped: sword?.equipped === true });
    combat.querySelectorAll("dd")[2].textContent = `${calculated.attack} (${calculated.attackBase} cơ bản + ${calculated.attackBonus} trang bị)`;
    mainHand.state.textContent = sword?.equipped ? "Thanh Trúc Kiếm" : "Trống";
    mainHand.icon.classList.toggle("is-trial-sword", Boolean(sword?.equipped));
    if (inventoryList) {
      if (sword) {
        const entry = document.createElement("li");
        const name = document.createElement("strong");
        name.textContent = "Thanh Trúc Kiếm";
        const detail = document.createElement("small");
        detail.textContent = `Trang bị · Hoàng phẩm · ×1${sword.equipped ? " · Đang trang bị" : ""}`;
        entry.append(name, detail);
        inventoryList.append(entry);
      }
      inventoryEmpty.textContent = inventoryList.children.length ? "" : "Túi đồ hiện chưa có vật phẩm.";
    }
  }).catch(() => {
    equipment.querySelectorAll("dd").forEach(value => { value.textContent = "Không tải được"; });
    mainHand.state.textContent = "Không tải được";
    combat.querySelectorAll("dd")[2].textContent = `${stats.attackBase} cơ bản · không tải được trang bị`;
    if (inventoryEmpty) inventoryEmpty.textContent = "Không tải được trang bị từ máy chủ.";
  });
  return () => { if (dialog.open) dialog.close(); else dialog.remove(); };
}
