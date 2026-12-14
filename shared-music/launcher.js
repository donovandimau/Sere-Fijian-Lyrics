(function(){
  'use strict';
  // A title is ours to fill only when it is empty or the old generic name; anything a host app wrote stays.
  const GENERIC=t=>!(t||'').trim()||t.trim()==='Open shared music library';
  if(window.DimauSharedMusic)return;
  const base=new URL('.',document.currentScript.src),selector='[data-music-toggle],[data-shared-music]';
  let player=null,loading=null,playing=false;
  // Apps that load this launcher from fijihistory.com keep their own launcher.css (header alignment) when the page already links one.
  const ownCss=!document.querySelector('link[rel=stylesheet][href*="shared-music/launcher.css"]');
  if(ownCss){const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('launcher.css',base).href;document.head.append(css);}
  function state(){document.querySelectorAll(selector).forEach(b=>{b.setAttribute('data-shared-music-playing',String(playing));b.setAttribute('aria-pressed',String(playing));});}
  const ERR='Music unavailable. Tap to retry.';
  // 14 Dec 2026 (round 2): only a music control ever shows the error state (open() called by host code with no button leaves the page alone);
  // a title the host sets while the error shows is the one restored later; only a failed download of the player counts as "unavailable".
  const control=el=>el&&el.nodeType===1&&el.matches?.(selector)?el:null;
  function markError(b){if(!b?.isConnected)return;if(b.title!==ERR)b.dataset.sharedMusicTitle=GENERIC(b.title)?'Fijian music':b.title;b.setAttribute('data-shared-music-error','true');b.setAttribute('aria-label',ERR);b.title=ERR;}
  function clearError(b){if(!b?.isConnected||!b.hasAttribute('data-shared-music-error'))return;b.setAttribute('aria-label','Open shared music library');if(b.title===ERR)b.title=b.dataset.sharedMusicTitle||'Fijian music';delete b.dataset.sharedMusicTitle;b.removeAttribute('data-shared-music-error');}
  async function open(opener=document.activeElement){
    const b=control(opener);
    try{if(!player){loading=loading||import(new URL('player.mjs',base).href);player=await loading;}}
    catch(_){loading=null;markError(b);return null;}
    clearError(b);return player.open({opener});
  }
  // 14 Dec 2026 (round 3): a host calling open() never gets an unhandled error: a player that fails to open is logged and open() gives null.
  const safeOpen=opener=>open(opener).catch(err=>{console.error('Shared music:',err);return null;});
  window.DimauSharedMusic=Object.freeze({open:safeOpen,pause(){player?.pause();}});
  // 14 Dec 2026: the badge says what it is: a "Fijian music" tooltip on music controls that have no title of their own (a host's own title, even one set later, is kept; after a failed load the button gets back the title it had), and the word "Music" beside it on wide screens (launcher.css).
  // Still music note drawn over the badge, so only the flag underneath turns while music plays.
  function note(){const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('viewBox','0 0 44 44');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');s.setAttribute('class','dsm-note');for(const [tag,a] of [['circle',{cx:22,cy:22,r:11.5,fill:'#fff'}],['path',{d:'M19.3 27V17.8l7.4-1.4v8.9',fill:'none',stroke:'#000080','stroke-width':1.5,'stroke-linecap':'round','stroke-linejoin':'round'}],['circle',{cx:17.3,cy:27,r:2,fill:'none',stroke:'#000080','stroke-width':1.5}],['circle',{cx:24.7,cy:25.7,r:2,fill:'none',stroke:'#000080','stroke-width':1.5}]]){const n=document.createElementNS(ns,tag);for(const k in a)n.setAttribute(k,a[k]);s.append(n);}return s;}
  // The caption needs launcher.css from 14 Dec 2026 or later. If the page's stylesheet has no caption rules, drop the caption once styles have loaded.
  let labels=[];
  function checkLabels(){for(const t of labels){if(!t.isConnected)continue;const cs=getComputedStyle(t);if(cs.display!=='none'&&cs.position!=='absolute')t.remove();}labels=[];}
  function scan(node){
    if(node.nodeType!==1&&node.nodeType!==9)return;
    const slots=[...(node.matches?.('[data-shared-music-slot]')?[node]:[]),...node.querySelectorAll('[data-shared-music-slot]')].slice(0,64);
    for(const slot of slots)if(!slot.querySelector(selector)){
      const b=document.createElement('button'),img=document.createElement('img');b.type='button';b.className='dsm-launcher-button dsm-music-launcher';b.setAttribute('data-shared-music','');b.setAttribute('aria-label','Open shared music library');img.src=new URL('badge.svg',base).href;img.alt='';img.width=44;img.height=44;const t=document.createElement('span');t.className='dsm-label';t.setAttribute('aria-hidden','true');t.textContent='Music';b.append(img,note(),t);slot.append(b);if(!ownCss){labels.push(t);if(document.readyState==='complete')setTimeout(checkLabels,0);}
    }
    const controls=[...(node.matches?.(selector)?[node]:[]),...node.querySelectorAll(selector)].slice(0,128);
    for(const b of controls){b.setAttribute('aria-haspopup','dialog');if(!b.hasAttribute('data-shared-music-error')&&GENERIC(b.title))b.title='Fijian music';b.setAttribute('aria-label',b.hasAttribute('data-shared-music-error')?'Music unavailable. Tap to retry.':'Open shared music library');b.setAttribute('aria-pressed',String(playing));b.setAttribute('data-shared-music-playing',String(playing));}
  }
  document.addEventListener('click',event=>{
    const b=event.target.closest?.(selector);if(!b||b.disabled||b.getAttribute('aria-disabled')==='true')return;
    event.preventDefault();event.stopImmediatePropagation();safeOpen(b);
  },true);
  window.addEventListener('dimau-shared-music-state',event=>{playing=event.detail?.playing===true;state();});
  function start(){scan(document);if(document.readyState!=='complete')window.addEventListener('load',checkLabels,{once:true});new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)scan(node);}).observe(document.documentElement,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
