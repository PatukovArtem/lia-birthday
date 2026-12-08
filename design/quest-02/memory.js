(() => {
  const heart = '<svg viewBox="0 0 70 72" fill="none"><path d="M15 29C2 11 22 3 33 18C39 3 61 8 57 25Q53 40 34 54Q20 42 15 29Z" fill="#fff1e8" stroke="#a85f7b" stroke-width="1.6"/><path d="M28 38C17 25 31 15 42 29C48 18 65 23 62 36Q58 48 44 61Q33 50 28 38Z" fill="#f789b5" stroke="#a85f7b" stroke-width="1.5"/><path d="m33 36 8-8m-5 15 13-14m-7 21 12-15" stroke="#dc6798" opacity=".65" stroke-width="1.3"/></svg>';
  const board = document.querySelector('.board');
  const playFlip = window.prepareCardSound('card-flip');
  const playPair = window.prepareCardSound('pair-notes');
  const status = document.getElementById('game-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const totals = [6, 10, 18], columns = [3, 5, 6];
  const cardObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => target.classList.toggle('card-visible', isIntersecting));
  }, {threshold: .08}) : null;
  let stage = 0, pairs = 0, moves = 0, first = null, busy = false;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const descriptions = ['Поцелуй с цветами', 'Момент 2', 'Селфи вдвоём', 'Момент 4', 'Момент 5', 'Момент 6', 'Момент 7', 'Момент 8', 'Момент 9', 'Момент 10'];
  function update() {
    document.getElementById('pair-count').textContent = `${pairs} из ${totals[stage]} пар`;
    document.getElementById('moves').textContent = `Ходов: ${moves}`;
    document.querySelectorAll('.progress i').forEach((dot, i) => dot.classList.toggle('found', i < pairs));
  }
  function render() {
    pairs = 0; moves = 0; first = null;
    document.getElementById('stage-number').textContent = String(stage + 1).padStart(2, '0');
    document.getElementById('stage-note').textContent = `${['Первый', 'Второй', 'Третий'][stage]} из трёх · ${columns[stage]} × ${stage === 2 ? 6 : 4}`;
    board.dataset.stage = stage + 1;
    board.style.setProperty('--cols', columns[stage]);
    board.setAttribute('aria-label', `Карточки этапа ${stage + 1}`);
    // A repeated illustration stays one matching identity: any two of it form a pair.
    const deck = Array.from({length: totals[stage]}, (_, i) => [i % 10 + 1, i % 10 + 1]).flat();
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    cardObserver?.disconnect();
    board.replaceChildren();
    deck.forEach((id, i) => {
      const card = document.createElement('button');
      card.type = 'button'; card.className = 'card'; card.dataset.image = id; card.dataset.position = i + 1;
      card.setAttribute('aria-label', `Карточка ${i + 1}, закрыта`); card.setAttribute('aria-pressed', 'false');
      card.style.setProperty('--tilt', [-1.1, .6, -.4, .7, -.8, .5][i % 6] + 'deg');
      card.style.setProperty('--card-motion-delay', (-i * 1.4) + 's');
      card.innerHTML = `<div class="face" aria-hidden="true"><img src="card-${id}.webp" alt="" draggable="false"></div><div class="back" aria-hidden="true">${heart}<small>мы с тобой</small></div><span class="badge" aria-hidden="true">✓</span>`;
      card.addEventListener('click', event => select(card, event.detail === 0));
      board.append(card);
      if (cardObserver) cardObserver.observe(card); else card.classList.add('card-visible');
    });
    document.querySelector('.progress').innerHTML = '<i></i>'.repeat(totals[stage]);
    update();
  }
  function open(card, value) {
    card.classList.toggle('open', value);
    card.setAttribute('aria-pressed', String(value));
    card.setAttribute('aria-label', `Карточка ${card.dataset.position}, ${value ? descriptions[card.dataset.image - 1] : 'закрыта'}`);
  }
  async function select(card, keyboard) {
    if (document.documentElement.dataset.questIntro === 'open' || busy || card === first || card.classList.contains('matched')) return;
    document.documentElement.classList.toggle('keyboard-turn', keyboard);
    void playFlip();
    open(card, true);
    if (!first) { first = card; return; }
    busy = true; moves++; update();
    const previous = first;
    if (previous.dataset.image !== card.dataset.image) {
      status.textContent = 'Пока не пара. Попробуй ещё.';
      await wait(1000);
      void playFlip();
      open(previous, false); open(card, false); first = null; busy = false; return;
    }
    for (const matched of [previous, card]) {
      matched.classList.add('matched'); matched.setAttribute('aria-disabled', 'true'); matched.tabIndex = -1;
      matched.setAttribute('aria-label', matched.getAttribute('aria-label') + ', пара найдена');
    }
    void playPair();
    window.celebratePair?.({keyboard});
    pairs++; first = null; update(); status.textContent = `Пара найдена. ${pairs} из ${totals[stage]}.`;
    if (pairs !== totals[stage]) {
      busy = false;
      if (keyboard) board.querySelector('.card:not(.matched)')?.focus({preventScroll:true});
      return;
    }
    // Let the last pair register, then reuse the exact song-quest celebration.
    if (!keyboard && !reduced.matches) await wait(1800);
    const finalStage = stage === 2;
    await window.playRoundTransition({trigger:card, keyboard, reveal:finalStage ? options => window.showQuestReward({...options,quest:"pairs"}) : undefined, commit:() => {
      if (stage < 2) {
        stage++; render(); status.textContent = `Этап ${stage + 1}. Найди ${totals[stage]} пар.`;
      } else {
        board.hidden = true;
        document.querySelector('.stats').hidden = true;
        document.querySelector('.welcome').hidden = true;
        document.querySelector('.complete').hidden = false;
        document.querySelector('.footer').textContent = 'Все три этапа пройдены ♡';
        status.textContent = 'Все пары найдены. Квест завершён.';
      }
      window.scrollTo({top:0, behavior:'instant'});
    }});
    busy = false;
    if (!finalStage) board.querySelector('.card')?.focus({preventScroll:true});
  }
  render();
})();
