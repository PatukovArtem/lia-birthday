(() => {
  const rounds=window.birthdayRounds;
  const audio=document.getElementById('song-audio');
  const button=document.getElementById('play');
  const seek=document.getElementById('seek');
  const status=document.getElementById('song-status');
  let index=0,round=rounds[0],ready=false,timer,loading=false,playRequest=0,generation=0;
  const format=time=>Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
  function renderPosition(){
    const time=ready?Math.min(round.end,round.start+audio.currentTime):round.start;
    seek.value=time;window.renderSongLyrics(time);
    document.getElementById('elapsed').textContent=format(time);
  }
  function renderButton(playing){
    button.setAttribute('aria-pressed',String(playing));
    button.setAttribute('aria-label',playing?'Приостановить песню':'Слушать фрагмент песни');
    button.innerHTML=playing?'<svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true"><path d="M4 3v14m9-14v14" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>':'<svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true"><path d="M4 2 16 10 4 18Z" fill="currentColor"/></svg>';
  }
  function pause(){
    playRequest++;audio.pause();clearInterval(timer);renderButton(false);
    if(ready&&!audio.ended)status.textContent='На паузе';
  }
  function poll(){
    if(!ready)return;
    if(audio.ended){
      clearInterval(timer);renderButton(false);
      status.textContent='Фрагмент закончился. Можно послушать ещё раз.';
    }
    renderPosition();
  }
  async function play(){
    if(loading)return;
    loading=true;button.disabled=true;
    const request=++playRequest,stamp=generation;
    try{
      if(document.hidden)return;
      if(audio.error)audio.load();
      if(audio.ended)audio.currentTime=0;
      await audio.play();
      if(stamp===generation && request===playRequest && document.hidden)audio.pause();
    }catch(error){
      if(stamp!==generation||error.name==='AbortError')return;
      pause();status.textContent=error.name==='NotAllowedError'?'Нажми ▶, чтобы включить новый трек.':'Аудиофайл пока недоступен.';
    }finally{
      if(stamp===generation){loading=false;button.disabled=false;}
    }
  }
  function setRound(nextIndex){
    pause();generation++;
    index=nextIndex;round=rounds[index];ready=false;loading=false;button.disabled=false;
    audio.preload=navigator.connection?.saveData?'metadata':'auto';audio.src=round.src;audio.playbackRate=1;
    seek.min=round.start;seek.max=round.end;seek.value=round.start;seek.disabled=true;
    seek.setAttribute('aria-label','Позиция фрагмента песни с '+format(round.start)+' до '+format(round.end));
    document.getElementById('track-title').textContent=round.title;
    document.getElementById('track-artist').textContent=round.artist;
    document.querySelector('.track').setAttribute('aria-label',round.title+' — '+round.artist);
    document.getElementById('clip-end').textContent=format(round.end);
    const number=document.getElementById('round-number');number.textContent=String(index+1).padStart(2,'0');
    document.querySelector('.stage').setAttribute('aria-label','Мальчик на платформе. Раунд '+(index+1));
    if(index>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      number.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'cubic-bezier(.23,1,.32,1)'});
    }
    document.querySelector('.lyrics').lang=round.lang||'ru';
    window.setSongLyrics(round.cues,round.start);status.textContent='';renderPosition();
  }
  button.addEventListener('click',()=>{if(!audio.paused)pause();else void play();});
  audio.addEventListener('loadedmetadata',()=>{ready=true;seek.disabled=false;renderPosition();});
  audio.addEventListener('ended',poll);
  audio.addEventListener('playing',()=>{
    clearInterval(timer);renderButton(true);status.textContent='Песня играет';timer=setInterval(poll,50);
  });
  audio.addEventListener('pause',()=>{clearInterval(timer);renderButton(false);if(ready&&!audio.ended)status.textContent='На паузе';});
  audio.addEventListener('timeupdate',poll);audio.addEventListener('seeking',renderPosition);
  audio.addEventListener('error',()=>{ready=false;seek.disabled=true;pause();status.textContent='Аудиофайл пока недоступен.';});
  seek.addEventListener('input',()=>{if(ready){audio.currentTime=Number(seek.value)-round.start;poll();if(audio.paused&&!audio.ended)status.textContent='На паузе';}});
  window.birthdaySong={
    get round(){return round;},get index(){return index;},get hasNextRound(){return index+1<rounds.length;},
    pause,
    nextRound(){if(index+1>=rounds.length)return Promise.resolve();setRound(index+1);return play();}
  };
  window.addEventListener('pagehide',pause);
  setRound(0);
})();
