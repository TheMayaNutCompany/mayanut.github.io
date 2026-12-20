(()=>{'use strict';
const mq=matchMedia('(min-width:769px) and (hover: hover) and (pointer: fine)');
const select='#menuLaunch,#menuClose,#cartLaunch,#cartClose,#newsletterClear,button.mnc-accessibility-launcher,button.mnc-accessibility-close,button.mn-consent-x,.hero-carousel-slide[aria-current="true"][aria-label],[data-mn-icon-tooltip][aria-label]';
const tip=document.createElement('span');tip.className='mn-index-tooltip';tip.hidden=true;tip.setAttribute('aria-hidden','true');document.body.append(tip);
let hover=null,focus=null,active=null,blocked=null,frame=0;
function target(node){const el=node?.closest?.(select);return mq.matches&&el&&!el.disabled&&!el.closest('[inert],[hidden]')&&!el.hasAttribute('title')?el:null;}
const insideTip=node=>node instanceof Node&&tip.contains(node);
function place(){if(!active)return;const r=active.getBoundingClientRect(),w=document.documentElement.clientWidth,h=document.documentElement.clientHeight;
if(!active.isConnected||r.bottom<=0||r.top>=h||!r.width){tip.hidden=true;return;}
tip.hidden=false;const t=tip.getBoundingClientRect(),above=r.bottom+8+t.height>h-8&&r.top>=t.height+16;
tip.dataset.side=above?'above':'below';tip.style.left=Math.max(8,Math.min(w-t.width-8,r.left+(r.width-t.width)/2))+'px';
tip.style.top=Math.max(8,Math.min(h-t.height-8,above?r.top-t.height-8:r.bottom+8))+'px';}
function render(){if(blocked!==hover&&blocked!==focus)blocked=null;
const candidate=hover||focus;
const el=mq.matches&&candidate&&candidate!==blocked&&target(candidate)&&candidate.getAttribute('aria-expanded')!=='true'?candidate:null;
const label=el?.getAttribute('aria-label')?.trim();active=label?el:null;tip.hidden=!active;if(active){tip.textContent=label;place();}}
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const el=target(e.target);if(el&&el!==hover){hover=el;render();}});
document.addEventListener('pointerout',e=>{if(e.pointerType!=='mouse'||!hover)return;
if((insideTip(e.target)||target(e.target)===hover)&&!insideTip(e.relatedTarget)&&target(e.relatedTarget)!==hover){hover=null;render();}});
document.addEventListener('focusin',e=>{const el=target(e.target);focus=el?.matches(':focus-visible')?el:null;render();});
document.addEventListener('focusout',()=>{focus=null;render();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){blocked=active;render();}},true);
document.addEventListener('pointerdown',()=>{if(active){blocked=active;hover=null;render();}},true);
function refresh(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;render();});}
addEventListener('resize',refresh,{passive:true});document.addEventListener('scroll',refresh,{capture:true,passive:true});
mq.addEventListener?.('change',()=>{hover=focus=blocked=null;render();});
})();
