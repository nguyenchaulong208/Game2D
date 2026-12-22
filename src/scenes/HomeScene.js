import Phaser from "phaser";
import { addText, addButton, FONT } from "../lib/ui.js";
import { loadGameSave, getActiveCharacter, persistGameSave } from "../lib/save.js";
import { levelLabel, getRootName } from "../lib/characters.js";
import { addStatusBar, addTabBar, addCharacterStats, addCultivationModes } from "../ui/components.js";

export default class HomeScene extends Phaser.Scene {
  constructor() {
    super("HomeScene");
  }

  init(data) {
    this.characterId = data?.characterId ?? null;
    this.activeTabIndex = 0;
    this.updateTimer = 0;
  }

  preload() {
    // Load UI assets
    this.load.image("jade-lake", "assets/ui/home/jade-lake.png");
    this.load.image("avatar-male", "assets/ui/character/avatar-male.png");
    this.load.image("meditation-male", "assets/ui/character/meditation-male.png");
    this.load.image("van-chau", "assets/ui/world/van-chau.png");
  }

  create() {
    const save = loadGameSave();
    const selected = this.characterId
      ? save.characters.find((char) => char.id === this.characterId)
      : null;
    this.character = selected ?? getActiveCharacter(save);

    if (!this.character) {
      this.scene.start("CharacterSelectScene");
      return;
    }

    this.save = save;
    this.currentTabContent = null;

    // Background - Jade Lake (home scene backdrop)
    this.add.image(480, 300, "jade-lake")
      .setOrigin(0.5)
      .setAlpha(0.95);

    // Header title with avatar
    this.add.image(480, 40, "avatar-male")
      .setOrigin(0.5)
      .setScale(0.3);

    addText(this, 480, 10, "TIÊN ĐẠO", {
      fontSize: "28px",
      fontStyle: "bold",
      color: "#c4a970",
      shadow: { offsetX: 2, offsetY: 2, color: "#000000", blur: 4, fill: true },
    }).setOrigin(0.5);

    // Status bar (4 chỉ số)
    this.statusBar = addStatusBar(this, {
      x: 480,
      y: 90,
      width: 820,
      height: 48,
      tuVi: this.character.cultivation,
      mau: this.character.maxHp ?? 1000,
      phapLuc: this.character.phapLuc ?? 500,
      tuViNgay: this.character.dailyCultivation ?? 0,
    });

    // Tab content container (background)
    this.tabContainer = addTabBar(this, {
      x: 480,
      y: 340,
      width: 820,
      height: 400,
    });

    // Tab bar (7 tabs)
    const tabs = [
      { id: 0, icon: "👤", label: "Nhân Vật" },
      { id: 1, icon: "☯", label: "Tu luyện" },
      { id: 2, icon: "📜", label: "Công pháp" },
      { id: 3, icon: "🎒", label: "Túi đồ" },
      { id: 4, icon: "🗺️", label: "Bí cảnh" },
      { id: 5, icon: "⚔️", label: "Tông môn" },
      { id: 6, icon: "⚙️", label: "Thêm" },
    ];

    this.addTabBar(tabs);

    // Render initial tab content
    this.renderTabContent(this.activeTabIndex);

    // Back button
    addButton(this, 40, 40, 100, 36, "← Menu", () => {
      this.scene.start("MainMenuScene");
    }, { fontSize: "16px", quiet: true });

    // Character avatar on home screen
    this.meditatingCharacter = this.add.image(700, 400, "meditation-male")
      .setOrigin(0.5)
      .setScale(0.8);

    // Idle animation for character
    this.meditatingCharacter.play({ key: "idle" });
  }

  addTabBar(tabs) {
    this.tabBar = addTabBar(this, {
      x: 480,
      y: 555,
      width: 820,
      height: 52,
      tabs: tabs.map((t) => ({ icon: t.icon, label: t.label })),
      activeTab: this.activeTabIndex,
      onTabClick: (index) => {
        this.activeTabIndex = index;
        this.renderTabContent(index);
      },
    });
  }

