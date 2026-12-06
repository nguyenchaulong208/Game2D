import { createWatercolorTexture } from "../watercolor.js";
import { addButton, addText, COLORS } from "../lib/ui.js";
import { getActiveCharacter, loadGameSave, persistGameSave } from "../lib/save.js";
import { getRootName, levelLabel, getLevelCount, gainCultivation } from "../lib/characters.js";

export default class GameScene extends Phaser.Scene {
  constructor() {
    super("GameScene");
  }

  init(data) {
    this.characterId = data?.characterId ?? null;
    this.statusMessage = data?.message ?? "";
  }

  create() {
    const background = this.add.image(480, 300, "game-background");
    const scale = 960 / 1920;
    background.setScale(scale);
    background.setY(300 - (1080 * scale) / 2);

    this.add
      .sprite(205, 400, "player-sprite", 0)
      .setScale(1.5)
      .setAlpha(0.95);

    const save = loadGameSave();
    const selected = this.characterId
      ? save.characters.find((character) => character.id === this.characterId)
      : null;
    const character = selected ?? getActiveCharacter(save);

    if (!character) {
      this.scene.start("CharacterSelectScene");
      return;
    }

    this.character = character;
    this.save = save;
    this.statusText = addText(this, 480, 470, this.statusMessage, {
      fontSize: "16px",
      color: COLORS.ink,
    });

    addButton(
      this,
      330,
      420,
      240,
      60,
      "Tu Trì",
      () => this.tuTri(),
      { fontSize: "22px" },
    );

    addButton(
      this,
      630,
      420,
      240,
      60,
      "Về Chính",
      () => this.scene.start("WorldMapScene"),
      { fill: 0x8a7359, hoverFill: 0x6f5b46, textColor: "#3d3126", fontSize: "22px" },
    );

    addText(
      this,
      480,
      510,
      "Tu Trì tăng tu vi ngay lập tức (demo hệ thống nhân vật).",
      { fontSize: "14px", color: COLORS.muted },
    );
  }

  tuTri() {
    const previousLevel = this.character.levelIndex;
    const updated = gainCultivation(this.character, 100);
    this.character = updated;

    const index = this.save.characters.findIndex((item) => item.id === updated.id);
    if (index >= 0) {
      this.save.characters[index] = updated;
    }

    persistGameSave(this.save);

    const maxed = updated.levelIndex >= getLevelCount(updated);
    const message = updated.levelIndex > previousLevel
      ? `Lên bậc ${updated.levelIndex}/${getLevelCount(updated)}`
      : maxed
        ? "Đã đạt bậc cuối"
        : "Tu vi +100";

    this.scene.restart({ characterId: updated.id, message });
  }
}