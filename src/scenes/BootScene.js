import { createWatercolorTexture } from "../watercolor.js";

export default class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    this.load.on("loaderror", (file) => {
      console.error(`Failed to load asset: ${file.key}`, file.src);
    });

    this.load.image("game-background", "assets/fly-to-freedom/Background/background_00.png");
    this.load.image("start-screen", "assets/fly-to-freedom/Background/startscreen.png");
    this.load.spritesheet("player-sprite", "assets/fly-to-freedom/Duck/player1-sprite.png", {
      frameWidth: 128,
      frameHeight: 128,
    });
    this.load.image("world-map", "assets/xianxia/world-map-background.png");
  }

  create() {
    createWatercolorTexture(this, "watercolor-bg");
    this.scene.start("MainMenuScene");
  }
}