import { createWatercolorTexture } from "../watercolor.js";
import { addText, COLORS, FONT } from "../lib/ui.js";
import { getActiveCharacter, loadGameSave } from "../lib/save.js";
import { getRootName, levelLabel } from "../lib/characters.js";

const LOCATIONS = [
  { x: 480, y: 270, label: "Tông Môn", message: "Tông Môn — nơi nhận nhiệm vụ và gia nhập môn phái" },
  { x: 260, y: 230, label: "Động Phủ", message: "Động Phủ — khu vực tu luyện cá nhân" },
  { x: 700, y: 190, label: "Bí Cảnh", message: "Bí Cảnh — khám phá và nhận kỳ ngộ" },
  { x: 710, y: 400, label: "Pháp Trận", message: "Pháp Trận — tính năng đang phát triển" },
  { x: 820, y: 430, label: "Linh Phủ", message: "Linh Phủ — nơi mua bán và đổi linh thạch" },
];

const NAV_ITEMS = [
  { icon: "🧙", label: "Nhân Vật", message: "Thông tin nhân vật" },
  { icon: "☯", label: "Tu Luyện", message: "Tu luyện: đang tích lũy tu vi" },
  { icon: "📜", label: "Công Pháp", message: "Công pháp" },
  { icon: "🎒", label: "Túi Đồ", message: "Túi đồ" },
  { icon: "🏯", label: "Tiên Minh", message: "Tiên minh" },
  { icon: "•••", label: "Thêm", message: "Các chức năng khác" },
];

export default class WorldMapScene extends Phaser.Scene {
  constructor() {
    super("WorldMapScene");
  }

  init(data) {
    this.characterId = data?.characterId ?? null;
    this.statusMessage = data?.message ?? "";
  }

