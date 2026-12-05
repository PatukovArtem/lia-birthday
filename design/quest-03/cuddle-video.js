(() => {
 window.mountSceneVideo = (host, onViewed) => {
  const movie = host.dataset.movie;
  const poster = host.querySelector('img').src;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const video=document.createElement('video');video.className='cuddle-video';
  video.muted=true;video.defaultMuted=true;video.loop=true;video.autoplay=true;video.playsInline=true;
  video.setAttribute('playsinline','');video.setAttribute('muted','');video.setAttribute('aria-hidden','true');
  video.preload='auto';video.poster=poster;video.src=movie;
  let disposed=false;
  const still = host.querySelector('img');
  function posterViewed() {
   if (!disposed && !document.hidden && reduced.matches && still.complete && still.naturalWidth) onViewed();
  }
  function frameViewed() {
   if (!disposed && !document.hidden && !video.hidden && video.currentTime > 0) onViewed();
  }
  still.addEventListener('load', posterViewed);
  video.addEventListener('timeupdate', frameViewed);
  function sync(){
   if(disposed)return;
   video.hidden=reduced.matches;
   posterViewed();
   if(document.hidden||reduced.matches)video.pause();
   else void video.play().catch(()=>{if(!disposed)host.dataset.motionReady='waiting';});
  }
  video.addEventListener('playing',()=>{if(!disposed)host.dataset.motionReady='true';});
  video.addEventListener('error',()=>{if(!disposed){host.dataset.motionReady='fallback';video.hidden=true;}});
  // A tap can resume playback if a browser has blocked autoplay.
  host.addEventListener('pointerup',sync);
  document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
  host.append(video);sync();
  return ()=>{
   still.removeEventListener('load', posterViewed);
   video.removeEventListener('timeupdate', frameViewed);
   disposed=true;document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync);host.removeEventListener('pointerup',sync);
   video.pause();video.removeAttribute('src');video.load();video.remove();
  };
 };
})();
