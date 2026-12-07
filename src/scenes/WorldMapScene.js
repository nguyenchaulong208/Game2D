import Phaser from "phaser";
import { addText } from "../lib/ui.js";
import { getActiveCharacter, loadGameSave, persistGameSave } from "../lib/save.js";
import { gainCultivation, levelLabel } from "../lib/characters.js";
import { LOCATIONS } from "../lib/locations.js";

const MODES = { cave: { label: "Bế quan", reward: 100 }, realm: { label: "Ngao du", reward: 60 }, forest: { label: "Ngao du", reward: 60 } };
const SYMBOLS = { cave: "☯", sect: "◆", realm: "✦", forest: "✣", array: "◇", tree: "✿", pavilion: "◆" };

export default class WorldMapScene extends Phaser.Scene {
  constructor() { super("WorldMapScene"); }

  create(data) {
    const save = loadGameSave();
    this.character = save.characters.find((item) => item.id === data?.characterId) ?? getActiveCharacter(save);
    if (!this.character) { this.registry.get("entry").onBack(); return; }
    const saved = this.character.mapActivity;
    this.activity = MODES[saved?.locationId] && saved.remaining > 0 ? saved : null;
    this.location = LOCATIONS.find((item) => item.id === this.character.mapLocationId) ?? LOCATIONS.find((item) => item.id === "cave");
    this.notice = this.character.mapJournal ?? "";
    this.saving = false;
    this.elapsed = 0;
    this.skipFrame = true;

    const { width: w, height: h } = this.scale.gameSize;
    const portrait = w < h;
    const top = portrait ? 92 : 70;
    const bottom = portrait ? h - 205 : h - 145;
    const mapHeight = bottom - top;
    const image = this.textures.get("world-map").getSourceImage();
    const imageScale = Math.max(w / image.width, mapHeight / image.height);
    const mapWidth = image.width * imageScale;
    const drawnHeight = image.height * imageScale;
    const initialX = Phaser.Math.Clamp(w / 2 - mapWidth * this.location.x / 100, Math.min(0, w - mapWidth), 0);
    const map = this.add.container(initialX, top + (mapHeight - drawnHeight) / 2);
    map.add(this.add.image(0, 0, "world-map").setOrigin(0).setDisplaySize(mapWidth, drawnHeight));
    const mask = this.make.graphics({ x: 0, y: 0, add: false });
    mask.fillStyle(0xffffff).fillRect(0, top, w, mapHeight);
    map.setMask(mask.createGeometryMask());

    this.markers = LOCATIONS.map((location) => {
      const x = Phaser.Math.Clamp(location.x * mapWidth / 100, 56, mapWidth - 56);
      const y = Phaser.Math.Clamp(location.y * drawnHeight / 100, 35, drawnHeight - 44);
      const group = this.add.container(x, y);
      const halo = this.add.circle(0, 0, 18, 0x102a25, 0.77).setStrokeStyle(1, 0xd6c292, 0.85);
      const ring = this.add.circle(0, 0, 13).setStrokeStyle(1, 0xe9d4a0, 0.7);
      const symbol = this.text(0, 0, SYMBOLS[location.id], "15px", "#f4deb0").setOrigin(0.5);
      const labelWidth = Math.max(70, location.short.length * 14 + 24);
      const label = this.add.rectangle(0, 31, labelWidth, 24, 0x172b28, 0.83).setStrokeStyle(1, 0xb9a579, 0.55);
      const name = this.text(0, 31, location.short, "13px", "#f6edda").setOrigin(0.5);
      const current = this.text(0, -29, "• ĐANG Ở ĐÂY", "10px", "#fff0be").setOrigin(0.5);
      group.add([halo, ring, symbol, label, name, current]);
      const hit = this.add.zone(0, 12, Math.max(labelWidth, 58), 65).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", () => { this.pressedLocation = location; });
      group.add(hit);
      map.add(group);
      return { location, halo, ring, current, group };
    });

    const clampMap = () => {
      const minX = Math.min(0, w - mapWidth * map.scaleX);
      const minY = Math.min(top, bottom - drawnHeight * map.scaleY);
      map.x = Phaser.Math.Clamp(map.x, minX, 0);
      map.y = Phaser.Math.Clamp(map.y, minY, top);
    };
    const zoom = (factor) => {
      const old = map.scaleX;
      const next = Phaser.Math.Clamp(old * factor, 1, 2.5);
      const cx = w / 2, cy = (top + bottom) / 2;
      map.x = cx - (cx - map.x) * next / old;
      map.y = cy - (cy - map.y) * next / old;
      map.setScale(next); clampMap();
    };
    this.input.addPointer(1);
    const touches = new Map();
    let pinchDistance = 0;
    let last = null;
    let moved = false;
    this.input.on("pointerdown", (p) => {
      if (p.y < top || p.y > bottom) return;
      touches.set(p.id, p);
      if (touches.size === 1) { last = { x: p.x, y: p.y }; moved = false; }
      if (touches.size === 2) {
        const [a, b] = [...touches.values()];
        pinchDistance = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y); moved = true;
      }
    });
    this.input.on("pointermove", (p) => {
      if (!touches.has(p.id)) return;
      if (touches.size >= 2) {
        const [a, b] = [...touches.values()];
        const distance = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
        if (pinchDistance > 0) zoom(distance / pinchDistance);
        pinchDistance = distance; moved = true; return;
      }
      if (!last) return;
      const dx = p.x - last.x, dy = p.y - last.y;
      if (Math.abs(dx) + Math.abs(dy) > 1) moved = true;
      map.x += dx; map.y += dy; clampMap(); last = { x: p.x, y: p.y };
    });
    this.input.on("pointerup", (p) => {
      if (touches.has(p.id) && !moved && this.pressedLocation) {
        this.location = this.pressedLocation; this.notice = ""; this.refresh();
      }
      touches.delete(p.id); this.pressedLocation = null; pinchDistance = 0; last = null;
    });
    this.input.on("wheel", (p, _objects, _dx, dy) => {
      if (p.y >= top && p.y <= bottom) zoom(dy < 0 ? 1.15 : 1 / 1.15);
    });

