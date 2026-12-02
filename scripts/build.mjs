// シミュレーター一覧ページを作り、_site/ に出力する（GitHub Pages 用）。
// `node scripts/build.mjs --list` で、各シミュレーターの Zenn 埋め込み行だけを表示する。
import { readdirSync, readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = join(ROOT, '_site');
const [owner, repo] = (process.env.GITHUB_REPOSITORY || 'TetraMiyazaki/zenn-sims').split('/');
const BRANCH = process.env.SIMS_BRANCH || 'main';
const pagesBase = `https://${owner.toLowerCase()}.github.io/${repo}`;

const skip = (name) => name.startsWith('.') || name.startsWith('_') || ['node_modules', 'scripts'].includes(name);

function findSims(dir) {
  const found = [];
  for (const name of readdirSync(dir).sort()) {
    if (skip(name)) continue;
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (existsSync(join(p, 'index.html'))) found.push(relative(ROOT, p).split(sep).join('/'));
    else found.push(...findSims(p));
  }
  return found;
}

const sims = findSims(ROOT).map((path) => {
  const html = readFileSync(join(ROOT, path, 'index.html'), 'utf8');
  const title = (html.match(/<title>([^<]*)<\/title>/i) || [, path])[1].trim();
  const stackblitz = `https://stackblitz.com/github/${owner}/${repo}/tree/${BRANCH}/${path}` +
    '?embed=1&file=index.html&view=preview&hideExplorer=1&hideNavigation=1';
  return { path, title, page: `${pagesBase}/${path}/`, embed: `@[stackblitz](${stackblitz})` };
});

if (process.argv.includes('--list')) {
  for (const s of sims) console.log(`# ${s.title}\n${s.embed}\n${s.page}\n`);
  process.exit(0);
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const groups = {};
for (const s of sims) (groups[s.path.split('/')[0]] ||= []).push(s);

const body = Object.entries(groups).map(([g, list]) => `
  <h2>${esc(g)}</h2>
  ${list.map((s) => `
  <section class="sim">
    <h3><a href="${esc(s.path)}/">${esc(s.title)}</a></h3>
    <div class="snippet"><code>${esc(s.embed)}</code><button type="button" data-copy="${esc(s.embed)}">コピー</button></div>
  </section>`).join('')}`).join('');

const page = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Zenn シミュレーター</title>
<style>
  :root { --bg: #fff; --fg: #1f2937; --muted: #6b7280; --line: #e5e7eb; --code: #f3f4f6; --accent: #2563eb; }
  @media (prefers-color-scheme: dark) { :root { --bg: #111827; --fg: #e5e7eb; --muted: #9ca3af; --line: #374151; --code: #1f2937; --accent: #60a5fa; } }
  body { margin: 0 auto; max-width: 860px; padding: 24px 16px 64px; background: var(--bg); color: var(--fg);
         font-family: -apple-system, "Hiragino Sans", "Noto Sans JP", sans-serif; line-height: 1.6; }
  h1 { font-size: 1.5rem; margin: 0 0 4px; }
  p.lead { color: var(--muted); margin: 0 0 24px; }
  h2 { font-size: 1.1rem; border-bottom: 1px solid var(--line); padding-bottom: 4px; margin-top: 32px; }
  h3 { font-size: 1rem; margin: 16px 0 6px; }
  a { color: var(--accent); }
  .snippet { display: flex; gap: 8px; align-items: stretch; }
  .snippet code { flex: 1; min-width: 0; overflow-x: auto; white-space: nowrap; background: var(--code);
                  padding: 6px 8px; border-radius: 6px; font-size: 12px; }
  .snippet button { flex: none; border: 1px solid var(--line); background: var(--bg); color: var(--fg);
                    border-radius: 6px; padding: 0 12px; cursor: pointer; }
</style>
</head>
<body>
<h1>Zenn シミュレーター</h1>
<p class="lead">記事に埋め込んでいるシミュレーターの一覧です。タイトルから単体で開けます。下の 1 行を Zenn の記事に貼ると埋め込めます。</p>
${body}
<script>
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-copy]'); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'コピーしました'; }
    catch { b.textContent = '失敗'; }
    setTimeout(() => (b.textContent = 'コピー'), 1500);
  });
</script>
</body>
</html>
`;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const s of sims) cpSync(join(ROOT, s.path), join(OUT, s.path), { recursive: true });
writeFileSync(join(OUT, 'index.html'), page);
writeFileSync(join(OUT, '.nojekyll'), '');
console.log(`built ${sims.length} simulators into _site/`);
