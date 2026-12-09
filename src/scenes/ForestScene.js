import Phaser from "phaser";
import { addButton, addText } from "../lib/ui.js";
import { loadGameSave, persistGameSave } from "../lib/save.js";
import { gainCultivation } from "../lib/characters.js";
import { calculateCombatStats } from "../lib/combat-stats.js";

// Thời gian và phần thưởng chỉ phục vụ dựng vòng khám phá.
const DURATION = 10;

export default class ForestScene extends Phaser.Scene {
  constructor() { super("ForestScene"); }

  create({ characterId }) {
    this.character = loadGameSave().characters.find(item => item.id === characterId);
    if (!this.character) { this.registry.get("entry").onBack(); return; }
    this.activity = this.character.mapActivity?.locationId === "forest" ? this.character.mapActivity : null;
    this.saving = false;
    this.failed = false;
    this.elapsed = 0;
    this.skipFrame = true;
    this.battle = null;
    this.battleElapsed = 0;
    const { width, height } = this.scale.gameSize;
    const portrait = width < height;

    // Cảnh thử dựng bằng hình khối, không phụ thuộc asset bên ngoài.
    const g = this.add.graphics();
    g.fillStyle(0x111f29).fillRect(0, 0, width, height);
    g.fillStyle(0x1d3638).fillRect(0, height * .25, width, height * .48);
    g.fillStyle(0x28443c).fillRect(0, height * .42, width, height * .31);
    // Trăng mờ, núi xa và các lớp rừng tạo chiều sâu.
    g.fillStyle(0xa2c3a8, .18).fillCircle(width * .78, height * .26, 46);
    g.fillStyle(0xc2d8b1, .45).fillCircle(width * .78, height * .26, 29);
    for (let i = 0; i < 16; i++) {
      const x = width * i / 15;
      const crownY = height * (.29 + (i % 3) * .025);
      g.fillStyle(0x203936).fillRect(x - 8, crownY, 16, height * .35);
      g.fillStyle(i % 2 ? 0x304e43 : 0x29483d);
      g.fillRect(x - 28, crownY - 25, 56, 47).fillRect(x - 18, crownY - 43, 36, 22);
    }
    g.fillStyle(0x9fb6a4, .12).fillRect(0, height * .53, width, height * .035);
    g.fillStyle(0xb5c8a8, .08).fillRect(0, height * .57, width, height * .02);
    for (let i = 0; i < 7; i++) {
      const x = width * (i / 6), y = height * (.39 + (i % 2) * .035);
      g.fillStyle(0x182e28).fillRect(x - 14, y, 28, height * .37);
      g.fillStyle(0x294639).fillRect(x - 11, y + 16, 6, height * .29);
      g.fillStyle(i % 2 ? 0x284b39 : 0x213e31);
      g.fillRect(x - 47, y - 42, 94, 48).fillRect(x - 32, y - 67, 64, 29);
      g.fillStyle(0x375a43).fillRect(x - 28, y - 51, 23, 8);
    }
    g.fillStyle(0x263d31).fillRect(0, height * .72, width, height * .28);
    g.fillStyle(0x435740).fillRect(0, height * .80, width, height * .10);
    g.fillStyle(0x526047).fillRect(0, height * .83, width, height * .045);
    for (let i = 0; i < 42; i++) {
      const x = ((i * 79 + 19) % 997) / 997 * width;
      const y = height * (.73 + ((i * 47) % 97) / 97 * .19);
      g.fillStyle(i % 3 ? 0x62704b : 0x97a770, .7).fillRect(x, y, 4 + i % 3 * 3, 3);
    }
    // Bia đá và đốm linh hỏa là chi tiết trang trí, chưa phải nội dung tương tác.
    g.fillStyle(0x43534a).fillRect(width * .12, height * .65, 38, height * .13);
    g.fillStyle(0x6c7861).fillRect(width * .12 + 5, height * .65 + 6, 28, 5);
    g.fillStyle(0x8ab79b, .7).fillRect(width * .12 + 17, height * .69, 4, 16);
    for (let i = 0; i < 14; i++) {
      const x = width * (((i * 61 + 37) % 97) / 97);
      const y = height * (.34 + ((i * 31) % 40) / 100);
      g.fillStyle(0xa4d9a4, .55).fillRect(x, y, 3, 3);
    }
    addText(this, width / 2, 24, "U MINH YÊU LÂM", {
      fontSize: portrait ? "21px" : "25px", color: "#f5e6bf", stroke: "#10201a", strokeThickness: 4,
    }).setOrigin(.5, 0);
    addText(this, width / 2, 56, "Bí cảnh thử nghiệm · Luyện Khí tầng 6", {
      fontSize: "13px", color: "#d2ddbf", stroke: "#10201a", strokeThickness: 3,
    }).setOrigin(.5, 0);

    const appearance = this.character.appearance === "female" ? "disciple-female-walk" : "disciple-male-walk";
    this.walkAnimation = `${appearance}-forest-walking`;
    if (!this.anims.exists(this.walkAnimation)) this.anims.create({
      key: this.walkAnimation, frames: this.anims.generateFrameNumbers(appearance, { start: 0, end: 3 }),
      frameRate: 7, repeat: -1,
    });
    this.groundY = height * .84;
    this.herbX = width * .7;
    this.shadow = this.add.ellipse(width * .3, this.groundY + 3, 48, 10, 0x101f19, .45);
    this.player = this.add.sprite(width * .3, height * .84, appearance, 1)
      .setOrigin(.5, .95).setDisplaySize(portrait ? 65 : 85, portrait ? 105 : 140);
    this.input.on("pointerdown", pointer => {
      if (pointer.y > height * .60 && pointer.y < height - 112 && !this.input.hitTestPointer(pointer).length) this.walkTo(pointer.x);
    });
    this.herb = this.add.image(width * .7, height * .77, "item-linh-thao")
      .setDisplaySize(58, 58).setInteractive({ useHandCursor: true });
    this.herb.on("pointerdown", () => this.approachHerb());
    addText(this, width * .7, height * .77 - 48, "Linh Thảo", {
      fontSize: "14px", color: "#f5e6bf", stroke: "#10201a", strokeThickness: 4,
    }).setOrigin(.5);
    // Ma thú tạm thời được vẽ bằng hình khối; không sử dụng asset chưa rõ quyền.
    this.beast = this.add.container(width * .86, height * .73);
    const beastArt = this.add.graphics();
    beastArt.fillStyle(0x111b1a).fillRect(-34, -20, 68, 37);
    beastArt.fillStyle(0x344337).fillRect(-29, -25, 53, 35);
    beastArt.fillStyle(0x1b2a23).fillRect(-35, -9, 16, 32).fillRect(10, -9, 15, 32);
    beastArt.fillStyle(0x465342).fillRect(9, -33, 27, 28);
    beastArt.fillStyle(0x172720).fillRect(10, -42, 8, 16).fillRect(29, -41, 8, 16);
    beastArt.fillStyle(0xf1a467).fillRect(16, -25, 5, 4).fillRect(29, -25, 5, 4);
    this.beast.add(beastArt).setSize(86, 80).setInteractive({ useHandCursor: true });
    this.beast.on("pointerdown", () => this.startBattle());
    addText(this, width * .86, height * .73 - 56, "U Ảnh Thú", {
      fontSize: "13px", color: "#f4c79d", stroke: "#10201a", strokeThickness: 4,
    }).setOrigin(.5);

    this.status = addText(this, width / 2, height * .16, "", {
      fontSize: "15px", color: "#f5e6bf", stroke: "#10201a", strokeThickness: 4,
      wordWrap: { width: width - 36 }, align: "center",
    }).setOrigin(.5, 0);
    this.progressTrack = this.add.rectangle(width / 2, height * .23, 180, 6, 0x182c25).setStrokeStyle(1, 0x9aaa7d);
    this.progressFill = this.add.rectangle(width / 2 - 88, height * .23, 176, 4, 0xadd495).setOrigin(0, .5);
    addButton(this, width / 2, height - 130, Math.min(width - 32, 280), 44,
      "Khiêu chiến U Ảnh Thú", () => this.startBattle(), { fontSize: "14px", fill: 0x56372e });
    addButton(this, width / 2, height - 78, Math.min(width - 32, 280), 46,
      "Thu thập · 10 giây · +1 thảo", () => this.approachHerb(), { fontSize: "14px" });
    addButton(this, width / 2, height - 25, Math.min(width - 32, 200), 42,
      "Về bản đồ", () => { if (!this.saving && !this.failed) this.registry.get("entry").onMap(); }, { fontSize: "15px" });

    this.visibilityHandler = () => { this.skipFrame = true; };
    document.addEventListener("visibilitychange", this.visibilityHandler);
    this.events.once("shutdown", () => document.removeEventListener("visibilitychange", this.visibilityHandler));
    this.refresh();
  }

