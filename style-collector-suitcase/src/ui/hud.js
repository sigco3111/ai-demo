import { WORLDS_META } from '../constants.js';

/**
 * Connects the minimalist gallery plaque, detent scale, and top-right controls
 * to the 3D artwork controller.
 */
export function createHUD({ onSelectWorld, onToggleCase, onToggleMotion, onResetView }) {
  const elStyleTag = document.getElementById('world-style-tag');
  const elNumeral = document.getElementById('world-numeral');
  const elName = document.getElementById('world-name');
  const elCaptionRow = document.querySelector('.world-caption-row');

  const btnCase = document.getElementById('btn-toggle-case');
  const labelCase = document.getElementById('label-toggle-case');

  const btnMotion = document.getElementById('btn-toggle-motion');
  const labelMotion = document.getElementById('label-toggle-motion');
  const iconPause = document.getElementById('icon-motion-pause');
  const iconPlay = document.getElementById('icon-motion-play');

  const btnReset = document.getElementById('btn-reset-view');
  const hintEl = document.getElementById('interaction-hint');
  const scaleButtons = Array.from(document.querySelectorAll('.scale-item'));

  let lastRenderedWorld = -1;
  let fadeTimer = null;

  function markInteracted() {
    if (hintEl && !hintEl.classList.contains('is-quiet')) {
      hintEl.classList.add('is-quiet');
    }
  }

  scaleButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      markInteracted();
      const idx = Number(btn.dataset.world);
      if (!Number.isNaN(idx)) onSelectWorld(idx);
    });
  });

  btnCase.addEventListener('click', (e) => {
    e.stopPropagation();
    markInteracted();
    onToggleCase();
  });

  btnMotion.addEventListener('click', (e) => {
    e.stopPropagation();
    markInteracted();
    onToggleMotion();
  });

  btnReset.addEventListener('click', (e) => {
    e.stopPropagation();
    markInteracted();
    onResetView();
  });

  // Subtle keyboard shortcuts (1-4 for worlds, Space for pause motion, R for reset view)
  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.key >= '1' && e.key <= '4') {
      markInteracted();
      onSelectWorld(Number(e.key) - 1);
    } else if (e.key === 'r' || e.key === 'R') {
      markInteracted();
      onResetView();
    } else if (e.key === ' ') {
      e.preventDefault();
      markInteracted();
      onToggleMotion();
    }
  });

  function updatePlaque(displayIndex, isOpen) {
    const meta = WORLDS_META[displayIndex];
    if (!meta) return;

    if (!isOpen) {
      elStyleTag.textContent = '已收合';
      elNumeral.textContent = '—';
      elName.textContent = '轻触打开旅行箱';
      lastRenderedWorld = -1;
      return;
    }

    if (displayIndex === lastRenderedWorld) return;
    lastRenderedWorld = displayIndex;

    if (fadeTimer) window.clearTimeout(fadeTimer);
    elCaptionRow.classList.add('is-fading');
    elStyleTag.style.opacity = '0.35';

    fadeTimer = window.setTimeout(() => {
      elStyleTag.textContent = meta.styleTag;
      elNumeral.textContent = meta.numeral;
      elName.textContent = meta.name;
      elCaptionRow.classList.remove('is-fading');
      elStyleTag.style.opacity = '1';
    }, 110);
  }

  function sync(snapshot) {
    const { state, displayIndex, queuedWorldIndex, isOpen, motionPaused } = snapshot;

    updatePlaque(displayIndex, isOpen);

    // Update 4-world detent scale highlights
    scaleButtons.forEach((btn, idx) => {
      const isActive = isOpen && idx === displayIndex;
      const isQueued = queuedWorldIndex === idx;
      btn.classList.toggle('is-active', isActive);
      btn.classList.toggle('is-queued', isQueued);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    // Update Open/Close button text & busy feel
    if (state === 'CLOSING' || state === 'CLOSED') {
      labelCase.textContent = '打开箱子';
    } else {
      labelCase.textContent = '合上箱子';
    }
    btnCase.disabled = state === 'OPENING' || state === 'CLOSING';

    // Update Pause Ambient Motion button state
    btnMotion.setAttribute('aria-pressed', motionPaused ? 'true' : 'false');
    labelMotion.textContent = motionPaused ? '继续微动' : '暂停微动';
    iconPause.classList.toggle('hidden', motionPaused);
    iconPlay.classList.toggle('hidden', !motionPaused);
  }

  return { sync, markInteracted };
}
