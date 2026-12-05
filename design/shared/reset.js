(() => {
  const couple = document.querySelector('#birthday-hero');
  const dialog = document.querySelector('#reset-progress');
  const cancel = dialog.querySelector('button[value="cancel"]');
  let taps = 0;

  couple.setAttribute('role', 'button');
  couple.setAttribute('tabindex', '0');
  couple.setAttribute('aria-label', 'Обнимающаяся пара. Пять нажатий, чтобы начать открытку сначала');
  couple.setAttribute('aria-haspopup', 'dialog');
  couple.setAttribute('aria-controls', dialog.id);

  function countTap() {
    if (dialog.open || ++taps < 5) return;
    taps = 0;
    dialog.returnValue = 'cancel';
    dialog.showModal();
    cancel.focus({preventScroll:true});
  }
  couple.addEventListener('click', countTap);
  couple.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat) countTap();
  });
  document.addEventListener('click', event => {
    if (!couple.contains(event.target)) taps = 0;
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'reset') {
      couple.focus({preventScroll:true});
      return;
    }
    window.birthdayProgress.reset();
    // Reload the clean home URL so a consumed reward cannot reopen the gift code.
    history.replaceState(null, '', location.pathname);
    location.reload();
  });
})();
