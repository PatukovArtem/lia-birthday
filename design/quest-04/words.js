(() => {
  const pages = [
    {
      picture: 'contact-avatar.webp', kind: 'contact',
      alt: 'Рисованная аватарка контакта: селфи в зеркале', caption: '••• ♡',
      clue: 'Как ты у меня записана?',
      pieces: ['ка', 'ю', 'ли', 'ень', 'ша'], answer: ['ли', 'ень', 'ка']
    },
    {
      picture: 'cartoon-note.webp', kind: 'illustration',
      alt: 'Записка Артёму: «я … тебя ❤️». Среднее слово закрашено розовым карандашом.',
      clue: 'Как я тебя?',
      pieces: ['блю', 'ла', 'лу', 'ша', 'ю'], answer: ['лу', 'ю', 'блю']
    },
    {
      picture: 'cartoon-wizard.webp', kind: 'illustration',
      alt: 'Фиолетовый волшебник в золотой шляпе со звёздами и с волшебной палочкой.',
      clue: 'Как зовут нашего сынишку?',
      pieces: ['ган', 'ша', 'Ти', 'пу', 'ко'], answer: ['Ти', 'пу', 'ган']
    },
    {
      picture: 'cartoon-portrait.webp', kind: 'illustration',
      alt: 'Девушка улыбается, подперев щёки руками. Подпись закрашена розовым карандашом.',
      clue: 'Какая тута надпись?',
      pieces: ['жу', 'ви', 'лю', 'сле', 'щу'], answer: ['сле', 'жу']
    }
  ];
  const pencilTap = window.prepareCardSound('pencil-tap');
  const underline = window.prepareCardSound('pencil-underline');
  const storageKey = 'lia-dictionary-page-v1';
  const picture = document.querySelector('#picture');
  const clue = document.querySelector('#clue');
  const answer = document.querySelector('#answer');
  const pieces = document.querySelector('#pieces');
  const check = document.querySelector('#check');
  const feedback = document.querySelector('#feedback');
  let pageIndex = 0;
  try {
    const saved = Number(localStorage.getItem(storageKey));
    if (Number.isInteger(saved) && saved >= 0 && saved < pages.length) pageIndex = saved;
  } catch {}
  let picked = [];
  let turning = false;

  function correctWord() {
    const {pieces, answer} = pages[pageIndex];
    return picked.length === answer.length && picked.every((index, slot) => pieces[index] === answer[slot]);
  }

  function renderAnswer() {
    const page = pages[pageIndex];
    for (const [slot, button] of [...answer.children].entries()) {
      const part = page.pieces[picked[slot]];
      button.textContent = part || '·';
      button.disabled = !part;
      button.setAttribute('aria-label', part ? 'Убрать «' + part + '»' : 'Пустое место');
    }
    for (const [index, button] of [...pieces.children].entries()) button.disabled = picked.includes(index) || picked.length === page.answer.length;
    check.disabled = picked.length !== page.answer.length;
  }

  function renderPage() {
    const page = pages[pageIndex];
    picked = [];
    document.querySelector('#page-number').textContent = 'Страница ' + (pageIndex + 1) + ' из ' + pages.length;
    document.querySelector('.hearts').textContent = '♥'.repeat(pageIndex) + '♡'.repeat(pages.length - pageIndex);
    document.querySelector('#screen').classList.toggle('contact-page', page.kind === 'contact');
    picture.classList.toggle('full-picture', page.kind === 'illustration');
    picture.src = page.picture;
    picture.alt = page.alt || '';
    const caption = document.querySelector('#caption');
    caption.hidden = !page.caption;
    caption.textContent = page.caption || '';
    clue.textContent = page.clue;
    feedback.textContent = '';
    answer.replaceChildren();
    pieces.replaceChildren();
    page.answer.forEach((_, slot) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'slot';
      button.addEventListener('click', () => {
        if (turning) return;
        const [index] = picked.splice(slot, 1);
        feedback.textContent = '';
        renderAnswer();
        pieces.children[index].focus({preventScroll: true});
      });
      answer.append(button);
    });
    page.pieces.forEach((part, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'piece';
      button.textContent = part;
      button.addEventListener('click', () => {
        if (turning || picked.length === page.answer.length) return;
        picked.push(index);
        void pencilTap();
        if (correctWord()) void underline();
        feedback.textContent = '';
        renderAnswer();
      });
      pieces.append(button);
    });
    renderAnswer();
  }

  check.addEventListener('click', async event => {
    if (turning || check.disabled) return;
    if (!correctWord()) {
      feedback.textContent = 'Попробуй ещё раз. Нажми на кусочек в ответе, чтобы убрать его.';
      return;
    }
    turning = true;
    const lastPage = pageIndex === pages.length - 1;
    await window.playRoundTransition({
      trigger: check,
      keyboard: event.detail === 0,
      commit: () => {
        if (lastPage) {
          try { localStorage.removeItem(storageKey); } catch {}
        } else {
          pageIndex++;
          try { localStorage.setItem(storageKey, String(pageIndex)); } catch {}
          renderPage();
        }
      },
      reveal: lastPage ? options => window.showQuestReward({...options, quest: 'words'}) : undefined
    });
    turning = false;
    if (!lastPage) clue.focus({preventScroll: true});
  });
  renderPage();
})();
