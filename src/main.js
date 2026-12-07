import Phaser from "phaser";

import BootScene from "./scenes/BootScene.js";
import MainMenuScene from "./scenes/MainMenuScene.js";
import CharacterSelectScene from "./scenes/CharacterSelectScene.js";
import CharacterCreateScene from "./scenes/CharacterCreateScene.js";
import GameScene from "./scenes/GameScene.js";
import WorldMapScene from "./scenes/WorldMapScene.js";
import CaveScene from "./scenes/CaveScene.js";

const config = {
  type: Phaser.AUTO,
  parent: "game-container",
  dom: { createContainer: true },
  width: 960,
  height: 600,
  backgroundColor: "#f4ead8",
  scene: [
    BootScene,
    MainMenuScene,
    CharacterSelectScene,
    CharacterCreateScene,
    GameScene,
    WorldMapScene,
    CaveScene,
  ],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    antialias: true,
  },
};

export function startGame(entry) {
  const portrait = window.matchMedia("(orientation: portrait)").matches;
  return new Phaser.Game({
    ...config,
    width: portrait ? 420 : config.width,
    height: portrait ? 760 : config.height,
    callbacks: { preBoot: (game) => game.registry.set("entry", entry) },
  });
}
