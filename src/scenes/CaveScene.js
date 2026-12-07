import { addButton, addText } from "../lib/ui.js";
import { gainCultivation, levelLabel } from "../lib/characters.js";
import { getActiveCharacter, loadGameSave, persistGameSave } from "../lib/save.js";

// The character is a temporary stand-in until directional sprites are available.
export default class CaveScene extends Phaser.Scene {
  constructor() { super("CaveScene"); }

  create(data) {
    const save = loadGameSave();
    this.character = save.characters.find((item) => item.id === data?.characterId) ?? getActiveCharacter(save);
    if (!this.character) { this.registry.get("entry").onBack(); return; }
    this.activity = this.character.mapActivity?.locationId === "cave" ? this.character.mapActivity : null;
    this.elapsed = 0;
    this.skipFrame = true;
    this.modal = null;
    const { width: w, height: h } = this.scale.gameSize;
    const portrait = w < h;
    const source = this.textures.get("cave-background").getSourceImage();
    const artHeight = w * source.height / source.width;
    const artTop = portrait ? Math.round(h * 0.29) : Math.round((h - artHeight) / 2);
    const point = (x, y) => ({ x: x * w, y: artTop + y * artHeight });
    this.bounds = { left: 22, right: w - 22, top: point(0, 0.60).y, bottom: point(0, 0.91).y };
    this.add.rectangle(w / 2, h / 2, w, h, 0x263b35);
    this.add.image(0, artTop, "cave-background").setOrigin(0).setDisplaySize(w, artHeight);
    this.add.rectangle(w / 2, artTop + artHeight / 2, w - 2, artHeight - 2)
      .setStrokeStyle(1, 0xd4c297, 0.8);

    this.add.rectangle(w / 2, 34, w, 68, 0x142320, 0.92);
    this.text(w / 2, 17, "ĐỘNG PHỦ VÔ DANH", "20px").setOrigin(0.5);
    this.profile = this.text(w / 2, 45, "", portrait ? "13px" : "15px").setOrigin(0.5);
    this.text(w / 2, h - 20, "Chạm vào mặt đất để di chuyển · Chạm vật thể để tương tác", portrait ? "12px" : "14px").setOrigin(0.5);
    this.status = this.text(w / 2, 88, "", "15px").setOrigin(0.5);

    const door = point(0.15, 0.45), cabinet = point(0.89, 0.42), cushion = point(0.55, 0.57);
    this.label(door.x, door.y, "Cửa động");
    this.label(cabinet.x, cabinet.y, "Tủ đồ");
    this.label(cushion.x, cushion.y, "Bồ đoàn");
    const initial = point(0.4, 0.74);
    this.player = this.add.container(initial.x, initial.y).setDepth(3).setScale(portrait ? 0.7 : 1);
    const figure = this.add.graphics();
    const female = this.character.appearance === "female";
    figure.fillStyle(0x152520).fillEllipse(0, 21, 35, 10);
    figure.fillStyle(female ? 0xb8b2c6 : 0xc4d2c5).fillTriangle(0, -20, -18, 20, 18, 20);
    figure.fillStyle(0xe5c8a9).fillCircle(0, -27, 9);
    figure.fillStyle(0x27302d).fillEllipse(0, -34, 19, 12);
    if (female) figure.fillStyle(0x27302d).fillEllipse(-8, -20, 7, 25);
    this.player.add(figure);
    this.playerName = this.text(0, -53, this.character.name, "13px").setOrigin(0.5);
    this.player.add(this.playerName);

    this.input.on("pointerdown", (pointer, objects) => {
      if (this.modal || objects.length || pointer.y < this.bounds.top || pointer.y > this.bounds.bottom) return;
      this.walkTo(pointer.x, pointer.y);
    });
    this.hotspot(door.x, door.y, w * 0.22, artHeight * 0.42, door.x, point(0, 0.67).y, () => this.leave());
    this.hotspot(cabinet.x, cabinet.y, w * 0.2, artHeight * 0.4, cabinet.x, point(0, 0.67).y, () => this.showDialog("Tủ đồ", "Túi vật phẩm đang được phát triển.", null));
    this.hotspot(cushion.x, cushion.y, w * 0.17, artHeight * 0.15, cushion.x, point(0, 0.68).y, () => this.openMeditation());
    this.visibilityHandler = () => { this.skipFrame = true; };
    document.addEventListener("visibilitychange", this.visibilityHandler);
    this.events.once("shutdown", () => document.removeEventListener("visibilitychange", this.visibilityHandler));
    this.refresh();
  }

