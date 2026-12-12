(() => {
  const dialog = document.querySelector('#envelope-intro');
  const openedKey = 'lia-envelope-opened-v1';
  const giftArrival = location.hash.startsWith('#gift-code');
  let opened = false;
  try {
    opened = localStorage.getItem(openedKey) === '1';
    // Older visits may have already earned a digit before the envelope was saved permanently.
    if (!opened) opened = Object.keys(JSON.parse(localStorage.getItem('lia-birthday-progress-v1') || '{}') || {}).length > 0;
  } catch {}
  if (!opened) {
    try { opened = sessionStorage.getItem(openedKey) === '1'; } catch {}
  }
  if (giftArrival || opened || !dialog.showModal) {
    if (giftArrival || opened) rememberOpening();
    dialog.remove();
    return;
  }

  const button = dialog.querySelector('.envelope-button');
  const art = dialog.querySelector('.envelope-art');
  const flap = dialog.querySelector('.envelope-flap');
  const zoom = dialog.querySelector('.envelope-zoom');
  const drop = dialog.querySelector('.envelope-drop');
  const flights = dialog.querySelector('.envelope-flights');
  const paper = dialog.querySelector('.envelope-paper');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tokens = getComputedStyle(document.documentElement);
  const easeOut = tokens.getPropertyValue('--ease-out').trim();
  const easeMove = tokens.getPropertyValue('--ease-in-out').trim();
  const soundFolder = new URL('.', document.currentScript.src);
  const tapSounds = ['rustle-1', 'rustle-2', 'rustle-3', 'rustle-4', 'envelope-open'].map(name => {
    const sound = new Audio();
    sound.preload = 'auto';
    sound.src = new URL(name + '.wav', soundFolder).href;
    return sound;
  });
  let taps = 0;
  let tapAnimation;
  let finished = false;

  function rememberOpening() {
    try {
      localStorage.setItem(openedKey, '1');
      try { sessionStorage.removeItem(openedKey); } catch {}
    } catch {
      try { sessionStorage.setItem(openedKey, '1'); } catch {}
    }
  }

  function finish() {
    if (finished) return;
    finished = true;
    dialog.close();
    dialog.remove();
    window.scrollTo({top:0,behavior:'instant'});
    document.removeEventListener('visibilitychange', interrupt);
    window.removeEventListener('resize', interrupt);
    window.removeEventListener('pagehide', interrupt);
    reduced.removeEventListener('change', interrupt);
    document.dispatchEvent(new Event('envelope-opened'));
  }

  function interrupt() {
    if (taps === 5) finish();
  }

  function animate(element, frames, duration, options = {}) {
    return element.animate(frames, {duration, easing:easeOut, fill:'both', ...options});
  }

  function shake(strength) {
    return [0, -1, .84, -.56, .28, 0].map(amount => ({
      transform:'translateX(' + amount * strength + 'px) rotate(' + amount * strength + 'deg)'
    }));
  }

  // Reuse the artwork of the live page. Only the lightweight SVG viewports fly.
  function fly(id, width, x, y, angle, delay) {
    const source = document.getElementById(id);
    const box = source.getBBox();
    const height = width * box.height / box.width;
    const ns = 'http://www.w3.org/2000/svg';
    const group = document.createElementNS(ns, 'g');
    const frame = document.createElementNS(ns, 'svg');
    frame.setAttribute('viewBox', [box.x,box.y,box.width,box.height].join(' '));
    frame.setAttribute('x', 180 - width / 2);
    frame.setAttribute('y', 93 - height / 2);
    frame.setAttribute('width', width);
    frame.setAttribute('height', height);
    frame.classList.add('envelope-flyer');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#' + id);
    frame.append(use);
    group.append(frame);
    flights.append(group);
    group.style.transformOrigin = '180px 93px';
    animate(group, [
      {transform:'translate(0,49px) rotate(0deg) scale(.5)',opacity:0},
      {transform:'translate(' + x * .26 + 'px,-50px) rotate(' + angle / 2 + 'deg) scale(.95)',opacity:1,offset:.26},
      {transform:'translate(' + x + 'px,' + y + 'px) rotate(' + angle + 'deg) scale(1)',opacity:1,offset:.76},
      {transform:'translate(' + x * 1.2 + 'px,' + (y - 55) + 'px) rotate(' + angle + 'deg) scale(.95)',opacity:0}
    ], 1050, {delay, easing:easeMove});
  }

  async function open(keyboard) {
    dialog.dataset.phase = 'opening';
    if (keyboard || !art.animate) { finish(); return; }
    if (reduced.matches) {
      await animate(dialog,[{opacity:1},{opacity:0}],180).finished;
      finish();
      return;
    }
    const bounds = art.getBoundingClientRect();
    const scale = 1.35 * Math.max(innerWidth / (bounds.width * .86), innerHeight / (bounds.height * .70));
    const fall = innerHeight + bounds.height * scale;
    const ui = [dialog.querySelector('#envelope-title'),dialog.querySelector('.envelope-instructions')];
    ui.forEach(node => animate(node,[{opacity:1},{opacity:0}],180));
    animate(flap,[{transform:'scaleY(1)'},{transform:'scaleY(-.88)'}],430,{easing:easeMove});
    const tremble = animate(art,shake(6.25),450,{iterations:Infinity,easing:easeMove,fill:'none'});
    const growing = animate(zoom,[{transform:'scale(1)'},{transform:'scale(1.2)'}],2900);
    [
      ['envelope-card-1',81,-88,-172,-13], ['envelope-card-2',81,82,-157,12],
      ['envelope-card-3',81,-66,-196,-8], ['envelope-card-4',81,68,-185,10],
      ['birthday-heading',139,-52,-148,-7], ['adventure-heading',140,44,-168,8],
      ['gift-code',118,-48,-174,-6], ['locked-story',130,49,-150,8]
    ].forEach(([id,w,x,y,angle], i) => fly(id,w,x,y,angle,250 + i * 225));
    await growing.finished;
    if (finished) return;
    dialog.dataset.phase = 'covering';
    await animate(zoom,[{transform:'scale(1.2)'},{transform:'scale(' + scale + ')'}],720,{easing:easeMove}).finished;
    if (finished) return;
    // The closed page is now entirely behind pink paper. Drop it to expose the live home.
    tremble.cancel();
    paper.style.opacity = '0';
    dialog.dataset.phase = 'falling';
    const hero = document.getElementById('birthday-hero');
    const arrival = animate(hero,[{transform:'translateY(35px)',opacity:0},{transform:'translateY(0)',opacity:1}],950,{delay:180});
    await animate(drop,[{transform:'translateY(0)'},{transform:'translateY(' + fall + 'px)'}],1050,{easing:easeMove}).finished;
    await arrival.finished;
    arrival.cancel();
    finish();
  }

  button.addEventListener('click', event => {
    if (taps >= 5) return;
    taps++;
    // Play in the tap handler so mobile browsers can start audio with this gesture.
    // A quick next tap replaces the previous rustle, just like the shake below.
    if (taps > 1) tapSounds[taps - 2].pause();
    void tapSounds[taps - 1].play().catch(() => {});
    dialog.dataset.taps = taps;
    dialog.querySelector('.envelope-meter').textContent = Array.from({length:5}, (_,i) => i < taps ? '♥' : '♡').join(' ');
    dialog.querySelector('.envelope-status').textContent = taps + ' из 5';
    tapAnimation?.cancel();
    if (taps === 5) {
      rememberOpening();
      void open(event.detail === 0).catch(finish);
    } else if (event.detail && !reduced.matches && art.animate) {
      tapAnimation = animate(art,shake(taps * 1.25),150 + (taps - 1) * 60,{easing:easeMove,fill:'none'});
    }
  });
  dialog.addEventListener('keydown', () => dialog.classList.add('keyboard-input'));
  dialog.addEventListener('pointerdown', () => dialog.classList.remove('keyboard-input'));
  dialog.addEventListener('cancel', event => event.preventDefault());
  document.addEventListener('visibilitychange', interrupt);
  window.addEventListener('resize', interrupt);
  window.addEventListener('pagehide', interrupt);
  reduced.addEventListener('change', interrupt);
  dialog.showModal();
  window.scrollTo({top:0,behavior:'instant'});
})();
