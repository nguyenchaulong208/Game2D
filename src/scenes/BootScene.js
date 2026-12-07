import Phaser from "phaser";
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
    this.load.image("disciple-male", "assets/xianxia/disciple-male.png");
    this.load.image("disciple-female", "assets/xianxia/disciple-female.png");
    this.load.image("disciple-male-meditating", "assets/xianxia/disciple-male-meditating.png");
    this.load.image("disciple-female-meditating", "assets/xianxia/disciple-female-meditating.png");
  }

  create() {
    createWatercolorTexture(this, "watercolor-bg");
    const entry = this.registry.get("entry");
    this.scene.start(entry.startScene ?? "WorldMapScene", { characterId: entry.characterId });
  }
}