  text(x, y, value, fontSize = "16px") {
    return addText(this, x, y, value, { fontSize, color: "#f4ead4" });
  }
  label(x, y, value) {
    const plate = this.add.rectangle(x, y - 18, Math.max(64, value.length * 10), 22, 0x203b31, 0.88).setStrokeStyle(1, 0xd9c292, 0.85);
    this.text(x, y - 18, value, "12px").setOrigin(0.5);
    return plate;
  }

  hotspot(x, y, width, height, targetX, targetY, action) {
    this.add.zone(x, y, width, height).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
      if (!this.modal) this.walkTo(targetX, targetY, action);
    });
  }

  walkTo(x, y, action) {
    this.tweens.killTweensOf(this.player);
    x = Phaser.Math.Clamp(x, this.bounds.left, this.bounds.right);
    y = Phaser.Math.Clamp(y, this.bounds.top, this.bounds.bottom);
    const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y);
    this.tweens.add({ targets: this.player, x, y, duration: Math.max(100, distance * 5), onComplete: () => action?.() });
  }

  openMeditation() {
    const text = this.activity
      ? `Đang bế quan · còn ${this.activity.remaining} giây.\nTiến trình tiếp tục khi bạn ở trong game.`
      : this.character.mapActivity
        ? "Bạn đang thực hiện một hoạt động khác. Hãy trở lại bản đồ để hoàn tất."
        : "Tĩnh tâm hấp thu linh khí.\nBế quan 10 giây để nhận 100 tu vi.";
    this.showDialog("Bồ đoàn · Bế quan", text, this.activity || this.character.mapActivity ? null : () => {
      this.activity = { locationId: "cave", remaining: 10 };
      this.elapsed = 0;
      this.commit({ ...this.character, mapActivity: this.activity });
      this.closeDialog();
      this.refresh();
    });
  }

  showDialog(title, body, confirm) {
    const { width: w, height: h } = this.scale.gameSize;
    const panelWidth = Math.min(w - 36, 470);
    this.modal = this.add.container(0, 0).setDepth(20);
    const shade = this.add.rectangle(w / 2, h / 2, w, h, 0x071310, 0.75).setInteractive();
    const panel = this.add.rectangle(w / 2, h / 2, panelWidth, 230, 0xf1e5cb).setStrokeStyle(3, 0xa78a55);
    const inner = this.add.rectangle(w / 2, h / 2, panelWidth - 12, 218).setStrokeStyle(1, 0xc8af7b);
    const heading = addText(this, w / 2, h / 2 - 80, title, { fontSize: "21px", color: "#3f513f" }).setOrigin(0.5);
    const content = addText(this, w / 2, h / 2 - 25, body, { fontSize: "15px", color: "#655b49" }).setOrigin(0.5).setWordWrapWidth(panelWidth - 36);
    this.modal.add([shade, panel, inner, heading, content]);
    const close = addButton(this, w / 2 + (confirm ? 75 : 0), h / 2 + 70, 130, 40, "Đóng", () => this.closeDialog(), { fontSize: "16px", fill: 0x82735b });
    this.modal.add([close, this.children.list[this.children.list.length - 1]]);
    if (confirm) {
      const button = addButton(this, w / 2 - 75, h / 2 + 70, 130, 40, "Bắt đầu", confirm, { fontSize: "16px", fill: 0x57795f });
      this.modal.add([button, this.children.list[this.children.list.length - 1]]);
    }
  }
  closeDialog() { this.modal?.destroy(true); this.modal = null; }
  leave() { this.scene.start("WorldMapScene", { characterId: this.character.id }); }

  refresh() {
    this.profile.setText(`${this.character.name} · ${levelLabel(this.character)} · Tu vi ${this.character.cultivation}`);
    this.status.setText(this.activity ? `Bế quan · còn ${this.activity.remaining} giây` : (this.character.mapJournal ?? ""));
  }
  update(_time, delta) {
    if (!this.character || document.hidden) return;
    if (this.skipFrame) { this.skipFrame = false; return; }
    this.elapsed += delta;
    if (this.elapsed < 1000) return;
    this.elapsed -= 1000;
    let character = { ...this.character, worldSeconds: (this.character.worldSeconds ?? 0) + 1 };
    if (this.activity) {
      const remaining = this.activity.remaining - 1;
      this.activity = remaining > 0 ? { ...this.activity, remaining } : null;
      character.mapActivity = this.activity;
      if (!this.activity) {
        character = gainCultivation(character, 100);
        character.mapJournal = `Bế quan hoàn tất · +100 tu vi${character.levelUp ? ` · Lên bậc ${character.levelIndex}` : ""}`;
      }
    }
    this.commit(character);
    this.refresh();
  }
  commit(character) {
    const save = loadGameSave();
    const index = save.characters.findIndex((item) => item.id === character.id);
    if (index < 0) return;
    save.characters[index] = character;
    save.activeCharacterId = character.id;
    persistGameSave(save);
    this.character = character;
  }
}
