(() => {
  const section = document.getElementById('story');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let entries, button, frame, timer, current = 0, running = false;
  const headerSpace = 72;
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
    const duration = Math.min(3600, Math.max(1100, Math.abs(endY - startY) * 4));
    let start;
    function tick(now) {
      if (!running) return;
      start ??= now;
      const t = Math.min(1, (now - start) / duration);
      const fraction = t * t * (3 - 2 * t);
      if (thread) thread.style.clipPath = 'inset(0 0 ' + (100 * (1 - fraction)) + '% 0)';
      window.scrollTo({top:startY + (endY - startY) * fraction, behavior:'instant'});
      if (t < 1) frame = requestAnimationFrame(tick);
      else showEntry(next);
    }
    frame = requestAnimationFrame(tick);
  }

  function start(index) {
    if (reduced.matches) return;
    if (running) stop();
    generation++;
    reader.disconnect();
    running = true;
    section.classList.add('story-running');
    button.textContent = 'Пауза';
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
        player.classList.toggle('film-full',full);
        frame.setAttribute('aria-pressed',String(full));
        frame.textContent = full ? 'В сердечко' : 'Весь кадр';
        film.controls = full;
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
    setupFilms();
    entries = [...section.querySelectorAll('.story-entry')];
    button = section.querySelector('.story-guide');
    entries.slice(0,-1).forEach((entry, i) => {
      const curve = i % 2 ? 'M16.5 0 C4 23 32 54 16.5 100' : 'M16.5 0 C30 33 2 65 16.5 100';
      entry.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" class="story-thread" viewBox="0 0 33 100" preserveAspectRatio="none"><path d="' + curve + '"/></svg>');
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
      const first = entries.findIndex(entry => entry.getBoundingClientRect().bottom > headerSpace);
      start(first < 0 || first === entries.length - 1 ? 0 : first);
    });
    const interrupt = event => {
      if (running && !button.contains(event.target)) stop();
    };
    for (const type of ['pointerdown','wheel','touchstart']) window.addEventListener(type,interrupt,{passive:true});
    window.addEventListener('keydown', event => {
      if (running && ['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' ','Tab','Escape'].includes(event.key)) stop();
    });
    section.addEventListener('play', () => { if (running) stop(); },true);
    reduced.addEventListener('change', () => { stop(); button.hidden = reduced.matches; if (reduced.matches) writers.forEach(w => w.finish?.()); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && running) stop(); });
    window.addEventListener('pagehide',stop);
    if (event.detail.guide && !document.hidden) start(0);
    else observeReading();
  });
})();
