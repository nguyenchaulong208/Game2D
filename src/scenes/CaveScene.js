import Phaser from "phaser";
import { addButton, addText } from "../lib/ui.js";
import { loadGameSave, persistGameSave } from "../lib/save.js";
import { breakthrough, completeCaveMeditation, getCultivationThreshold, levelLabel } from "../lib/characters.js";

const DURATION = 10;

export default class CaveScene extends Phaser.Scene {
  constructor() { super("CaveScene"); }

  create(data) {
    const save = loadGameSave();
    this.character = save.characters.find(item => item.id === data.characterId);
    if (!this.character) { this.registry.get("entry").onBack(); return; }
    this.saving = false;
    this.elapsed = 0;
    this.skipFrame = true;
    this.activity = this.character.mapActivity?.locationId === "cave"
      ? this.character.mapActivity : null;
    const { width, height } = this.scale.gameSize;
    const portrait = width < height;
    this.add.rectangle(width / 2, height / 2, width, height, 0x0d201a);
    const sceneWidth = Math.min(width, (height - 175) * 1672 / 941);
    const displayedHeight = sceneWidth * 941 / 1672;
    const left = (width - sceneWidth) / 2;
    const top = portrait ? Math.max(150, (height - displayedHeight) / 2 - 25) : 70;
    const image = this.add.image(width / 2, top + displayedHeight / 2, "cave-background");
    image.setDisplaySize(sceneWidth, displayedHeight);
    this.groundY = top + displayedHeight * .82;
    this.left = left + 22;
    this.right = left + sceneWidth - 22;
    this.add.ellipse(left + sceneWidth * .23, this.groundY + 4, 50, 12, 0x17271d, .4);
    const appearance = this.character.appearance === "female" ? "disciple-female" : "disciple-male";
    this.player = this.add.image(left + sceneWidth * .23, this.groundY, appearance).setOrigin(.5, .95);
    this.player.setDisplaySize(portrait ? 65 : 105, portrait ? 105 : 175);
    this.add.rectangle(width / 2, 35, width, 70, 0x10231c, .97);
    addText(this, 18, 10, this.character.name, { fontSize: portrait ? "17px" : "20px", color: "#f4e2ba" });
    this.realmText = addText(this, 18, 37, "", { fontSize: "13px", color: "#cdbd98" });
    addButton(this, width - 70, 35, 120, 42, "Bản đồ", () => this.leave(), { fontSize: "16px" });
    this.hint = addText(this, width / 2, top + displayedHeight + 24, "Chạm để di chuyển · Chạm vật thể để tương tác", {
      fontSize: portrait ? "13px" : "15px", color: "#e4d8b8", wordWrap: { width: width - 30 }, align: "center",
    }).setOrigin(.5, 0);
    this.message = addText(this, width / 2, top + displayedHeight + (portrait ? 65 : 50), "", {
      fontSize: portrait ? "15px" : "16px", color: "#f5dda6", wordWrap: { width: width - 36 }, align: "center",
    }).setOrigin(.5, 0);
    this.createHotspot(left + sceneWidth * .15, top + displayedHeight * .55, "Cửa động", () => this.leave());
    this.createHotspot(left + sceneWidth * .55, top + displayedHeight * .55, "Bồ đoàn", () => this.meditate());
    this.createHotspot(left + sceneWidth * .87, top + displayedHeight * .46, "Tủ đồ", () => {
      this.showInventory();
    });
    this.createHotspot(left + sceneWidth * .72, top + displayedHeight * .68, "Đột phá", () => this.showBreakthrough());
    this.input.on("pointerdown", pointer => {
      if (!this.dialog && pointer.y >= top && pointer.y <= top + displayedHeight && !this.activity) this.walkTo(pointer.x);
    });
    this.visibilityHandler = () => { this.skipFrame = true; };
    document.addEventListener("visibilitychange", this.visibilityHandler);
    this.events.once("shutdown", () => document.removeEventListener("visibilitychange", this.visibilityHandler));
    this.refresh();
  }

  createHotspot(x, y, label, action) {
    const marker = this.add.container(x, y);
    const background = this.add.rectangle(0, 0, 84, 32, 0x18392d, .94).setStrokeStyle(1, 0xd5bd83);
    const text = addText(this, 0, 0, label, { fontSize: "13px", color: "#fff1d0" }).setOrigin(.5);
    marker.add([background, text]).setSize(96, 44).setInteractive({ useHandCursor: true });
    marker.on("pointerdown", (_pointer, _x, _y, event) => {
      event.stopPropagation();
      if (this.dialog || (this.activity && label !== "Cửa động")) return;
      this.walkTo(x, action);
    });
  }

