import { mountWorldMap } from "./world-map.js";
import "./world-map.css";
import { openCharacterInfo } from "./character-info.js";
import { createGameLog } from "./game-log.js";

// The map uses responsive HTML; Phaser is loaded only when entering a playable area.
export function startGame(entry) {
  const container = document.querySelector("#game-container");
  let map;
  let game;
  let disposed = false;
  let closeInfo;
  const log = createGameLog();
  log.add("Hệ thống", "Đã vào thế giới.");
  function showCharacterInfo(character, options) {
    closeInfo?.();
    closeInfo = openCharacterInfo(character, options);
  }

  function showMap() {
    if (disposed) return;
    game?.destroy(true);
    game = undefined;
    container.replaceChildren();
    map = mountWorldMap(container, { ...entry, onEnterCave: characterId => enterArea(characterId, "CaveScene"), onEnterForest: characterId => enterArea(characterId, "ForestScene"), onCharacterInfo: showCharacterInfo, onLog: (type, message) => log.add(type, message) });
  }

  async function enterArea(characterId, sceneName) {
    // Phaser text is rasterized when created; wait for the local font first.
    await document.fonts.load('16px "Fusion Pixel"').catch(() => {});
    const [{ default: Phaser }, { default: BootScene }, { default: AreaScene }] = await Promise.all([
      import("phaser"), import("./scenes/BootScene.js"), sceneName === "ForestScene" ? import("./scenes/ForestScene.js") : import("./scenes/CaveScene.js"),
    ]);
    if (disposed) return;
    map?.destroy();
    map = undefined;
    container.replaceChildren();
    const bounds = container.getBoundingClientRect();
    const viewportWidth = Math.max(1, Math.round(bounds.width));
    const viewportHeight = Math.max(1, Math.round(bounds.height));
    // Use the available aspect ratio rather than fitting a fixed 420×760 canvas
    // into every portrait screen, which can leave large empty side margins.
    const scale = viewportWidth < viewportHeight ? 420 / viewportWidth : 960 / viewportWidth;
    const gameWidth = Math.round(viewportWidth * scale);
    const gameHeight = Math.round(viewportHeight * scale);
    game = new Phaser.Game({
      type: Phaser.AUTO, parent: container, width: gameWidth, height: gameHeight,
      backgroundColor: "#172b27", pixelArt: true, roundPixels: true, scene: [BootScene, AreaScene],
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      callbacks: { preBoot: (instance) => instance.registry.set("entry", { ...entry, characterId, startScene: sceneName, onMap: showMap, onCharacterInfo: showCharacterInfo, onLog: (type, message) => log.add(type, message) }) },
    });
  }

  showMap();
  return { destroy() { disposed = true; closeInfo?.(); log.destroy(); map?.destroy(); game?.destroy(true); container.replaceChildren(); } };
}
