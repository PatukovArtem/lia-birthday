const birthdayMeetingTime = Date.parse('2026-12-15T08:50:00+03:00');

(() => {
  const source = new URL('video-box.mp4', document.currentScript.src);
  const sky = document.createElement('div');
  sky.className = 'box-sky';
  const flight = document.createElement('div');
  flight.className = 'box-flight';
  flight.innerHTML = `
    <div class="box-float">
      <button type="button" class="box-question" aria-label="Открыть сюрприз">
        <svg width="42" height="46" viewBox="0 0 42 46" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M10 15C9 4 31 1 31 13C31 21 20 20 20 28" stroke="#fff9f2" stroke-width="12"/>
          <path d="M10 15C9 4 31 1 31 13C31 21 20 20 20 28" stroke="#8f3759" stroke-width="8"/>
          <path d="M10 15C9 4 31 1 31 13C31 21 20 20 20 28" stroke="#ff88b1" stroke-width="5"/>
          <path d="M10 14Q10 10 15 8" stroke="#ffe0ee" stroke-width="1.5"/>
          <path d="M20 43C17 41 12 37 15 34Q18 32 20 35Q24 31 26 35Q28 38 20 43Z" fill="#ff78a6" stroke="#90395a" stroke-width="1.4"/>
          <path d="M34 22Q35 27 39 27Q35 28 34 32Q33 28 29 27Q33 26 34 22Z" fill="#ffdb86" stroke="#a95d58"/>
        </svg>
      </button>
      <div class="box-hint" role="status"></div>
    </div>`;
  const trigger = flight.querySelector('button');
  const hint = flight.querySelector('.box-hint');
  const dialog = document.createElement('dialog');
  dialog.className = 'box-cinema';
  dialog.setAttribute('aria-label', 'Видео для Лии');
  dialog.innerHTML = `
    <video playsinline controls preload="none" aria-label="Видео для Лии"></video>
    <form method="dialog"><button type="submit" autofocus aria-label="Закрыть видео">×</button></form>
    <p role="status"></p>`;
  const video = dialog.querySelector('video');
  const status = dialog.querySelector('p');
  sky.append(flight);
  document.body.append(sky, dialog);
  let hintTimer, pressTimer;

  function dismissHint() {
    clearTimeout(hintTimer);
    flight.classList.remove('show-hint');
  }

  function showHint(center) {
    clearTimeout(hintTimer);
    hint.textContent = 'Увидишь после нашей встречи';
    const halfWidth = hint.offsetWidth / 2;
    const left = Math.max(12, Math.min(center - halfWidth, innerWidth - 12 - halfWidth * 2));
    hint.style.left = `${left - center + trigger.offsetWidth / 2}px`;
    hint.style.setProperty('--tail', `${center - left}px`);
    flight.classList.add('show-hint');
    hintTimer = setTimeout(dismissHint, 2800);
  }

  function openFilm(center, middle, pointer) {
    dismissHint();
    window.birthdaySong?.pause();
    document.querySelectorAll('.story-film').forEach(film => film.pause());
    dialog.toggleAttribute('data-pointer', pointer);
    dialog.style.setProperty('--origin', `${center}px ${middle}px`);
    status.textContent = 'Загружаю видео…';
    dialog.showModal();
    if (!video.hasAttribute('src') || video.error) video.src = source.href;
    video.currentTime = 0;
    video.play().catch(error => {
      if (!dialog.open || error.name === 'AbortError' || video.error) return;
      status.textContent = 'Нажми ▶, чтобы посмотреть';
    });
  }

  trigger.addEventListener('click', event => {
    const bounds = trigger.getBoundingClientRect();
    const center = bounds.left + bounds.width / 2;
    const pointer = event.detail > 0;
    if (pointer) {
      clearTimeout(pressTimer);
      trigger.classList.add('is-pressed');
      pressTimer = setTimeout(() => trigger.classList.remove('is-pressed'), 120);
    }
    if (Date.now() < birthdayMeetingTime) showHint(center);
    else openFilm(center, bounds.top + bounds.height / 2, pointer);
  });
  trigger.addEventListener('keydown', event => {
    if (event.key === 'Escape') dismissHint();
  });
  window.addEventListener('resize', dismissHint);
  video.addEventListener('loadeddata', () => { status.textContent = ''; });
  video.addEventListener('playing', () => { status.textContent = ''; });
  video.addEventListener('error', () => {
    status.textContent = 'Не удалось загрузить видео. Открой сюрприз ещё раз.';
  });
  dialog.addEventListener('close', () => video.pause());
  window.addEventListener('pagehide', () => {
    dismissHint();
    if (dialog.open) dialog.close();
    video.pause();
  });
})();
