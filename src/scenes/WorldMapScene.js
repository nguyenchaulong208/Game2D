import { addButton, addText } from "../lib/ui.js";
import { getActiveCharacter, loadGameSave, persistGameSave } from "../lib/save.js";
import { gainCultivation, levelLabel } from "../lib/characters.js";
import { LOCATIONS } from "../lib/locations.js";

const SESSION_SECONDS = 10;
const BE_QUAN = { label: "Tiến vào", reward: 100 };
const NGAO_DU = { label: "Ngao du", reward: 60 };

export default class WorldMapScene extends Phaser.Scene {
  constructor() {
    super("WorldMapScene");
  }

  create(data) {
    this.save = loadGameSave();
    this.character = this.save.characters.find((item) => item.id === data?.characterId)
      ?? getActiveCharacter(this.save);

    if (!this.character) {
      this.registry.get("entry").onBack();
      return;
    }

    const savedActivity = this.character.mapActivity;
    const activityLocation = LOCATIONS.find((item) => item.id === savedActivity?.locationId);
    this.activity = activityLocation && this.getMode(activityLocation) && savedActivity.remaining > 0
      ? savedActivity
      : null;
    this.location = LOCATIONS.find((item) => item.id === this.character.mapLocationId)
      ?? LOCATIONS.find((item) => item.id === "cave");
    this.elapsed = 0;
    this.skipFrame = true;

    const { width, height } = this.scale.gameSize;
    const portrait = width < height;
    const headerHeight = portrait ? 125 : 66;
    const detailsY = portrait ? 476 : 420;
    const padding = 18;
    const contentWidth = width - padding * 2;

    const background = this.add.image(width / 2, height / 2, "world-map");
    background.setScale(Math.max(width / background.width, height / background.height));
    this.add.rectangle(width / 2, headerHeight / 2, width, headerHeight, 0x142320, 0.95);
    this.add.rectangle(width / 2, (detailsY + height) / 2, width, height - detailsY, 0x142320, 0.95);

    this.profile = this.text(padding, 10, "", portrait ? "18px" : "17px", portrait ? contentWidth : 725);
    this.clock = this.text(padding, portrait ? 58 : 38, "", "13px", contentWidth);
    addButton(this, portrait ? 92 : 860, portrait ? 100 : 33, 148, portrait ? 44 : 38, "Đổi nhân vật", () => {
      this.registry.get("entry").onBack();
    }, { fontSize: "16px" });

    const markerWidth = portrait ? 92 : 106;
    const mapHeight = detailsY - headerHeight;
    this.markers = LOCATIONS.map((location) => {
      const x = Phaser.Math.Clamp(location.x * width / 100, markerWidth / 2 + 4, width - markerWidth / 2 - 4);
      const y = headerHeight + location.y * mapHeight / 100;
      const marker = addButton(
        this, x, y, markerWidth, portrait ? 46 : 34, location.short,
        () => {
          this.location = location;
          this.notice = "";
          this.refresh();
        },
        { fill: 0x293e38, hoverFill: 0x495b45, fontSize: "15px" },
      );
      return { location, marker };
    });

    this.title = this.text(padding, detailsY + 14, "", "22px", contentWidth);
    this.description = this.text(padding, detailsY + 48, "", "16px", portrait ? contentWidth : 640);
    this.requirement = this.text(padding, detailsY + (portrait ? 126 : 96), "", "14px", contentWidth);
    this.status = this.text(padding, detailsY + (portrait ? 150 : 132), "", "15px", contentWidth);
    const actionX = portrait ? width / 2 : 830;
    const actionY = portrait ? height - 44 : 474;
    this.action = addButton(this, actionX, actionY, portrait ? contentWidth : 200, 46, "", () => this.startActivity(), {
      fontSize: "16px",
    });
    this.actionLabel = this.text(actionX, actionY, "", "16px").setOrigin(0.5);
    this.notice = this.character.mapJournal ?? "";

    const skipNextFrame = () => { this.skipFrame = true; };
    document.addEventListener("visibilitychange", skipNextFrame);
    this.events.once("shutdown", () => {
      document.removeEventListener("visibilitychange", skipNextFrame);
    });
    this.refresh();
    this.registry.get("entry").onReady?.();
  }

