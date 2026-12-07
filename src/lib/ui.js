export const FONT = 'Georgia, "Times New Roman", serif';

export const COLORS = {
  bg: "#f4ead8",
  ink: "#3d3126",
  muted: "#5d4f3f",
  primary: 0x6f5b46,
  panel: 0xf7efe2,
};

export function addText(scene, x, y, text, options = {}) {
  return scene.add.text(x, y, text, {
    fontFamily: FONT,
    fontSize: "20px",
    color: COLORS.ink,
    align: "center",
    ...options,
  });
}

export function addPanel(scene, x, y, width, height, options = {}) {
  const { fill = COLORS.panel, stroke = COLORS.primary } = options;
  return scene.add.rectangle(x, y, width, height, fill).setStrokeStyle(2, stroke);
}

export function addButton(scene, x, y, width, height, label, onClick, options = {}) {
  const {
    fill = COLORS.primary,
    hoverFill = 0x8a7359,
    textColor = "#f7efe2",
    fontSize = "22px",
  } = options;

  const rect = scene.add.rectangle(x, y, width, height, fill)
    .setStrokeStyle(2, 0xc8ae77).setInteractive({ useHandCursor: true });
  scene.add.text(x, y, label, {
    fontFamily: FONT,
    fontSize,
    color: textColor,
    align: "center",
  }).setOrigin(0.5);

  rect.on("pointerover", () => rect.setFillStyle(hoverFill));
  rect.on("pointerout", () => rect.setFillStyle(fill));
  rect.on("pointerdown", () => onClick?.());

  return rect;
}
