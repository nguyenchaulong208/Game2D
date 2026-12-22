import { FONT, COLORS } from '../lib/ui.js';

// ============================================================
// STATUS BAR - Thanh trạng thái 4 chỉ số (top bar)
// ============================================================

export function addStatusBar(scene, options = {}) {
  const {
    x = 480,
    y = 24,
    width = 820,
    height = 48,
    tuVi = 0,
    mau = 0,
    phapLuc = 0,
    tuViNgay = 0,
  } = options;

  // Background panel
  scene.add.rectangle(x, y, width, height, 0x1a2e1a, 0.92)
    .setStrokeStyle(2, 0xb89554, 0.6)
    .setOrigin(0.5);

  // 4 chỉ số
  const indicators = [
    { label: 'Tu vi', value: tuVi, icon: '☯', color: '#e2c45e' },
    { label: 'Máu', value: mau, icon: '❤️', color: '#e25e5e' },
    { label: 'Pháp lực', value: phapLuc, icon: '💎', color: '#5ec2e2' },
    { label: 'Tu vi ngày', value: tuViNgay, icon: '⚡', color: '#e2e25e' },
  ];

  const spacing = width / indicators.length;

  indicators.forEach((ind, i) => {
    const ix = x - width / 2 + spacing * (i + 0.5);

    scene.add.text(ix, y - 8, `${ind.icon} ${ind.label}:`, {
      fontFamily: FONT,
      fontSize: '13px',
      color: ind.color,
      align: 'center',
    }).setOrigin(0.5);

    scene.add.text(ix, y + 10, ind.value.toLocaleString('vi-VN'), {
      fontFamily: FONT,
      fontSize: '16px',
      color: '#f7efe2',
      fontStyle: 'bold',
      align: 'center',
    }).setOrigin(0.5);
  });

  return { x, y, width, height, indicators };
}

// ============================================================
// TAB BAR - Thanh điều hướng 7 tab (bottom nav)
// ============================================================

export function addTabBar(scene, options = {}) {
  const {
    x = 480,
    y = 560,
    width = 820,
    height = 52,
    tabs = [],
    activeTab = 0,
    onTabClick = null,
  } = options;

  // Background panel
  scene.add.rectangle(x, y, width, height, 0x1a2e1a, 0.92)
    .setStrokeStyle(2, 0xb89554, 0.6)
    .setOrigin(0.5);

  const tabWidth = width / tabs.length;
  const buttons = [];

  tabs.forEach((tab, i) => {
    const tx = x - width / 2 + tabWidth * (i + 0.5);
    const isActive = i === activeTab;

    // Tab background (highlight active)
    scene.add.rectangle(
      tx,
      y - 2,
      tabWidth - 4,
      height - 6,
      isActive ? 0x2a5e2a : 0x0d1a0d,
      isActive ? 0.8 : 0.6
    ).setStrokeStyle(1, isActive ? 0xb89554 : 0x6f5b46, 0.5);

    // Icon + Label
    scene.add.text(tx, y - 6, tab.icon, {
      fontFamily: FONT,
      fontSize: '18px',
      color: isActive ? '#f7efe2' : '#a89574',
      align: 'center',
    }).setOrigin(0.5);

    scene.add.text(tx, y + 12, tab.label, {
      fontFamily: FONT,
      fontSize: '11px',
      color: isActive ? '#f7efe2' : '#a89574',
      align: 'center',
    }).setOrigin(0.5);

    // Interactive area
    const rect = scene.add.rectangle(tx, y, tabWidth - 4, height - 6, 0x000000, 0)
      .setInteractive({ useHandCursor: true });

    rect.on('pointerover', () => {
      if (!isActive) {
        rect.setFillStyle(0x1a2e1a, 0.5);
      }
    });

    rect.on('pointerout', () => {
      if (!isActive) {
        rect.setFillStyle(0x000000, 0);
      }
    });

    rect.on('pointerdown', () => {
      if (onTabClick) {
        onTabClick(i);
      }
    });

    buttons.push(rect);
  });

  return { x, y, width, height, tabs, buttons, activeTab };
}

// ============================================================
// TAB CONTENT - Container cho nội dung từng tab
// ============================================================

export function addTabContentContainer(scene, options = {}) {
  const {
    x = 480,
    y = 160,
    width = 820,
    height = 360,
  } = options;

  // Background panel
  const container = scene.add.rectangle(x, y, width, height, 0x1a2e1a, 0.85)
    .setStrokeStyle(2, 0xb89554, 0.4)
    .setOrigin(0.5);

  return container;
}

// ============================================================
// CHARACTER STATS - 5 chỉ số nhân vật (tab Nhân Vật)
// ============================================================

export function addCharacterStats(scene, options = {}) {
  const {
    x = 480,
    y = 280,
    stats = [],
  } = options;

  const statWidth = 150;
  const startX = x - (stats.length * statWidth) / 2 + statWidth / 2;

  stats.forEach((stat, i) => {
    const sx = startX + statWidth * i;

    // Card nền
    scene.add.rectangle(sx, y, statWidth - 10, 80, 0x253d25, 0.7)
      .setStrokeStyle(1, 0xb89554, 0.5);

    // Icon
    scene.add.text(sx - 45, y - 15, stat.icon, {
      fontFamily: FONT,
      fontSize: '20px',
      align: 'center',
    }).setOrigin(0.5);

    // Tên chỉ số
    scene.add.text(sx + 5, y - 15, stat.label, {
      fontFamily: FONT,
      fontSize: '12px',
      color: '#a89574',
      align: 'center',
    }).setOrigin(0.5);

    // Giá trị
    scene.add.text(sx + 5, y + 15, stat.value.toLocaleString('vi-VN'), {
      fontFamily: FONT,
      fontSize: '18px',
      color: stat.color || '#f7efe2',
      fontStyle: 'bold',
      align: 'center',
    }).setOrigin(0.5);
  });
}

// ============================================================
// CULTIVATION MODES - 4 chế độ tu luyện (tab Tu luyện)
// ============================================================

export function addCultivationModes(scene, options = {}) {
  const {
    x = 480,
    y = 280,
    modes = [],
    onModeClick = null,
  } = options;

  const modeWidth = 180;
  const startX = x - (modes.length * modeWidth) / 2 + modeWidth / 2;

  modes.forEach((mode, i) => {
    const mx = startX + modeWidth * i;

    // Button nền
    const btn = scene.add.rectangle(mx, y, modeWidth - 10, 100, 0x253d25, 0.7)
      .setStrokeStyle(2, 0xb89554, 0.6)
      .setInteractive({ useHandCursor: true });

    // Icon + Label
    scene.add.text(mx, y - 15, mode.icon, {
      fontFamily: FONT,
      fontSize: '24px',
      align: 'center',
    }).setOrigin(0.5);

    scene.add.text(mx, y + 15, mode.label, {
      fontFamily: FONT,
      fontSize: '14px',
      color: '#f7efe2',
      align: 'center',
    }).setOrigin(0.5);

    // Mô tả ngắn
    scene.add.text(mx, y + 38, mode.desc, {
      fontFamily: FONT,
      fontSize: '11px',
      color: '#a89574',
      align: 'center',
      wordWrap: { width: modeWidth - 20 },
    }).setOrigin(0.5);

    btn.on('pointerdown', () => {
      if (onModeClick) {
        onModeClick(i);
      }
    });

    btn.on('pointerover', () => {
      if (mode.onHover) mode.onHover();
    });
  });
}
