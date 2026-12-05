(() => {
  const rounds=window.birthdayRounds;
  const audio=document.getElementById('song-audio');
  const button=document.getElementById('play');
  const seek=document.getElementById('seek');
  const status=document.getElementById('song-status');
  let index=0,round=rounds[0],ready=false,timer,loading=false,playRequest=0,generation=0,cancelPreparation;
  const format=time=>Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0');
  function renderPosition(){
    const time=ready?Math.min(round.end,Math.max(round.start,audio.currentTime)):round.start;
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
    if(ready&&audio.currentTime<round.end)status.textContent='На паузе';
  }
  function poll(){
    if(!ready)return;
    if(audio.currentTime>=round.end){
      pause();if(audio.currentTime>round.end+.001)audio.currentTime=round.end;
      status.textContent='Фрагмент закончился. Можно послушать ещё раз.';
    }
    renderPosition();
  }
  function prepare(){
    if(ready)return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const stamp=generation;
      const timeout=setTimeout(()=>finish(new Error('timeout')),15000);
      const cancel=()=>finish(new DOMException('Round changed','AbortError'));
      cancelPreparation=cancel;
      function finish(error){
        clearTimeout(timeout);audio.removeEventListener('loadedmetadata',loaded);audio.removeEventListener('error',failed);
        if(cancelPreparation===cancel)cancelPreparation=null;
        error?reject(error):resolve();
      }
      function loaded(){
        if(stamp!==generation){cancel();return;}
        if(!Number.isFinite(audio.duration)||audio.duration<round.end){finish(new Error('short'));return;}
        ready=true;seek.disabled=false;audio.currentTime=round.start;finish();
      }
      function failed(){finish(new Error('file'));}
      audio.addEventListener('loadedmetadata',loaded);audio.addEventListener('error',failed);
      audio.preload='metadata';audio.load();
    });
  }
  async function play(){
    if(loading)return;
    loading=true;button.disabled=true;
    const request=++playRequest,stamp=generation;
    try{
      await prepare();
      if(request!==playRequest||stamp!==generation||document.hidden)return;
      if(audio.currentTime<round.start||audio.currentTime>=round.end-.05)audio.currentTime=round.start;
      await audio.play();
      if(request!==playRequest||stamp!==generation||document.hidden)audio.pause();
    }catch(error){
      if(stamp!==generation||error.name==='AbortError')return;
      pause();status.textContent=error.message==='short'?'Нужна полная песня до '+format(round.end)+'.':error.name==='NotAllowedError'?'Нажми ▶, чтобы включить новый трек.':'Аудиофайл пока недоступен.';
    }finally{
      if(stamp===generation){loading=false;button.disabled=false;}
    }
  }
  function setRound(nextIndex){
    pause();generation++;cancelPreparation?.();
    index=nextIndex;round=rounds[index];ready=false;loading=false;button.disabled=false;
    audio.src=round.src;audio.preload='none';audio.playbackRate=1;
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
  audio.addEventListener('play',()=>{
    if(!ready)return;
    clearInterval(timer);renderButton(true);status.textContent='Песня играет';timer=setInterval(poll,50);
  });
  audio.addEventListener('pause',()=>{clearInterval(timer);renderButton(false);if(ready&&audio.currentTime<round.end)status.textContent='На паузе';});
  audio.addEventListener('timeupdate',poll);audio.addEventListener('seeking',renderPosition);
  audio.addEventListener('error',()=>{ready=false;seek.disabled=true;pause();status.textContent='Аудиофайл пока недоступен.';});
  seek.addEventListener('input',()=>{if(ready){audio.currentTime=Number(seek.value);poll();if(audio.paused&&audio.currentTime<round.end)status.textContent='На паузе';}});
  window.birthdaySong={
    get round(){return round;},get index(){return index;},get hasNextRound(){return index+1<rounds.length;},
    pause,
    nextRound(){if(index+1>=rounds.length)return Promise.resolve();setRound(index+1);return play();}
  };
  window.addEventListener('pagehide',pause);
  setRound(0);
})();
