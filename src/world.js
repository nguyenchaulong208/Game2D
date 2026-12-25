import Phaser from "phaser";

class WorldPreview extends Phaser.Scene {
  constructor() { super("WorldPreview"); }

  preload() {
    this.load.image("van-chau", "/assets/ui/world/van-chau.png");
    this.load.image("thanh-khe", "/assets/ui/world/thanh-khe.png");
    this.load.image("van-hac", "/assets/ui/world/van-hac.png");
    for (const appearance of ["male", "female"]) {
      this.load.image(`${appearance}-standing`, `/assets/ui/character/luyen-khi/standing-${appearance}.png`);
      this.load.spritesheet(`${appearance}-walk-right`, `/assets/ui/character/luyen-khi/${appearance}-walk-right.png`, {
        frameWidth: 320, frameHeight: 448,
      });
      this.load.spritesheet(`${appearance}-meditation`, `/assets/ui/character/luyen-khi/${appearance}-meditation.png`, {
        frameWidth: 320, frameHeight: 448,
      });
    }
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
    this.registry.get("onWorldReady")?.();
  }
}

class ThanhKhePreview extends Phaser.Scene {
  constructor() { super("ThanhKhePreview"); }

  create() {
    this.isMeditating = false;
    this.previewElapsed = 0;
    this.previewSeconds = 0;
    this.standing = null;
    this.meditation = null;
    const width = 960;
    const height = 600;
    this.add.rectangle(width / 2, height / 2, width, height, 0x112d29);
    if (!this.textures.exists("thanh-khe")) {
      this.add.text(width / 2, height / 2, "Không tải được cảnh Thanh Khê.", {
        fontFamily: "sans-serif", fontSize: "24px", color: "#fff0cf",
      }).setOrigin(.5);
      return;
    }
    const image = this.add.image(width / 2, height / 2, "thanh-khe");
    image.setScale(Math.min(width / image.width, height / image.height));
    const appearance = this.registry.get("appearance") === "female" ? "female" : "male";
    const standingKey = `${appearance}-standing`;
    const walkingKey = `${appearance}-walk-right`;
    const meditationKey = `${appearance}-meditation`;
    if (this.textures.exists(standingKey) && this.textures.exists(walkingKey)) {
      this.leftEdge = width / 2 - image.displayWidth / 2 + 22;
      this.rightEdge = width / 2 + image.displayWidth / 2 - 22;
      this.ground = height * .8;
      this.shadow = this.add.ellipse(width / 2, this.ground + 3, 50, 12, 0x11281f, .45);
      this.standing = this.add.image(width / 2, this.ground, standingKey)
        .setOrigin(.5, .98).setDisplaySize(74, 112);
      this.walking = this.add.sprite(width / 2, this.ground, walkingKey)
        .setOrigin(.5, .9375).setDisplaySize(80, 112).setVisible(false);
      this.aura = this.add.ellipse(width / 2, this.ground, 70, 16)
        .setStrokeStyle(2, 0xb6e5c6, .8).setVisible(false);
      if (this.textures.exists(meditationKey)) {
        this.meditation = this.add.sprite(width / 2, this.ground, meditationKey)
          .setOrigin(.5, .9375).setDisplaySize(80, 112).setVisible(false);
        this.meditationAnim = `${appearance}-meditation-animation`;
        if (!this.anims.exists(this.meditationAnim)) this.anims.create({
          key: this.meditationAnim, frames: this.anims.generateFrameNumbers(meditationKey, { start: 0, end: 47 }),
          frameRate: 12, repeat: -1,
        });
      }
      this.walkKey = `${appearance}-walk-animation`;
      if (!this.anims.exists(this.walkKey)) this.anims.create({
        key: this.walkKey, frames: this.anims.generateFrameNumbers(walkingKey, { start: 0, end: 3 }),
        frameRate: 6, repeat: -1,
      });
      this.input.on("pointerdown", pointer => {
        if (pointer.y >= height * .52 && pointer.y <= height * .92
          && pointer.x >= this.leftEdge && pointer.x <= this.rightEdge) this.moveTo(pointer.x);
      });
    }
    this.add.rectangle(width / 2, height / 2, width - 16, height - 16)
      .setStrokeStyle(2, 0xe6cc92, .65);
    this.pausePreview = () => this.stopMeditation("Mất focus hoặc ẩn tab");
    this.visibilityHandler = () => { if (document.hidden) this.pausePreview(); };
    window.addEventListener("blur", this.pausePreview);
    document.addEventListener("visibilitychange", this.visibilityHandler);
    this.events.once("shutdown", () => {
      window.removeEventListener("blur", this.pausePreview);
      document.removeEventListener("visibilitychange", this.visibilityHandler);
    });
  }

