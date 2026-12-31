const letters = {
  'Л': [24,'M-2 22 Q0 29 6 19 L14 1 Q15 -2 16 3 Q18 28 24 22'],
  'С': [22,'M19 8 C28 -6 9 -1 4 12 C-2 28 13 27 21 17'],
  'З': [21,'M0 7 C6 -3 26 -2 16 8 Q13 11 8 12 C31 8 12 33 1 21'],
  'Н': [24,'M4 1 Q3 12 1 24 M-1 14 Q9 12 23 10 M21 0 Q15 32 24 21'],
  'а': [17,'M13 12 C9 3 -2 17 2 23 Q6 27 14 9 Q10 29 17 21'],
  'б': [16,'M15 -1 C9 5 1 -2 1 18 Q2 30 12 20 C22 5 3 6 1 19'],
  'в': [16,'M1 22 Q1 14 4 9 C16 1 17 12 3 16 C23 9 14 26 1 23'],
  'г': [13,'M0 13 C4 8 13 6 10 12 C7 16 -6 31 13 21'],
  'д': [17,'M14 12 C9 2 -2 18 2 22 Q7 26 15 9 C13 19 13 35 5 35 C-3 34 9 26 17 21'],
  'е': [15,'M1 18 C16 15 13 5 6 10 C-2 16 -1 31 15 20'],
  'ч': [16,'M2 9 Q-1 24 13 15 M14 9 Q10 26 16 22'],
  'и': [18,'M3 9 Q-4 39 15 9 Q10 30 18 21'],
  'й': [18,'M3 9 Q-4 39 15 9 Q10 30 18 21 M5 1 Q9 7 15 1'],
  'к': [16,'M3 9 L1 24 M15 8 Q10 15 3 16 Q8 15 11 21 Q13 25 16 22'],
  'л': [17,'M-1 22 Q3 27 8 10 Q10 6 10 12 Q11 27 17 21'],
  'м': [22,'M0 23 Q2 16 5 9 Q6 21 9 22 Q13 17 18 9 Q15 31 22 21'],
  'н': [17,'M3 9 L1 24 M1 17 L14 15 M15 9 Q10 29 17 21'],
  'о': [16,'M10 9 C4 7 -3 22 4 24 C12 26 18 9 10 9 Q10 15 16 14'],
  'п': [17,'M3 9 L1 24 C5 12 16 1 13 16 Q11 28 17 21'],
  'р': [17,'M4 9 L0 34 M3 18 C10 2 21 9 12 20 Q8 25 3 22'],
  'с': [14,'M12 13 C14 4 1 10 1 20 Q2 28 14 20'],
  'т': [24,'M3 9 L1 24 Q13 -4 9 23 Q22 -4 20 17 Q18 27 24 21'],
  'у': [17,'M3 9 Q-3 38 15 9 C13 18 11 36 3 35 C-4 34 6 28 17 21'],
  'ц': [18,'M3 9 Q-4 39 15 9 Q11 26 16 22 Q19 21 16 29'],
  'ы': [22,'M3 9 L1 22 C9 28 19 11 3 16 M19 9 Q14 29 22 21'],
  'ь': [15,'M3 9 L1 22 C10 29 20 10 3 16'],
  'э': [15,'M0 12 C16 -1 18 26 1 23 M4 17 L12 16'],
  'ю': [23,'M3 9 L1 24 M2 17 L9 16 M17 9 C10 8 5 24 13 24 C20 25 25 8 17 9'],
  'я': [16,'M13 23 Q12 16 14 10 C6 5 -4 19 11 17 L0 24'],
  ',': [7,'M3 22 Q3 26 0 29'],
  '.': [6,'M2 23l.3 -.5'],
  '!': [8,'M6 0 L3 16 M2 23l.3 -.5'],
  ' ': [10,'']
};

