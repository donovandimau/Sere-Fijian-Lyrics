import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = file => readFileSync(new URL('../'+file, import.meta.url),'utf8');

test('library and local transcription offer Music Studio without discarding a local draft',()=>{
 for (const page of ['index.html','studio.html']) {
  const html=read(page);
  assert.equal(html.split('href="https://lyrics.dimau-fintech.com/"').length,2);
  assert.ok(html.includes('href="https://lyrics.dimau-fintech.com/" target="_blank" rel="noopener noreferrer"'));
 }
 assert.ok(read('index.html').includes('href="studio.html?output=lyrics"'));
});
