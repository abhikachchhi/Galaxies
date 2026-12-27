import './styles/main.css';
import { GalaxyScene } from './scene/GalaxyScene.js';
import { SpiralGalaxy } from './galaxies/SpiralGalaxy.js';
import { MILKY_WAY_PRESET } from './galaxies/presets/milkyWay.js';
import { HudController } from './ui/HudController.js';

const container = document.getElementById('app');
const scene = new GalaxyScene(container);

const milkyWay = new SpiralGalaxy(MILKY_WAY_PRESET, scene.pixelRatio);
scene.addGalaxy(milkyWay);

const hud = new HudController(scene);
hud.setTitle(MILKY_WAY_PRESET.name, MILKY_WAY_PRESET.subtitle);

// Expose handle for future multi-galaxy expansion or live inspection
window.__GALAXY_APP__ = { scene, galaxies: scene.galaxies };

scene.start();
