import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

test('favicon.ico is a real icon and every picture inside it is whole', () => {
  const d = readFileSync(join(root, 'favicon.ico'));
  assert.deepEqual([d.readUInt16LE(0), d.readUInt16LE(2)], [0, 1]);
  const sizes = [];
  for (let i = 0; i < d.readUInt16LE(4); i++) {
    const at = 6 + 16 * i, length = d.readUInt32LE(at + 8), start = d.readUInt32LE(at + 12);
    assert.ok(length > 0 && start + length <= d.length);
    sizes.push(d[at]);
  }
  assert.deepEqual(sizes, [16, 32, 48, 64]);
});

test('the published site includes it unchanged', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'sere-')), out = join(cwd, 'dist');
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  execFileSync(process.execPath, [join(root, 'scripts/cf-static-assets.mjs'), '--root', root, '--out', out, '--copy'], { cwd, stdio: 'pipe' });
  assert.ok(readFileSync(join(out, 'favicon.ico')).equals(readFileSync(join(root, 'favicon.ico'))));
});
