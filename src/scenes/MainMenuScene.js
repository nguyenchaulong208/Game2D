import Phaser from "phaser";
import { createWatercolorTexture } from "../watercolor.js";
import { addButton } from "../lib/ui.js";

export default class MainMenuScene extends Phaser.Scene {
  constructor() {
    super("MainMenuScene");
  }

  create() {
    createWatercolorTexture(this, "watercolor-bg");

    this.add
      .image(480, 300, "game-background")
      .setDisplaySize(960, 600);

    this.add
      .image(480, 300, "watercolor-bg")
      .setDisplaySize(960, 600)
      .setAlpha(0.18);

    this.add.rectangle(480, 300, 500, 310, 0x152822, 0.88)
      .setStrokeStyle(1, 0xc7aa72);

    this.add
      .text(480, 222, "TIÊN ĐẠO", {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: "64px",
        color: "#fff2d6",
        fontStyle: "bold",
        align: "center",
      })
      .setOrigin(0.5);

    this.add
      .text(480, 286, "Webgame tu tiên 2D", {
        fontFamily: "Georgia, serif",
        fontSize: "22px",
        color: "#e6d9bb",
        align: "center",
      })
      .setOrigin(0.5);

    addButton(this, 480, 375, 300, 60, "Chọn Nhân Vật", () => {
      this.scene.start("CharacterSelectScene");
    }, { fontSize: "24px" });
  }
}