  walkTo(x, action) {
    if (this.saving) return;
    const target = Phaser.Math.Clamp(x, this.left, this.right);
    this.tweens.killTweensOf(this.player);
    this.player.setFlipX(target < this.player.x);
    this.tweens.add({ targets: this.player, x: target, duration: Math.max(150, Math.abs(target - this.player.x) * 5),
      onComplete: () => action?.() });
  }

  meditate() {
    if (this.activity || this.saving) return;
    if (this.character.mapActivity && this.character.mapActivity.locationId !== "cave") {
      this.message.setText("Hãy hoàn thành hoạt động đang diễn ra trước khi bế quan.");
      return;
    }
    this.activity = { locationId: "cave", remaining: DURATION };
    this.commit({ ...this.character, mapLocationId: "cave", mapActivity: this.activity });
    this.refresh();
  }

  showDialog(title, body, actionLabel, action) {
    if (this.dialog) return;
    const { width, height } = this.scale.gameSize;
    const w = Math.min(width - 36, 440);
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x07130f, .8)
      .setInteractive().setDepth(50);
    const panel = this.add.rectangle(width / 2, height / 2, w, 240, 0x183329)
      .setStrokeStyle(2, 0xbca775).setDepth(51);
    const heading = addText(this, width / 2, height / 2 - 86, title, { fontSize: "23px", color: "#f4e2ba" }).setOrigin(.5).setDepth(52);
    const detail = addText(this, width / 2, height / 2 - 36, body, { fontSize: "16px", color: "#e3d5b8", wordWrap: { width: w - 42 }, lineSpacing: 8 }).setOrigin(.5, 0).setDepth(52);
    const close = this.add.text(width / 2 + w / 2 - 22, height / 2 - 100, "✕", { fontSize: "22px", color: "#f4e2ba" }).setOrigin(.5).setInteractive({ useHandCursor: true }).setDepth(52);
    const objects = [overlay, panel, heading, detail, close];
    this.dialog = objects;
    const dismiss = () => { objects.forEach(object => object.destroy()); this.dialog = null; };
    close.on("pointerdown", dismiss);
    overlay.on("pointerdown", dismiss);
    if (actionLabel) {
      const button = this.add.text(width / 2, height / 2 + 76, actionLabel, { fontSize: "17px", color: "#fff0d0", backgroundColor: "#80663f", padding: { x: 22, y: 9 } }).setOrigin(.5).setInteractive({ useHandCursor: true }).setDepth(52);
      objects.push(button);
      button.on("pointerdown", () => { dismiss(); action(); });
    }
  }

  showInventory() {
    const count = this.character.inventory?.linh_thao ?? 0;
    this.showDialog("Tủ đồ", count ? `Linh thảo  × ${count}\nLinh thảo thu được sau khi bế quan. Có thể dùng trong những tính năng tương lai.` : "Tủ đồ còn trống. Hoàn thành bế quan để nhận Linh thảo.");
  }

  showBreakthrough() {
    const threshold = getCultivationThreshold(this.character);
    const current = this.character.cultivation ?? 0;
    if (threshold === undefined) { this.showDialog("Đột phá", "Bạn đã đạt giới hạn cảnh giới hiện tại."); return; }
    const ready = current >= threshold;
    this.showDialog("Đột phá", `${levelLabel(this.character)}\nTu vi: ${current} / ${threshold}\n${ready ? "Đã đủ tu vi để đột phá. Tỷ lệ thành công: 100%." : `Cần thêm ${threshold - current} tu vi.`}`,
      ready ? "Đột phá" : null, () => {
        if (this.saving || this.activity) return;
        const next = breakthrough(this.character);
        if (!next) return;
        next.mapJournal = `Đột phá thành công · ${levelLabel(next)}`;
        this.commit(next); this.refresh();
      });
  }

  leave() {
    if (this.saving) { this.message.setText("Đang lưu tiến trình, vui lòng chờ…"); return; }
    const onMap = this.registry.get("entry").onMap;
    if (onMap) { onMap(); return; }
    this.scene.start("WorldMapScene", { characterId: this.character.id });
  }

  update(_time, delta) {
    if (!this.character || this.saving || document.hidden) return;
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
        character = completeCaveMeditation(character);
      }
    }
    this.commit(character);
    this.refresh();
  }

  commit(character) {
    const save = loadGameSave();
    const index = save.characters.findIndex(item => item.id === character.id);
    if (index < 0) return;
    save.characters[index] = character;
    save.activeCharacterId = character.id;
    this.saving = true;
    this.character = character;
    persistGameSave(save).catch(error => this.registry.get("entry").onSaveError?.(error))
      .finally(() => { this.saving = false; });
  }

  refresh() {
    this.realmText.setText(levelLabel(this.character) + " · Tu vi " + this.character.cultivation);
    this.message.setText(this.activity
      ? "Đang bế quan · Còn " + this.activity.remaining + " giây"
      : this.character.mapJournal ?? "Chạm vào bồ đoàn để bắt đầu bế quan.");
  }
}
