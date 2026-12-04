/**
 * 사전 렌더링 (2026.12.04 추가)
 * 순서: vite build(클라이언트, dist) → vite build --ssr(dist-ssr) → 이 스크립트
 * - 공개 페이지마다 dist/<주소>/index.html 을 만들어 본문과 title·meta·canonical·구조화 데이터를 HTML에 넣습니다.
 * - 404 안내 화면을 dist/404.html 로 만듭니다 (배포 서버가 없는 주소에 404 응답으로 내려줌).
 * - robots.txt · sitemap.xml 을 만듭니다.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = path.join(root, 'dist');
const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const server = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);

/** 템플릿에 title·meta·본문을 끼워 넣습니다. 처음 들어 있는 기본 title·description 은 페이지별 값으로 교체 */
const compose = ({ html, title, headTags }) =>
  template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/\s*<meta name="description"[^>]*data-seo="description"[^>]*\/>/, '')
    .replace('<!--seo-head-->', headTags)
    .replace('<!--app-html-->', html);

// 사전 렌더링하지 않는 화면(가이드 등)용 기본 껍데기: 자리 표시 주석 제거 (클라이언트가 새로 그립니다)
await writeFile(path.join(dist, 'index.html'), template.replace('<!--seo-head-->', '').replace('<!--app-html-->', ''));

const paths = server.getRoutePaths();
let count = 0;
for (const p of paths) {
  const page = await server.renderPage(p);
  const out = path.join(dist, p, 'index.html');
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, compose(page));
  count += 1;
}

// 404 안내 화면 (없는 주소 → 404.html + 404 응답)
const notFound = await server.renderPage('/__not-found__', true);
await writeFile(path.join(dist, '404.html'), compose(notFound));

// robots.txt · sitemap.xml
const site = server.absoluteUrl('');
const urls = server.INDEXABLE_PATHS.filter((p) => paths.includes(p));
const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((p) => `  <url>\n    <loc>${site}${p}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;
await writeFile(path.join(dist, 'sitemap.xml'), sitemap);
await writeFile(
  path.join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /guide/\nDisallow: /pub/demo/edit\n\nSitemap: ${site}/sitemap.xml\n`,
);

console.log(`✔ prerender: ${count} pages + 404.html + sitemap.xml(${urls.length}) + robots.txt`);
