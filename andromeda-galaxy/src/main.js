import './styles/main.css';
import { GalaxyScene } from './scene/GalaxyScene.js';
import { AndromedaGalaxy } from './galaxies/AndromedaGalaxy.js';
import { EllipticalGalaxy } from './galaxies/EllipticalGalaxy.js';
import {
  ANDROMEDA_PRESET,
  M110_PRESET,
  M32_PRESET,
} from './galaxies/presets/andromeda.js';
import { HudController } from './ui/HudController.js';

const container = document.getElementById('app');
const scene = new GalaxyScene(container);

const andromeda = new AndromedaGalaxy(ANDROMEDA_PRESET, scene.pixelRatio);
const m32 = new EllipticalGalaxy(M32_PRESET, scene.pixelRatio);
const m110 = new EllipticalGalaxy(M110_PRESET, scene.pixelRatio);

scene.addGalaxy(andromeda);
scene.addGalaxy(m32);
scene.addGalaxy(m110);

const hud = new HudController(scene);
hud.setTitle(ANDROMEDA_PRESET.name, ANDROMEDA_PRESET.subtitle);

window.__GALAXY_APP__ = {
  scene,
  galaxies: { andromeda, m32, m110 },
};

scene.start();
