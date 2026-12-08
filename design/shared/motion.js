function enableBirthdayMotion() {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (document.querySelector('.greeting') && !navigator.connection?.saveData) {
    const actor = new Image();
    actor.fetchPriority = 'low';
    actor.src = 'design/shared/quest-boy.webp';
  }
  const handwriting = new Map();
  function syncHandwriting() {
    const enabled = root.dataset.motion !== 'off' && !document.hidden;
    handwriting.forEach((animations, word) => {
      const running = enabled && word.classList.contains('is-visible');
      animations.forEach(animation => running ? animation.play() : animation.pause());
    });
  }
  function prepareHandwriting(word) {
    if (handwriting.has(word)) return;
    const strokes = [...word.querySelectorAll('.ink-stroke')];
    const timings = strokes.map(stroke => ({
      start: parseFloat(stroke.style.getPropertyValue('--ink-delay')),
      duration: parseFloat(stroke.style.getPropertyValue('--ink-duration'))
    }));
    const drawn = Math.max(...timings.map(t => t.start + t.duration));
    const hold = 3, fade = 1.6, rest = .8;
    const cycle = drawn + hold + fade + rest;
    const options = {duration: cycle * 1000, iterations: Infinity, easing: 'linear'};
    // All strokes share one clock: later letters wait in every iteration.
    const animations = strokes.map((stroke, i) => {
      const {start, duration} = timings[i];
      return stroke.animate([
        {strokeDashoffset: 1, visibility: 'hidden', offset: 0},
        {strokeDashoffset: 1, visibility: 'hidden', offset: start / cycle},
        {strokeDashoffset: 0, visibility: 'visible', offset: (start + duration) / cycle},
        {strokeDashoffset: 0, visibility: 'visible', offset: 1}
      ], options);
    });
    animations.push(word.animate([
      {opacity: 0, offset: 0},
      {opacity: 1, offset: .35 / cycle},
      {opacity: 1, offset: (drawn + hold) / cycle},
      {opacity: 0, offset: (drawn + hold + fade) / cycle},
      {opacity: 0, offset: 1}
    ], options));
    animations.forEach(animation => { animation.pause(); animation.currentTime = 0; });
    handwriting.set(word, animations);
  }
  // The removed pause control must not leave an old session stuck on pause.
  try { sessionStorage.removeItem('birthday-motion-paused'); } catch {}
  function update() {
    root.dataset.motion = reduced.matches ? 'off' : 'on';
    syncHandwriting();
  }
  update();
  if ('IntersectionObserver' in window && 'animate' in Element.prototype) {
    root.classList.add('motion-ready');
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        target.classList.toggle('is-visible', isIntersecting);
        if (isIntersecting) {
          target.classList.add('started');
          if (target.classList.contains('name-word')) prepareHandwriting(target);
        }
      }
      syncHandwriting();
    }, {threshold: 0.08});
    document.querySelectorAll('.quest-card,.name-word,.hero-animation,.round-value,.heart-lock,.boy-idle').forEach(el => observer.observe(el));
  }
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', () => {
    root.classList.toggle('page-paused', document.hidden);
    syncHandwriting();
  });
  let noticeTimer;
  document.querySelectorAll('.quest-card:not([data-coming])').forEach(link=>link.addEventListener('click',event=>{
    const url=new URL(link.getAttribute('href'),document.baseURI);
    if(event.detail===0)url.searchParams.set('intro','quiet');else url.searchParams.delete('intro');
    link.setAttribute('href',url.href);
  }));
  document.querySelectorAll('[data-coming]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    const message = document.getElementById('quest-message');
    message.textContent = '«' + link.getAttribute('aria-label') + '» — скоро появится';
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { message.textContent = ''; }, 4000);
  }));
}
if (document.querySelector('#envelope-intro[open]')) {
  document.addEventListener('envelope-opened', enableBirthdayMotion, {once:true});
} else {
  enableBirthdayMotion();
}