const opening = document.querySelector('.opening');
const show = document.querySelector('.show');
const ending = document.querySelector('.ending');
const heart = ending.querySelector('.heart');
const film = show.querySelector('video');
const start = show.querySelector('.start');
const replay = ending.querySelector('.replay');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const current = show.querySelector('.current');
const toggle = show.querySelector('.toggle');
const seek = show.querySelector('input');
const count = show.querySelector('.count');
const photoHeights = [
  1280, 960, 960, 960, 1280, 960, 960, 960, 1280, 960, 960, 540,
  540, 404, 540, 540, 540, 1280, 540, 540, 540, 540, 1280, 540,
  960, 540, 540, 540, 960, 960, 1280, 540, 960, 404, 960, 1280,
  404, 404, 404, 1280, 1280, 1280, 1280, 960, 1280, 960, 960, 960,
  540, 1280, 540, 960, 960, 1280, 960, 540, 960, 1280, 540, 960,
  1280, 960, 960, 1280, 960, 960, 960, 960, 1280, 960, 960, 960,
  1280, 960, 960, 540, 540, 1280, 540, 404, 404, 404, 1280, 404,
  404, 404, 1280, 404, 404, 404, 960, 1280, 960, 960, 960, 1280,
  960, 960, 960, 960, 1280, 540, 540, 960, 1280, 1280, 1280, 1280,
  1280, 1280, 1280, 1280, 540, 540, 1280, 540, 540, 540, 404, 540,
  540, 540, 540, 540
];
film.defaultPlaybackRate = 1.2;
film.playbackRate = film.defaultPlaybackRate;
seek.max = photoHeights.length - 1;
count.textContent = '1 / ' + photoHeights.length;
film.setAttribute('aria-label', 'Наша осень — ' + photoHeights.length + ' момента');
const prints = Array.from({length: 3}, () => {
  const print = document.createElement('figure');
  print.hidden = true;
  print.setAttribute('aria-hidden', 'true');
  print.append(document.createElement('canvas'));
  current.before(print);
  return print;
});
let last = -1;

function displayPrint(time) {
  const index = Math.min(Math.floor(time + .001), photoHeights.length - 1);
  if (index === last || film.readyState < 2) return;
  if (last !== index - 1) prints.forEach(print => { print.hidden = true; });
  const next = prints.pop();
  next.hidden = true;
  prints.unshift(next);
  if (index === last + 1 && last !== -1) {
    prints[1].className = 'print previous';
    prints[1].hidden = false;
    prints[2].className = 'print older';
  }
  const canvas = next.firstElementChild;
  const height = photoHeights[index];
  canvas.width = film.videoWidth;
  canvas.height = height;
  canvas.getContext('2d').drawImage(film, 0, -Math.floor((film.videoHeight - height) / 4) * 2);
  const ratio = String(canvas.width / height);
  current.style.setProperty('--ratio', ratio);
  next.style.setProperty('--ratio', ratio);
  current.style.setProperty('--tilt', ['-4deg','3deg','-2deg','5deg'][index % 4]);
  current.style.setProperty('--shift', index % 2 ? '3%' : '-3%');
  current.style.setProperty('--lift', index % 2 ? '4%' : '-3%');
  if (!reduced.matches && !film.paused) {
    const pose = getComputedStyle(current).transform;
    current.animate([
      {transform: pose + ' translateY(-10%) scale(1.05)', opacity: .25},
      {transform: pose, opacity: 1}
    ], {duration: 230, easing: 'cubic-bezier(.23,1,.32,1)'});
  }
  last = index;
  seek.value = index;
  count.textContent = (index + 1) + ' / ' + photoHeights.length;
}

if (film.requestVideoFrameCallback) {
  function onFrame(now, frame) {
    displayPrint(frame.mediaTime);
    film.requestVideoFrameCallback(onFrame);
  }
  film.requestVideoFrameCallback(onFrame);
} else {
  film.addEventListener('timeupdate', () => displayPrint(film.currentTime));
}
film.addEventListener('loadeddata', () => displayPrint(film.currentTime));
film.addEventListener('seeked', () => displayPrint(film.currentTime));
seek.addEventListener('input', () => { film.currentTime = Number(seek.value); });
toggle.addEventListener('click', () => film.paused ? play() : film.pause());
function syncToggle() {
  toggle.classList.toggle('playing', !film.paused);
  toggle.setAttribute('aria-label', film.paused ? 'Продолжить' : 'Пауза');
}
film.addEventListener('play', syncToggle);
film.addEventListener('pause', syncToggle);

