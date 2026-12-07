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

    this.load.image("game-background", "assets/pixel/world-map-background.png");
    this.load.image("world-map", "assets/pixel/world-map-background.png");
    this.load.image("cave-background", "assets/pixel/cave-background.png");
    this.load.image("disciple-male", "assets/pixel/disciple-male.png");
    this.load.image("disciple-female", "assets/pixel/disciple-female.png");
    this.load.image("disciple-male-meditating", "assets/pixel/disciple-male-meditating.png");
    this.load.image("disciple-female-meditating", "assets/pixel/disciple-female-meditating.png");
    this.load.spritesheet("disciple-male-walk", "assets/pixel/disciple-male-walk.png", { frameWidth: 270, frameHeight: 360 });
    this.load.spritesheet("disciple-female-walk", "assets/pixel/disciple-female-walk.png", { frameWidth: 270, frameHeight: 360 });
  }

  create() {
    createWatercolorTexture(this, "watercolor-bg");
    const entry = this.registry.get("entry");
    this.scene.start(entry.startScene ?? "WorldMapScene", { characterId: entry.characterId });
  }
}