// Each screen prepares only its own short cues. A shared audio context mixes
// them with the current song without changing the music player's state.
window.getCardAudioContext = (() => {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let context;
  return () => {
    if (!AudioEngine) return null;
    try { return context ??= new AudioEngine(); } catch { return null; }
  };
})();

// A later animation can play its cue after the original tap has finished.
function unlockCardAudio() {
  const context = window.getCardAudioContext();
  if (context && context.state !== 'running') void context.resume().catch(() => {});
}
document.addEventListener('click', unlockCardAudio, {capture:true});

window.prepareCardSound = (() => {
  const folder = new URL('sounds/', document.currentScript.src);
  return (name, {onBlocked} = {}) => {
    const url = new URL(name + '.wav', folder);
    const context = location.protocol === 'file:' ? null : window.getCardAudioContext();
    if (!context) {
      const audio = new Audio(url.href);
      audio.preload = 'auto';
      const play = (durationMs, started = performance.now()) => {
        if (document.hidden) return;
        audio.playbackRate = durationMs && Number.isFinite(audio.duration) ? audio.duration * 1000 / durationMs : 1;
        const elapsed = performance.now() - started;
        if (durationMs && elapsed >= durationMs) return;
        audio.currentTime = durationMs && Number.isFinite(audio.duration) ? elapsed / durationMs * audio.duration : 0;
        void audio.play().catch(error => { if (error.name === 'NotAllowedError') onBlocked?.(); });
      };
      play.stop = () => audio.pause();
      return play;
    }
    const buffer = fetch(url).then(response => {
      if (!response.ok) throw new Error('Missing sound');
      return response.arrayBuffer();
    }).then(bytes => context.decodeAudioData(bytes)).catch(() => null);
    let voice, version = 0;
    const play = async (durationMs, started = performance.now()) => {
      const request = ++version;
      if (document.hidden) return;
      try {
        await context.resume();
        const clip = await buffer;
        const elapsed = performance.now() - started;
        if (request !== version || !clip || document.hidden || elapsed >= (durationMs || 200)) return;
        voice?.stop();
        voice = context.createBufferSource();
        voice.buffer = clip;
        if (durationMs) voice.playbackRate.value = clip.duration * 1000 / durationMs;
        voice.connect(context.destination);
        voice.start(0, durationMs ? clip.duration * elapsed / durationMs : 0);
      } catch (error) { if (error.name === 'NotAllowedError') onBlocked?.(); }
    };
    play.stop = () => {
      version++;
      voice?.stop();
      voice = null;
    };
    return play;
  };
})();

(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const turnPage = window.prepareCardSound(document.querySelector('.greeting') ? 'page-turn' : 'page-settle');
  let navigation, reset;
  function clear() {
    clearTimeout(reset);
    root.classList.remove('card-leaving','card-arriving');
  }
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.hasAttribute('download') || (link.getAttribute('target') || '_self') !== '_self') return;
    if (!link.matches('.quest-card') && link.getAttribute('href')?.split('#')[0] !== '../../index.html') return;
    const destination = new URL(link.getAttribute('href'), document.baseURI);
    event.preventDefault();
    if (navigation) return;
    clear();
    void turnPage();
    if (!reduced.matches) root.classList.add('card-leaving');
    // Keep the outgoing document alive for the short page sound.
    navigation = setTimeout(() => {
      navigation = undefined;
      location.assign(destination.href);
    }, 190);
    // Restore the page if navigation is cancelled by the browser.
    reset = setTimeout(clear, 3500);
  });
  function arrive() {
    clear();
    if (reduced.matches) return;
    root.classList.add('card-arriving');
    reset = setTimeout(clear, 280);
  }
  document.addEventListener('DOMContentLoaded', arrive, {once:true});
  window.addEventListener('pageshow', event => { if (event.persisted) arrive(); });
  window.addEventListener('pagehide', () => {
    clearTimeout(navigation);
    navigation = undefined;
    clear();
  });
})();