    // Restrained ink panels frame the painting without covering its landmarks.
    const chrome = this.add.graphics();
    chrome.fillStyle(0x152a27, 0.98).fillRect(0, 0, w, top);
    chrome.fillStyle(0x172b27, 0.97).fillRect(0, bottom, w, h - bottom);
    chrome.lineStyle(1, 0xc5ad78, 0.75).lineBetween(0, top - 1, w, top - 1);
    chrome.lineBetween(0, bottom + 1, w, bottom + 1);
    chrome.lineStyle(1, 0x8a9f8a, 0.35).lineBetween(24, top - 5, w - 24, top - 5);
    chrome.lineBetween(24, bottom + 5, w - 24, bottom + 5);
    chrome.fillStyle(0xc4a970, 1).fillCircle(22, 25, 3);
    this.text(34, 14, "TIÊN ĐẠO", "13px", "#dec999").setLetterSpacing(3);
    this.text(34, 34, "SƠN HẢI ĐỒ", "10px", "#9fb0a0").setLetterSpacing(2);
    this.profile = this.text(portrait ? 145 : 205, 16, "", portrait ? "15px" : "16px");
    this.clock = this.text(portrait ? 145 : 205, 40, "", "11px", "#aab9a8");
    this.button(w - (portrait ? 48 : 80), portrait ? 68 : 34, portrait ? 74 : 122, 30, portrait ? "Đổi" : "Đổi nhân vật", () => this.registry.get("entry").onBack());
    this.button(w - 68, top + 24, 32, 30, "−", () => zoom(1 / 1.25));
    this.button(w - 30, top + 24, 32, 30, "+", () => zoom(1.25));
    this.text(22, bottom - 25, portrait ? "KÉO ĐỂ XEM BẢN ĐỒ" : "KÉO ĐỂ DI CHUYỂN   ·   CUỘN ĐỂ PHÓNG TO", "10px", "#ffffff")
      .setShadow(1, 1, "#172b27", 4, true, true).setLetterSpacing(1);

