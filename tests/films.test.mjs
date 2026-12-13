import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const F=require('../films.js');
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');

const yt={id:'bp-genesis',collection:'bibleproject',title:'Genesis Summary: A Complete Animated Overview',language:'en',source:'youtube',source_id:'GQI72THyO5I',duration_s:600,books:[1],sort:2};
const mux={id:'jesus-film-fijian',collection:'jesus-film',title:'JESUS',language:'fj',source:'mux',source_id:'a'.repeat(40),duration_s:7680,books:[42],sort:1};

/* Shared films list, 13 Dec 2026: only checked YouTube / Mux ids are ever put into a player or picture address. */
test('validFilm accepts good YouTube and Mux rows and refuses everything else',()=>{
  assert.equal(F.validFilm(yt),true);
  assert.equal(F.validFilm(mux),true);
  for(const bad of [
    null,undefined,'x',[],{},
    {...yt,source_id:'short'},
    {...yt,source_id:'GQI72THyO5I&x=1'},
    {...yt,source_id:'"><script>x'},
    {...yt,source_id:'../../evil.c'},
    {...mux,source_id:'a'.repeat(19)},
    {...mux,source_id:'a'.repeat(81)},
    {...mux,source_id:'abc-def_ghi'.repeat(3)},
    {...yt,source:'storage',source_id:'films/a.mp4'},
    {...yt,source:'vimeo'},
    {...yt,id:5},{...yt,id:''},{...yt,title:''},{...yt,title:7},{...yt,source_id:12345678901}
  ])assert.equal(F.validFilm(bad),false,JSON.stringify(bad));
});
test('cleanList drops bad rows, copes with non-arrays and caps at 500 rows',()=>{
  assert.deepEqual(F.cleanList(null),[]);
  assert.deepEqual(F.cleanList({message:'error'}),[]);
  assert.deepEqual(F.cleanList([yt,{...yt,source:'x'},mux]).map(f=>f.id),['bp-genesis','jesus-film-fijian']);
  assert.equal(F.cleanList(Array.from({length:900},(_,i)=>({...yt,id:'f'+i}))).length,500);
});
test('players and posters only use the allowed hosts',()=>{
  assert.equal(F.filmSrc(yt),'https://www.youtube-nocookie.com/embed/GQI72THyO5I?autoplay=1&rel=0&playsinline=1');
  assert.equal(F.filmSrc(mux),'https://player.mux.com/'+'a'.repeat(40)+'?autoplay=true');
  assert.equal(F.filmPoster(yt),'https://i.ytimg.com/vi/GQI72THyO5I/hqdefault.jpg');
  assert.equal(F.filmPoster(mux),'https://image.mux.com/'+'a'.repeat(40)+'/thumbnail.jpg?time=300&width=480');
  assert.equal(F.filmSrc({...yt,source_id:'bad'}),'');
  assert.equal(F.filmPoster({...mux,source:'storage'}),'');
});
test('the JESUS film comes first, then each collection in its own order',()=>{
  const g=F.grouped([{...yt,id:'b',sort:5},yt,mux]);
  assert.deepEqual(g.map(x=>x.key),['jesus-film','bibleproject']);
  assert.deepEqual(g[1].films.map(f=>f.id),['bp-genesis','b']);
  assert.equal(F.shortTitle(yt.title),'Genesis');
  assert.equal(F.shortTitle('Gospel of John Summary: A Complete Animated Overview (Part 2)'),'Gospel of John, part 2');
  assert.equal(F.shortTitle('JESUS'),'JESUS');
  assert.equal(F.mins(7680),'2 h 8 min');
  assert.equal(F.mins(600),'10 min');
});
test('the Films page is in every header menu and builds no HTML from data',()=>{
  for(const f of ['index.html','practice.html','studio.html','films.html'])assert.match(read(f),/<a href="films\.html"( aria-current="page")?>Films<\/a>/,f);
  const js=read('films.js');
  assert.doesNotMatch(js,/innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
  assert.match(read('films.html'),/https:\/\/fijianbible\.com\/films/);
});
