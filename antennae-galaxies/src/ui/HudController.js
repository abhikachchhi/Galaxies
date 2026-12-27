export class HudController {
  constructor(scene) {
    this.scene = scene;
    this.isPlaying = true;
    this.isOpen = false;
    this.isUiHidden = false;

    this.titleEl = document.getElementById('galaxy-title');
    this.subtitleEl = document.getElementById('galaxy-subtitle');
    this.toggleBtn = document.getElementById('controls-toggle');
    this.panelEl = document.getElementById('controls-panel');
    this.playPauseBtn = document.getElementById('btn-play-pause');
    this.resetBtn = document.getElementById('btn-reset-view');
    this.viewWideBtn = document.getElementById('btn-view-wide');
    this.viewCoreBtn = document.getElementById('btn-view-core');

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

  _setActiveViewButton(viewName) {
    const isWide = viewName === 'wide';
    this.viewWideBtn?.classList.toggle('active', isWide);
    this.viewWideBtn?.setAttribute('aria-pressed', String(isWide));
    this.viewCoreBtn?.classList.toggle('active', !isWide);
    this.viewCoreBtn?.setAttribute('aria-pressed', String(!isWide));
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

    this.viewWideBtn?.addEventListener('click', () => {
      this.scene.flyToView('wide');
      this._setActiveViewButton('wide');
    });

    this.viewCoreBtn?.addEventListener('click', () => {
      this.scene.flyToView('core');
      this._setActiveViewButton('core');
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
      this._setActiveViewButton('wide');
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
        this._setActiveViewButton('wide');
      }
    });
  }
}
