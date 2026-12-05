import { createWatercolorTexture } from "../watercolor.js";

export default class MainMenuScene extends Phaser.Scene {
  constructor() {
    super("MainMenuScene");
  }

  create() {
    createWatercolorTexture(this, "watercolor-bg");

    this.add
      .image(480, 300, "watercolor-bg")
      .setDisplaySize(960, 600);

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

    const buttonX = 480;
    const buttonY = 408;
    const buttonWidth = 260;
    const buttonHeight = 64;

    const button = this.add
      .rectangle(buttonX, buttonY, buttonWidth, buttonHeight, 0x6f5b46)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(buttonX, buttonY, "Vào Bí Cảnh", {
        fontFamily: "Georgia, serif",
        fontSize: "24px",
        color: "#f7efe2",
        align: "center",
      })
      .setOrigin(0.5);

    button.on("pointerover", () => button.setFillStyle(0x8a7359));
    button.on("pointerout", () => button.setFillStyle(0x6f5b46));
    button.on("pointerdown", () => this.scene.start("GameScene"));

    this.add
      .text(
        480,
        520,
        "MVP: nhấp vào nút để bắt đầu",
        {
          fontFamily: "Georgia, serif",
          fontSize: "16px",
          color: "#6f5f4d",
          align: "center",
        },
      )
      .setOrigin(0.5);
  }
}