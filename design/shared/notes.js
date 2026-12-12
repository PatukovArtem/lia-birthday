(() => {
  const trigger = document.querySelector('.notes-trigger');
  const panel = document.querySelector('.notes-panel');
  const countdown = panel.querySelector('.notes-countdown');
  const deadline = Date.parse(countdown.dataset.meeting);
  const meetingTitle = countdown.querySelector('#meeting-title');
  const clock = countdown.querySelector('.meeting-clock');
  const digits = clock.querySelectorAll('b');
  let countdownInterval;
  let pressedBackdrop = false;

  function updateCountdown() {
    const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (remaining === 0) {
      meetingTitle.textContent = 'Время нашей встречи ♡';
      clock.hidden = true;
      clearInterval(countdownInterval);
      return;
    }

    const values = [
      Math.floor(remaining / 86400),
      Math.floor(remaining / 3600) % 24,
      Math.floor(remaining / 60) % 60,
      remaining % 60
    ];
    digits.forEach((digit, index) => {
      digit.textContent = String(values[index]).padStart(2, '0');
    });
  }

  trigger.addEventListener('click', event => {
    panel.toggleAttribute('data-pointer', event.detail > 0);
    panel.showModal();
    clearInterval(countdownInterval);
    countdownInterval = setInterval(updateCountdown, 1000);
    updateCountdown();
  });

  panel.addEventListener('close', () => {
    if (!panel.open) clearInterval(countdownInterval);
  });

  // Keep the dialog open when a gesture begins on the paper and ends outside it.
  function onBackdrop(event) {
    if (event.target !== panel) return false;
    const bounds = panel.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right ||
           event.clientY < bounds.top || event.clientY > bounds.bottom;
  }

  panel.addEventListener('pointerdown', event => {
    pressedBackdrop = onBackdrop(event);
  });

  panel.addEventListener('click', event => {
    if (pressedBackdrop && onBackdrop(event)) panel.close();
    pressedBackdrop = false;
  });
})();