function write(svg, lines, delay, speed) {
  svg.replaceChildren();
  for (const [text, top, size, rose] of lines) {
    const width = [...text].reduce((total, char) => total + letters[char][0], 0);
    const scale = Math.min(size, 335 / width);
    const group = document.createElementNS(svg.namespaceURI, 'g');
    group.setAttribute('transform', `translate(${(360-width*scale)/2} ${top}) scale(${scale}) skewX(-10) translate(2 0)`);
    if (rose) group.classList.add('rose');
    svg.append(group);
    let offset = 0;
    for (const char of text) {
      const [advance, strokes] = letters[char];
      for (const path of strokes.split('M').slice(1)) {
        const stroke = document.createElementNS(svg.namespaceURI, 'path');
        stroke.setAttribute('d', 'M' + path);
        stroke.setAttribute('transform', `translate(${offset} 0)`);
        group.append(stroke);
        if (reduced.matches) continue;
        const length = stroke.getTotalLength() + 3;
        const duration = Math.max(50, length * speed);
        stroke.setAttribute('stroke-dasharray', length);
        stroke.animate([{strokeDashoffset: length, opacity: 0}, {opacity: 1, offset: .12},
          {strokeDashoffset: 0, opacity: 1}], {duration, delay, fill: 'backwards'});
        delay += duration;
      }
      if (char === ' ') delay += 85;
      offset += advance;
    }
    delay += 245;
  }
  return delay;
}

function buildHeart() {
  const rows = [8,12,14,15,16,15,13,11,8,6,4,2];
  let index = 0;
  rows.forEach((count, row) => {
    const gap = [4,2,.5][row] || 0;
    for (let column = 0; column < count; column++) {
      const tile = document.createElement('span');
      const left = (16-count)/2 + column + (column < count/2 ? -gap/2 : gap/2);
      tile.style.left = left * 100/16 + '%';
      tile.style.top = row * 100/rows.length + '%';
      tile.style.backgroundPosition = `${index%12 * 100/11}% ${Math.floor(index/12) * 100/11}%`;
      tile.style.setProperty('--from-x', (7.5-left)*100 + '%');
      tile.style.setProperty('--from-y', ((rows.length-1)/2-row)*100 + '%');
      tile.style.setProperty('--angle', (index*47%90-45) + 'deg');
      tile.style.setProperty('--delay', (index*37%photoHeights.length)*10 + 'ms');
      heart.append(tile);
      index++;
    }
  });
}

async function play() {
  start.hidden = true;
  try {
    await film.play();
  } catch {
    if (film.error) start.textContent = 'Загрузить ещё раз';
    start.hidden = false;
  }
}

function begin() {
  opening.hidden = true;
  ending.hidden = true;
  show.hidden = false;
  play();
}

start.addEventListener('click', () => {
  if (film.error) film.load();
  play();
});
film.addEventListener('playing', () => { start.hidden = true; });
film.addEventListener('ended', () => {
  show.hidden = true;
  ending.hidden = false;
  write(ending.querySelector('.ink'), [
    ['С Новым годом,', 6, 1.53, true],
    ['любимая!', 61, 1.8, true]
  ], reduced.matches ? 0 : 2720, 3.2);
});
replay.addEventListener('click', () => {
  film.currentTime = 0;
  begin();
});

buildHeart();
const collage = new Image();
collage.src = 'memories.jpg?v=124';
const written = write(opening.querySelector('.ink'), [
  ['Лиенька,', 4, 1.68, true],
  ['моя любимая!', 58, 1.55, true],
  ['За эту осень я испытал', 130, 1],
  ['огромное количество', 171, 1],
  ['эмоций.', 212, 1],
  ['Спасибо тебе огромное!', 275, 1.1, true]
], 240, 2.45);
setTimeout(() => {
  opening.classList.add('done');
  setTimeout(begin, reduced.matches ? 0 : 550);
}, reduced.matches ? 6500 : written + 1600);
