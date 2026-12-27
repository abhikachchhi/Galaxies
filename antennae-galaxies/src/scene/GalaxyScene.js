import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { BackgroundStarfield } from './BackgroundStarfield.js';

export class GalaxyScene {
  constructor(container) {
    this.container = container;
    this.galaxies = [];

    this.isPlaying = true;
    this.rotationMultiplier = 1.0;
    this.floatMultiplier = 1.0;

    this._elapsed = 0;
    this._lastTime = performance.now();
    this._rafId = null;
    this._isDragging = false;

    this._pointerTarget = new THREE.Vector2(0, 0);
    this._pointerCurrent = new THREE.Vector2(0, 0);

    // Camera view presets: full wide-field antennae tails vs Hubble core close-up
    this._views = {
      wide: {
        pos: new THREE.Vector3(1.0, 0.6, 58.0),
        target: new THREE.Vector3(0.6, 0.0, 0),
      },
      core: {
        pos: new THREE.Vector3(0.2, 0.8, 24.0),
        target: new THREE.Vector3(0.0, -0.1, 0),
      },
    };
    this._activeView = 'wide';
    this._transitionGoal = null;

    this._initRenderer();
    this._initScene();
    this._initPostProcessing();
    this._initControls();
    this._bindEvents();
  }

  _initRenderer() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x010206, 1);

    this.container.appendChild(this.renderer.domElement);
  }

  _initScene() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1200);
    this.camera.position.copy(this._views.wide.pos);

    this.parallaxGroup = new THREE.Group();
    this.parallaxGroup.name = 'parallax-group';
    this.scene.add(this.parallaxGroup);

    this.backgroundStarfield = new BackgroundStarfield(5000, this.pixelRatio);
    this.scene.add(this.backgroundStarfield.points);
  }

  _initPostProcessing() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    const samples = this.renderer.capabilities.isWebGL2 ? 4 : 0;
    const renderTarget = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      samples,
    });
    this._renderTarget = renderTarget;

    this.composer = new EffectComposer(this.renderer, renderTarget);
    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(width, height);

    const renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.46, // strength
      0.64, // radius
      0.66  // threshold
    );
    this.composer.addPass(this.bloomPass);

    const outputPass = new OutputPass();
    this.composer.addPass(outputPass);
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.045;
    this.controls.enablePan = false;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 110;
    this.controls.target.copy(this._views.wide.target);
    this.controls.update();

    this.controls.addEventListener('start', () => {
      this._isDragging = true;
      this._transitionGoal = null;
    });
    this.controls.addEventListener('end', () => {
      this._isDragging = false;
    });
  }

  _bindEvents() {
    this._onResize = () => this.resize();
    this._onPointerMove = (e) => {
      if (this._isDragging) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      this._pointerTarget.set(nx, ny);
    };
    this._onPointerLeave = () => {
      this._pointerTarget.set(0, 0);
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerleave', this._onPointerLeave);
  }

  addGalaxy(galaxy) {
    galaxy.setPixelRatio(this.pixelRatio);
    galaxy.setRotationMultiplier(this.rotationMultiplier);
    galaxy.setFloatMultiplier(this.floatMultiplier);
    this.galaxies.push(galaxy);
    this.parallaxGroup.add(galaxy.root);
    return galaxy;
  }

  setPlaying(playing) {
    this.isPlaying = playing;
  }

  setRotationMultiplier(val) {
    this.rotationMultiplier = val;
    for (const g of this.galaxies) {
      g.setRotationMultiplier(val);
    }
  }

  setFloatMultiplier(val) {
    this.floatMultiplier = val;
    for (const g of this.galaxies) {
      g.setFloatMultiplier(val);
    }
  }

  setBloomStrength(val) {
    this.bloomPass.strength = val;
  }

  flyToView(viewName) {
    const view = this._views[viewName];
    if (!view) return;
    this._activeView = viewName;
    this._transitionGoal = view;
  }

  resetCamera() {
    this.flyToView('wide');
  }

  resize() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    if (width === 0 || height === 0) return;

    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(width, height);

    this.composer.setPixelRatio(this.pixelRatio);
    this.composer.setSize(width, height);
    this.bloomPass.resolution.set(width, height);

    this.backgroundStarfield.setPixelRatio(this.pixelRatio);
    for (const g of this.galaxies) {
      g.setPixelRatio(this.pixelRatio);
    }
  }

  start() {
    if (this._rafId !== null) return;
    this._lastTime = performance.now();
    const tick = (now) => {
      this._rafId = requestAnimationFrame(tick);
      this._frame(now);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  _frame(now) {
    const rawDelta = (now - this._lastTime) * 0.001;
    this._lastTime = now;
    const delta = Math.min(Math.max(rawDelta, 0), 0.05);

    const simDelta = this.isPlaying ? delta : 0;
    this._elapsed += simDelta;

    // Subtle idle mouse parallax
    this._pointerCurrent.lerp(this._pointerTarget, 0.035);
    this.parallaxGroup.rotation.y = this._pointerCurrent.x * 0.045;
    this.parallaxGroup.rotation.x = this._pointerCurrent.y * 0.03;

    if (this._transitionGoal) {
      const alpha = 1.0 - Math.exp(-delta * 4.5);
      this.camera.position.lerp(this._transitionGoal.pos, alpha);
      this.controls.target.lerp(this._transitionGoal.target, alpha);
      if (this.camera.position.distanceTo(this._transitionGoal.pos) < 0.05) {
        this.camera.position.copy(this._transitionGoal.pos);
        this.controls.target.copy(this._transitionGoal.target);
        this._transitionGoal = null;
      }
    }

    this.backgroundStarfield.update(this._elapsed);
    for (const galaxy of this.galaxies) {
      galaxy.update(this._elapsed, simDelta);
    }

    this.controls.update();
    this.composer.render();
  }

  dispose() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }

    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerleave', this._onPointerLeave);

    this.controls.dispose();
    this.backgroundStarfield.dispose();
    for (const g of this.galaxies) {
      g.dispose();
    }
    this._renderTarget.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
