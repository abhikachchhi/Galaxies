import * as THREE from 'three';
import {
  BG_STAR_FRAGMENT_SHADER,
  BG_STAR_VERTEX_SHADER,
} from '../shaders/galaxyShaders.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Sparse deep-space background starfield sphere with pinprick crisp stars.
 */
export class BackgroundStarfield {
  constructor(count = 4500, pixelRatio = 1) {
    const rand = mulberry32(9912345);

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);
    const phases = new Float32Array(count);

    const white = new THREE.Color('#f4f6ff');
    const blue = new THREE.Color('#b6d0ff');
    const warm = new THREE.Color('#ffe8c4');
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // Uniform distribution on sphere shell between radius 140 and 320
      const u = rand();
      const v = rand();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const radius = 140 + rand() * 180;

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const cPick = rand();
      if (cPick < 0.62) {
        tmp.copy(white);
      } else if (cPick < 0.85) {
        tmp.copy(blue).lerp(white, rand() * 0.45);
      } else {
        tmp.copy(warm).lerp(white, rand() * 0.45);
      }

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;

      const isBright = rand() < 0.08;
      sizes[i] = isBright ? 2.8 + rand() * 2.1 : 1.1 + Math.pow(rand(), 2.0) * 1.9;
      alphas[i] = isBright ? 0.96 : 0.36 + rand() * 0.48;
      phases[i] = rand() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: BG_STAR_VERTEX_SHADER,
      fragmentShader: BG_STAR_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geometry, material);
    this.points.name = 'background-starfield';
    this.points.renderOrder = 0;
    this.points.frustumCulled = false;

    this._geometry = geometry;
    this._material = material;
  }

  setPixelRatio(dpr) {
    this._material.uniforms.uPixelRatio.value = dpr;
  }

  update(elapsed) {
    this._material.uniforms.uTime.value = elapsed;
  }

  dispose() {
    this._geometry.dispose();
    this._material.dispose();
  }
}
