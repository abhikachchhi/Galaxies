import './styles/main.css';
import { GalaxyScene } from './scene/GalaxyScene.js';
import { CollidingGalaxyCore } from './galaxies/CollidingGalaxyCore.js';
import { AntennaeTidalSystem } from './galaxies/AntennaeTidalSystem.js';
import {
  ANTENNAE_META,
  NGC4038_PRESET,
  NGC4039_PRESET,
  TIDAL_SYSTEM_PRESET,
} from './galaxies/presets/antennae.js';
import { HudController } from './ui/HudController.js';

const container = document.getElementById('app');
const scene = new GalaxyScene(container);

const ngc4038 = new CollidingGalaxyCore(NGC4038_PRESET, scene.pixelRatio);
const ngc4039 = new CollidingGalaxyCore(NGC4039_PRESET, scene.pixelRatio);
const tidalSystem = new AntennaeTidalSystem(TIDAL_SYSTEM_PRESET, scene.pixelRatio);

scene.addGalaxy(tidalSystem);
scene.addGalaxy(ngc4038);
scene.addGalaxy(ngc4039);

const hud = new HudController(scene);
hud.setTitle(ANTENNAE_META.name, ANTENNAE_META.subtitle);

window.__GALAXY_APP__ = {
  scene,
  galaxies: { ngc4038, ngc4039, tidalSystem },
};

scene.start();
