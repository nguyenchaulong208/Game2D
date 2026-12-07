import { mountWorldMap } from "./world-map.js";
import "./world-map.css";

// The map uses responsive HTML; Phaser is loaded only when entering a playable area.
export function startGame(entry) {
  const container = document.querySelector("#game-container");
  let map;
  let game;
  let disposed = false;

  function showMap() {
    if (disposed) return;
    game?.destroy(true);
    game = undefined;
    container.replaceChildren();
    map = mountWorldMap(container, { ...entry, onEnterCave: enterCave });
  }

  async function enterCave(characterId) {
    const [{ default: Phaser }, { default: BootScene }, { default: CaveScene }] = await Promise.all([
      import("phaser"), import("./scenes/BootScene.js"), import("./scenes/CaveScene.js"),
    ]);
    if (disposed) return;
    map?.destroy();
    map = undefined;
    container.replaceChildren();
    const portrait = window.matchMedia("(orientation: portrait)").matches;
    game = new Phaser.Game({
      type: Phaser.AUTO, parent: container, width: portrait ? 420 : 960, height: portrait ? 760 : 600,
      backgroundColor: "#172b27", pixelArt: true, roundPixels: true, scene: [BootScene, CaveScene],
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      callbacks: { preBoot: (instance) => instance.registry.set("entry", { ...entry, characterId, startScene: "CaveScene", onMap: showMap }) },
    });
  }

  showMap();
  return { destroy() { disposed = true; map?.destroy(); game?.destroy(true); container.replaceChildren(); } };
}