  walkTo(x, onArrival) {
    if (this.failed || this.activity || this.battle) return;
    this.pendingGather = false;
    const target = Phaser.Math.Clamp(x, 35, this.scale.gameSize.width - 35);
    this.tweens.killTweensOf(this.player);
    this.player.setFlipX(target < this.player.x).play(this.walkAnimation, true);
    this.tweens.add({
      targets: this.player, x: target, duration: Math.max(120, Math.abs(target - this.player.x) * 5),
      onUpdate: () => this.shadow.setX(this.player.x),
      onComplete: () => { this.player.stop().setFrame(1); onArrival?.(); },
    });
  }

  approachHerb() {
    if (this.failed || this.activity || this.battle) return;
    this.walkTo(this.herbX, () => {
      // Ghi mỗi giây có thể đang chờ xác nhận lúc nhân vật đến nơi.
      if (this.saving) this.pendingGather = true;
      else this.startGathering();
    });
  }

  startGathering() {
    if (this.saving || this.failed || this.activity || this.battle) return;
    if (this.character.mapActivity && this.character.mapActivity.locationId !== "forest") {
      this.status.setText("Hãy hoàn tất hoạt động hiện tại trước khi thu thập.");
      return;
    }
    const herbs = this.character.inventory?.linh_thao ?? 0;
    if (!Number.isSafeInteger(herbs) || herbs < 0 || herbs >= Number.MAX_SAFE_INTEGER) {
      this.status.setText("Số lượng Linh Thảo không hợp lệ.");
      return;
    }
    this.activity = { locationId: "forest", kind: "gather_herbs", remaining: DURATION };
    this.commit({ ...this.character, mapLocationId: "forest", mapActivity: this.activity });
    this.refresh();
  }

