import Phaser from "phaser";
import { addButton, addText, FONT } from "../lib/ui.js";
import { loadGameSave, persistGameSave } from "../lib/save.js";
import { breakthrough, CAVE_MEDITATION, completeCaveMeditation, getCaveMeditationReward, getCultivationThreshold, levelLabel } from "../lib/characters.js";
import { inventoryEntries, ITEM_CATEGORIES, ITEMS } from "../lib/items.js";
import { claimTrialSword, loadTrialSword, setTrialSwordEquipped } from "../lib/trial-sword.js";
import { loadTrialTechnique } from "../lib/trial-technique.js";
import { trialTechniqueInventoryEntry } from "../lib/techniques.js";

const DURATION = CAVE_MEDITATION.duration;

export default class CaveScene extends Phaser.Scene {
  constructor() { super("CaveScene"); }

  create(data) {
    const save = loadGameSave();
    this.character = save.characters.find(item => item.id === data.characterId);
    if (!this.character) { this.registry.get("entry").onBack(); return; }
    this.saving = false;
    this.hotspots = [];
    this.elapsed = 0;
    this.skipFrame = true;
    this.activity = this.character.mapActivity?.locationId === "cave"
      ? this.character.mapActivity : null;
    const { width, height } = this.scale.gameSize;
    const portrait = width < height;
    this.add.rectangle(width / 2, height / 2, width, height, 0x0d201a);
    const image = this.add.image(width / 2, height / 2, "cave-background");
    const source = image.texture.getSourceImage();
    const cover = Math.max(width / source.width, height / source.height);
    image.setDisplaySize(source.width * cover, source.height * cover);
    const sceneWidth = width;
    const displayedHeight = height;
    const left = 0;
    const top = 0;
    this.groundY = height * .90;
    this.left = left + 22;
    this.right = left + sceneWidth - 22;
    this.matX = width * .5;
    this.matY = height * .72;
    this.shadow = this.add.ellipse(left + sceneWidth * .23, this.groundY + 4, 50, 12, 0x17271d, .3);
    const appearance = this.character.appearance === "female" ? "disciple-female" : "disciple-male";
    this.standingTexture = `${appearance}-walk`;
    this.meditatingTexture = `${appearance}-meditating`;
    this.walkAnimation = `${appearance}-walking`;
    if (!this.anims.exists(this.walkAnimation)) this.anims.create({
      key: this.walkAnimation, frames: this.anims.generateFrameNumbers(this.standingTexture, { start: 0, end: 3 }),
      frameRate: 7, repeat: -1,
    });
    this.player = this.add.sprite(left + sceneWidth * .23, this.groundY, this.standingTexture, 1).setOrigin(.5, .95).setDepth(6);
    this.player.setDisplaySize(portrait ? 65 : 105, portrait ? 105 : 175);
    this.createHud(width, portrait);
    this.hint = addText(this, width / 2, top + displayedHeight + 24, "Chạm để di chuyển · Chạm vật thể để tương tác", {
      fontSize: portrait ? "13px" : "15px", color: "#e4d8b8", wordWrap: { width: width - 30 }, align: "center",
    }).setOrigin(.5, 0).setVisible(false);
    this.message = addText(this, width / 2, top + displayedHeight + (portrait ? 65 : 50), "", {
      fontSize: portrait ? "15px" : "16px", color: "#f5dda6", wordWrap: { width: width - 36 }, align: "center",
    }).setOrigin(.5, 0).setVisible(false);
    const progressY = height - 26;
    this.progressTrack = this.add.rectangle(width / 2, progressY, 180, 4, 0x53705b, .55).setVisible(false);
    this.progressFill = this.add.rectangle(width / 2 - 90, progressY, 180, 4, 0xd8c487).setOrigin(0, .5).setVisible(false);
    this.createHotspot(left + sceneWidth * .15, top + displayedHeight * .76, "Cửa động", () => this.leave());
    this.createHotspot(this.matX, top + displayedHeight * .68, "Bồ đoàn", () => this.showMeditation());
    this.createHotspot(left + sceneWidth * .78, top + displayedHeight * .76, "Đột phá", () => this.showBreakthrough());
    this.input.on("pointerdown", pointer => {
      if (!this.dialog && pointer.y >= top && pointer.y <= top + displayedHeight && !this.activity) this.walkTo(pointer.x);
    });
    this.visibilityHandler = () => { this.skipFrame = true; };
    document.addEventListener("visibilitychange", this.visibilityHandler);
    this.events.once("shutdown", () => document.removeEventListener("visibilitychange", this.visibilityHandler));
    this.refresh();
    this.syncMeditationVisual();
    this.updateHotspotVisibility();
  }