  renderTabContent(tabIndex) {
    // Clear previous content
    if (this.currentTabContent) {
      this.currentTabContent.destroy();
      this.currentTabContent = null;
    }

    switch (tabIndex) {
      case 0:
        this.renderCharacterTab();
        break;
      case 1:
        this.renderCultivationTab();
        break;
      case 2:
        this.renderSkillsTab();
        break;
      case 3:
        this.renderInventoryTab();
        break;
      case 4:
        this.renderSecretRealmTab();
        break;
      case 5:
        this.renderSectTab();
        break;
      case 6:
        this.renderSettingsTab();
        break;
      default:
        this.renderCharacterTab();
    }
  }

  // ============================================================
  // TAB 0: NHÂN VẬT - 5 chỉ số
  // ============================================================
  renderCharacterTab() {
    const char = this.character;
    const stats = [
      { icon: "⚔️", label: "Lực chiến", value: char.combatPower ?? 0, color: "#e25e5e" },
      { icon: "🧠", label: "Thông tuệ", value: char.intelligence ?? 0, color: "#5e8ce2" },
      { icon: "💨", label: "Tốc độ", value: char.speed ?? 0, color: "#5ee28c" },
      { icon: "💥", label: "Công kích", value: char.attack ?? 0, color: "#e2a85e" },
      { icon: "🛡️", label: "Phòng thủ", value: char.defense ?? 0, color: "#8c5ee2" },
    ];

    addCharacterStats(this, {
      x: 480,
      y: 260,
      stats: stats,
    });

    // Character info
    const info = [
      `Cảnh giới: ${levelLabel(char)}`,
      `Linh căn: ${getRootName(char.rootCode)}`,
      `Ngộ tính: ${char.talent ?? "?"}/100`,
      `Tu vi: ${char.cultivation.toLocaleString("vi-VN")}`,
      `Huyết mạch: ${char.bloodline ?? "Không"}`,
    ];

    info.forEach((text, i) => {
      addText(this, 160, 180 + i * 35, text, {
        fontSize: "16px",
        color: "#d4c4a0",
        align: "left",
      });
    });
  }

  // ============================================================
  // TAB 1: TU LUYỆN - 4 chế độ
  // ============================================================
  renderCultivationTab() {
    const modes = [
      {
        icon: "🧘",
        label: "Tu luyện",
        desc: "Tăng tu vi cơ bản",
        onAction: () => this.doCultivation(),
      },
      {
        icon: "🏔️",
        label: "Bế quan",
        desc: "Tăng tốc tu vi 2x",
        onAction: () => this.doCaveCultivation(),
      },
      {
        icon: "🌍",
        label: "Ngao du",
        desc: "Khám phá + kỳ ngộ",
        onAction: () => this.doRealmCultivation(),
      },
      {
        icon: "💊",
        label: "Luyện đan",
        desc: "Tạo đan dược",
        onAction: () => this.doAlchemy(),
      },
    ];

    addCultivationModes(this, {
      x: 480,
      y: 280,
      modes: modes,
      onModeClick: (index) => {
        modes[index].onAction();
      },
    });

    // Info text
    addText(this, 480, 420, "Chọn chế độ tu luyện để bắt đầu.", {
      fontSize: "14px",
      color: "#a89574",
      align: "center",
    }).setOrigin(0.5);
  }

  // ============================================================
  // TAB 2: CÔNG PHÁP
  // ============================================================
  renderSkillsTab() {
    const skills = [
      { name: "Luyện Khí Công", level: "Sơ nhập", progress: "75%" },
      { name: "Thiên Linh诀", level: "Tiểu thành", progress: "60%" },
      { name: "Hỏa Diễm Quyết", level: "Đại thành", progress: "90%" },
    ];

    addText(this, 480, 180, "CÔNG PHÁP ĐÃ HỌC", {
      fontSize: "18px",
      color: "#c4a970",
      align: "center",
    }).setOrigin(0.5);

    skills.forEach((skill, i) => {
      const y = 230 + i * 70;

      // Skill card
      this.add.rectangle(480, y, 700, 60, 0x253d25, 0.6)
        .setStrokeStyle(1, 0xb89554, 0.4);

      addText(this, 520, y - 10, skill.name, {
        fontSize: "16px",
        color: "#f7efe2",
        align: "left",
      });

      addText(this, 520, y + 15, `Cấp: ${skill.level}`, {
        fontSize: "13px",
        color: "#a89574",
        align: "left",
      });

      addText(this, 700, y, `Tiến độ: ${skill.progress}`, {
        fontSize: "13px",
        color: "#5ee28c",
        align: "center",
      });

      // Nút lĩnh ngộ
      addButton(
        this,
        750,
        y - 15,
        120,
        40,
        "Lĩnh ngộ",
        () => this.doEnlightenment(skill.name),
        { fontSize: "14px" }
      );
    });
  }

