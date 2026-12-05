(() => {
  const root=document.querySelector('.lyrics');
  const rows=['line-before','line-now','line-after'].map(id=>document.getElementById(id));
  let cues=window.birthdaySongCues || [];
  let current=-2;
  window.renderSongLyrics=time=>{
    let next=-1;
    for(let i=0;i<cues.length;i++){
      if(time>=cues[i].start)next=i;
      else break;
    }
    if(next===current)return;
    current=next;
    root.dataset.cueIndex=String(next);
    rows.forEach((row,i)=>{
      const cue=cues[next+i-1];
      row.textContent=cue?.text || '\u00a0';
      row.style.visibility=cue?'visible':'hidden';
    });
  };
  window.setSongLyrics=(nextCues,time)=>{
    cues=nextCues;
    window.birthdaySongCues=nextCues;
    current=-2;
    window.renderSongLyrics(time);
  };
  window.renderSongLyrics(60);
})();
