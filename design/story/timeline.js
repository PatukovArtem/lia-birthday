(() => {
  const section = document.getElementById('story');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let entries, button, frame, timer, current = 0, running = false;
  const headerSpace = 72;
  let fullPlayer = null;
  let tourFilm = null;
  let pencil, soundButton, audioContext, stroke;
  function updateSoundButton() {
    soundButton.hidden = !running || !audioContext || audioContext.state === 'running';
  }
  const tip = document.createElement('span');
  tip.className = 'story-tip';
  tip.setAttribute('aria-hidden','true');

  function syncScrollLock() {
    document.documentElement.classList.toggle('story-scroll-locked',running || Boolean(fullPlayer));
  }
  const writers = new Map();
  let reader, generation = 0;

  // Reserve the entire paragraph so pictures and the line stay still while letters appear.
  function prepareCopy(entry) {
    const paragraph = entry.querySelector('p');
    if (!paragraph) return;
    const text = paragraph.textContent;
    const accessible = document.createElement('span');
    accessible.className = 'story-copy-reader';
    accessible.textContent = text;
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    const ink = document.createTextNode('');
    const rest = document.createElement('span');
    rest.className = 'story-copy-rest';
    rest.textContent = text;
    visual.append(ink, rest);
    paragraph.replaceChildren(accessible, visual);
    writers.set(entry, {text, ink, rest, index:0, timer:0, done:false});
  }

  function write(entry) {
    const w = writers.get(entry);
    if (!w || w.done) return Promise.resolve();
    if (w.promise) return w.promise;
    w.promise = new Promise(resolve => {
      w.finish = () => {
        clearTimeout(w.timer);
        w.ink.data = w.text;
        w.rest.remove();
        w.done = true;
        resolve();
      };
      function letter() {
        if (reduced.matches || w.index >= w.text.length) { w.finish(); return; }
        w.index++;
        w.ink.data = w.text.slice(0,w.index);
        w.rest.textContent = w.text.slice(w.index);
        w.timer = setTimeout(letter, /[.,!?)]/.test(w.text[w.index-1]) ? 115 : 34);
      }
      letter();
    });
    return w.promise;
  }

  function observeReading() {
    entries.forEach(entry => {
      if (!writers.get(entry)?.done) reader.observe(entry);
    });
  }

  function stop() {
    running = false;
    updateSoundButton();
    stroke = null;
    pencil?.stop();
    tip.classList.remove('is-lit');
    tourFilm = null;
    syncScrollLock();
    generation++;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    section.classList.remove('story-running');
    entries.forEach(entry => {
      entry.classList.remove('story-pending', 'story-current');
      entry.querySelector('.story-thread')?.style.removeProperty('clip-path');
    });
    button.textContent = 'По датам ↓';
    observeReading();
  }

  async function showEntry(index) {
    const tour = generation;
    current = index;
    entries.forEach((entry, i) => {
      entry.classList.toggle('story-pending', i > index);
      entry.classList.toggle('story-current', i === index);
      const thread = entry.querySelector('.story-thread');
      if (thread) thread.style.clipPath = i < index ? '' : 'inset(0 0 100%)';
    });
    const entry = entries[index];
    await write(entry);
    if (!running || tour !== generation) return;
    if (index === entries.length - 1) { stop(); return; }
    // Leave time for the letter itself. A tap on a video switches to manual reading.
    const words = entry.querySelector('p')?.textContent.trim().split(/\s+/).length || 0;
    timer = setTimeout(() => travel(index + 1), Math.max(3600, words * 150));
  }

  function travel(next, arrival = false) {
    const startY = window.scrollY;
    const top = entries[next].getBoundingClientRect().top + startY;
    const endY = Math.max(0, Math.min(top - headerSpace, document.documentElement.scrollHeight - innerHeight));
    const thread = arrival ? null : entries[current].querySelector('.story-thread');
    const path = thread?.querySelector('path');
    const length = path?.getTotalLength();
    if (thread) {
      entries[current].append(tip);
      tip.classList.add('is-lit');
    }
    const cameraDuration = Math.min(3600, Math.max(1100, Math.abs(endY - startY) * 4));
    const duration = thread ? cameraDuration * 2 : cameraDuration;
    let start;
    function tick(now) {
      if (!running) return;
      if (start === undefined) {
        start = now;
        if (thread) {
          stroke = {duration, start};
          void pencil(duration, start);
        }
      }
      const t = Math.min(1, (now - start) / duration);
      const fraction = t * t * (3 - 2 * t);
      if (thread) {
        // The reveal and the light share one point on the SVG curve.
        const point = path.getPointAtLength(length * fraction);
        thread.style.clipPath = 'inset(0 0 ' + (100 - point.y) + '% 0)';
        tip.style.transform = 'translate(' + point.x + 'px,' + point.y + '%)';
      }
      window.scrollTo({top:startY + (endY - startY) * fraction, behavior:'instant'});
      if (t < 1) frame = requestAnimationFrame(tick);
      else {
        if (thread) {
          stroke = null;
          pencil.stop();
          updateSoundButton();
        }
        tip.classList.remove('is-lit');
        showEntry(next);
      }
    }
    frame = requestAnimationFrame(tick);
  }

  function start(index) {
    if (reduced.matches) return;
    if (running) stop();
    generation++;
    reader.disconnect();
    running = true;
    updateSoundButton();
    syncScrollLock();
    section.classList.add('story-running');
    button.textContent = 'Пауза';
    button.focus({preventScroll:true});
    entries.forEach((entry, i) => {
      entry.classList.toggle('story-pending', i >= index);
      const thread = entry.querySelector('.story-thread');
      if (thread && i >= index) thread.style.clipPath = 'inset(0 0 100%)';
    });
    travel(index, true);
  }

  function setupFilms() {
    const template = section.querySelector('#story-film-player');
    for (const film of section.querySelectorAll('.story-film')) {
      const player = template.content.firstElementChild.cloneNode(true);
      const toggle = player.querySelector('.film-toggle');
      const seek = player.querySelector('.film-seek');
      const frame = player.querySelector('.film-frame');
      player.setAttribute('role','group');
      player.setAttribute('aria-label',film.getAttribute('aria-label'));
      film.replaceWith(player);
      player.querySelector('.film-window').append(film);
      film.controls = false;

      function syncPlay() {
        const playing = !film.paused && !film.ended;
        player.classList.toggle('film-playing',playing);
        toggle.setAttribute('aria-label',playing ? 'Приостановить' : 'Воспроизвести');
      }
      function playOrPause() {
        if (film.paused) film.play().catch(() => { if (film.error) setFull(true); });
        else film.pause();
      }
      function setFull(full) {
        if (full === (player === fullPlayer)) return;
        if (full) {
          if (fullPlayer) fullPlayer.querySelector('.film-frame').click();
          fullPlayer = player;
          if (running) stop();
        } else {
          fullPlayer = null;
        }
        player.classList.toggle('film-full',full);
        syncScrollLock();
        frame.setAttribute('aria-pressed',String(full));
        frame.textContent = full ? 'В сердечко' : 'Весь кадр';
        film.controls = full;
        if (full) player.scrollIntoView({block:'center',behavior:'instant'});
      }
      toggle.addEventListener('click',playOrPause);
      film.addEventListener('click',() => { if (!film.controls) playOrPause(); });
      frame.addEventListener('click',() => setFull(!film.controls));
      for (const type of ['play','pause','ended']) film.addEventListener(type,syncPlay);
      film.addEventListener('durationchange',() => {
        if (!Number.isFinite(film.duration)) return;
        seek.max = String(film.duration);
        seek.disabled = false;
      });
      film.addEventListener('timeupdate',() => { seek.value = String(film.currentTime); });
      seek.addEventListener('input',() => { film.currentTime = Number(seek.value); });
    }
    template.remove();
  }

  section.addEventListener('story-open', event => {
    const template = section.querySelector('template');
    if (!template) return;
    template.replaceWith(template.content.cloneNode(true));
    soundButton = section.querySelector('.story-enable-sound');
    audioContext = location.protocol === 'file:' ? null : window.getCardAudioContext();
    audioContext?.addEventListener('statechange', updateSoundButton);
    pencil = window.prepareCardSound('pencil-line', {onBlocked: () => { if (running && stroke) soundButton.hidden = false; }});
    soundButton.addEventListener('click', () => {
      if (audioContext) void audioContext.resume().catch(() => {});
      else soundButton.hidden = true;
      if (stroke) void pencil(stroke.duration, stroke.start);
      button.focus({preventScroll:true});
    });
    setupFilms();
    entries = [...section.querySelectorAll('.story-entry')];
    button = section.querySelector('.story-guide');
    entries.slice(0,-1).forEach((entry, i) => {
      const curve = i % 2 ? 'M16.5 0 C4 23 32 54 16.5 100' : 'M16.5 0 C30 33 2 65 16.5 100';
      entry.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" class="story-thread" viewBox="0 0 33 100" preserveAspectRatio="none"><path class="thread-halo" d="' + curve + '"/><path d="' + curve + '"/></svg>');
    });
    if (!event.detail.quiet && !reduced.matches) entries.forEach(prepareCopy);
    reader = new IntersectionObserver(records => {
      if (running) return;
      for (const record of records) {
        if (!record.isIntersecting) continue;
        reader.unobserve(record.target);
        void write(record.target);
      }
    });
    button.hidden = reduced.matches;
    button.addEventListener('click', () => {
      if (running) { stop(); return; }
      if (fullPlayer) fullPlayer.querySelector('.film-frame').click();
      const first = entries.findIndex(entry => entry.getBoundingClientRect().bottom > headerSpace);
      start(first < 0 || first === entries.length - 1 ? 0 : first);
    });
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        if (fullPlayer) fullPlayer.querySelector('.film-frame').click();
        else if (running) stop();
      }
    });
    document.addEventListener('focusin', event => {
      // Keyboard navigation can leave either mode without trapping focus off screen.
      if (fullPlayer && !fullPlayer.contains(event.target)) fullPlayer.querySelector('.film-frame').click();
      if (running && !section.contains(event.target)) stop();
    });
    section.addEventListener('play', event => {
      if (!running) return;
      stroke = null;
      pencil.stop();
      tip.classList.remove('is-lit');
      const previous = tourFilm;
      tourFilm = event.target;
      if (previous && previous !== tourFilm) previous.pause();
      generation++;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    },true);
    section.addEventListener('pause', event => {
      if (tourFilm !== event.target) return;
      tourFilm = null;
      const index = entries.indexOf(event.target.closest('.story-entry'));
      if (running && index >= 0) showEntry(index);
    },true);
    reduced.addEventListener('change', () => { stop(); button.hidden = reduced.matches; if (reduced.matches) writers.forEach(w => w.finish?.()); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && running) stop(); });
    window.addEventListener('pagehide',() => {
      if (fullPlayer) fullPlayer.querySelector('.film-frame').click();
      stop();
    });
    if (event.detail.guide && !document.hidden) start(0);
    else observeReading();
  });
})();