  // ============================================================
  // TAB 3: TÚI ĐỒ
  // ============================================================
  renderInventoryTab() {
    const items = [
      { name: "Linh thạch", type: "tài nguyên", qty: 1250, icon: "💎" },
      { name: "Trúc Cơ Đan", type: "đan dược", qty: 3, icon: "💊" },
      { name: "Kiếm tiên", type: "vũ khí", qty: 1, icon: "⚔️", equipped: true },
    ];

    addText(this, 480, 180, "TÚI ĐỒ", {
      fontSize: "18px",
      color: "#c4a970",
      align: "center",
    }).setOrigin(0.5);

    items.forEach((item, i) => {
      const y = 230 + i * 80;

      // Item card
      this.add.rectangle(480, y, 700, 70, 0x253d25, 0.6)
        .setStrokeStyle(1, 0xb89554, 0.4);

      addText(this, 520, y - 5, `${item.icon} ${item.name}`, {
        fontSize: "16px",
        color: item.equipped ? "#e2c45e" : "#f7efe2",
        align: "left",
      });

      addText(this, 520, y + 20, `Số lượng: ${item.qty}`, {
        fontSize: "13px",
        color: "#a89574",
        align: "left",
      });

      if (item.equipped) {
        addText(this, 700, y, "Đang dùng", {
          fontSize: "13px",
          color: "#5ee28c",
          align: "center",
        });
      }
    });

    addButton(
      this,
      650,
      430,
      200,
      44,
      "Phân giải",
      () => this.doRefine(),
      { fontSize: "16px" }
    );
  }

  // ============================================================
  // TAB 4: BÍ CẢNH
  // ============================================================
  renderSecretRealmTab() {
    const realms = [
      { name: "Rừng thiêng", level: "Luyện Khí 1", desc: "Khám phá cơ duyên" },
      { name: "Động tiên", level: "Luyện Khí 3", desc: "Nhật nguyệt tinh hoa" },
      { name: "Tháp Tu Luyện", level: "Luyện Khí 5", desc: "Luyện kỹ năng" },
    ];

    addText(this, 480, 180, "BÍ CẢNH", {
      fontSize: "18px",
      color: "#c4a970",
      align: "center",
    }).setOrigin(0.5);

    realms.forEach((realm, i) => {
      const y = 230 + i * 80;
      const unlocked = true; // TODO: check unlock

      this.add.rectangle(480, y, 700, 70, 0x253d25, unlocked ? 0.6 : 0.3)
        .setStrokeStyle(1, unlocked ? 0xb89554 : 0x5e4e3a, 0.4);

      addText(this, 520, y - 5, realm.name, {
        fontSize: "16px",
        color: unlocked ? "#f7efe2" : "#5e4e3a",
        align: "left",
      });

      addText(this, 520, y + 20, `${realm.level} · ${realm.desc}`, {
        fontSize: "13px",
        color: unlocked ? "#a89574" : "#3a2e1e",
        align: "left",
      });

      if (unlocked) {
        addButton(
          this,
          750,
          y - 15,
          120,
          40,
          "Bắt đầu",
          () => this.startSecretRealm(realm.name),
          { fontSize: "14px" }
        );
      }
    });
  }