  text(x, y, value, fontSize, width = 900) {
    return addText(this, x, y, value, {
      fontSize, color: "#f4ead4", align: "left", wordWrap: { width },
    });
  }

  isUnlocked(location) {
    return this.character.realmCode !== "luyen_khi"
      || this.character.levelIndex >= location.minLevel;
  }

  getMode(location) {
    if (location.id === "cave") return BE_QUAN;
    if (location.id === "realm" || location.id === "forest") return NGAO_DU;
    return null;
  }

  refresh() {
    const character = this.character;
    this.profile.setText(`${character.name}   ·   ${levelLabel(character)}   ·   Tu vi ${character.cultivation}`);
    const seconds = character.worldSeconds ?? 0;
    this.clock.setText(`Thiên địa · Tháng ${Math.floor(seconds / 3600) + 1} · ${seconds % 3600}/3600 giây chơi`);

    this.markers.forEach(({ location, marker }) => {
      marker.setStrokeStyle(location === this.location ? 2 : 1, 0xe2bd72);
      marker.setAlpha(this.isUnlocked(location) ? 1 : 0.65);
    });

    const unlocked = this.isUnlocked(this.location);
    const mode = this.getMode(this.location);
    const canStart = unlocked && mode && (!this.activity || this.location.id === "cave");
    this.title.setText(this.location.name);
    this.description.setText(this.location.desc);
    this.requirement.setText(unlocked
      ? (mode ? "Đã mở khóa" : "Hoạt động đang phát triển")
      : `Cần Luyện Khí tầng ${this.location.minLevel}`);
    this.action.setVisible(Boolean(canStart));
    this.action.input.enabled = Boolean(canStart);
    this.actionLabel.setVisible(Boolean(canStart)).setText(mode?.label ?? "");
    const activeLocation = LOCATIONS.find((item) => item.id === this.activity?.locationId);
    this.status.setText(activeLocation
      ? `${activeLocation.id === "cave" ? "Bế quan" : this.getMode(activeLocation).label} tại ${activeLocation.name} · Còn ${this.activity.remaining} giây`
      : this.notice);
  }

  startActivity() {
    if (this.location.id === "cave" && !this.saving) {
      this.scene.start("CaveScene", { characterId: this.character.id });
      return;
    }
    if (this.saving || this.activity || !this.isUnlocked(this.location) || !this.getMode(this.location)) return;
    this.elapsed = 0;
    this.activity = { locationId: this.location.id, remaining: SESSION_SECONDS };
    this.commit({ ...this.character, mapLocationId: this.location.id, mapActivity: this.activity });
    this.refresh();
  }

  update(_time, delta) {
    if (!this.character || this.saving || document.hidden) return;
    if (this.skipFrame) {
      this.skipFrame = false;
      return;
    }

    this.elapsed += delta;
    if (this.elapsed < 1000) return;
    this.elapsed -= 1000;
    let character = { ...this.character, worldSeconds: (this.character.worldSeconds ?? 0) + 1 };

    if (this.activity) {
      const location = LOCATIONS.find((item) => item.id === this.activity.locationId);
      const mode = location && this.getMode(location);
      const remaining = this.activity.remaining - 1;
      this.activity = mode && remaining > 0 ? { ...this.activity, remaining } : null;
      character.mapActivity = this.activity;

      if (mode && !this.activity) {
        character = gainCultivation(character, mode.reward);
        const outcome = mode === NGAO_DU ? " · Kỳ ngộ: tìm thấy linh tuyền cổ" : "";
        const levelUp = character.levelUp ? ` · Lên bậc ${character.levelIndex}` : "";
        this.notice = `${mode.label} hoàn tất · +${mode.reward} tu vi${levelUp}${outcome}`;
        character.mapJournal = this.notice;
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
    this.saving = true;
    this.character = character;
    persistGameSave(save).catch((error) => {
      this.registry.get("entry").onSaveError?.(error);
    }).finally(() => { this.saving = false; });
  }
}
