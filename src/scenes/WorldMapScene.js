import { addButton, addText } from "../lib/ui.js";
import { getActiveCharacter, loadGameSave, persistGameSave } from "../lib/save.js";
import { gainCultivation, levelLabel } from "../lib/characters.js";
import { LOCATIONS } from "../lib/locations.js";

const SESSION_SECONDS = 10;
const BE_QUAN = { label: "Bế quan", reward: 100 };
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
      this.scene.start("CharacterSelectScene");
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

    this.add.image(480, 300, "world-map").setDisplaySize(1067, 600);
    this.add.rectangle(480, 33, 960, 66, 0x142320, 0.95);
    this.add.rectangle(480, 510, 960, 180, 0x142320, 0.95);

    this.profile = this.text(24, 12, "", "17px");
    this.clock = this.text(24, 38, "", "13px");
    addButton(this, 860, 33, 154, 38, "Đổi nhân vật", () => {
      this.scene.start("CharacterSelectScene");
    }, { fontSize: "16px" });

    this.markers = LOCATIONS.map((location) => {
      const marker = addButton(
        this, location.x * 9.6, 72 + location.y * 4.6, 106, 34, location.short,
        () => {
          this.location = location;
          this.notice = "";
          this.refresh();
        },
        { fill: 0x293e38, hoverFill: 0x495b45, fontSize: "15px" },
      );
      return { location, marker };
    });

    this.title = this.text(24, 434, "", "22px");
    this.description = this.text(24, 468, "", "15px", 640);
    this.requirement = this.text(24, 516, "", "14px");
    this.status = this.text(24, 552, "", "15px", 900);
    this.action = addButton(this, 830, 474, 200, 42, "", () => this.startActivity(), {
      fontSize: "16px",
    });
    this.actionLabel = this.text(830, 474, "", "16px").setOrigin(0.5);
    this.notice = this.character.mapJournal ?? "";

    const skipNextFrame = () => { this.skipFrame = true; };
    document.addEventListener("visibilitychange", skipNextFrame);
    this.events.once("shutdown", () => {
      document.removeEventListener("visibilitychange", skipNextFrame);
    });
    this.refresh();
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
    const canStart = unlocked && mode && !this.activity;
    this.title.setText(this.location.name);
    this.description.setText(this.location.desc);
    this.requirement.setText(unlocked
      ? (mode ? "Đã mở khóa" : "Hoạt động đang phát triển")
      : `Cần Luyện Khí tầng ${this.location.minLevel}`);
    this.action.setVisible(Boolean(canStart));
    this.actionLabel.setVisible(Boolean(canStart)).setText(mode?.label ?? "");
    const activeLocation = LOCATIONS.find((item) => item.id === this.activity?.locationId);
    this.status.setText(activeLocation
      ? `${this.getMode(activeLocation).label} tại ${activeLocation.name} · Còn ${this.activity.remaining} giây`
      : this.notice);
  }

  startActivity() {
    if (this.activity || !this.isUnlocked(this.location) || !this.getMode(this.location)) return;
    this.elapsed = 0;
    this.activity = { locationId: this.location.id, remaining: SESSION_SECONDS };
    this.commit({ ...this.character, mapLocationId: this.location.id, mapActivity: this.activity });
    this.refresh();
  }

  update(_time, delta) {
    if (!this.character || document.hidden) return;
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
    persistGameSave(save);
    this.character = character;
  }
}