  // ============================================================
  // TAB 5: TÔNG MÔN
  // ============================================================
  renderSectTab() {
    const sects = [
      { name: "Tông chính phái", reputation: 100, members: 50 },
      { name: "Ma đạo", reputation: 80, members: 40 },
      { name: "Trung lập", reputation: 60, members: 30 },
    ];

    addText(this, 480, 180, "TÔNG MÔN", {
      fontSize: "18px",
      color: "#c4a970",
      align: "center",
    }).setOrigin(0.5);

    sects.forEach((sect, i) => {
      const y = 230 + i * 90;

      this.add.rectangle(480, y, 700, 80, 0x253d25, 0.6)
        .setStrokeStyle(1, 0xb89554, 0.4);

      addText(this, 520, y - 10, sect.name, {
        fontSize: "18px",
        color: "#f7efe2",
        align: "left",
      });

      addText(this, 520, y + 20, `Danh vọng: ${sect.reputation} · Đệ tử: ${sect.members}`, {
        fontSize: "13px",
        color: "#a89574",
        align: "left",
      });
    });

    addButton(
      this,
      300,
      430,
      160,
      44,
      "Gia nhập",
      () => this.joinSect(),
      { fontSize: "16px" }
    );

    addButton(
      this,
      500,
      430,
      160,
      44,
      "Chiến tranh",
      () => this.warSect(),
      { fontSize: "16px" }
    );
  }

  // ============================================================
  // TAB 6: THÊM - CÀI ĐẶT
  // ============================================================
  renderSettingsTab() {
    addText(this, 480, 180, "CÀI ĐẶT", {
      fontSize: "18px",
      color: "#c4a970",
      align: "center",
    }).setOrigin(0.5);

    const settings = [
      { label: "🔊 Âm thanh", value: "Bật", action: "toggleSound" },
      { label: "🎵 Nhạc nền", value: "Bật", action: "toggleMusic" },
      { label: "🌙 Chế độ tối", value: "Không", action: "toggleDarkMode" },
      { label: "💾 Xuất save", value: "JSON", action: "exportSave" },
      { label: "📥 Nhập save", value: "JSON", action: "importSave" },
      { label: "ℹ️ Thông tin", value: "v1.0.0", action: "showInfo" },
    ];

    settings.forEach((item, i) => {
      const y = 230 + i * 65;

      this.add.rectangle(480, y, 700, 55, 0x253d25, 0.5)
        .setStrokeStyle(1, 0xb89554, 0.3)
        .setInteractive({ useHandCursor: true });

      addText(this, 520, y - 5, item.label, {
        fontSize: "16px",
        color: "#f7efe2",
        align: "left",
      });

      addText(this, 700, y - 5, item.value, {
        fontSize: "16px",
        color: "#a89574",
        align: "right",
      });
    });
  }

  // ============================================================
  // ACTION FUNCTIONS
  // ============================================================
  doCultivation() {
    const updated = this.character;
    updated.cultivation += 100;
    this.commit(updated);
    this.showToast("Tu luyện thành công! +100 tu vi");
  }

  doCaveCultivation() {
    const updated = this.character;
    updated.cultivation += 200;
    this.commit(updated);
    this.showToast("Bế quan thành công! +200 tu vi");
  }

  doRealmCultivation() {
    const updated = this.character;
    updated.cultivation += 150;
    updated.dailyCultivation = (updated.dailyCultivation ?? 0) + 50;
    this.commit(updated);
    this.showToast("Ngao du thành công! +150 tu vi, +50 tu vi ngày");
  }

  doAlchemy() {
    this.showToast("Luyện đan đang được phát triển");
  }

  doEnlightenment(skillName) {
    this.showToast(`Đang lĩnh ngộ ${skillName}...`);
  }

  doRefine() {
    this.showToast("Phân giải vật phẩm đang được phát triển");
  }

  startSecretRealm(realmName) {
    this.showToast(`Đang vào ${realmName}...`);
  }

  joinSect() {
    this.showToast("Gia nhập tông môn đang được phát triển");
  }

  warSect() {
    this.showToast("Chiến tranh tông môn đang được phát triển");
  }

  showToast(message) {
    const toast = this.add.rectangle(480, 500, 600, 50, 0x1a2e1a, 0.9)
      .setStrokeStyle(2, 0xb89554, 0.6);

    addText(this, 480, 500, message, {
      fontSize: "16px",
      color: "#f7efe2",
      align: "center",
    });

    this.tweens.add({
      targets: toast,
      alpha: 0,
      delay: 2000,
      duration: 500,
      onUpdate: () => {
        if (toast.alpha <= 0.1) {
          toast.destroy();
        }
      },
    });
  }

  commit(character) {
    const index = this.save.characters.findIndex((c) => c.id === character.id);
    if (index >= 0) {
      this.save.characters[index] = character;
      this.character = character;
      persistGameSave(this.save);
    }
  }
}