  createHud(width, portrait) {
    this.add.rectangle(118, 34, 190, 48, 0x10251d, .82).setStrokeStyle(1, 0x8e805b);
    this.add.circle(30, 34, 24, 0x263e31).setStrokeStyle(2, 0xbba46f);
    const portraitTexture = this.character.appearance === "female" ? "disciple-female" : "disciple-male";
    const texture = this.textures.get(portraitTexture);
    const source = texture.getSourceImage();
    if (!texture.has("hud-portrait")) texture.add("hud-portrait", 0, Math.floor((source.width - 130) / 2), 0, 130, 130);
    this.add.image(30, 34, portraitTexture, "hud-portrait").setDisplaySize(42, 42);
    const name = addText(this, 58, 15, this.character.name, { fontSize: "14px", color: "#f3e2bd", fontStyle: "bold" });
    const maxNameWidth = Math.max(55, width - 190);
    if (name.width > Math.min(135, maxNameWidth)) name.setScale(Math.min(135, maxNameWidth) / name.width);
    this.realmText = addText(this, 58, 35, "", { fontSize: "10px", color: "#b9c7af" });
    const barWidth = 174;
    this.add.rectangle(8, 65, barWidth, 6, 0x486053).setOrigin(0, .5).setStrokeStyle(1, 0x9c8b61);
    this.cultivationFill = this.add.rectangle(8, 65, barWidth, 6, 0xd8c487).setOrigin(0, .5);
    this.cultivationText = addText(this, 98, 74, "", { fontSize: "10px", color: "#eee1bd", stroke: "#10251d", strokeThickness: 3 }).setOrigin(.5, 0);
    const hudAction = (x, symbol, action) => {
      const hit = this.add.circle(x, 27, 20, 0x1d3a2f).setStrokeStyle(1, 0x9c9069)
        .setInteractive({ useHandCursor: true });
      addText(this, x, 27, symbol, { fontSize: "17px", color: "#e0c88f" }).setOrigin(.5);
      hit.on("pointerover", () => hit.setFillStyle(0x35594a));
      hit.on("pointerout", () => hit.setFillStyle(0x1d3a2f));
      hit.on("pointerdown", action);
    };
    hudAction(width - 160, "▣", () => {
      if (!this.dialog) this.registry.get("entry").onCharacterInfo?.(this.character, { showInventory: true, onInventory: () => this.showInventory() });
    });
    hudAction(width - 100, "人", () => {
      if (!this.dialog) this.registry.get("entry").onCharacterInfo?.(this.character);
    });
    hudAction(width - 38, "圖", () => this.leave());
  }

  createHotspot(x, y, label, action, destinationX = x) {
    const marker = this.add.container(x, y);
    const symbols = { "Cửa động": "↗", "Bồ đoàn": "☯", "Tủ đồ": "▣", "Đột phá": "✦" };
    const badge = this.add.circle(0, 0, 15, 0x19382d, .88).setStrokeStyle(1, 0xe1ca91);
    const icon = addText(this, 0, 0, symbols[label] ?? "✦", { fontSize: "17px", color: "#f4dca6" }).setOrigin(.5);
    const text = addText(this, 0, -24, label, { fontSize: "12px", color: "#fff5d7", stroke: "#10271d", strokeThickness: 4 }).setOrigin(.5).setVisible(false);
    marker.add([badge, icon, text]).setSize(44, 44).setInteractive({ useHandCursor: true }).setDepth(5);
    const hotspot = { marker, icon, text, destinationX, label, ready: false };
    this.hotspots.push(hotspot);
    marker.on("pointerover", pointer => { if (!pointer.wasTouch) text.setVisible(true); badge.setFillStyle(0x315d48); });
    marker.on("pointerout", () => { text.setVisible(false); badge.setFillStyle(0x19382d, .88); });
    marker.on("pointerdown", (_pointer, _x, _y, event) => {
      event.stopPropagation();
      if (this.dialog || (this.activity && label !== "Cửa động")) return;
      if (this.activity && label === "Cửa động") action();
      else this.walkTo(destinationX, action);
    });
  }

