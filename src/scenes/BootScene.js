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
    this.load.image("cave-background", "assets/pixel/generated/cave-background.png");
    this.load.image("disciple-male", "assets/pixel/generated/disciple-male.png");
    this.load.image("disciple-female", "assets/pixel/generated/disciple-female.png");
    this.load.image("disciple-male-meditating", "assets/pixel/generated/disciple-male-meditating.png");
    this.load.image("disciple-female-meditating", "assets/pixel/generated/disciple-female-meditating.png");
    this.load.spritesheet("disciple-male-walk", "assets/pixel/generated/disciple-male-walk.png", { frameWidth: 270, frameHeight: 360 });
    this.load.spritesheet("disciple-female-walk", "assets/pixel/generated/disciple-female-walk.png", { frameWidth: 270, frameHeight: 360 });
    this.load.image("item-linh-thao", "assets/pixel/items/linh-thao.png");
    this.load.spritesheet("item-atlas", "assets/pixel/items/item-atlas.png", { frameWidth: 128, frameHeight: 128 });
    this.load.image("item-bua-ho-bao", "assets/pixel/items/bua-ho-bao.png");
  }

  create() {
    const icon = this.make.graphics({ x: 0, y: 0, add: false });
    icon.fillStyle(0x8da89b).fillRoundedRect(8, 8, 48, 48, 8);
    icon.lineStyle(4, 0xe8d4a1).strokeRoundedRect(8, 8, 48, 48, 8);
    icon.generateTexture("item-unknown", 64, 64);
    icon.destroy();
    createWatercolorTexture(this, "watercolor-bg");
    const entry = this.registry.get("entry");
    this.scene.start(entry.startScene ?? "WorldMapScene", { characterId: entry.characterId });
  }
}
