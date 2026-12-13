/* Sere · Films (13 Dec 2026). Reads the shared Dimau films list (public.shared_films on Supabase,
   the same list fijianbible.com/films uses): the JESUS film in Fijian first, then BibleProject's
   animated overview of each book of the Bible. Films play in their makers' own players
   (YouTube privacy mode, Mux); nothing is re-hosted here. Every row is checked before use. */
(function(root){
  'use strict';
  const LIST_URL='https://xnxmumbvgtmlpenutlii.supabase.co/rest/v1/shared_films?select=id,collection,title,language,source,source_id,duration_s,books,sort&order=sort.asc';
  const KEY='sb_publishable_WFJ3jKwImNhGdTdrS9W6mg_3CUSUYIM'; /* publishable key: read-only, safe in a page */
  const YT=/^[A-Za-z0-9_-]{11}$/, MUX=/^[A-Za-z0-9]{20,80}$/, MAX=500;
  const BIBLE='https://fijianbible.com/films';
  const COLLECTIONS={
    'jesus-film':{name:'The JESUS film',note:'In Fijian (Vosa Vakaviti)'},
    'bibleproject':{name:'BibleProject',note:'An animated overview of each book of the Bible, in English'}
  };

  /* ---- pure helpers (also used by tests/films.test.mjs) ---- */
  function validFilm(f){
    if(!f||typeof f!=='object'||typeof f.id!=='string'||!f.id||typeof f.title!=='string'||!f.title.trim())return false;
    if(typeof f.source_id!=='string')return false;
    if(f.source==='youtube')return YT.test(f.source_id);
    if(f.source==='mux')return MUX.test(f.source_id);
    return false;
  }
  function cleanList(rows){return Array.isArray(rows)?rows.slice(0,MAX).filter(validFilm):[];}
  function filmPoster(f){
    if(!validFilm(f))return '';
    return f.source==='youtube'?'https://i.ytimg.com/vi/'+f.source_id+'/hqdefault.jpg':'https://image.mux.com/'+f.source_id+'/thumbnail.jpg?time=300&width=480';
  }
  function filmSrc(f){
    if(!validFilm(f))return '';
    return f.source==='youtube'?'https://www.youtube-nocookie.com/embed/'+f.source_id+'?autoplay=1&rel=0&playsinline=1':'https://player.mux.com/'+f.source_id+'?autoplay=true';
  }
  function mins(s){s=Number(s);if(!s||s<0)return '';const h=Math.floor(s/3600),m=Math.round((s%3600)/60);return h?h+' h '+m+' min':m+' min';}
  function shortTitle(t){t=String(t);const part=t.match(/\(Part (\d+)\)\s*$/i);const s=t.replace(/\s*Summary: A Complete Animated Overview.*$/i,'').trim()||t;return part&&s!==t?s+', part '+part[1]:s;}
  function grouped(films){
    const groups={};
    films.forEach(f=>{const k=typeof f.collection==='string'&&f.collection?f.collection:'other';(groups[k]=groups[k]||[]).push(f);});
    const order=Object.keys(groups).sort((a,b)=>(a==='jesus-film'?-1:b==='jesus-film'?1:a.localeCompare(b)));
    return order.map(k=>({key:k,films:groups[k].slice().sort((a,b)=>(Number(a.sort)||0)-(Number(b.sort)||0)||a.title.localeCompare(b.title))}));
  }
  const api={validFilm,cleanList,filmPoster,filmSrc,mins,shortTitle,grouped,LIST_URL};
  root.SereFilms=api;
  if(typeof module!=='undefined'&&module.exports){module.exports=api;}
  if(typeof document==='undefined')return;

  /* Older phones (Chrome/WebView 80-85, common in Fiji) lack replaceChildren. */
  if(root.Element&&!Element.prototype.replaceChildren){Element.prototype.replaceChildren=function(){while(this.lastChild)this.removeChild(this.lastChild);if(arguments.length)this.append.apply(this,arguments);};}

  const app=document.getElementById('filmsApp');
  const stage=document.getElementById('filmsStage');
  const find=document.getElementById('filmsFind');
  const count=document.getElementById('filmsCount');
  if(!app||!stage)return;

  /* The sticky player sits just under the header, whose height changes with width and the shared menu. */
  function setTop(){const t=document.querySelector('.topbar');if(t)document.documentElement.style.setProperty('--fm-top',Math.ceil(t.getBoundingClientRect().height)+'px');}
  setTop();addEventListener('resize',setTop);
  if(typeof ResizeObserver==='function'){const t=document.querySelector('.topbar');if(t)new ResizeObserver(setTop).observe(t);}
  function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
  let current=null,cards=[],total=0;

  function closePlayer(){
    stage.replaceChildren();stage.hidden=true;
    if(current){current.classList.remove('fm-on');current.removeAttribute('aria-current');current.focus({preventScroll:false});}
    current=null;
    try{history.replaceState(null,'',location.pathname);}catch(e){}
  }
  function play(f,card){
    const src=filmSrc(f);if(!src)return;
    document.querySelectorAll('audio,video').forEach(a=>{try{a.pause();}catch(e){}});
    if(current){current.classList.remove('fm-on');current.removeAttribute('aria-current');}
    current=card;if(card){card.classList.add('fm-on');card.setAttribute('aria-current','true');}
    const fr=el('iframe','fm-frame');
    fr.src=src;fr.title=f.title;
    fr.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';fr.allowFullscreen=true;
    fr.referrerPolicy='strict-origin-when-cross-origin';
    const bar=el('div','fm-now');
    const cap=el('p','fm-now-text');cap.append(el('strong','',shortTitle(f.title)));
    const meta=[f.language==='fj'?'Fijian':'English',mins(f.duration_s)].filter(Boolean).join(' · ');
    if(meta)cap.append(' · '+meta);
    const close=el('button','btn fm-close','Close film');close.type='button';close.addEventListener('click',closePlayer);
    bar.append(cap,close);
    const more=el('a','fm-more','Open on the Fijian Bible films page');more.href=BIBLE+'?film='+encodeURIComponent(f.id);more.rel='noopener';bar.append(more);
    stage.replaceChildren(fr,bar);stage.hidden=false;
    stage.scrollIntoView({behavior:'smooth',block:'start'});
    try{history.replaceState(null,'','?film='+encodeURIComponent(f.id));}catch(e){}
  }
  function card(f){
    const b=el('button','fm-card');b.type='button';b.dataset.film=f.id;
    const pic=el('span','fm-pic');
    const img=el('img');img.src=filmPoster(f);img.alt='';img.loading='lazy';img.decoding='async';img.width=480;img.height=360;
    img.addEventListener('error',()=>{img.remove();},{once:true});
    pic.append(img);b.append(pic);
    b.append(el('span','fm-title',shortTitle(f.title)));
    b.append(el('span','fm-meta',[f.language==='fj'?'Fijian':'English',mins(f.duration_s)].filter(Boolean).join(' · ')));
    b.setAttribute('aria-label','Play '+shortTitle(f.title));
    b.addEventListener('click',()=>play(f,b));
    return b;
  }
  function render(films){
    cards=[];total=films.length;const nodes=[];
    for(const g of grouped(films)){
      const label=COLLECTIONS[g.key]||{name:g.key,note:''};
      const sec=el('section','block fm-group');
      const head=el('div','block-head');
      const h=el('h2','',label.name);head.append(h);
      head.append(el('p','',g.films.length===1?'1 film':g.films.length+' films'));
      sec.append(head);
      if(label.note)sec.append(el('p','note fm-note',label.note));
      const grid=el('div','fm-grid'+(g.key==='jesus-film'?' fm-grid-lead':''));
      g.films.forEach(f=>{const c=card(f);c._film=f;cards.push(c);grid.append(c);});
      sec.append(grid);nodes.push(sec);
    }
    const empty=el('p','note fm-empty fm-none','No film matches that search.');empty.hidden=true;nodes.push(empty);
    app.replaceChildren(...nodes);
    if(count)count.textContent=films.length+' films';
    if(find){find.disabled=false;filter();}
    const id=new URLSearchParams(location.search).get('film');
    const pick=id&&cards.find(c=>c._film.id===id);
    if(pick)play(pick._film,pick);
  }
  function filter(){
    const q=find?find.value.trim().toLowerCase():'';let shown=0;
    cards.forEach(c=>{const hit=!q||c._film.title.toLowerCase().includes(q);c.hidden=!hit;if(hit)shown++;});
    app.querySelectorAll('.fm-group').forEach(s=>{s.hidden=!s.querySelector('.fm-card:not([hidden])');});
    const empty=app.querySelector('.fm-none');if(empty)empty.hidden=shown>0;
    if(count)count.textContent=q?(shown===1?'1 film':shown+' films')+' found':total+' films';
  }
  if(find)find.addEventListener('input',filter);
  function fail(){
    const p=el('p','note fm-empty','The films could not load. Check your connection and try again, or watch them on the Fijian Bible.');
    const a=el('a','btn','Open fijianbible.com/films');a.href=BIBLE;a.rel='noopener';
    const retry=el('button','btn primary','Try again');retry.type='button';retry.addEventListener('click',load);
    const row=el('div','fm-row');row.append(retry,a);
    app.replaceChildren(p,row);
  }
  async function load(){
    app.replaceChildren(el('p','note fm-empty','Loading films…'));
    try{
      const ctl=typeof AbortController==='function'?new AbortController():null;
      const t=ctl?setTimeout(()=>ctl.abort(),15000):0;
      const r=await fetch(LIST_URL,{headers:{apikey:KEY},signal:ctl?ctl.signal:undefined});
      if(t)clearTimeout(t);
      if(!r.ok)throw new Error('status '+r.status);
      const films=cleanList(await r.json());
      if(!films.length)throw new Error('empty');
      render(films);
    }catch(e){fail();}
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!stage.hidden)closePlayer();});
  load();
})(typeof window!=='undefined'?window:globalThis);
