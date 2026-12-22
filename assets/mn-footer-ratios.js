/* Fit ordinary-size footer text to measured logo diameter. Never horizontally distort text. */
(() => {
 const footer=document.getElementById('mayanutFooter');
 const stack=footer?.querySelector('.jam-footer-center-stack');
 const logo=stack?.querySelector('.jam-footer-real-logo');
 const word=stack?.querySelector('.mayanut-footer-lockup strong');
 const year=stack?.querySelector('.mayanut-footer-year');
 const location=stack?.querySelector('.jam-footer-address');
 if(!stack||!logo||!word||!year||!location)return;
 const root=document.documentElement;
 const stage=stack.closest('.jam-v92-brand-stage');
 // The approved 512 px PNG has nonzero-alpha bounds (13,13)–(499,499).
 const visibleRatio=486/512;
 let raf=0;
 function rangeWidth(el) {
  const r=document.createRange();r.selectNodeContents(el);return r.getBoundingClientRect().width;
 }
 function fit(el,name,target) {
  const trackingName=name==='--mn-wordmark-font'?'--mn-wordmark-tracking':'--mn-location-tracking';
  stack.style.removeProperty(trackingName);
  let real=rangeWidth(el), size=parseFloat(getComputedStyle(el).fontSize);
  if(!real||!size||!Number.isFinite(real*size))return;
  // The custom face is hinted: widths can jump at adjacent sizes. A bounded
  // discrete 1/8 px sampling locates the nearest real browser-measured size.
  const center=Math.round(size*target/real*8)/8;
  let bestSize=size,bestError=Math.abs(real-target);
  for(let i=-16;i<=16;i++){
   const candidate=Math.max(8,center+i/8);
   stack.style.setProperty(name,candidate+'px');
   real=rangeWidth(el);
   const error=Math.abs(real-target);
   if(error<bestError){bestSize=candidate;bestError=error;}
  }
  stack.style.setProperty(name,bestSize+'px');
  // Use equal inter-letter tracking for the subpixel residual; glyphs remain
  // undistorted. Do not alter tracking by more than 0.03 em.
  const baselineTracking=parseFloat(getComputedStyle(el).letterSpacing)||0;
  const count=Array.from(el.textContent.trim()).length;
  if(!count)return;
  let tracking=baselineTracking;
  for(let i=0;i<3;i++){
   const residual=target-rangeWidth(el);
   if(Math.abs(residual)<.05)break;
   const next=tracking+residual/count;
   if(Math.abs(next-baselineTracking)>.03*bestSize)break;
   tracking=next;
   stack.style.setProperty(trackingName,tracking.toFixed(5)+'px');
  }
 }
 function refresh() {
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(()=>{
   const accessible=root.getAttribute('data-mnc-readable-font')==='true'||['large','largest'].includes(root.getAttribute('data-mnc-text-size'));
   stack.removeAttribute('data-mn-footer-fit');
   stage?.style.removeProperty('--mn-footer-stage-measured');
   stack.style.removeProperty('--mn-footer-logo-box');
   if(accessible)return;
   const box=logo.getBoundingClientRect().width;
   if(!box)return;
   function apply(boxWidth) {
    stack.style.setProperty('--mn-footer-logo-box',boxWidth+'px');
    stack.style.setProperty('--mn-footer-diameter',(boxWidth*visibleRatio)+'px');
    stage?.style.setProperty('--mn-footer-stage-measured',(2*boxWidth*visibleRatio+36)+'px');
    stack.setAttribute('data-mn-footer-fit','');
    const d=logo.getBoundingClientRect().width*visibleRatio;
    stack.style.setProperty('--mn-footer-diameter',d+'px');
    fit(word,'--mn-wordmark-font',2*d);
    fit(location,'--mn-location-font',1.5*d);
   }
   apply(box);
   // Do not achieve a ratio by making text needlessly tiny. If feasible,
   // give the logo just enough extra space for a 10 px address and 14 px wordmark.
   const minFactor=Math.max(1,14/parseFloat(getComputedStyle(word).fontSize),
                             10/parseFloat(getComputedStyle(location).fontSize));
   if(minFactor>1.001) {
    const adjusted=box*minFactor*1.003;
    if(2*adjusted*visibleRatio+36<=(stage?.clientWidth||innerWidth)-8)apply(adjusted);
    else {stack.removeAttribute('data-mn-footer-fit');stage?.style.removeProperty('--mn-footer-stage-measured');}
   }
  });
 }
 // The font can swap after the initial layout. Re-fit only the text when
 // measured width is out of tolerance; do not reset the logo or trigger reflows.
 function settle() {
  if(!stack.hasAttribute('data-mn-footer-fit'))return;
  const d=logo.getBoundingClientRect().width*visibleRatio;
  if(Math.abs(rangeWidth(word)-2*d)>1)fit(word,'--mn-wordmark-font',2*d);
  if(Math.abs(rangeWidth(location)-1.5*d)>1)fit(location,'--mn-location-font',1.5*d);
 }
 if('ResizeObserver' in window){
  let lastStageWidth=stage?.clientWidth||0;
  const ro=new ResizeObserver(()=>{
    const n=stage?.clientWidth||0;
    if(Math.abs(n-lastStageWidth)>1){lastStageWidth=n;refresh();}
  });if(stage)ro.observe(stage);
  const to=new ResizeObserver(()=>requestAnimationFrame(settle));to.observe(word);to.observe(location);
 }
 if('MutationObserver' in window){const mo=new MutationObserver(refresh);mo.observe(root,{attributes:true,attributeFilter:['data-mnc-readable-font','data-mnc-text-size','data-mnc-line-spacing','lang']});}
 document.fonts?.ready.then(()=>{refresh();setTimeout(settle,100);setTimeout(settle,300);});
 document.fonts?.addEventListener?.('loadingdone',()=>{refresh();setTimeout(settle,100);});
 addEventListener('resize',refresh,{passive:true});
 logo.addEventListener('load',refresh);
 refresh();
})();
