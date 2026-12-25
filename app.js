const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=id=>document.getElementById(id);
const q=$("q"),box=$("songs"),count=$("count"),dlg=$("song-dialog"),dlgBody=$("dlg-body");
const SONG_LIST=window.SONGS||[],CAT=window.CATALOGUE||[];
const CATS=window.SERE_CATEGORIES;let fG="",fO="",fL="";
const pass=s=>!s.cat||((!fG||s.cat.genre===fG)&&(!fO||s.cat.occasions.includes(fO))&&(!fL||s.cat.languages.includes(fL)));
const catText=s=>s.cat?[s.cat.style,CATS.genreName(s.cat.genre),...s.cat.occasions.map(CATS.occasionName)].join(" "):"";
const pageSize=24;let cataloguePage=0;
const hues=[200,188,214,176,226,194];
const hue=s=>hues[[...String(s)].reduce((a,c)=>a+c.charCodeAt(0),0)%hues.length];
const initials=t=>esc(String(t).replace(/\(.*?\)/g,"").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase());
$("stat-songs").textContent=SONG_LIST.length;$("stat-cat").textContent=CAT.length;
{const src={};CAT.forEach(s=>{const n=s.sourceName||"other sites";src[n]=(src[n]||0)+1});$("catalogue-overview").textContent=`These are not Sere songs. They are listed on other websites (${Object.entries(src).map(([n,c])=>`${n}: ${c}`).join(", ")}). Each one opens its words on that site, with full credit to the people who made it.`}
const first=t=>String(t||"").split("\n").find(l=>l.trim())||"";
function featureCard(s){return `<button type="button" class="card feature" data-song="${esc(s.id)}" style="--h:${hue(s.id)}"><span class="art">${initials(s.title)}</span><span class="meta">${s.type?`<span class="chip">${esc(s.type)}</span>`:""}<span class="title">${esc(s.title)}</span><span class="artist">${esc(s.artist)}</span>${s.lyricsFijian?`<span class="line" lang="fj">“${esc(first(s.lyricsFijian))}”</span>`:""}</span><span class="open">Open lyrics →</span></button>`}
function catCard(s){return `<button type="button" class="card cat" data-cat="${esc(s.id)}" style="--h:${hue(s.id)}"><span class="art sm">${initials(s.title)}</span><span class="meta">${s.cat?`<span class="chip">${esc(s.cat.style||CATS.genreName(s.cat.genre))}</span>`:""}<span class="title">${esc(s.title)}</span><span class="artist">${esc(s.artist)}</span><span class="artist">via ${esc(s.sourceName||"another site")}</span></span></button>`}
const link=(href,label,cls="")=>href?`<a class="btn ${cls}" href="${esc(href)}" target="_blank" rel="noopener">${label}</a>`:"";
function songView(s){return `<div class="dlg-hero" style="--h:${hue(s.id)}"><span class="art lg">${initials(s.title)}</span><div>${s.type?`<span class="chip">${esc(s.type)}</span>`:""}<h2 id="dlg-title">${esc(s.title)}</h2><p class="artist">${esc(s.artist)}</p>${s.credit?`<p class="credit">${esc(s.credit)}</p>`:""}</div></div>
<div class="actions"><a class="btn primary" href="studio.html?song=${encodeURIComponent(s.id)}">Create a lyric video</a><a class="btn" href="practice.html?song=${encodeURIComponent(s.id)}">Practise this song</a>${s.youtube?link(s.youtube,s.youtube.includes("/results?")?"Find on YouTube":"Listen on YouTube"):""}</div>
<div class="lyrics ${s.translationEnglish?"two":""}">${s.lyricsFijian?`<section><h3>Fijian</h3><pre lang="fj">${esc(s.lyricsFijian)}</pre></section>`:""}${s.translationEnglish?`<section><h3>English</h3><pre>${esc(s.translationEnglish)}</pre></section>`:""}</div>
<p class="source">Source: ${s.source?`<a href="${esc(s.source)}" target="_blank" rel="noopener">${esc(s.source)}</a>`:"none yet"}</p>`}
function catView(s){const rec=(s.recordings||[])[0];return `<div class="dlg-hero" style="--h:${hue(s.id)}"><span class="art lg">${initials(s.title)}</span><div>${s.genre?`<span class="chip">${esc(String(s.genre).replace(/^unspecified \((.*)\)$/,"$1"))}</span>`:""}<h2 id="dlg-title">${esc(s.title)}</h2><p class="artist">${esc(s.artist)}</p>${s.year?`<p class="credit">${esc(s.year)}</p>`:""}</div></div>
<div class="actions"><a class="btn primary" href="studio.html?song=${encodeURIComponent(s.id)}">Create a lyric video</a><a class="btn" href="practice.html?song=${encodeURIComponent(s.id)}">Practise this song</a>${link(s.fijianUrl||s.sourceUrl,"Read the lyrics")}${rec?link(rec.url,"Listen to a recording"):""}</div>
<p class="note">Full lyrics for this song are held by ${esc(s.sourceName||"the source")}. Open them there, then add your recording in the studio to make a video.</p>`}
function lyricGuide(){
  const pre=dlgBody.querySelector('.lyrics pre');
  // Show where each song can go, including records without licensed text.
  const paths=[
    'M3 5H37V29H3Z M16 11L26 17L16 23Z',
    'M4 26H10V19H16V13H22V8H28V3H35V30H4Z',
    'M4 4H36V30H4Z M10 10H29 M10 16H25 M10 22H30',
    'M5 18V15 M11 10V23 M17 4V29 M23 9V24 M29 13V20 M35 16V17'
  ];
  dlgBody.querySelectorAll('.actions a').forEach((link,i)=>{
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 40 34');svg.setAttribute('aria-hidden','true');
    svg.setAttribute('width','42');svg.setAttribute('height','34');
    const line=document.createElementNS(svg.namespaceURI,'path');
    line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','2');
    line.setAttribute('fill','none');line.setAttribute('d',paths[link.textContent.includes('Listen')?3:Math.min(3,i)]);
    svg.append(line);link.prepend(svg);
  });
  if(!pre)return;
  const verses=pre.textContent.trim().split(/\n\s*\n/).filter(Boolean);
  if(verses.length<2)return;
  const nav=document.createElement('nav');
  nav.className='verse-map';
  nav.setAttribute('aria-label','Stanzas by line count');
  const counts=verses.map(v=>v.split('\n').length),max=Math.max(...counts);
  nav.innerHTML=counts.map((n,i)=>'<button type="button" aria-label="Stanza '+(i+1)+', '+n+' lines"><span style="height:'+Math.round(n*42/max)+'px"></span>'+(i+1)+'</button>').join('');
  const label=document.createElement('p');
  label.textContent='Choose a stanza · Taller bars have more lines';
  dlgBody.querySelector('.actions').before(label,nav);
  nav.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
    nav.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    label.textContent='Stanza '+(i+1)+' · '+counts[i]+' lines';
    let offset=0;
    for(let k=0;k<=i;k++)offset=pre.textContent.indexOf(verses[k],offset)+(k===i?0:verses[k].length);
    const range=document.createRange();
    range.setStart(pre.firstChild,offset);
    range.setEnd(pre.firstChild,offset+verses[i].length);
    const box=dlg.querySelector('.dlg');
    box.scrollTop+=range.getBoundingClientRect().top-box.getBoundingClientRect().top-55;
  });
}
function openView(html,hash){dlgBody.innerHTML=html;lyricGuide();if(!dlg.open)dlg.showModal();dlg.querySelector(".dlg").scrollTop=0;if(hash)history.replaceState(null,"","#"+hash)}
function closeView(){if(dlg.open)dlg.close()}
dlg.addEventListener("close",()=>{if(location.hash)history.replaceState(null,"",location.pathname+location.search)});
dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest(".dlg-close"))closeView()});
document.addEventListener("click",e=>{const c=e.target.closest("[data-song],[data-cat]");if(!c)return;
 if(c.dataset.song){const s=SONG_LIST.find(x=>x.id===c.dataset.song);s&&openView(songView(s),s.id)}else{const s=CAT.find(x=>x.id===c.dataset.cat);s&&openView(catView(s),s.id)}});
