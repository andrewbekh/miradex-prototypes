// Собирает dist/demos/<slug>.zip: прототип вместе с общими файлами и шрифтами, открывается двойным кликом без сервера.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
const slugs = readdirSync('public/demos', { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== '_page').map((d) => d.name);
for (const s of slugs) {
  const html = readFileSync(`public/demos/${s}/index.html`, 'utf8');
  const deps = [...new Set([...html.matchAll(/\.\.\/([a-z-]+)\//g)].map((m) => m[1]))].filter((d) => d !== s && slugs.includes(d));
  const out = `${process.cwd()}/dist/demos/${s}.zip`;
  rmSync(out, { force: true });
  execFileSync('zip', ['-qr', out, `demos/${s}`, 'demos/_page', ...deps.map((d) => `demos/${d}`), 'fonts', '-x', '*.DS_Store'], { cwd: 'public' });
}
console.log(`zip-demos: ${slugs.length} archives`);
