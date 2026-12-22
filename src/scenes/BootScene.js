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

    // UI assets (from D:/OneDrive/LONG/Working/Coding/Game/2D/Assets/UI)
    this.load.image("jade-lake", "assets/ui/home/jade-lake.png");
    this.load.image("avatar-male", "assets/ui/character/avatar-male.png");
    this.load.image("meditation-male", "assets/ui/character/meditation-male.png");
    this.load.image("van-chau", "assets/ui/world/van-chau.png");
    this.load.image("bag-icon", "assets/ui/shared/icons/bag.svg");
    this.load.image("lock-icon", "assets/ui/shared/icons/lock.svg");
    this.load.image("lotus-icon", "assets/ui/shared/icons/lotus.svg");
    this.load.image("map-icon", "assets/ui/shared/icons/map.svg");
    this.load.image("profile-icon", "assets/ui/shared/icons/profile.svg");
    this.load.image("quest-icon", "assets/ui/shared/icons/quest.svg");
    this.load.image("hud-style", "assets/ui/shared/hud.css");

    // Legacy pixel assets (fallback)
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
    this.scene.start(entry.startScene ?? "HomeScene", { characterId: entry.characterId });
  }
}