  updateHotspotVisibility() {
    // Movement in the cave is horizontal, so use the interaction position rather
    // than the label's height to decide when the character has approached it.
    const distance = this.scale.gameSize.width < this.scale.gameSize.height ? 48 : 65;
    this.hotspots.forEach(({ marker, destinationX }) => {
      marker.setAlpha(Math.abs(this.player.x - destinationX) > distance ? 1 : .8);
    });
  }

  walkTo(x, action) {
    if (this.saving) return;
    const target = Phaser.Math.Clamp(x, this.left, this.right);
    this.tweens.killTweensOf(this.player);
    this.player.setFlipX(target < this.player.x);
    this.player.play(this.walkAnimation, true);
    this.tweens.add({ targets: this.player, x: target, duration: Math.max(150, Math.abs(target - this.player.x) * 5),
      onUpdate: () => this.shadow.setX(this.player.x),
      onComplete: () => { this.player.stop().setFrame(1); action?.(); } });
  }

  async showMeditation() {
    if (this.activity || this.saving) return;
    if (this.character.mapActivity && this.character.mapActivity.locationId !== "cave") {
      this.registry.get("entry").onLog?.("Hệ thống", "Hãy hoàn thành hoạt động đang diễn ra trước khi bế quan.");
      return;
    }
    this.saving = true;
    try {
      const technique = await loadTrialTechnique(this.character.id);
      if (!this.scene.isActive() || this.dialog || this.activity) return;
      const equipped = technique?.learned === true && technique?.equipped === true;
      const reward = getCaveMeditationReward(this.character, { thanhTamQuyetEquipped: equipped });
      this.showDialog("Bế quan", `Thời gian: ${DURATION} giây\nNhận được: +${reward} tu vi\nVật phẩm: +${CAVE_MEDITATION.herb} Linh thảo\nChủ tu: ${equipped ? "Thanh Tâm Quyết · +5%" : "Chưa lắp"}\nThông số đang thử nghiệm.`, "Bắt đầu", () => this.meditate(reward));
    } catch {
      if (this.scene.isActive()) this.showDialog("Bế quan", "Không tải được trạng thái chủ tu. Kiểm tra kết nối và migration 003 trước khi tiếp tục.");
    } finally {
      this.saving = false;
    }
  }

  meditate(reward) {
    if (this.saving) { this.registry.get("entry").onLog?.("Hệ thống", "Đang lưu tiến trình, vui lòng thử lại."); return; }
    if (this.activity || (this.character.mapActivity && this.character.mapActivity.locationId !== "cave")) return;
    this.activity = { locationId: "cave", remaining: DURATION, cultivationReward: reward };
    this.registry.get("entry").onLog?.("Tu luyện", "Bắt đầu bế quan.");
    this.commit({ ...this.character, mapLocationId: "cave", mapActivity: this.activity });
    this.refresh();
    this.syncMeditationVisual();
  }

  syncMeditationVisual() {
    if (this.activity && !this.isMeditating) {
      this.isMeditating = true;
      this.tweens.killTweensOf(this.player);
      this.player.stop();
      this.player.setTexture(this.meditatingTexture).setFlipX(false).setOrigin(.5, .9);
      this.player.setPosition(this.matX, this.matY).setDisplaySize(100, 100);
      this.shadow.setPosition(this.matX, this.matY + 2).setSize(72, 12).setAlpha(.22);
      this.aura = this.add.ellipse(this.matX, this.matY - 36, 100, 88, 0xb9edbd, .12).setDepth(0);
      this.meditationTween = this.tweens.add({ targets: this.player, y: this.matY - 3, duration: 1800, ease: "Sine.easeInOut", yoyo: true, repeat: -1 });
      this.auraTween = this.tweens.add({ targets: this.aura, alpha: .03, scaleX: 1.15, scaleY: 1.15, duration: 1800, ease: "Sine.easeInOut", yoyo: true, repeat: -1 });
    } else if (!this.activity && this.isMeditating) {
      this.isMeditating = false;
      this.meditationTween?.stop();
      this.auraTween?.stop();
      this.aura?.destroy();
      const portrait = this.scale.gameSize.width < this.scale.gameSize.height;
      this.player.setTexture(this.standingTexture, 1).setOrigin(.5, .95).setPosition(this.matX, this.groundY)
        .setDisplaySize(portrait ? 65 : 105, portrait ? 105 : 175);
      this.shadow.setPosition(this.matX, this.groundY + 4).setSize(50, 12).setAlpha(.3);
    }
  }

