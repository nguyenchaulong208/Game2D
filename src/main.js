import { createGameLog } from "./game-log.js";

// The game now uses Phaser for the main experience; no HTML world-map.
export function startGame(entry) {
  const container = document.querySelector("#game-container");
  let game;
  let disposed = false;
  const log = createGameLog();
  log.add("Hệ thống", "Đã vào thế giới.");

  async function enterHome(characterId) {
    // Phaser text is rasterized when created; wait for the local font first.
    await document.fonts.load('16px "Fusion Pixel"').catch(() => {});
    if (disposed) return;
    container.replaceChildren();
    const [{ default: Phaser }, { default: BootScene }, { default: HomeScene }] = await Promise.all([
      import("phaser"), import("./scenes/BootScene.js"), import("./scenes/HomeScene.js"),
    ]);
    if (disposed) return;
    const bounds = container.getBoundingClientRect();
    const viewportWidth = Math.max(1, Math.round(bounds.width));
    const viewportHeight = Math.max(1, Math.round(bounds.height));
    const scale = viewportWidth < viewportHeight ? 420 / viewportWidth : 960 / viewportWidth;
    const gameWidth = Math.round(viewportWidth * scale);
    const gameHeight = Math.round(viewportHeight * scale);
    game = new Phaser.Game({
      type: Phaser.AUTO, parent: container, width: gameWidth, height: gameHeight,
      backgroundColor: "#172b27", pixelArt: true, roundPixels: true, scene: [BootScene, HomeScene],
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      callbacks: { preBoot: (instance) => instance.registry.set("entry", { ...entry, characterId, startScene: "HomeScene", onLog: (type, message) => log.add(type, message) }) },
    });
  }

  // Skip world-map; go directly to HomeScene
  enterHome(entry.characterId);

  return { destroy() { disposed = true; log.destroy(); game?.destroy(true); container.replaceChildren(); } };
}
