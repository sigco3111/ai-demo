/** Browser operations are injected so the interaction lifecycle is independently testable. */
export function connectShareUI({window, document, host, shadow, capture, makeBlob, copy}) {
  const action = name => shadow.querySelector('[data-action="' + name + '"]');
  const share = action('share'), tab = action('capture-tab'), again = action('copy-again'), save = action('save');
  const dialog = shadow.querySelector('dialog'), preview = shadow.querySelector('.share-preview');
  const explanation = shadow.querySelector('.share-explanation');
  const status = shadow.querySelector('.status'), statusMessage = shadow.querySelector('.status-message');
  const cancel = action('cancel-share');
  let closed = false, busy = false, sequence = 0, controller, blob, objectUrl, statusTimer;
  const listeners = [];
  const on = (element, event, handler) => {element.addEventListener(event, handler); listeners.push([element,event,handler]);};

  function setBusy(value) {
    busy = value;
    share.disabled = tab.disabled = again.disabled = value;
    share.setAttribute('aria-busy', String(value));
    cancel.hidden = !value;
  }

  function announce(message) {
    window.clearTimeout(statusTimer);
    statusMessage.textContent = message;
    status.hidden = false;
    if (!busy) statusTimer = window.setTimeout(() => {status.hidden = true;}, 5000);
  }

  function restoreVisibility() {
    host.removeAttribute('data-sharing-capture');
  }

  function releaseImage() {
    if (objectUrl) window.URL.revokeObjectURL(objectUrl);
    objectUrl = blob = undefined;
    preview.removeAttribute('src');
    preview.hidden = true;
    save.removeAttribute('href');
    save.hidden = again.hidden = true;
  }

  function hideDialog() {
    if (dialog.open && dialog.close) dialog.close();
    dialog.removeAttribute('open');
  }

  function closeDialog() {
    if (busy) cancelShare();
    hideDialog();
    releaseImage();
    if (!closed) share.focus();
  }

  function showDialog(message, allowTab) {
    explanation.textContent = message;
    tab.hidden = !allowTab || !window.navigator.mediaDevices?.getDisplayMedia;
    if (blob) {
      objectUrl = window.URL.createObjectURL(blob);
      preview.src = objectUrl;
      preview.hidden = false;
      save.href = objectUrl;
      save.download = 'ai-demo-share.png';
      save.hidden = again.hidden = false;
    }
    if (!dialog.open) {
      if (dialog.showModal) dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    (blob ? again : !tab.hidden ? tab : action('close-dialog')).focus();
  }

  function cancelledError() {
    const error = new Error('Sharing cancelled');
    error.name = 'AbortError';
    return error;
  }

  function start(mode) {
    if (closed || busy) return;
    hideDialog();
    releaseImage();
    controller = new window.AbortController();
    const signal = controller.signal, id = ++sequence;
    const active = () => !closed && sequence === id && !signal.aborted;
    const metadata = {url:window.location.href, title:document.title};
    setBusy(true);
    announce(mode === 'tab' ? '권한 창에서 현재 탭을 선택하세요…' : '스크린샷과 QR 코드를 만드는 중…');
    if (mode === 'tab') {
      host.setAttribute('data-sharing-capture', '');
    }
    let stage = 'capture';
    const generation = (async () => {
      const image = await capture(mode, signal);
      try {
        if (!active()) throw cancelledError();
        // The frame is already captured. Keep cancel/retry controls reachable
        // while PNG composition or clipboard permission is still pending.
        restoreVisibility();
        stage = 'compose';
        const result = await makeBlob(image, metadata);
        if (!active()) throw cancelledError();
        return result;
      } finally {
        image.width = image.height = 0;
      }
    })();
    // No await before this call: browsers may consume the original click activation.
    const write = copy(generation);
    (async () => {
      try {
        const imageBlob = await generation;
        const result = await write;
        if (!active()) return;
        restoreVisibility();
        setBusy(false);
        if (result.ok) announce('공유 이미지를 복사했습니다. 바로 붙여넣을 수 있습니다');
        else {
          blob = imageBlob;
          announce('이미지를 만들었지만 클립보드를 쓸 수 없습니다');
          showDialog('이미지를 만들었지만 브라우저가 복사를 허용하지 않았습니다. 다시 복사하거나 PNG로 저장하세요.', false);
        }
      } catch (error) {
        if (!active()) return;
        restoreVisibility();
        setBusy(false);
        if (error.name === 'AbortError') {announce('공유를 취소했습니다'); return;}
        announce('공유 이미지를 만들지 못했습니다');
        if (stage === 'compose') {
          showDialog('스크린샷은 가져왔지만 이미지 합성이나 QR 코드 생성에 실패했습니다. 페이지 주소가 너무 길거나 브라우저가 PNG를 만들 수 없는 경우일 수 있으니 닫고 다시 시도하세요.', false);
          return;
        }
        const supported = Boolean(window.navigator.mediaDevices?.getDisplayMedia);
        const message = mode === 'tab'
          ? '탭 스크린샷을 완료하지 못했습니다. 다시 권한을 허용하고 현재 탭을 선택하세요 (창이나 전체 화면은 선택하지 마세요).'
          : '현재 화면은 자동으로 완전하게 캡처할 수 없습니다. 제한된 3D 캔버스나 임베드 콘텐츠가 있을 수 있습니다.';
        showDialog(message + (supported ? '아래 버튼을 누르면 브라우저가 스크린샷 권한을 요청합니다.' : '이 브라우저는 탭 스크린샷을 지원하지 않습니다. 데스크톱 Chrome 또는 Edge를 사용하세요.'), supported);
      }
    })();
  }

  function cancelShare() {
    if (!busy) return;
    sequence++;
    controller?.abort();
    restoreVisibility();
    setBusy(false);
    announce('공유를 취소했습니다');
    if (!closed) (dialog.open && blob ? again : share).focus();
  }

  on(share, 'click', () => start('dom'));
  on(tab, 'click', () => start('tab'));
  on(cancel, 'click', cancelShare);
  on(action('close-dialog'), 'click', closeDialog);
  on(again, 'click', () => {
    if (closed || busy || !blob) return;
    const id = ++sequence;
    setBusy(true);
    announce('공유 이미지를 복사하는 중…');
    copy(Promise.resolve(blob)).then(result => {
      if (closed || sequence !== id) return;
      setBusy(false);
      explanation.textContent = result.ok ? '공유 이미지를 복사했습니다. 바로 붙여넣을 수 있습니다.' : '클립보드 권한을 얻지 못했습니다. PNG 이미지를 저장하세요.';
      announce(result.ok ? '공유 이미지를 복사했습니다. 바로 붙여넣을 수 있습니다' : '이미지를 저장해 주세요');
    });
  });
  on(dialog, 'cancel', event => {event.preventDefault(); closeDialog();});
  on(dialog, 'keydown', event => {
    if (event.key === 'Escape') {event.preventDefault(); closeDialog(); return;}
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('button,a[href]')].filter(element => !element.hidden && !element.disabled);
    const first = controls[0], last = controls.at(-1), current = shadow.activeElement;
    if (event.shiftKey && (current === first || !controls.includes(current))) {event.preventDefault(); last?.focus();}
    else if (!event.shiftKey && (current === last || !controls.includes(current))) {event.preventDefault(); first?.focus();}
  });

  function resetTemporaryState() {
    sequence++;
    controller?.abort();
    controller = undefined;
    restoreVisibility();
    hideDialog();
    releaseImage();
    window.clearTimeout(statusTimer);
    status.hidden = true;
    setBusy(false);
  }

  function cleanup() {
    if (closed) return;
    closed = true;
    resetTemporaryState();
    for (const [element,event,handler] of listeners) element.removeEventListener(event, handler);
    listeners.length = 0;
  }
  on(window, 'pagehide', event => {
    // BFCache freezes this document instead of destroying it. Release images and
    // pending work, but retain listeners so the same controls work after return.
    if (event.persisted) resetTemporaryState();
    else cleanup();
  });
  return cleanup;
}
