/**
 * 极简悬浮控制栏与键盘快捷键管理
 * 支持：播放/暂停、快进倍速 (1x / 2x / 4x)、恢复初始视角、视角快切、提示折叠
 */
export const CAMERA_VIEWS = {
  hero: {
    // 开阔宋画长卷俯瞰视角：完整呈现虹桥、两岸街市、东西码头与汴河舟运，无前景遮挡
    pos: [52, 76, 130],
    target: [-2, 14, -2],
  },
  arch: {
    // 斜侧贴水视角：清晰观察虹桥双套编木拱架、牛头横梁与过桥漕船倒桅通航
    pos: [24, 17, 46],
    target: [0, 16.5, 0],
  },
  market: {
    // 近赏虹桥桥面六大摊位、中央通行道、挑夫与凭栏观船行人
    pos: [-28, 36, 26],
    target: [1, 22, 0],
  },
  wharf: {
    // 东南大货运码头、靠泊货船、木吊架、台阶脚夫与对岸听涛茶肆全貌
    pos: [-10, 40, 88],
    target: [15, 12, 34],
  },
  alley: {
    // 西岸孙记大酒楼、露天茶座、西桥头广场与西主街绸庄商市（无前景遮挡）
    pos: [-24, 34, 18],
    target: [-58, 16, -16],
  },
};

export function setupHUD({ onPlayToggle, onSpeedChange, onResetView, onSelectView }) {
  const btnPlay = document.getElementById('btn-play');
  const iconPause = document.getElementById('icon-pause');
  const iconPlay = document.getElementById('icon-play');
  const lblPlay = document.getElementById('lbl-play');

  const btnSpeed = document.getElementById('btn-speed');
  const lblSpeed = document.getElementById('lbl-speed');
  const btnReset = document.getElementById('btn-reset');

  const presetBtns = Array.from(document.querySelectorAll('.preset-btn'));
  const hintPill = document.getElementById('hint-pill');
  const btnHintToggle = document.getElementById('btn-hint-toggle');

  let playing = true;
  const speeds = [1, 2, 4];
  let speedIdx = 0;

  const syncPlayUI = () => {
    iconPause.style.display = playing ? '' : 'none';
    iconPlay.style.display = playing ? 'none' : '';
    lblPlay.textContent = playing ? '暂停' : '播放';
  };

  const syncSpeedUI = () => {
    const sp = speeds[speedIdx];
    lblSpeed.textContent = `${sp}×`;
    btnSpeed.classList.toggle('fast-active', sp > 1);
  };

  const setActivePreset = (key) => {
    for (const b of presetBtns) {
      b.classList.toggle('active', b.dataset.view === key);
    }
  };

  const togglePlay = () => {
    playing = !playing;
    syncPlayUI();
    onPlayToggle(playing);
  };

  const cycleSpeed = () => {
    speedIdx = (speedIdx + 1) % speeds.length;
    syncSpeedUI();
    if (!playing) {
      playing = true;
      syncPlayUI();
      onPlayToggle(true);
    }
    onSpeedChange(speeds[speedIdx]);
  };

  const resetView = () => {
    setActivePreset('hero');
    onResetView();
  };

  btnPlay.addEventListener('click', togglePlay);
  btnSpeed.addEventListener('click', cycleSpeed);
  btnReset.addEventListener('click', resetView);

  for (const b of presetBtns) {
    b.addEventListener('click', () => {
      const key = b.dataset.view;
      setActivePreset(key);
      onSelectView(key);
    });
  }

  btnHintToggle.addEventListener('click', () => {
    if (window.innerWidth <= 960) {
      hintPill.classList.toggle('expanded');
    } else {
      hintPill.classList.toggle('collapsed');
    }
  });

  // 键盘快捷键（空格暂停、F 快进、R 重置、1-5 视角预设）
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.code === 'Space') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'f' || e.key === 'F') {
      cycleSpeed();
    } else if (e.key === 'r' || e.key === 'R') {
      resetView();
    } else if (e.key >= '1' && e.key <= '5') {
      const keys = ['hero', 'arch', 'market', 'wharf', 'alley'];
      const k = keys[Number(e.key) - 1];
      setActivePreset(k);
      onSelectView(k);
    }
  });

  return {
    clearActivePreset: () => setActivePreset(null),
  };
}