function fromHash(){const id=decodeURIComponent(location.hash.slice(1));if(!id)return;const s=SONG_LIST.find(x=>x.id===id);if(s)return openView(songView(s));const c=CAT.find(x=>x.id===id);if(c)openView(catView(c))}
const feature=CAT.find(song=>song.id==="catalogue-1");
const record=$("featured-song");
if(feature&&record){
  record.dataset.cat=feature.id;
  const title=document.createElement("strong");
  title.textContent=feature.title;
  const artist=document.createElement("span");
  artist.textContent=feature.artist+" →";
  record.append(title,artist);
}
// The page lays the songbook out as it will be until this says the featured song is decided (sere-still.css).
if(record)record.dataset.ready="1";
const clearFilters=$("clear-filters");
if(clearFilters)clearFilters.onclick=()=>{
  fG=fO=fL="";
  cataloguePage=0;
  buildFilters();
  render();
  const panel=clearFilters.previousElementSibling;
  (panel.open ? $("f-lang") : panel.querySelector("summary")).focus();
};
function render(){const t=q.value.trim().toLowerCase();
 const active=[fG,fO,fL].filter(Boolean).length;
 if(record)record.hidden=!feature||!!t||!!active;
 if(clearFilters)clearFilters.hidden=!active;
 if($("filter-count"))$("filter-count").textContent=active?" ("+active+")":"";
 const r=SONG_LIST.filter(s=>pass(s)&&[s.title,s.artist,s.type,s.lyricsFijian,s.translationEnglish,catText(s)].join(" ").toLowerCase().includes(t));
count.textContent=`${r.length} song${r.length==1?"":"s"}`;box.innerHTML=r.map(featureCard).join("")||'<p class="empty">No full-lyric songs match. Try the catalogue below.</p>';
const catalogue=CAT.filter(s=>pass(s)&&[s.title,s.artist,s.genre,catText(s)].join(" ").toLowerCase().includes(t));
const pages=Math.max(1,Math.ceil(catalogue.length/pageSize));cataloguePage=Math.max(0,Math.min(cataloguePage,pages-1));
$("catalogue-count").textContent=`${catalogue.length} entr${catalogue.length===1?"y":"ies"}`;
$("catalogue-page").textContent=`Page ${cataloguePage+1} of ${pages}`;
$("catalogue-previous").disabled=cataloguePage===0;$("catalogue-next").disabled=cataloguePage>=pages-1;
$("catalogue").innerHTML=catalogue.slice(cataloguePage*pageSize,(cataloguePage+1)*pageSize).map(catCard).join("")||'<p class="empty">No catalogue entries match your search.</p>';
meaning(t,new Set([...r,...catalogue].map(s=>s.id)))}
// Search by meaning (/api/meaning, see worker/index.js): songs close to what was typed even without the same words.
// Shown under the word results, never instead of them; songs already listed there are left out. Quietly hidden on any error.
let meaningTimer=0,meaningAsked="",meaningShown="";
function meaning(t,shown){clearTimeout(meaningTimer);const block=$("meaning-block");
 if(t!==meaningShown)block.hidden=true;
 if(t.length<3||t.length>160){meaningAsked="";return}
 meaningTimer=setTimeout(async()=>{meaningAsked=t;let ids=[];
  try{const res=await fetch("/api/meaning?q="+encodeURIComponent(t));if(res.ok)ids=((await res.json()).results||[]).map(x=>x.id)}catch{}
  if(meaningAsked!==t)return;
  const songs=ids.filter(id=>!shown.has(id)).map(id=>SONG_LIST.find(s=>s.id===id)||CAT.find(s=>s.id===id)).filter(s=>s&&pass(s)).slice(0,8);
  $("meaning").innerHTML=songs.map(s=>SONG_LIST.includes(s)?featureCard(s):catCard(s)).join("");
  $("meaning-count").textContent=`${songs.length} song${songs.length==1?"":"s"}`;meaningShown=t;block.hidden=!songs.length},450)}
