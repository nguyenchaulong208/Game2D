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
  }).setResolution(3);
}

export function addPanel(scene, x, y, width, height, options = {}) {
  const { fill = COLORS.panel, stroke = COLORS.primary } = options;
  return scene.add.rectangle(x, y, width, height, fill).setStrokeStyle(2, stroke);
}

export function addButton(scene, x, y, width, height, label, onClick, options = {}) {
  const {
    fill = 0x29483a,
    hoverFill = 0x426853,
    textColor = "#f7efe2",
    fontSize = "22px",
    quiet = false,
  } = options;

  if (!quiet) scene.add.rectangle(x + 3, y + 4, width, height, 0x081610, .9);
  const rect = scene.add.rectangle(x, y, width, height, fill)
    .setStrokeStyle(quiet ? 1 : 2, quiet ? 0x829277 : 0xc8ae77).setInteractive({ useHandCursor: true });
  if (!quiet) scene.add.rectangle(x, y, width - 8, height - 8).setStrokeStyle(1, 0x8d8158, .8);
  scene.add.text(x, y, label, {
    fontFamily: FONT,
    fontSize,
    color: textColor,
    align: "center",
  }).setOrigin(0.5).setResolution(3);

  rect.on("pointerover", () => rect.setFillStyle(hoverFill));
  rect.on("pointerout", () => rect.setFillStyle(fill));
  rect.on("pointerdown", () => onClick?.());

  return rect;
}
