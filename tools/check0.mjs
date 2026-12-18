// CHECK0: build the entry with main.ts, rebuild the dossier with the fresh kit's library,
// compare bytes, and scan game/ for network references and cap breaks.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { buildDossier } from '../best-card-game-20261218-0000-kit/starter/vendor/makefun-game.ts';

const fails = [];
const pass = (name, ok, detail = '') => {
  if (!ok) fails.push(name);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` ${detail}` : ''}`);
};

if (existsSync('out')) execFileSync('rm', ['-rf', 'out']);
execFileSync(process.execPath, ['main.ts'], { env: { ...process.env, MAKEFUN_OUTPUT_DIR: 'out' }, stdio: 'inherit' });
const mine = readFileSync('out/dossier.json');
const theirs = buildDossier('out', {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
pass('dossier byte-identical to fresh-kit build', mine.equals(Buffer.from(theirs)), `${mine.length} bytes`);

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
const gameFiles = walk('game');
pass('game/index.html under 1 MiB', statSync('game/index.html').size <= 1048576);
pass('game files <= 993', gameFiles.length <= 993, `${gameFiles.length}`);

const netRefs = [];
for (const file of gameFiles) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/(?:src|href)="(https?:[^"]+)"/g)) netRefs.push(`${relative('.', file)}: ${m[1]}`);
}
pass('no network references in game/', netRefs.length === 0, netRefs.slice(0, 3).join(' | '));

const shots = readdirSync('screenshots').filter((n) => !n.startsWith('.')).sort();
pass('screenshots 3 or 4', shots.length >= 3 && shots.length <= 4, shots.join(','));
pass('each screenshot <= 256 KiB', shots.every((n) => statSync(join('screenshots', n)).size <= 262144),
  shots.map((n) => `${n}:${statSync(join('screenshots', n)).size}`).join(' '));

const html = readFileSync('game/index.html', 'utf8');
const srcs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
pass('every index.html reference is local or data:', srcs.every((s) => s.startsWith('data:') || !/^[a-z]+:/i.test(s)), srcs.join(','));

console.log(fails.length === 0 ? 'CHECK0 0 failures' : `CHECK0 ${fails.length} failures: ${fails.join(', ')}`);
process.exitCode = fails.length ? 1 : 0;
