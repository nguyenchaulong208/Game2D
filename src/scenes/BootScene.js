import { createWatercolorTexture } from "../watercolor.js";

export default class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  create() {
    createWatercolorTexture(this, "watercolor-bg");
    this.scene.start("MainMenuScene");
  }
}