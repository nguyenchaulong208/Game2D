function mulberry32(seed) {
  return function random() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function withAlpha(hex, alpha) {
  return `${hex}${alpha}`;
}

export function createWatercolorTexture(scene, key, width = 960, height = 600) {
  if (scene.textures.exists(key)) {
    return key;
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const random = mulberry32(20261205);

  ctx.fillStyle = "#f3ead8";
  ctx.fillRect(0, 0, width, height);

  const washColors = [
    "#d8c7b0",
    "#b7c4b0",
    "#9fb3c8",
    "#d9b7a6",
    "#c9b7d1",
    "#e6d3b8",
  ];

  for (let i = 0; i < 44; i += 1) {
    const x = random() * width;
    const y = random() * height;
    const radius = 38 + random() * 210;
    const color = washColors[Math.floor(random() * washColors.length)];

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, withAlpha(color, "55"));
    gradient.addColorStop(0.55, withAlpha(color, "22"));
    gradient.addColorStop(1, withAlpha(color, "00"));

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(
      x,
      y,
      radius,
      radius * (0.42 + random() * 0.55),
      random() * Math.PI,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  ctx.globalAlpha = 0.055;
  ctx.strokeStyle = "#5f4c3a";
  ctx.lineWidth = 1;

  for (let i = 0; i < 180; i += 1) {
    const x = random() * width;
    const y = random() * height;
    const length = 8 + random() * 58;
    const angle = random() * Math.PI;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  scene.textures.addCanvas(key, canvas);
  return key;
}