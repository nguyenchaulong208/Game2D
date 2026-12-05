import { createWatercolorTexture } from "../watercolor.js";
import { addButton, addText } from "../lib/ui.js";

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

    this.add
      .image(760, 300, "start-screen")
      .setDisplaySize(250, 383);

    this.add
      .text(480, 160, "TIÊN HIỆP", {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: "64px",
        color: "#3d3126",
        fontStyle: "bold",
        align: "center",
      })
      .setOrigin(0.5);

    this.add
      .text(480, 224, "2D · Phong cách thủy mặc", {
        fontFamily: "Georgia, serif",
        fontSize: "22px",
        color: "#5d4f3f",
        align: "center",
      })
      .setOrigin(0.5);

    addButton(this, 480, 408, 300, 64, "Chọn Nhân Vật", () => {
      this.scene.start("CharacterSelectScene");
    }, { fontSize: "24px" });

    addText(
      this,
      480,
      520,
      "Chọn hoặc tạo nhân vật để bắt đầu",
      {
        fontSize: "16px",
        color: "#6f5f4d",
      },
    );
  }
}