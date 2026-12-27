export class HudController {
  constructor(scene) {
    this.scene = scene;
    this.isPlaying = true;
    this.isOpen = false;
    this.isUiHidden = false;
    this.showSatellites = true;

    this.titleEl = document.getElementById('galaxy-title');
    this.subtitleEl = document.getElementById('galaxy-subtitle');
    this.toggleBtn = document.getElementById('controls-toggle');
    this.panelEl = document.getElementById('controls-panel');
    this.playPauseBtn = document.getElementById('btn-play-pause');
    this.satellitesBtn = document.getElementById('btn-satellites');
    this.resetBtn = document.getElementById('btn-reset-view');

    this.rotationSlider = document.getElementById('slider-rotation');
    this.rotationValue = document.getElementById('val-rotation');
    this.floatSlider = document.getElementById('slider-float');
    this.floatValue = document.getElementById('val-float');
    this.bloomSlider = document.getElementById('slider-bloom');
    this.bloomValue = document.getElementById('val-bloom');

    this._bindEvents();
  }

  setTitle(name, subtitle) {
    if (this.titleEl) this.titleEl.textContent = name;
    if (this.subtitleEl) this.subtitleEl.textContent = subtitle;
  }

  _bindEvents() {
    this.toggleBtn?.addEventListener('click', () => {
      this.isOpen = !this.isOpen;
      this.panelEl?.classList.toggle('open', this.isOpen);
      this.panelEl?.setAttribute('aria-hidden', String(!this.isOpen));
      this.toggleBtn.setAttribute('aria-expanded', String(this.isOpen));
    });

    this.playPauseBtn?.addEventListener('click', () => {
      this.isPlaying = !this.isPlaying;
      this.scene.setPlaying(this.isPlaying);
      this.playPauseBtn.textContent = this.isPlaying ? 'Pause' : 'Play';
    });

    this.satellitesBtn?.addEventListener('click', () => {
      this.showSatellites = !this.showSatellites;
      this.scene.setSatellitesVisible(this.showSatellites);
      this.satellitesBtn.textContent = this.showSatellites ? 'On' : 'Off';
      this.satellitesBtn.classList.toggle('active', this.showSatellites);
      this.satellitesBtn.setAttribute('aria-pressed', String(this.showSatellites));
    });

    this.rotationSlider?.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      this.scene.setRotationMultiplier(val);
      if (this.rotationValue) this.rotationValue.textContent = `${val.toFixed(1)}×`;
    });

    this.floatSlider?.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      this.scene.setFloatMultiplier(val);
      if (this.floatValue) this.floatValue.textContent = `${val.toFixed(1)}×`;
    });

    this.bloomSlider?.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      this.scene.setBloomStrength(val);
      if (this.bloomValue) this.bloomValue.textContent = val.toFixed(2);
    });

    this.resetBtn?.addEventListener('click', () => {
      this.scene.resetCamera();
    });

    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        this.isUiHidden = !this.isUiHidden;
        document.body.classList.toggle('ui-hidden', this.isUiHidden);
      } else if (e.key === ' ') {
        e.preventDefault();
        this.playPauseBtn?.click();
      } else if (e.key === 'r' || e.key === 'R') {
        this.scene.resetCamera();
      }
    });
  }
}