  startBattle() {
    if (this.failed || this.saving || this.activity || this.battle) return;
    if (this.character.mapActivity) {
      this.status.setText("Hãy hoàn tất hoạt động hiện tại trước khi chiến đấu.");
      return;
    }
    this.pendingGather = false;
    this.tweens.killTweensOf(this.player);
    this.player.stop().setFrame(1);
    const stats = calculateCombatStats(this.character);
    this.battle = { health: stats.maxHealth, maxHealth: stats.maxHealth, attack: stats.attack, defense: stats.defense, beastHealth: 120 };
    this.battleElapsed = 0;
    this.beast.setAlpha(1);
    this.refresh();
  }

  update(_time, delta) {
    if (!this.character || this.saving || this.failed || document.hidden) return;
    if (this.pendingGather) { this.pendingGather = false; this.startGathering(); return; }
    if (this.skipFrame) { this.skipFrame = false; return; }
    if (this.battle) {
      this.battleElapsed += Math.min(delta, 1000);
      if (this.battleElapsed >= 1000) {
        this.battleElapsed = 0;
        const battle = this.battle;
        battle.beastHealth = Math.max(0, battle.beastHealth - Math.max(1, battle.attack - 5));
        if (battle.beastHealth > 0) battle.health = Math.max(0, battle.health - Math.max(1, 24 - battle.defense));
        if (battle.beastHealth === 0 || battle.health === 0) {
          const won = battle.beastHealth === 0;
          this.battle = null;
          this.beast.setAlpha(won ? .35 : 1);
          this.battleResult = won ? "Đã đánh bại U Ảnh Thú · Không có chiến lợi phẩm (thử nghiệm)." : "Bại trận · Không mất vật phẩm (thử nghiệm).";
          this.registry.get("entry").onLog?.("Chiến đấu", this.battleResult);
        }
        this.refresh();
      }
      return;
    }
    this.elapsed += delta;
    if (this.elapsed < 1000) return;
    this.elapsed = 0;
    let next = { ...this.character, worldSeconds: (this.character.worldSeconds ?? 0) + 1 };
    let completedJournal;
    if (this.activity) {
      const previous = this.activity;
      const remaining = previous.remaining - 1;
      this.activity = remaining > 0 ? { ...previous, remaining } : null;
      next.mapActivity = this.activity;
      if (!this.activity) {
        if (previous.kind === "gather_herbs") {
          const herbs = next.inventory?.linh_thao ?? 0;
          if (!Number.isSafeInteger(herbs) || herbs < 0 || herbs >= Number.MAX_SAFE_INTEGER) {
            this.failed = true;
            this.status.setText("Số lượng Linh Thảo không hợp lệ. Tải lại trang.");
            return;
          }
          next.inventory = { ...(next.inventory ?? {}), linh_thao: herbs + 1 };
          next.mapJournal = "Thu thập hoàn tất · +1 Linh Thảo (thử nghiệm)";
        } else {
          next = gainCultivation(next, 60);
          next.mapJournal = "Ngao du hoàn tất · +60 tu vi";
        }
        completedJournal = next.mapJournal;
      }
    }
    this.commit(next, completedJournal);
    this.refresh();
  }

