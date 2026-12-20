(() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const carousel=get('heroCarousel'),track=get('heroCarouselTrack'),launch=get('mnHeroPhotoExpand');
  const dialog=get('mnHeroPhotoDialog'),frame=get('mnHeroPhotoFrame');
  const close=get('mnHeroPhotoClose'),photo=get('mnHeroPhotoFull'),error=get('mnHeroPhotoError');
  const nav=get('mnHeroPhotoNav'),previous=get('mnHeroPhotoPrevious'),next=get('mnHeroPhotoNext'),count=get('mnHeroPhotoPosition');
  if(!carousel||!track||!launch||!frame||!close||!photo||!error||!nav||!previous||!next||!count||typeof dialog?.showModal!=='function')return;

  // Existing same-origin assets only. The full resolution isn't fetched until
  // requested; a small carousel source must not become the saved original.
  const publicGalleryPaths=new Set(["/august-kokus-augustkokus-mayanut-brosimum-alicastrum.jpeg", "/the-mayanut-company-product-pouch.png"]);
  function localAsset(path){
    if(!path || (!path.startsWith('/assets/') && !publicGalleryPaths.has(path)))return '';
    try{
      const url=new URL(path,document.baseURI);
      return url.origin===location.origin&&(url.pathname.startsWith('/assets/')||publicGalleryPaths.has(url.pathname))?url.href:'';
    }catch(_){return '';}
  }
  function largestSource(image){
    const choices=(image.getAttribute('srcset')||'').split(',').map(entry=>{
      const [path='',descriptor='']=entry.trim().split(/\s+/);
      return {src:localAsset(path),size:parseFloat(descriptor)||0};
    }).filter(choice=>choice.src).sort((a,b)=>b.size-a.size);
    return choices[0]?.src||localAsset(image.getAttribute('src'));
  }

  let outsidePress=null,outsideReleased=false,fallback='',gallery=[],shown=-1,swipe=null;
  function resetOutsidePress(){outsidePress=null;outsideReleased=false;}
  function render(index){
    const entry=gallery[index];
    if(!entry)return;
    shown=index;
    const {image,asset}=entry;
    for(const name of ['alt','width','height']){
      const value=image.getAttribute(name);
      if(value!==null)photo.setAttribute(name,value);else photo.removeAttribute(name);
    }
    fallback=localAsset(image.getAttribute('src'));
    error.hidden=true;
    photo.hidden=false;
    photo.src=asset;
    count.textContent='Photo '+(shown+1)+' of '+gallery.length;
    nav.hidden=gallery.length<2;
  }
  function move(step){
    const total=gallery.length;
    if(dialog.open&&total>1)render((shown+step+total)%total);
  }
  launch.addEventListener('click',()=>{
    if(dialog.open)return;
    const current=track.querySelector('.hero-product-slide[aria-current="true"]:not([data-carousel-clone]) > img');
    if(!current)return;
    gallery=Array.from(track.querySelectorAll('.hero-product-slide:not([data-carousel-clone]) > img'),
      image=>({image,asset:largestSource(image)})).filter(entry=>entry.asset);
    const position=gallery.findIndex(entry=>entry.image===current);
    if(position<0)return;
    carousel.dispatchEvent(new Event('mnc:hero-photo-open'));
    render(position);
    resetOutsidePress();
    dialog.showModal(); // Native modality: inert background and keyboard focus containment.
    close.focus({preventScroll:true});
  });
  previous.addEventListener('click',()=>move(-1));
  next.addEventListener('click',()=>move(1));
  const zoomed=()=>Number(window.visualViewport?.scale||1)>1.02;
  // Observe a quick level swipe; never cancel touch, pinch, long press or wheel.
  photo.addEventListener('touchstart',event=>{
    const t=event.touches.length===1&&!zoomed()?event.touches[0]:null;
    swipe=t?{id:t.identifier,x:t.clientX,y:t.clientY,time:event.timeStamp}:null;
  },{passive:true});
  photo.addEventListener('touchmove',event=>{
    if(event.touches.length!==1||zoomed())swipe=null;
  },{passive:true});
  photo.addEventListener('touchcancel',()=>{swipe=null;},{passive:true});
  photo.addEventListener('touchend',event=>{
    const start=swipe;
    swipe=null;
    if(!start||event.touches.length||zoomed()||event.timeStamp-start.time>450)return;
    const touch=Array.from(event.changedTouches).find(t=>t.identifier===start.id);
    if(!touch)return;
    const dx=touch.clientX-start.x,dy=touch.clientY-start.y;
    if(Math.abs(dx)>=52&&Math.abs(dy)<=24&&Math.abs(dx)>Math.abs(dy)*2)move(dx<0?1:-1);
  },{passive:true});
  photo.addEventListener('error',()=>{
    if(!dialog.open)return;
    if(fallback&&photo.src!==fallback){
      photo.src=fallback;
      fallback='';
    }else{
      photo.hidden=true;
      error.hidden=false;
    }
  });
  const isOutside=node=>node===dialog||node===frame;
  const dismiss=()=>{if(dialog.open)dialog.close();};
  close.addEventListener('click',dismiss);
  dialog.addEventListener('pointerdown',event=>{
    resetOutsidePress();
    if(event.isPrimary!==false&&event.button===0&&isOutside(event.target)){
      outsidePress={id:event.pointerId,x:event.clientX,y:event.clientY};
    }
  });
  dialog.addEventListener('pointerup',event=>{
    const start=outsidePress;
    resetOutsidePress();
    if(!start||event.pointerId!==start.id||event.isPrimary===false)return;
    if(Math.hypot(event.clientX-start.x,event.clientY-start.y)>12)return;
    // Click may be retargeted to the common ancestor. Hit-test the real
    // release to handle both that case and implicit touch pointer capture.
    const hit=typeof document.elementFromPoint==='function'
      ?document.elementFromPoint(event.clientX,event.clientY):event.target;
    outsideReleased=isOutside(hit);
  });
  dialog.addEventListener('pointercancel',resetOutsidePress);
  dialog.addEventListener('click',event=>{
    const dismissOutside=outsideReleased&&isOutside(event.target);
    resetOutsidePress();
    if(dismissOutside)dismiss();
  });
  dialog.addEventListener('keydown',event=>{
    // Leave the native dialog's cancel action intact, but don't forward Escape
    // to unrelated homepage disclosures underneath the modal.
    if(event.key==='Escape'){event.stopPropagation();return;}
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.isComposing||zoomed()||gallery.length<2)return;
    const step=event.key==='ArrowLeft'?-1:event.key==='ArrowRight'?1:0;
    if(step){event.preventDefault();event.stopPropagation();move(step);}
  });
  dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
  dialog.addEventListener('close',()=>{
    resetOutsidePress();
    fallback='';
    gallery=[];
    shown=-1;
    swipe=null;
    photo.removeAttribute('src');
    error.hidden=true;
    if(launch.isConnected&&!launch.hidden)launch.focus({preventScroll:true});
  });
  launch.hidden=false;
})();