q.addEventListener("input",()=>{cataloguePage=0;render()});
const jump=d=>{cataloguePage+=d;render();$("catalogue-heading").scrollIntoView({behavior:"smooth",block:"start"})};
$("catalogue-previous").addEventListener("click",()=>jump(-1));$("catalogue-next").addEventListener("click",()=>jump(1));
function buildFilters(){if(!CATS)return;const gc=CATS.counts("genre"),oc=CATS.counts("occasions"),lc=CATS.counts("languages");
 const gb=$("f-genre");gb.innerHTML=[["","All songs",SONG_LIST.length+CAT.length],...CATS.genres.filter(g=>gc[g[0]]).map(g=>[g[0],g[1],gc[g[0]]])].map(([k,n,c])=>`<button type="button" class="fchip" data-g="${k}" aria-pressed="${k===fG}">${esc(n)} <span>${c}</span></button>`).join("");
 gb.onclick=e=>{const b=e.target.closest("[data-g]");if(!b)return;fG=b.dataset.g;gb.querySelectorAll(".fchip").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));cataloguePage=0;render()};
 $("f-occ").innerHTML='<option value="">Any occasion</option>'+CATS.occasions.filter(o=>oc[o[0]]).map(o=>`<option value="${o[0]}">${esc(o[1])} (${oc[o[0]]})</option>`).join("");
 $("f-lang").innerHTML='<option value="">Any language</option>'+Object.entries(lc).sort((a,b)=>b[1]-a[1]).map(([k,c])=>`<option value="${esc(k)}">${esc(k)} (${c})</option>`).join("");
 $("f-occ").onchange=e=>{fO=e.target.value;cataloguePage=0;render()};$("f-lang").onchange=e=>{fL=e.target.value;cataloguePage=0;render()}}
buildFilters();window.addEventListener("hashchange",fromHash);render();fromHash();
