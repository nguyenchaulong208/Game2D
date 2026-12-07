import Phaser from "phaser";
import { createWatercolorTexture } from "../watercolor.js";
import { addButton, addText, COLORS, FONT } from "../lib/ui.js";
import { createCharacter, ROOT_NAMES, DEFAULT_ROOT } from "../lib/characters.js";
import { createCharacterAndSave } from "../lib/save.js";

const ROOT_ORDER = [
  "bien_di",
  "thien_linh_can",
  "song_linh_can",
  "tam_linh_can",
  "tu_linh_can",
  "ngu_linh_can",
];

const ROOT_POSITIONS = [
  { x: 200, y: 260 },
  { x: 480, y: 260 },
  { x: 760, y: 260 },
  { x: 200, y: 330 },
  { x: 480, y: 330 },
  { x: 760, y: 330 },
];

export default class CharacterCreateScene extends Phaser.Scene {
  constructor() {
    super("CharacterCreateScene");
  }

  create() {
    createWatercolorTexture(this, "watercolor-bg");

    this.add
      .image(480, 300, "watercolor-bg")
      .setDisplaySize(960, 600);

    addText(this, 480, 70, "TẠO NHÂN VẬT", {
      fontSize: "40px",
      fontStyle: "bold",
    }).setOrigin(0.5);

    addText(this, 480, 125, "Tên nhân vật", {
      fontSize: "18px",
      color: COLORS.muted,
    }).setOrigin(0.5);

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Tên nhân vật";
    input.setAttribute("aria-label", "Tên nhân vật");
    input.maxLength = 24;
    input.style.width = "320px";
    input.style.padding = "10px 12px";
    input.style.fontFamily = FONT;
    input.style.fontSize = "20px";
    input.style.color = COLORS.ink;
    input.style.backgroundColor = "#fffaf0";
    input.style.border = "2px solid #6f5b46";
    input.style.borderRadius = "8px";
    this.nameInput = this.add.dom(480, 165, input);

    addText(this, 480, 225, "Chọn linh căn", {
      fontSize: "18px",
      color: COLORS.muted,
    }).setOrigin(0.5);

    this.selectedRoot = DEFAULT_ROOT;
    this.rootButtons = [];

    ROOT_ORDER.forEach((code, index) => {
      const position = ROOT_POSITIONS[index];
      const rect = this.add
        .rectangle(position.x, position.y, 200, 56, 0xf7efe2)
        .setStrokeStyle(2, 0x6f5b46)
        .setInteractive({ useHandCursor: true });

      const label = this.add
        .text(position.x, position.y - 16, ROOT_NAMES[code], {
          fontFamily: FONT,
          fontSize: "15px",
          color: COLORS.ink,
          align: "center",
        })
        .setOrigin(0.5);

      const hint = this.add
        .text(position.x, position.y + 18, "Chọn", {
          fontFamily: FONT,
          fontSize: "12px",
          color: COLORS.muted,
          align: "center",
        })
        .setOrigin(0.5);

      const entry = { code, rect, label, hint };
      this.rootButtons.push(entry);

      rect.on("pointerdown", () => {
        this.selectedRoot = code;
        this.refreshRootButtons();
      });
    });

    addText(
      this,
      480,
      410,
      "Bạn sẽ bắt đầu tại Luyện Khí · Bậc 1/9.",
      { fontSize: "16px", color: COLORS.muted },
    ).setOrigin(0.5);

    addButton(
      this,
      480,
      480,
      300,
      60,
      "Tạo Nhân Vật",
      () => this.createCharacter(),
      { fontSize: "22px" },
    );

    addButton(
      this,
      820,
      540,
      160,
      48,
      "Quay Lại",
      () => this.scene.start("CharacterSelectScene"),
      { fill: 0x8a7359, hoverFill: 0x6f5b46, textColor: "#3d3126", fontSize: "16px" },
    );

    this.refreshRootButtons();
  }

  refreshRootButtons() {
    this.rootButtons.forEach((entry) => {
      const selected = entry.code === this.selectedRoot;

      entry.rect.setFillStyle(selected ? 0x6f5b46 : 0xf7efe2);
      entry.rect.setStrokeStyle(2, selected ? 0x3d3126 : 0x6f5b46);
      entry.label.setColor(selected ? "#f7efe2" : COLORS.ink);
      entry.hint.setColor(selected ? "#f7efe2" : COLORS.muted);
    });
  }

  createCharacter() {
    const rawName = this.nameInput?.getDOMElement?.().value?.trim() ?? "";
    const character = createCharacter({
      name: rawName,
      rootCode: this.selectedRoot,
    });

    createCharacterAndSave(character);
    this.scene.start("WorldMapScene", { characterId: character.id });
  }
}
