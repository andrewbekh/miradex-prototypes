// Собирает dist/demos/<slug>.zip: прототип вместе с общими файлами и шрифтами, открывается двойным кликом без сервера.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
const slugs = readdirSync('public/demos', { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith('_')).map((d) => d.name);
const pages = slugs.filter((s) => existsSync(`public/demos/${s}/index.html`)).filter((s) => !readFileSync(`public/demos/${s}/index.html`, 'utf8').includes('http-equiv="refresh"')); // остальные папки это части страниц, у многих вообще нет index.html
for (const s of pages) {
  const html = readFileSync(`public/demos/${s}/index.html`, 'utf8');
  const deps = [...new Set([...html.matchAll(/\.\.\/([a-z-]+)\//g)].map((m) => m[1]))].filter((d) => d !== s && slugs.includes(d));
  const out = `${process.cwd()}/dist/demos/${s}.zip`;
  rmSync(out, { force: true });
  execFileSync('zip', ['-qr', out, `demos/${s}`, 'demos/_page', ...deps.map((d) => `demos/${d}`), 'fonts', '-x', '*.DS_Store'], { cwd: 'public' });
}
console.log(`zip-demos: ${pages.length} archives`);
