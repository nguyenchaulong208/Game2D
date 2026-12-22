import Phaser from "phaser";
import { createWatercolorTexture } from "../watercolor.js";
import { addButton, addPanel, addText, COLORS } from "../lib/ui.js";
import { loadGameSave } from "../lib/save.js";
import { getRootName, levelLabel } from "../lib/characters.js";

export default class CharacterSelectScene extends Phaser.Scene {
  constructor() {
    super("CharacterSelectScene");
  }

  preload() {
    // Load UI assets
    this.load.image("avatar-male", "assets/ui/character/avatar-male.png");
  }

  create({ page = 0 } = {}) {
    createWatercolorTexture(this, "watercolor-bg");

    this.add
      .image(480, 300, "watercolor-bg")
      .setDisplaySize(960, 600);

    // Avatar icon
    this.add.image(480, 50, "avatar-male")
      .setOrigin(0.5)
      .setScale(0.4);

    addText(this, 480, 70, "CHỌN NHÂN VẬT", {
      fontSize: "40px",
      fontStyle: "bold",
    }).setOrigin(0.5);

    const save = loadGameSave();
    const pageSize = 3;
    const pageCount = Math.ceil(save.characters.length / pageSize);
    const characters = save.characters.slice(page * pageSize, (page + 1) * pageSize);

    if (characters.length === 0) {
      addText(
        this,
        480,
        250,
        "Chưa có nhân vật. Hãy tạo nhân vật đầu tiên.",
        {
          fontSize: "20px",
          color: COLORS.muted,
          wordWrap: { width: 700 },
        },
      ).setOrigin(0.5);
    } else {
      const startY = 150;
      const step = 120;

      characters.forEach((character, index) => {
        const y = startY + index * step;

        addPanel(this, 480, y, 820, 100);
        addText(
          this,
          95,
          y - 15,
          character.name,
          { fontSize: "24px", align: "left", color: COLORS.ink },
        );
        addText(
          this,
          95,
          y + 20,
          `${levelLabel(character)} · ${getRootName(character.rootCode)} · Ngộ tính ${character.talent}`,
          { fontSize: "15px", align: "left", color: COLORS.muted },
        );

        addButton(
          this,
          760,
          y,
          160,
          52,
          "Vào Game",
          () => this.scene.start("HomeScene", { characterId: character.id }),
          { fontSize: "18px" },
        );
      });
    }

    addButton(
      this,
      480,
      520,
      340,
      56,
      "Tạo Nhân Vật Mới",
      () => this.scene.start("CharacterCreateScene"),
      { fontSize: "20px" },
    );

    if (page > 0) {
      addButton(this, 160, 520, 112, 44, "Trang trước", () => {
        this.scene.restart({ page: page - 1 });
      }, { fontSize: "16px" });
    }

    if (page + 1 < pageCount) {
      addButton(this, 800, 520, 112, 44, "Trang sau", () => {
        this.scene.restart({ page: page + 1 });
      }, { fontSize: "16px" });
    }

    addButton(this, 90, 52, 120, 40, "Menu", () => {
      this.scene.start("MainMenuScene");
    }, { fontSize: "16px" });

    addText(
      this,
      480,
      565,
      "Dữ liệu lưu trên trình duyệt. Supabase sẽ nối ở bước online.",
      { fontSize: "13px", color: COLORS.muted },
    ).setOrigin(0.5);
  }
}
