import { createWatercolorTexture } from "../watercolor.js";

export default class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    this.load.on("loaderror", (file) => {
      console.error(`Failed to load asset: ${file.key}`, file.src);
    });

    this.load.image("game-background", "assets/xianxia/world-map-background.png");
    this.load.image("world-map", "assets/xianxia/world-map-background.png");
    this.load.image("cave-background", "assets/xianxia/cave-background.png");
  }

  create() {
    createWatercolorTexture(this, "watercolor-bg");
    const entry = this.registry.get("entry");
    this.scene.start("WorldMapScene", { characterId: entry.characterId });
  }
}
