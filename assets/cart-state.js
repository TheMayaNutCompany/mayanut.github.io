/* Local preview cart only. No purchase, checkout or network behavior. */
(() => {
  'use strict';
  const KEY='mayanutSiteCartV2', PREVIOUS='mayanutSiteCart', POWDER='MP-4OZ', MAX=99;
  const known=new Set([POWDER,'MF','MC-1','MC-2','MC-3','MC-4','MC-5','MC-6']);
  const legacy=['mayanutCart','mayanutCartItems','mayanutPowderCart','mayanutProductCart'];
  const qty=v=>{
    if(typeof v!=='number'&&(typeof v!=='string'||!v.trim()))return 0;
    const n=Number(v);
    return Number.isFinite(n)?Math.max(0,Math.min(MAX,Math.floor(n))):0;
  };
  const skuFor=row=>{
    const value=row.sku??row.productId;
    if(value==null){
      // A selection or an aggregate item count never identifies a product.
      return row.roast==='dark'||row.style==='dark'?POWDER:null;
    }
    if(typeof value!=='string')return null;
    const sku=value.trim().toUpperCase();
    if(sku==='MAYANUT-POWDER')return POWDER;
    // Older single-product drawers used this ID even for a dark-roast item.
    if(sku==='MAYANUT-FLOUR')return row.roast==='dark'||row.style==='dark'?POWDER:null;
    return known.has(sku)?sku:null;
  };
  function normalize(value){
    const lines=new Map();
    for(const row of Array.isArray(value)?value:[value]){
      if(!row||typeof row!=='object'||Array.isArray(row))continue;
      const sku=skuFor(row);
      const quantity=qty(row.qty??row.quantity??row.count);
      if(sku&&quantity)lines.set(sku,qty((lines.get(sku)||0)+quantity));
    }
    return Array.from(lines,([sku,qty])=>({sku,productId:sku.toLowerCase(),qty,roast:sku===POWDER?'dark':''}));
  }
  function parsed(value){
    try{return JSON.parse(value)}catch(error){return null}
  }
  function previousItems(store){
    const previous=parsed(store.getItem(PREVIOUS));
    if(Array.isArray(previous))return normalize(previous);
    // The legacy Flour drawer wrote its own object to the old canonical key.
    // The shared array shadow can still contain the user's original cart.
    for(const key of legacy){
      const value=parsed(store.getItem(key));
      if(Array.isArray(value))return normalize(value);
      const items=normalize(value);
      if(items.length)return items;
    }
    return normalize(previous);
  }
  function snapshot(){
    try{
      const store=window.localStorage,raw=store.getItem(KEY);
      // A saved current zero/empty value is authoritative; migration may not resurrect it.
      if(raw!==null&&raw!==undefined)return {ok:true,items:normalize(parsed(raw))};
      return {ok:true,items:previousItems(store)};
    }catch(error){return {ok:false,items:[]};}
  }
  const read=()=>snapshot().items;
  const quantity=(sku=POWDER,lines=read())=>lines.find(line=>line.sku===sku)?.qty||0;
  function save(lines){
    const items=normalize(lines);
    try{window.localStorage.setItem(KEY,JSON.stringify(items));}catch(error){return false;}
    document.dispatchEvent(new CustomEvent('mayanut:cart-updated'));
    return true;
  }
  function setQuantity(sku,next){
    const st=snapshot();
    if(!st.ok||!known.has(sku))return false;
    const items=st.items.filter(line=>line.sku!==sku);
    if(qty(next))items.push({sku,qty:qty(next)});
    return save(items);
  }
  function notice(message){
    let node=document.querySelector('#siteActionStatus,[data-r90-cart-notice]');
    if(!node){
      node=document.createElement('p');node.setAttribute('role','status');node.setAttribute('data-r90-cart-notice','');
      const host=document.querySelector('#cartOverlay .cart-panel-body');if(!host)return;
      host.append(node);
    }
    node.textContent=message;
  }
  window.MayaNutCartState=Object.freeze({read,quantity,save,setQuantity,notice,POWDER,MAX});
})();