  commit(character, completedJournal) {
    const save = loadGameSave();
    const index = save.characters.findIndex(item => item.id === character.id);
    if (index < 0) { this.failed = true; this.status.setText("Không tìm thấy nhân vật. Tải lại trang."); return; }
    save.characters[index] = character;
    save.activeCharacterId = character.id;
    this.saving = true;
    this.character = character;
    persistGameSave(save)
      .then(() => {
        if (this.scene.isActive() && completedJournal) this.registry.get("entry").onLog?.("Khám phá", completedJournal);
      })
      .catch(error => { this.failed = true; this.registry.get("entry").onSaveError?.(error); })
      .finally(() => { this.saving = false; });
  }

  refresh() {
    if (this.failed) return;
    const label = this.activity?.kind === "gather_herbs" ? "Thu thập Linh Thảo" : "Ngao du";
    this.status.setText(this.battle
      ? `Chiến đấu tự động · Sinh lực ${this.battle.health}/${this.battle.maxHealth}\nU Ảnh Thú ${this.battle.beastHealth}/120 · Về bản đồ để rút lui`
      : this.activity
      ? `${label} · Còn ${this.activity.remaining} giây`
      : `${this.battleResult ?? this.character.mapJournal ?? "Chạm mặt đất để di chuyển."}\nChạm Linh Thảo hoặc U Ảnh Thú · Bản thử nghiệm.`);
    this.progressTrack.setVisible(Boolean(this.activity));
    this.progressFill.setVisible(Boolean(this.activity));
    if (this.activity) this.progressFill.setScale(Phaser.Math.Clamp(1 - this.activity.remaining / DURATION, 0, 1), 1);
  }
}
