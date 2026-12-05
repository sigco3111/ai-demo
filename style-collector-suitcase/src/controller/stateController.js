import { CASE_DIM, WORLDS_META } from '../constants.js';
import { clamp01, easeInOutCubic, easeOutBackSubtle, lerp, smoothstep } from '../utils/easing.js';

/**
 * Rock-solid state machine orchestrating suitcase opening/closing, layered world switching,
 * rotary dial synchronization, rapid-click queueing, and independent ambient motion pause.
 */
export function createStateController({ suitcase, worlds, onStateChange }) {
  let state = 'CLOSED'; // 'CLOSED' | 'OPENING' | 'OPEN' | 'CLOSING' | 'SWITCHING'
  let activeIndex = 0;
  let fromIndex = 0;
  let toIndex = 0;
  let phaseTime = 0;
  let motionPaused = false;
  let ambientClock = 0;

  // Single-slot safe queue for clicks arriving mid-animation (latest intent wins, never corrupts state)
  let queuedWorldIndex = null;
  let queuedCaseAction = null; // 'open' | 'close' | null

  // Smooth dial angle tracking
  let dialStartAngle = WORLDS_META[0].dialAngle;
  let dialTargetAngle = WORLDS_META[0].dialAngle;
  let dialCurrentAngle = WORLDS_META[0].dialAngle;

  // Hide all worlds cleanly on startup
  function hideAllWorlds() {
    for (let i = 0; i < worlds.length; i++) {
      worlds[i].setVisible(false);
      worlds[i].setLightStrength(0);
      worlds[i].setReveal(0, 0, 0);
    }
  }
  hideAllWorlds();
  suitcase.setLidAngle(0);
  suitcase.setClaspOpen(0);
  suitcase.setDialAngle(dialCurrentAngle);

  function notify() {
    if (!onStateChange) return;
    onStateChange({
      state,
      activeIndex,
      displayIndex: state === 'SWITCHING' ? toIndex : activeIndex,
      queuedWorldIndex,
      isOpen: state === 'OPEN' || state === 'OPENING' || state === 'SWITCHING',
      isBusy: state === 'OPENING' || state === 'CLOSING' || state === 'SWITCHING',
      motionPaused,
    });
  }

  function startOpening(targetIdx) {
    activeIndex = targetIdx;
    toIndex = targetIdx;
    state = 'OPENING';
    phaseTime = 0;
    dialStartAngle = dialCurrentAngle;
    dialTargetAngle = WORLDS_META[targetIdx].dialAngle;
    hideAllWorlds();
    notify();
  }

  function startClosing() {
    state = 'CLOSING';
    phaseTime = 0;
    notify();
  }

  function startSwitching(targetIdx) {
    fromIndex = activeIndex;
    toIndex = targetIdx;
    state = 'SWITCHING';
    phaseTime = 0;
    dialStartAngle = dialCurrentAngle;
    dialTargetAngle = WORLDS_META[targetIdx].dialAngle;
    // Guarantee non-involved worlds stay strictly off
    for (let i = 0; i < worlds.length; i++) {
      if (i !== fromIndex) {
        worlds[i].setVisible(false);
        worlds[i].setLightStrength(0);
        worlds[i].setReveal(0, 0, 0);
      }
    }
    notify();
  }

  function drainQueue() {
    if (state === 'OPEN') {
      if (queuedCaseAction === 'close') {
        queuedCaseAction = null;
        queuedWorldIndex = null;
        startClosing();
        return;
      }
      if (queuedWorldIndex !== null && queuedWorldIndex !== activeIndex) {
        const nextIdx = queuedWorldIndex;
        queuedWorldIndex = null;
        startSwitching(nextIdx);
        return;
      }
      queuedWorldIndex = null;
      queuedCaseAction = null;
    } else if (state === 'CLOSED') {
      if (queuedWorldIndex !== null) {
        const nextIdx = queuedWorldIndex;
        queuedWorldIndex = null;
        queuedCaseAction = null;
        startOpening(nextIdx);
        return;
      }
      if (queuedCaseAction === 'open') {
        queuedCaseAction = null;
        startOpening(activeIndex);
        return;
      }
      queuedCaseAction = null;
    }
    notify();
  }

  // Public commands
  function selectWorld(index) {
    const idx = ((index % worlds.length) + worlds.length) % worlds.length;
    if (state === 'OPEN') {
      if (idx === activeIndex) return;
      startSwitching(idx);
    } else if (state === 'CLOSED') {
      startOpening(idx);
    } else if (state === 'SWITCHING') {
      if (idx === toIndex) {
        queuedWorldIndex = null;
      } else {
        queuedWorldIndex = idx;
      }
      queuedCaseAction = null;
      notify();
    } else if (state === 'OPENING') {
      if (idx !== activeIndex) {
        queuedWorldIndex = idx;
        queuedCaseAction = null;
        notify();
      }
    } else if (state === 'CLOSING') {
      queuedWorldIndex = idx;
      queuedCaseAction = 'open';
      notify();
    }
  }

  function cycleNextWorld() {
    const base = state === 'SWITCHING' ? toIndex : (queuedWorldIndex ?? activeIndex);
    selectWorld((base + 1) % worlds.length);
  }

  function toggleCase() {
    if (state === 'OPEN') {
      queuedWorldIndex = null;
      queuedCaseAction = null;
      startClosing();
    } else if (state === 'CLOSED') {
      queuedCaseAction = null;
      startOpening(activeIndex);
    } else if (state === 'OPENING' || state === 'SWITCHING') {
      queuedWorldIndex = null;
      queuedCaseAction = 'close';
      notify();
    } else if (state === 'CLOSING') {
      queuedCaseAction = 'open';
      notify();
    }
  }

  function setMotionPaused(paused) {
    motionPaused = Boolean(paused);
    notify();
  }

  function toggleMotionPaused() {
    setMotionPaused(!motionPaused);
  }

  // Per-frame update (dt clamped for tab-switch safety)
  function update(dt) {
    const safeDt = Math.min(dt, 0.05);

    // 1. State transition timelines (NEVER paused by motionPaused!)
    if (state === 'OPENING') {
      phaseTime += safeDt;
      const DUR = 1.50;

      // Sync dial smoothly if user opened directly into a different world
      const dialP = easeOutBackSubtle(clamp01(phaseTime / 0.42));
      dialCurrentAngle = lerp(dialStartAngle, dialTargetAngle, dialP);
      suitcase.setDialAngle(dialCurrentAngle);

      // Step 1: Front clasps flip open
      suitcase.setClaspOpen(easeInOutCubic(clamp01(phaseTime / 0.28)));

      // Step 2: Lid swings around rear hinge to -103 deg
      const lidT = easeInOutCubic(smoothstep(0.18, 1.06, phaseTime));
      suitcase.setLidAngle(lerp(0, CASE_DIM.LID_OPEN_ANGLE, lidT));

      // Step 3: Staggered 3-layer interior reveal (Backdrop -> Hero -> Foreground)
      const w = worlds[activeIndex];
      if (phaseTime >= 0.54) {
        w.setVisible(true);
        const bT = clamp01((phaseTime - 0.54) / 0.54);
        const hT = clamp01((phaseTime - 0.72) / 0.56);
        const fT = clamp01((phaseTime - 0.92) / 0.56);
        w.setReveal(bT, hT, fT);
        w.setLightStrength(smoothstep(0.56, 1.26, phaseTime));
      }

      if (phaseTime >= DUR) {
        suitcase.setClaspOpen(1);
        suitcase.setLidAngle(CASE_DIM.LID_OPEN_ANGLE);
        dialCurrentAngle = dialTargetAngle;
        suitcase.setDialAngle(dialCurrentAngle);
        w.setVisible(true);
        w.setReveal(1, 1, 1);
        w.setLightStrength(1);
        state = 'OPEN';
        drainQueue();
      }
    } else if (state === 'CLOSING') {
      phaseTime += safeDt;
      const DUR = 1.18;

      // Step 1: Current world collapses in reverse order (Foreground -> Hero -> Backdrop)
      const w = worlds[activeIndex];
      if (phaseTime < 0.44) {
        const fT = 1 - clamp01(phaseTime / 0.24);
        const hT = 1 - clamp01((phaseTime - 0.06) / 0.30);
        const bT = 1 - clamp01((phaseTime - 0.12) / 0.30);
        w.setReveal(bT, hT, fT);
        w.setLightStrength(1 - smoothstep(0.0, 0.38, phaseTime));
      } else {
        w.setVisible(false);
        w.setLightStrength(0);
        w.setReveal(0, 0, 0);
      }

      // Step 2: Lid swings cleanly shut around rear hinge
      const lidCloseT = easeInOutCubic(smoothstep(0.36, 1.02, phaseTime));
      suitcase.setLidAngle(lerp(CASE_DIM.LID_OPEN_ANGLE, 0, lidCloseT));

      // Step 3: Clasps latch shut
      const claspCloseT = 1 - easeInOutCubic(smoothstep(0.95, 1.18, phaseTime));
      suitcase.setClaspOpen(claspCloseT);

      if (phaseTime >= DUR) {
        hideAllWorlds();
        suitcase.setLidAngle(0);
        suitcase.setClaspOpen(0);
        state = 'CLOSED';
        drainQueue();
      }
    } else if (state === 'SWITCHING') {
      phaseTime += safeDt;
      const DUR = 1.12;

      // Side rotary dial smoothly turns to new world's brass detent
      const dialP = easeOutBackSubtle(clamp01(phaseTime / 0.44));
      dialCurrentAngle = lerp(dialStartAngle, dialTargetAngle, dialP);
      suitcase.setDialAngle(dialCurrentAngle);

      const oldW = worlds[fromIndex];
      const newW = worlds[toIndex];

      // Phase 1 (0.00 - 0.46s): Old world folds cleanly into suitcase tray & turns off completely
      if (phaseTime < 0.46) {
        const fT = 1 - clamp01(phaseTime / 0.25);
        const hT = 1 - clamp01((phaseTime - 0.07) / 0.31);
        const bT = 1 - clamp01((phaseTime - 0.13) / 0.31);
        oldW.setReveal(bT, hT, fT);
        oldW.setLightStrength(1 - smoothstep(0.0, 0.42, phaseTime));
      } else {
        oldW.setVisible(false);
        oldW.setLightStrength(0);
        oldW.setReveal(0, 0, 0);
      }

      // Phase 2 (0.48 - 1.12s): New world unfolds cleanly in staggered layers
      if (phaseTime >= 0.48) {
        newW.setVisible(true);
        const bT = clamp01((phaseTime - 0.48) / 0.34);
        const hT = clamp01((phaseTime - 0.58) / 0.38);
        const fT = clamp01((phaseTime - 0.72) / 0.40);
        newW.setReveal(bT, hT, fT);
        newW.setLightStrength(smoothstep(0.50, 1.02, phaseTime));
      }

      if (phaseTime >= DUR) {
        oldW.setVisible(false);
        oldW.setLightStrength(0);
        oldW.setReveal(0, 0, 0);

        activeIndex = toIndex;
        dialCurrentAngle = dialTargetAngle;
        suitcase.setDialAngle(dialCurrentAngle);
        newW.setVisible(true);
        newW.setReveal(1, 1, 1);
        newW.setLightStrength(1);
        state = 'OPEN';
        drainQueue();
      }
    }

    // 2. Ambient micro-animations (ONLY update visible world(s); frozen cleanly when motionPaused)
    if (!motionPaused) {
      ambientClock += safeDt;
    }

    if (state === 'OPEN' || state === 'OPENING' || state === 'CLOSING') {
      worlds[activeIndex].update(ambientClock, safeDt, motionPaused);
    } else if (state === 'SWITCHING') {
      if (worlds[fromIndex].stageGroup.visible) {
        worlds[fromIndex].update(ambientClock, safeDt, motionPaused);
      }
      if (worlds[toIndex].stageGroup.visible) {
        worlds[toIndex].update(ambientClock, safeDt, motionPaused);
      }
    }
  }

  return {
    selectWorld,
    cycleNextWorld,
    toggleCase,
    setMotionPaused,
    toggleMotionPaused,
    openInitial: () => {
      if (state === 'CLOSED') startOpening(0);
    },
    update,
    getSnapshot() {
      return { state, activeIndex, motionPaused, queuedWorldIndex };
    },
  };
}
