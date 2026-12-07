import { BLOODLINES, normalizeAncestry, RACES } from "./lib/ancestry.js";
import { getCultivationThreshold, getRootName, levelLabel } from "./lib/characters.js";
import { loadTrialSword } from "./lib/trial-sword.js";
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
  section("Chỉ số chiến đấu", [
    ["Sinh mệnh", "Chưa triển khai"], ["Linh lực", "Chưa triển khai"],
    ["Công kích cơ bản", "Chưa triển khai"], ["Phòng ngự", "Chưa triển khai"],
    ["Tốc độ", "Chưa triển khai"], ["Thần thức", "Chưa triển khai"], ["Bạo kích", "Chưa triển khai"],
  ]);
  const note = document.createElement("p");
  note.className = "character-info-note";
  note.textContent = "Các chỉ số chiến đấu và hiệu ứng thiên phú chưa áp dụng vào trận đấu.";
  dialog.append(note);
  document.body.append(dialog);
  dialog.showModal();
  close.focus();

  loadTrialSword(character.id).then(sword => {
    const values = equipment.querySelectorAll("dd");
    values[0].textContent = sword?.equipped ? "Thanh Trúc Kiếm" : "Chưa trang bị";
    values[1].textContent = sword?.equipped ? "+12 · thử nghiệm" : "0";
  }).catch(() => {
    equipment.querySelectorAll("dd").forEach(value => { value.textContent = "Không tải được"; });
  });
  return () => { if (dialog.open) dialog.close(); else dialog.remove(); };
}