    const left = portrait ? 22 : 30;
    this.text(left, bottom + 18, "✦  ĐỊA ĐIỂM", "10px", "#ccb782").setLetterSpacing(2);
    this.title = this.text(left, bottom + 35, "", portrait ? "23px" : "25px", "#f7edd6");
    this.description = this.text(left, bottom + 70, "", "14px", "#c7d0bf").setWordWrapWidth(portrait ? w - 44 : w - 280);
    this.requirement = this.text(left, bottom + (portrait ? 127 : 111), "", "12px", "#e1c58b");
    this.status = this.text(left, bottom + (portrait ? 147 : 128), "", "11px", "#b5c8b1").setWordWrapWidth(portrait ? w - 44 : w - 270);
    this.action = this.button(portrait ? w / 2 : w - 118, portrait ? h - 28 : bottom + 75, portrait ? w - 44 : 160, 40, "Tiến vào  ›", () => this.enterCave(), true);
    const skipNextFrame = () => { this.skipFrame = true; };
    document.addEventListener("visibilitychange", skipNextFrame);
    this.events.once("shutdown", () => document.removeEventListener("visibilitychange", skipNextFrame));
    this.refresh();
    this.registry.get("entry").onReady?.();
  }

  text(x, y, value, fontSize = "14px", color = "#f4ead4") {
    return addText(this, x, y, value, { fontSize, color, align: "left" });
  }

  button(x, y, width, height, label, action, primary = false) {
    const bg = this.add.rectangle(0, 0, width, height, primary ? 0x617d65 : 0x203832, 0.95)
      .setStrokeStyle(1, primary ? 0xd6c18f : 0x9caa91, 0.8).setInteractive({ useHandCursor: true });
    const caption = this.text(0, 0, label, primary ? "16px" : "13px", "#f6ebd2").setOrigin(0.5);
    const group = this.add.container(x, y, [bg, caption]);
    bg.on("pointerover", () => bg.setFillStyle(primary ? 0x80977a : 0x415b4c));
    bg.on("pointerout", () => bg.setFillStyle(primary ? 0x617d65 : 0x203832));
    bg.on("pointerdown", action);
    group.hit = bg;
    group.caption = caption;
    return group;
  }

  isUnlocked(location) { return this.character.realmCode !== "luyen_khi" || this.character.levelIndex >= location.minLevel; }
  refresh() {
    const portrait = this.scale.gameSize.width < this.scale.gameSize.height;
    this.profile.setText(portrait
      ? `${this.character.name}  ·  Tu vi ${this.character.cultivation}`
      : `${this.character.name}  ·  ${levelLabel(this.character)}  ·  Tu vi ${this.character.cultivation}`);
    const seconds = this.character.worldSeconds ?? 0;
    this.clock.setText(portrait
      ? `${levelLabel(this.character)}  ·  Tháng ${Math.floor(seconds / 3600) + 1}`
      : `THIÊN ĐỊA  ·  THÁNG ${Math.floor(seconds / 3600) + 1}  ·  ${seconds % 3600}/3600`);
    this.markers.forEach(({ location, halo, ring, current, group }) => {
      const selected = location.id === this.location.id;
      halo.setFillStyle(selected ? 0x8b7246 : 0x102a25, 0.9).setStrokeStyle(selected ? 2 : 1, selected ? 0xffdfa0 : 0xd6c292, 0.9);
      ring.setAlpha(selected ? 1 : 0.55);
      group.setAlpha(this.isUnlocked(location) ? 1 : 0.8);
      current.setVisible(location.id === (this.character.mapLocationId ?? "cave"));
    });
    const unlocked = this.isUnlocked(this.location);
    this.title.setText(this.location.name);
    this.description.setText(this.location.desc);
    const mode = MODES[this.location.id];
    this.requirement.setText(unlocked ? (mode ? `✦  Đã mở khóa  ·  ${mode.label}` : "✧  Khu vực đang phát triển") : `◇  Cần Luyện Khí tầng ${this.location.minLevel}`);
    const canEnter = unlocked && Boolean(mode) && (this.location.id === "cave" || !this.activity);
    this.action.caption.setText(this.location.id === "cave" ? "Tiến vào  ›" : "Ngao du  ›");
    this.action.setVisible(canEnter); this.action.hit.input.enabled = canEnter;
    const activityLocation = LOCATIONS.find((item) => item.id === this.activity?.locationId);
    this.status.setText(activityLocation ? `${MODES[activityLocation.id].label} tại ${activityLocation.name} · Còn ${this.activity.remaining} giây` : this.notice);
  }

  enterCave() {
    if (this.saving || !this.isUnlocked(this.location)) return;
    if (this.location.id === "cave") {
      this.commit({ ...this.character, mapLocationId: "cave", mapActivity: this.activity })
        .then(() => this.scene.start("CaveScene", { characterId: this.character.id }))
        .catch(() => {});
      return;
    }
    if (!MODES[this.location.id] || this.activity) return;
    this.elapsed = 0;
    this.activity = { locationId: this.location.id, remaining: 10 };
    this.commit({ ...this.character, mapLocationId: this.location.id, mapActivity: this.activity }).catch(() => {});
    this.refresh();
  }

  update(_time, delta) {
    if (!this.character || this.saving || document.hidden) return;
    if (this.skipFrame) { this.skipFrame = false; return; }
    this.elapsed += delta;
    if (this.elapsed < 1000) return;
    this.elapsed -= 1000;
    let character = { ...this.character, worldSeconds: (this.character.worldSeconds ?? 0) + 1 };
    if (this.activity) {
      const mode = MODES[this.activity.locationId];
      const remaining = this.activity.remaining - 1;
      this.activity = mode && remaining > 0 ? { ...this.activity, remaining } : null;
      character.mapActivity = this.activity;
      if (mode && !this.activity) {
        character = gainCultivation(character, mode.reward);
        const levelUp = character.levelUp ? ` · Lên bậc ${character.levelIndex}` : "";
        this.notice = `${mode.label} hoàn tất · +${mode.reward} tu vi${levelUp}`;
        character.mapJournal = this.notice;
      }
    }
    this.commit(character).catch(() => {}); this.refresh();
  }
  commit(character) {
    const save = loadGameSave();
    const index = save.characters.findIndex((item) => item.id === character.id);
    if (index < 0) return Promise.reject(new Error("Không tìm thấy nhân vật."));
    save.characters[index] = character; save.activeCharacterId = character.id;
    this.saving = true;
    this.character = character;
    return persistGameSave(save).catch((error) => {
      this.registry.get("entry").onSaveError?.(error);
      throw error;
    }).finally(() => { this.saving = false; });
  }
}
