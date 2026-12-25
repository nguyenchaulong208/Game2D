import Phaser from "phaser";

class WorldPreview extends Phaser.Scene {
  constructor() { super("WorldPreview"); }

  preload() {
    this.load.image("van-chau", "/assets/ui/world/van-chau.png");
  }

  create() {
    const width = 960;
    const height = 600;
    if (!this.textures.exists("van-chau")) {
      this.add.text(width / 2, height / 2, "Không tải được bản đồ.", {
        fontFamily: "sans-serif", fontSize: "24px", color: "#fff0cf",
      }).setOrigin(.5);
      return;
    }
    const image = this.add.image(width / 2, height / 2, "van-chau");
    const scale = Math.max(width / image.width, height / image.height);
    image.setScale(scale);
    this.add.rectangle(width / 2, height / 2, width, height, 0x072321, .16);
    this.add.rectangle(width / 2, height / 2, width - 16, height - 16)
      .setStrokeStyle(2, 0xe6cc92, .65);
  }
}

export function mountWorld(container) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: 960,
    height: 600,
    backgroundColor: "#112d29",
    scene: [WorldPreview],
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  });
}
