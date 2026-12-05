(() => {
  window.createQuestNarration=({audio,boy,text,tell,status,reduced})=>{
    const data=window.questNarrationData;
    const letters=[];
    const words=[];
    const full=data.words.map(w=>w.text).join(' ');
    text.setAttribute('aria-label',full);
    const visual=document.createElement('span');visual.setAttribute('aria-hidden','true');text.append(visual);
    for(const cue of data.words){
      const word=document.createElement('span');word.className='narration-word';
      const begin=letters.length;
      for(const char of Array.from(cue.text)){
        const letter=document.createElement('span');letter.textContent=char;letter.style.opacity='0';letters.push(letter);word.append(letter);
      }
      words.push({...cue,begin,count:letters.length-begin});visual.append(word,cue.lineBreak?document.createElement('br'):document.createTextNode(' '));
    }
    let timer,visible=0,disposed=false,loading=false;
    const mouth=boy.querySelector('.boy-mouth-open');
    const mouthAnimation=mouth.animate(data.mouth.map((value,i)=>({offset:i/(data.mouth.length-1),transform:`scaleY(${value})`})),{duration:data.duration*1000,fill:'both',easing:'linear'});
    mouthAnimation.pause();mouthAnimation.currentTime=0;
    function show(count){
      if(count===visible)return;
      for(let i=Math.min(visible,count);i<Math.max(visible,count);i++)letters[i].style.opacity=i<count?'1':'0';
      visible=count;text.dataset.visibleLetters=String(count);
    }
    function render(){
      const time=audio.currentTime;
      let count=0;
      for(const w of words){
        if(time>=w.end)count=w.begin+w.count;
        else if(time>=w.start){count=w.begin+Math.floor(w.count*(time-w.start)/Math.max(.01,w.end-w.start));break;}
        else break;
      }
      show(reduced.matches?letters.length:count);
      // Correct drift against the media clock; there is no independent typing timer.
      if(Math.abs((mouthAnimation.currentTime||0)-time*1000)>80)mouthAnimation.currentTime=time*1000;
    }
    function stopTalking(){clearInterval(timer);boy.classList.remove('is-talking');mouthAnimation.pause();}
    function playing(){
      if(disposed)return;
      clearInterval(timer);tell.textContent='Пауза';tell.setAttribute('aria-pressed','true');status.textContent='';
      if(!reduced.matches){boy.classList.add('is-talking');mouthAnimation.currentTime=audio.currentTime*1000;mouthAnimation.play();}
      render();timer=setInterval(render,40);
    }
    function paused(){stopTalking();render();tell.textContent=audio.ended?'Ещё раз':'Продолжить';tell.setAttribute('aria-pressed','false');}
    function ended(){stopTalking();show(letters.length);tell.textContent='Ещё раз';tell.setAttribute('aria-pressed','false');}
    function failed(){stopTalking();show(letters.length);tell.textContent='Повторить';status.textContent='Не удалось включить озвучку. Можно прочитать текст и начать квест.';}
    const hidden=()=>{if(document.hidden)audio.pause();};
    const preference=()=>{render();if(reduced.matches)stopTalking();else if(!audio.paused)playing();};
    const handlers={playing,pause:paused,ended,error:failed,seeking:render,timeupdate:render,waiting:stopTalking};
    for(const [name,fn] of Object.entries(handlers))audio.addEventListener(name,fn);
    document.addEventListener('visibilitychange',hidden);reduced.addEventListener('change',preference);
    if(reduced.matches)show(letters.length);
    return {
      async toggle(){
        if(disposed||loading)return;
        if(!audio.paused){audio.pause();return;}
        if(audio.ended||audio.currentTime>=data.duration-.05){audio.currentTime=0;show(reduced.matches?letters.length:0);}
        loading=true;
        try{await audio.play();if(disposed)audio.pause();}
        catch(error){if(!disposed){failed();if(error.name==='NotAllowedError')status.textContent='Нажми «Повторить», чтобы включить голос.';}}
        finally{loading=false;}
      },
      dispose(){
        disposed=true;audio.pause();stopTalking();mouthAnimation.cancel();
        for(const [name,fn] of Object.entries(handlers))audio.removeEventListener(name,fn);
        document.removeEventListener('visibilitychange',hidden);reduced.removeEventListener('change',preference);
      }
    };
  };
})();
