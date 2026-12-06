const CAMERA_LABELS = {
  cinematic: "영화", chase: "추적", orbit: "자유", pilot: "조종",
};

export function adjacentChapterIndex(shots, time, direction) {
  const current = shots.findIndex((shot) => time < shot.end);
  const index = current < 0 ? shots.length - 1 : current;
  return (index + direction + shots.length) % shots.length;
}

/** Small DOM adapter; all scene and audio ownership stays with the application. */
export function bindSunsetControls(document, actions) {
  const get = (id) => document.getElementById(id);
  const listeners = [];
  const on = (id, event, handler) => {
    const element = get(id);
    element.addEventListener(event, handler);
    listeners.push(() => element.removeEventListener(event, handler));
  };
  for (const [id, action] of Object.entries({
    "sunset-play": "togglePlayback",
    "sunset-restart": "restart",
    "sunset-prev": "previous",
    "sunset-next": "next",
    "sunset-camera": "cycleCamera",
    "music-toggle": "toggleMusic",
  }))
    on(id, "click", () => actions[action]());
  on("music-volume", "input", () => {
    const value = Number(get("music-volume").value);
    if (Number.isFinite(value))
      actions.setVolume(Math.max(0, Math.min(100, value)) / 100);
  });
  on("music-source", "change", () => actions.selectMusicSource(get("music-source").value));
  let disposed = false;
  return {
    sync({ paused, mode, musicEnabled, musicPlaying, musicVolume, musicBusy,
      musicSource = "original", musicStatus = "idle", musicTime = "" }) {
      if (disposed) return;
      get("sunset-play").setAttribute(
        "aria-label",
        paused ? "비행 재생" : "비행 일시 정지",
      );
      get("sunset-play").setAttribute("aria-pressed", String(paused));
      get("sunset-play-label").textContent = paused ? "재생" : "일시 정지";
      const camera = CAMERA_LABELS[mode] || CAMERA_LABELS.cinematic;
      get("sunset-camera-label").textContent = `카메라 · ${camera}`;
      get("sunset-camera").setAttribute(
        "aria-label",
        `카메라 전환, 현재 ${camera}`,
      );
      get("sunset-camera").title = mode === "pilot"
        ? "현재 안정 조종 시점입니다. G로 영화 항로로 돌아가거나 눌러 카메라 전환"
        : "영화, 추적, 자유 시점 순서로 전환";
      const musicLabel = musicEnabled ? "음악 끄기" : "음악 켜기";
      get("music-toggle").setAttribute("aria-label", musicLabel);
      get("music-toggle").setAttribute("aria-pressed", String(musicEnabled));
      get("music-toggle").disabled = musicBusy;
      get("music-volume").disabled = musicBusy;
      get("music-toggle-label").textContent = musicEnabled
        ? "음악 켜짐"
        : "음악 켜기";
      get("music-volume").value = String(Math.round(musicVolume * 100));
      get("music-volume").setAttribute(
        "aria-valuetext",
        `${Math.round(musicVolume * 100)}%`,
      );
      const original = musicSource === "original";
      const label = original ? "원곡" : "영상 클립";
      get("music-source").value = musicSource;
      get("music-source").disabled = musicBusy;
      get("music-player-mount").hidden = !original || !musicEnabled;
      get("music-player-details").hidden = !original || !musicEnabled;
      get("music-track-time").textContent = original ? musicTime : "00:15 · 클립 루프";
      get("music-hint").textContent = !original
        ? "로컬 영상 음성 트랙 · 15.44초 루프로 전체 버전이 아닙니다."
        : musicStatus === "error"
          ? "공식 플레이어 연결에 실패했습니다. 다시 켜서 시도하거나 로컬 영상 클립을 선택하세요."
          : musicEnabled && !paused && musicVolume > 0 && !musicPlaying && !musicBusy
            ? "소리가 나지 않으면 아래 공식 플레이어의 재생 버튼을 누르세요. 조종 전에 화면을 다시 누르세요."
            : "SoundCloud 공식 스트리밍 · 네트워크가 필요하며 첫 재생에 플레이어를 눌러야 할 수 있습니다.";
      get("music-status").textContent = musicStatus === "error"
        ? "원곡 · 연결 실패"
        : musicBusy
        ? "음악을 준비하는 중…"
        : !musicEnabled
          ? `${label} · 꺼짐`
          : musicVolume === 0
            ? `${label} · 음소거됨`
            : !musicPlaying
              ? original && !paused ? "원곡 · 재생 대기" : `${label} · 일시 정지됨`
              : `${label} · 재생 중`;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      listeners.forEach((remove) => remove());
    },
  };
}