  showDialog(title, body, actionLabel, action) {
    if (this.dialog) return;
    const { width, height } = this.scale.gameSize;
    const w = Math.min(width - 36, 440);
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x07130f, .8)
      .setInteractive().setDepth(50);
    const panel = this.add.rectangle(width / 2, height / 2, w, 300, 0x183329)
      .setStrokeStyle(2, 0xbca775).setDepth(51);
    const heading = addText(this, width / 2, height / 2 - 116, title, { fontSize: "23px", color: "#f4e2ba" }).setOrigin(.5).setDepth(52);
    const detail = addText(this, width / 2, height / 2 - 78, body, { fontSize: "15px", color: "#e3d5b8", wordWrap: { width: w - 42 }, lineSpacing: 7 }).setOrigin(.5, 0).setDepth(52);
    const close = this.add.text(width / 2 + w / 2 - 22, height / 2 - 130, "✕", { fontFamily: FONT, fontSize: "22px", color: "#f4e2ba" }).setOrigin(.5).setInteractive({ useHandCursor: true }).setDepth(52);
    const objects = [overlay, panel, heading, detail, close];
    this.dialog = objects;
    const dismiss = () => { objects.forEach(object => object.destroy()); this.dialog = null; };
    close.on("pointerdown", dismiss);
    overlay.on("pointerdown", dismiss);
    if (actionLabel) {
      const button = this.add.text(width / 2, height / 2 + 110, actionLabel, { fontFamily: FONT, fontSize: "17px", color: "#fff0d0", backgroundColor: "#80663f", padding: { x: 22, y: 9 } }).setOrigin(.5).setInteractive({ useHandCursor: true }).setDepth(52);
      objects.push(button);
      button.on("pointerdown", () => { dismiss(); action(); });
    }
  }

  showInventory() {
    if (this.dialog) return;
    const { width, height } = this.scale.gameSize;
    const panelWidth = Math.min(width - 32, 520);
    const cx = width / 2, cy = height / 2;
    let allEntries = inventoryEntries(this.character.inventory);
    const categories = [...ITEM_CATEGORIES, "Công pháp"];
    let entries = allEntries;
    const objects = [];
    const add = object => { objects.push(object); return object; };
    add(this.add.rectangle(cx, cy, width, height, 0x07130f, .84).setInteractive().setDepth(50));
    add(this.add.rectangle(cx, cy, panelWidth, 390, 0x183329).setStrokeStyle(2, 0xbca775).setDepth(51));
    add(addText(this, cx, cy - 167, "TÚI ĐỒ", { fontSize: "22px", color: "#f4e2ba" }).setOrigin(.5).setDepth(52));
    const close = add(addText(this, cx + panelWidth / 2 - 24, cy - 170, "✕", { fontSize: "22px", color: "#f4e2ba" }).setOrigin(.5).setInteractive({ useHandCursor: true }).setDepth(54));
    const dismiss = () => { objects.forEach(object => object.destroy()); this.dialog = null; };
    close.on("pointerdown", dismiss);
    objects[0].on("pointerdown", dismiss);
    this.dialog = objects;

    const hint = add(addText(this, cx, cy + 105, "Rê chuột hoặc chạm vào vật phẩm để xem thông tin", {
      fontSize: "13px", color: "#cbb98f", wordWrap: { width: panelWidth - 44 }, align: "center",
    }).setOrigin(.5, 0).setDepth(52));
    const swordButton = add(addText(this, cx, cy + 158, "Đang tải trang bị…", {
      fontSize: "15px", color: "#fff0d0", backgroundColor: "#80663f", padding: { x: 12, y: 7 },
    }).setOrigin(.5).setDepth(53));
    let swordLoaded = false;
    let swordOwned = false;
    let selectedSword = false;
    let selectedTechnique = false;
    function updateInventoryAction() {
      if (selectedTechnique) {
        swordButton.setText("Quản lý công pháp").setVisible(true);
      } else if (selectedSword) {
        swordButton.setVisible(true);
      } else if (swordLoaded && !swordOwned) {
        swordButton.setText("Nhận Thanh Trúc Kiếm").setVisible(true);
      } else {
        swordButton.setVisible(false);
      }
    }
    swordButton.setInteractive({ useHandCursor: true }).on("pointerdown", () => {
      if (selectedTechnique) {
        dismiss();
        this.registry.get("entry").onCharacterInfo?.(this.character, {
          showInventory: true, focusTechnique: true, onInventory: () => this.showInventory(),
        });
        return;
      }
      if (!swordLoaded || swordOwned && !selectedSword) return;
      dismiss(); this.showTrialSword();
    });
    const tooltipWidth = Math.min(260, width - 32);
    const tooltipBox = add(this.add.rectangle(0, 0, tooltipWidth, 10, 0x10271f, .98)
      .setStrokeStyle(1, 0xd0b77e).setOrigin(0).setDepth(60).setVisible(false));
    const tooltipText = add(addText(this, 0, 0, "", {
      fontSize: "14px", color: "#f2e1ba", align: "left", wordWrap: { width: tooltipWidth - 24 }, lineSpacing: 5,
    }).setDepth(61).setVisible(false));
    const pageLabel = add(addText(this, cx, cy + 20, "", { fontSize: "12px", color: "#cbb98f" }).setOrigin(.5).setDepth(52));
    const slots = [];
    const columns = 4, pageSize = 8, spacing = Math.min(74, (panelWidth - 40) / columns);
    for (let index = 0; index < pageSize; index++) {
      const x = cx + (index % columns - 1.5) * spacing;
      const y = cy - 115 + Math.floor(index / columns) * 64;
      const bg = add(this.add.rectangle(x, y, 56, 56, 0x0f241d).setStrokeStyle(1, 0x9c8b61).setDepth(52));
      const image = add(this.add.image(x, y - 2, "item-unknown").setDisplaySize(46, 46).setDepth(53).setVisible(false));
      const quantity = add(addText(this, x + 23, y + 18, "", { fontSize: "13px", color: "#fff4d7", stroke: "#102019", strokeThickness: 4 }).setOrigin(1, .5).setDepth(54));
      bg.setInteractive({ useHandCursor: true })
        .on("pointerover", pointer => { if (!pointer.wasTouch && slots[index].item) showTooltip(slots[index]); })
        .on("pointerout", pointer => { if (!pointer.wasTouch) hideTooltip(); })
        .on("pointerdown", pointer => {
          const slot = slots[index];
          selectedSword = Boolean(slot.item?.serverSword);
          selectedTechnique = slot.item?.id === "trial_thanh_tam_scroll" || slot.item?.id === "trial_thanh_tam_technique";
          updateInventoryAction();
          if (!slot.item) { hideTooltip(); return; }
          if (pointer.wasTouch && activeSlot === slot) hideTooltip();
          else showTooltip(slot);
        });
      slots.push({ bg, image, quantity, item: null });
    }
    let page = 0;
    let pages = Math.max(1, Math.ceil(entries.length / pageSize));
    const previous = add(addText(this, cx - 80, cy + 20, "‹", { fontSize: "24px", color: "#e8d4a1" }).setOrigin(.5).setDepth(53).setInteractive({ useHandCursor: true }));
    const next = add(addText(this, cx + 80, cy + 20, "›", { fontSize: "24px", color: "#e8d4a1" }).setOrigin(.5).setDepth(53).setInteractive({ useHandCursor: true }));
    const categoryText = add(addText(this, cx, cy + 62, "", { fontSize: "14px", color: "#e8d4a1" }).setOrigin(.5).setDepth(52));
    const categoryPrev = add(addText(this, cx - 145, cy + 62, "‹", { fontSize: "24px", color: "#e8d4a1" }).setOrigin(.5).setDepth(53).setInteractive({ useHandCursor: true }));
    const categoryNext = add(addText(this, cx + 145, cy + 62, "›", { fontSize: "24px", color: "#e8d4a1" }).setOrigin(.5).setDepth(53).setInteractive({ useHandCursor: true }));
    let categoryIndex = 0;
    let activeSlot = null;
    function hideTooltip() {
      activeSlot = null;
      tooltipBox.setVisible(false); tooltipText.setVisible(false);
      slots.forEach(slot => slot.bg.setStrokeStyle(1, 0x9c8b61));
      updateInventoryAction();
    }
    function showTooltip(slot) {
      const item = slot.item;
      activeSlot = slot;
      tooltipText.setText(`${item.name}  × ${item.quantity}\n${item.type} · ${item.rarity}\n${item.serverSword ? `Công kích +12\n${item.equipped ? "Đang trang bị" : "Chưa trang bị"}` : `${item.description}${item.functionality ? `\n${item.functionality}` : ""}`}`);
      if (swordOwned && item.serverSword) {
        swordButton.setText(item.equipped ? "Tháo kiếm" : "Trang bị kiếm");
      }
      const boxHeight = tooltipText.height + 24;
      const right = slot.bg.x + 34;
      const left = right + tooltipWidth <= width - 8 ? right : slot.bg.x - 34 - tooltipWidth;
      const x = Phaser.Math.Clamp(left, 8, width - tooltipWidth - 8);
      const y = Phaser.Math.Clamp(slot.bg.y - boxHeight / 2, 8, height - boxHeight - 8);
      tooltipBox.setPosition(x, y).setDisplaySize(tooltipWidth, boxHeight).setVisible(true);
      tooltipText.setPosition(x + 12, y + 12).setVisible(true);
      slots.forEach(other => other.bg.setStrokeStyle(other === slot ? 2 : 1, other === slot ? 0xe9ce8b : 0x9c8b61));
    }
    function render() {
      selectedSword = false;
      selectedTechnique = false;
      hideTooltip();
      slots.forEach((slot, index) => {
        const item = entries[page * pageSize + index];
        slot.item = item;
        slot.image.setVisible(Boolean(item));
        if (item) slot.image.setTexture(item.icon, item.frame).setDisplaySize(46, 46);
        slot.quantity.setText(item ? String(item.quantity) : "");
        slot.bg.setStrokeStyle(1, 0x9c8b61);
      });
      pageLabel.setText(entries.length ? `Trang ${page + 1} / ${pages}` : "Không có vật phẩm");
      previous.setVisible(pages > 1); next.setVisible(pages > 1);
      categoryText.setText(categories[categoryIndex]);
      hint.setText(entries.length ? "Rê chuột hoặc chạm vào vật phẩm để xem thông tin" : "Chưa có vật phẩm trong nhóm này.");
    }
    function changeCategory(direction) {
      categoryIndex = (categoryIndex + direction + categories.length) % categories.length;
      const category = categories[categoryIndex];
      entries = categoryIndex === 0 ? allEntries : allEntries.filter(item => item.type === category);
      page = 0; pages = Math.max(1, Math.ceil(entries.length / pageSize)); render();
    }
    categoryPrev.on("pointerdown", () => changeCategory(-1));
    categoryNext.on("pointerdown", () => changeCategory(1));
    previous.on("pointerdown", () => { page = (page + pages - 1) % pages; render(); });
    next.on("pointerdown", () => { page = (page + 1) % pages; render(); });
    render();
    loadTrialSword(this.character.id).then(sword => {
      if (this.dialog !== objects) return;
      swordLoaded = true;
      swordOwned = Boolean(sword);
      if (sword) {
        allEntries = [...allEntries, { ...ITEMS.thanh_truc_kiem, quantity: 1, serverSword: true, equipped: sword.equipped }];
        swordButton.setVisible(false);
      } else {
        swordButton.setText("Nhận Thanh Trúc Kiếm").setVisible(true);
      }
      const category = categories[categoryIndex];
      entries = categoryIndex === 0 ? allEntries : allEntries.filter(item => item.type === category);
      pages = Math.max(1, Math.ceil(entries.length / pageSize));
      render();
    }).catch(() => {
      if (this.dialog !== objects) return;
      swordButton.setText("Không tải được trang bị").setVisible(true);
    });
    loadTrialTechnique(this.character.id).then(state => {
      if (this.dialog !== objects) return;
      const item = trialTechniqueInventoryEntry(state);
      if (item) allEntries = [...allEntries, item];
      const category = categories[categoryIndex];
      entries = categoryIndex === 0 ? allEntries : allEntries.filter(entry => entry.type === category);
      pages = Math.max(1, Math.ceil(entries.length / pageSize));
      render();
    }).catch(() => {
      if (this.dialog === objects) hint.setText("Không tải được dữ liệu công pháp.");
    });
  }

  async showTrialSword() {
    if (this.dialog) return;
    if (this.saving) { this.registry.get("entry").onLog?.("Hệ thống", "Đang lưu tiến trình, vui lòng thử lại."); return; }
    this.saving = true;
    try {
      const sword = await loadTrialSword(this.character.id);
      if (!this.scene.isActive()) return;
      const state = sword ? (sword.equipped ? "Đang trang bị · Công kích +12" : "Đã sở hữu · Chưa trang bị") : "Chưa nhận kiếm thử";
      this.showDialog("Thanh Trúc Kiếm", `Hoàng phẩm · Vũ khí chính\n${state}\nChỉ số thử nghiệm, chưa áp dụng vào chiến đấu.\nKiếm được lưu riêng trên máy chủ.`,
        sword ? (sword.equipped ? "Tháo kiếm" : "Trang bị") : "Nhận kiếm thử",
        () => this.changeTrialSword(sword));
    } catch {
      if (this.scene.isActive()) this.showDialog("Kiếm thử nghiệm", "Không tải được dữ liệu kiếm. Kiểm tra kết nối và migration Supabase.");
    } finally {
      this.saving = false;
    }
  }

  async changeTrialSword(sword) {
    if (this.saving) { this.registry.get("entry").onLog?.("Hệ thống", "Đang lưu tiến trình, vui lòng thử lại."); return; }
    this.saving = true;
    try {
      if (sword) await setTrialSwordEquipped(this.character.id, !sword.equipped);
      else await claimTrialSword(this.character.id);
      if (this.scene.isActive()) this.registry.get("entry").onLog?.("Hệ thống", "Đã lưu thay đổi trang bị.");
    } catch {
      if (this.scene.isActive()) this.showDialog("Kiếm thử nghiệm", "Không thể lưu thay đổi. Kiểm tra kết nối và thử lại.");
      return;
    } finally {
      this.saving = false;
    }
    if (this.scene.isActive()) this.showTrialSword();
  }

  showBreakthrough() {
    const threshold = getCultivationThreshold(this.character);
    const current = this.character.cultivation ?? 0;
    if (threshold === undefined) { this.showDialog("Đột phá", "Bạn đã đạt giới hạn cảnh giới hiện tại."); return; }
    const ready = current >= threshold;
    const nextLevel = breakthrough({ ...this.character, cultivation: threshold });
    if (!nextLevel) { this.showDialog("Đột phá", "Bạn đã đạt giới hạn cảnh giới hiện tại."); return; }
    this.showDialog("Đột phá", `Hiện tại: ${levelLabel(this.character)}\nTiếp theo: ${levelLabel(nextLevel)}\nTu vi: ${current} / ${threshold}\n${ready ? `Sẵn sàng · Tiêu hao ${threshold} tu vi · Thành công 100%` : `Cần thêm ${threshold - current} tu vi để đột phá.`}`,
      ready ? "Đột phá" : null, () => {
        if (this.saving || this.activity) return;
        const next = breakthrough(this.character);
        if (!next) return;
        next.mapJournal = `Đột phá thành công · ${levelLabel(next)}`;
        this.commit(next, () => { this.showBreakthroughEffect(levelLabel(next)); this.registry.get("entry").onLog?.("Tu luyện", next.mapJournal); }); this.refresh();
      });
  }

  showBreakthroughEffect(realm) {
    const { width, height } = this.scale.gameSize;
    const glow = this.add.ellipse(this.player.x, this.player.y - 70, 65, 120, 0xe9d79c, .65).setDepth(7);
    const ring = this.add.ellipse(this.player.x, this.groundY, 40, 12).setStrokeStyle(3, 0xf4d990, .9).setDepth(7);
    const notice = addText(this, width / 2, height * .2, `Đột phá thành công\n${realm}`, {
      fontSize: width < height ? "20px" : "24px", color: "#fff0bf", stroke: "#17372a", strokeThickness: 5,
      align: "center", lineSpacing: 8,
    }).setOrigin(.5).setDepth(20).setAlpha(0);
    this.tweens.add({ targets: glow, alpha: 0, scaleX: 2.3, scaleY: 1.35, duration: 1500, onComplete: () => glow.destroy() });
    this.tweens.add({ targets: ring, alpha: 0, scaleX: 4, scaleY: 3, duration: 1200, onComplete: () => ring.destroy() });
    this.tweens.add({ targets: notice, alpha: 1, y: height * .18, duration: 400, hold: 1100, yoyo: true, onComplete: () => notice.destroy() });
  }

  leave() {
    if (this.saving) { this.registry.get("entry").onLog?.("Hệ thống", "Đang lưu tiến trình, vui lòng chờ…"); return; }
    const onMap = this.registry.get("entry").onMap;
    if (onMap) { onMap(); return; }
    this.scene.start("WorldMapScene", { characterId: this.character.id });
  }

  update(_time, delta) {
    if (this.player) this.updateHotspotVisibility();
    if (!this.character || this.saving || document.hidden) return;
    if (this.skipFrame) { this.skipFrame = false; return; }
    this.elapsed += delta;
    if (this.elapsed < 1000) return;
    this.elapsed -= 1000;
    let character = { ...this.character, worldSeconds: (this.character.worldSeconds ?? 0) + 1 };
    let completedJournal;
    if (this.activity) {
      const previousActivity = this.activity;
      const remaining = this.activity.remaining - 1;
      this.activity = remaining > 0 ? { ...this.activity, remaining } : null;
      character.mapActivity = this.activity;
      if (!this.activity) {
        character = completeCaveMeditation(character, previousActivity);
        completedJournal = character.mapJournal;
      }
    }
    this.commit(character, completedJournal ? () => this.registry.get("entry").onLog?.("Tu luyện", completedJournal) : undefined);
    this.refresh();
    this.syncMeditationVisual();
  }

  commit(character, onSaved) {
    const save = loadGameSave();
    const index = save.characters.findIndex(item => item.id === character.id);
    if (index < 0) return;
    save.characters[index] = character;
    save.activeCharacterId = character.id;
    this.saving = true;
    this.character = character;
    persistGameSave(save).then(() => { if (this.scene.isActive()) onSaved?.(); })
      .catch(error => this.registry.get("entry").onSaveError?.(error))
      .finally(() => { this.saving = false; });
  }

  refresh() {
    const cultivation = this.character.cultivation ?? 0;
    const threshold = getCultivationThreshold(this.character);
    this.realmText.setText(levelLabel(this.character));
    this.cultivationText.setText(threshold === undefined ? `Tu vi ${cultivation} · Tối đa` : `Tu vi ${cultivation} / ${threshold}`);
    this.cultivationFill.setScale(threshold === undefined ? 1 : Phaser.Math.Clamp(cultivation / threshold, 0, 1), 1);
    const breakthroughHotspot = this.hotspots.find(hotspot => hotspot.label === "Đột phá");
    if (breakthroughHotspot) {
      breakthroughHotspot.ready = threshold !== undefined && cultivation >= threshold;
      breakthroughHotspot.icon.setColor(breakthroughHotspot.ready ? "#f9d58b" : "#f4dca6");
    }
    this.message.setText(this.activity
      ? "Đang bế quan · Còn " + this.activity.remaining + " giây"
      : this.character.mapJournal ?? "Chạm vào bồ đoàn để bắt đầu bế quan.");
    this.progressTrack.setVisible(Boolean(this.activity));
    this.progressFill.setVisible(Boolean(this.activity));
    if (this.activity) this.progressFill.setScale(Phaser.Math.Clamp(1 - this.activity.remaining / DURATION, 0, 1), 1);
  }
}