  create() {
    const background = this.add.image(480, 300, "world-map");
    const scale = 960 / 1672;
    background.setScale(scale);
    background.setY(300 - (941 * scale) / 2);

    const world = this.add.rectangle(480, 300, 960, 600, 0x17211f, 0.9).setStrokeStyle(0);

    const top = this.add.rectangle(480, 16, 926, 104, 0x1c2726, 0.82).setStrokeStyle(1, 0xa3b5b1, 0.5);

    const profile = this.add.rectangle(48, 16, 210, 86, 0x1c2726, 0.82).setStrokeStyle(1, 0xa3b5b1, 0.5);

    const avatar = this.add.circle(52, 58, 24, 0x667b76).setStrokeStyle(2, 0xb89554);
    this.add.text(52, 58, "☯", {
      fontFamily: FONT,
      fontSize: "24px",
      color: "#f4ead4",
    }).setOrigin(0.5);

    addText(this, 84, 38, character.name, {
      fontSize: "18px",
      color: "#f4ead4",
      align: "left",
    });
    addText(this, 84, 60, levelLabel(character), {
      fontSize: "12px",
      color: "#d5c9ac",
      align: "left",
    });
    addText(this, 84, 78, `⚔ Lực chiến: ${this.power.toLocaleString("vi-VN")}`, {
      fontSize: "12px",
      color: "#e2bd72",
      align: "left",
    });

    const resources = this.add.rectangle(300, 16, 412, 56, 0x1c2726, 0.82).setStrokeStyle(1, 0xa3b5b1, 0.5);
    addText(this, 312, 44, `💎 ${"12.500".toLocaleString("vi-VN")}`, { fontSize: "14px", color: "#f2d99d", align: "left" });
    addText(this, 430, 44, `🪙 ${"2.450".toLocaleString("vi-VN")}`, { fontSize: "14px", color: "#f2d99d", align: "left" });
    addText(this, 540, 44, `☯ ${"85/120".toLocaleString("vi-VN")}`, { fontSize: "14px", color: "#f2d99d", align: "left" });

    const quick = this.add.rectangle(680, 16, 256, 56, 0x1c2726, 0.82).setStrokeStyle(1, 0xa3b5b1, 0.5);
    const quickItems = [
      { x: 717, label: "🎁 Phúc lợi", message: "Phúc lợi đang được phát triển" },
      { x: 777, label: "🪙 Nạp đầu", message: "Nạp đầu đang được phát triển" },
      { x: 837, label: "📜 Sự kiện", message: "Sự kiện đang được phát triển" },
      { x: 897, label: "⚙ Cài đặt" },
    ];

    quickItems.forEach((item) => {
      const rect = this.add
        .rectangle(item.x, 44, 54, 44, 0x000000, 0)
        .setInteractive({ useHandCursor: true });

      this.add.text(item.x, 44, item.label, {
        fontFamily: FONT,
        fontSize: "12px",
        color: "#f4ead4",
        align: "center",
      }).setOrigin(0.5);

      rect.on("pointerdown", () => this.toast(item.message));
    });

    const quests = this.add.rectangle(16, 108, 250, 210, 0x1c2726, 0.82).setStrokeStyle(1, 0xa3b5b1, 0.5);
    addText(this, 36, 130, "☷ Nhiệm vụ", { fontSize: "17px", color: "#f3dfb5", align: "left" });

    addText(this, 36, 165, "[Chính] Tu luyện tăng cường", { fontSize: "12px", color: "#d8c17f", align: "left" });
    addText(this, 36, 185, "Đột phá đến Luyện Khí · Tầng 4", { fontSize: "11px", color: "#d5c9ac", align: "left" });
    addText(this, 36, 203, "Tiến độ: 0/1", { fontSize: "11px", color: "#a9d9b8", align: "left" });

    addText(this, 36, 240, "[Ngày] Thưởng tu luyện", { fontSize: "12px", color: "#d8c17f", align: "left" });
    addText(this, 36, 260, "Tích lũy tu vi 8 giờ", { fontSize: "11px", color: "#d5c9ac", align: "left" });
    addText(this, 36, 278, "Tiến độ: 6/8 giờ", { fontSize: "11px", color: "#a9d9b8", align: "left" });

    const mapPoints = this.add.rectangle(480, 280, 820, 160, 0x1c2726, 0.82).setStrokeStyle(1, 0xa3b5b1, 0.5);
    const mapPointsY = 280;
    const mapPointsX = 480;
    const mapPointsScale = 1;

    const locationPositions = [
      { x: 480, y: 270, label: "Tông Môn", message: "Tông Môn — nơi nhận nhiệm vụ và gia nhập môn phái" },
      { x: 260, y: 230, label: "Động Phủ", message: "Động Phủ — khu vực tu luyện cá nhân" },
      { x: 700, y: 190, label: "Bí Cảnh", message: "Bí Cảnh — khám phá và nhận kỳ ngộ" },
      { x: 710, y: 400, label: "Pháp Trận", message: "Pháp Trận — tính năng đang được phát triển" },
      { x: 820, y: 430, label: "Linh Phủ", message: "Linh Phủ — nơi mua bán và đổi linh thạch" },
    ];

    locationPositions.forEach((location) => {
      const banner = this.add
        .rectangle(location.x, location.y, 20, 78, 0x17211f, 0.92)
        .setStrokeStyle(1, 0xa3b5b1, 0.7)
        .setInteractive({ useHandCursor: true });

      this.add
        .text(location.x, location.y, location.label, {
          fontFamily: FONT,
          fontSize: "10px",
          color: "#f4ead4",
          align: "center",
        })
        .setOrigin(0.5)
        .setRotation(Math.PI / 2);

      banner.on("pointerdown", () => this.toast(location.message));
    });

    const nav = this.add.rectangle(80, 512, 620, 80, 0x1c2726, 0.82).setStrokeStyle(1, 0xa3b5b1, 0.5);
    const navY = 512;

    NAV_ITEMS.forEach((item, index) => {
      const x = 145 + index * 100;
      const rect = this.add.rectangle(x, navY, 88, 58, 0x000000, 0).setInteractive({ useHandCursor: true });

      this.add.text(x, navY - 12, item.icon, {
        fontFamily: FONT,
        fontSize: "18px",
        color: "#e2bd72",
        align: "center",
      }).setOrigin(0.5);

      this.add.text(x, navY + 12, item.label, {
        fontFamily: FONT,
        fontSize: "11px",
        color: "#f4ead4",
        align: "center",
      }).setOrigin(0.5);

      rect.on("pointerdown", () => {
        if (item.label === "Nhân Vật") {
          this.scene.start("CharacterSelectScene", { characterId: this.character.id });
          return;
        }
        this.toast(item.message);
      });
    });

    const cultivate = this.add
      .circle(850, 540, 48, 0xb89554)
      .setStrokeStyle(3, 0xf4ead4, 0.9)
      .setInteractive({ useHandCursor: true });

    this.add.circle(850, 540, 38, 0x1c2726);
    this.add.circle(850, 528, 7, 0xf4ead4);
    this.add.rectangle(850, 546, 22, 26, 0xf4ead4);

    this.add.text(775, 540, "☯\nBắt Đầu\nTu Luyện", {
      fontFamily: FONT,
      fontSize: "12px",
      color: "#e2bd72",
      align: "right",
      lineSpacing: 2,
    }).setOrigin(1, 0.5);

    cultivate.on("pointerdown", () => this.cultivate());
  }

  drawTopBar(character) {}

  drawQuestPanel() {}

  drawLocations() {}

  drawBottomNav() {}

  drawCultivateCta() {}

  cultivate() {
    this.cultivation += 10;
    this.power += 10;
    this.statusText.setText("Tu luyện thành công! +10 tu vi (demo)");
    this.statusText.setAlpha(1);

    this.tweens.add({
      targets: this.statusText,
      alpha: 0,
      delay: 1800,
      duration: 300,
      onComplete: () => {
        this.statusText.setText("");
        this.statusText.setAlpha(0);
      },
    });
  }

  toast(message) {
    this.statusText.setText(`[Thông Báo] ${message}`);
    this.statusText.setAlpha(1);

    if (this.toastTimer) {
      this.tweens.killTweensOf(this.statusText);
    }

    this.toastTimer = this.tweens.add({
      targets: this.statusText,
      alpha: 0,
      delay: 1800,
      duration: 300,
      onComplete: () => {
        this.statusText.setText("");
        this.statusText.setAlpha(0);
      },
    });
  }
}