  moveBy(distance) {
    if (this.standing) this.moveTo(this.standing.x + distance);
  }

  moveTo(x) {
    if (!this.standing) return;
    this.stopMeditation();
    const target = Phaser.Math.Clamp(x, this.leftEdge, this.rightEdge);
    this.tweens.killTweensOf(this.standing);
    if (Math.abs(target - this.standing.x) < 1) {
      this.walking.stop().setVisible(false);
      this.standing.setVisible(true);
      return;
    }
    this.standing.setVisible(false);
    this.walking.setPosition(this.standing.x, this.ground).setFlipX(target < this.standing.x).setVisible(true).play(this.walkKey, true);
    this.tweens.add({
      targets: this.standing,
      x: target,
      duration: Math.max(100, Math.abs(target - this.standing.x) * 7),
      onUpdate: () => { this.walking.x = this.standing.x; this.shadow.x = this.standing.x; },
      onComplete: () => { this.walking.stop().setVisible(false); this.standing.setVisible(true); },
    });
  }

  startMeditation() {
    if (!this.standing || !this.meditation || document.hidden || !document.hasFocus()) return false;
    this.tweens.killTweensOf(this.standing);
    this.walking.stop().setVisible(false);
    this.standing.setVisible(false);
    this.shadow.x = this.standing.x;
    this.aura.setPosition(this.standing.x, this.ground).setVisible(true);
    this.meditation.setPosition(this.standing.x, this.ground).setVisible(true).play(this.meditationAnim, true);
    this.isMeditating = true;
    this.previewElapsed = 0;
    this.previewSeconds = 0;
    this.registry.get("onMeditationChange")?.(true, 0);
    return true;
  }

  update(_time, delta) {
    if (!this.isMeditating || document.hidden || !document.hasFocus()) return;
    this.previewElapsed += Math.min(delta, 250);
    const seconds = Math.floor(this.previewElapsed / 1000);
    if (seconds !== this.previewSeconds) {
      this.previewSeconds = seconds;
      this.registry.get("onMeditationChange")?.(true, seconds * 2);
    }
  }

  stopMeditation(reason = "") {
    if (!this.isMeditating) return;
    this.meditation.stop().setVisible(false);
    this.aura.setVisible(false);
    this.standing.setVisible(true);
    this.isMeditating = false;
    this.registry.get("onMeditationChange")?.(false, this.previewSeconds * 2, reason);
  }
}

class VanHacPreview extends Phaser.Scene {
  constructor() { super("VanHacPreview"); }

  create() {
    const width = 960, height = 600;
    this.add.rectangle(width / 2, height / 2, width, height, 0x112d29);
    if (!this.textures.exists("van-hac")) {
      this.add.text(width / 2, height / 2, "Không tải được cảnh Vân Hạc.", {
        fontFamily: "sans-serif", fontSize: "24px", color: "#fff0cf",
      }).setOrigin(.5);
      return;
    }
    const image = this.add.image(width / 2, height / 2, "van-hac");
    image.setScale(Math.min(width / image.width, height / image.height));
    this.add.rectangle(width / 2, height / 2, width - 16, height - 16)
      .setStrokeStyle(2, 0xe6cc92, .65);
  }
}

export function mountWorld(container, onReady, appearance, onMeditationChange) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: 960,
    height: 600,
    backgroundColor: "#112d29",
    scene: [WorldPreview, ThanhKhePreview, VanHacPreview],
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    callbacks: { preBoot: game => { game.registry.set("onWorldReady", onReady); game.registry.set("appearance", appearance); game.registry.set("onMeditationChange", onMeditationChange); } },
  });
}
