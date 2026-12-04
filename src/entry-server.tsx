import { StrictMode } from 'react'
import { prerender } from 'react-dom/static'
import { StaticRouter } from 'react-router-dom'
import routes from '~react-pages'
import App from './App'
import { ORGANIZATION_JSON_LD, NOT_FOUND_SEO, getSeo, isNoindexPath, normalizePath, renderHeadHtml, INDEXABLE_PATHS, KNOWN_PATHS, absoluteUrl } from './seo/seoData'

/**
 * 빌드 시 사전 렌더링용 서버 진입점 (2026.12.04 추가) — scripts/prerender.mjs 가 호출합니다.
 * 페이지별 HTML(본문 + title · meta · canonical · 구조화 데이터)을 만들어 검색엔진·SNS 미리보기가 빈 화면을 보지 않게 합니다.
 */

interface RouteLike {
  path?: string;
  children?: RouteLike[];
}

/** vite-plugin-pages 라우트를 주소 목록으로 펼침 (동적 라우트·가이드 제외) */
export const getRoutePaths = (): string[] => {
  const out: string[] = [];
  const walk = (list: RouteLike[], base: string) => {
    list.forEach((r) => {
      const seg = r.path ?? '';
      const full = seg.startsWith('/') ? seg : `${base}/${seg}`.replace(/\/+/g, '/');
      if (r.children?.length) walk(r.children, full);
      else out.push(full === '' ? '/' : full);
    });
  };
  walk(routes as RouteLike[], '');
  // 라우트 중 실제 서비스 페이지만 (vite-plugin-pages 는 sections·components 안의 파일도 라우트로 만들기 때문에 제외)
  return Array.from(new Set(out.map(normalizePath))).filter((p) => KNOWN_PATHS.includes(p));
};

const streamToString = async (stream: ReadableStream<Uint8Array>) => {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let html = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    html += decoder.decode(value, { stream: true });
  }
  return html + decoder.decode();
};

/** 한 주소를 렌더링해 { html(본문), head(title · meta 문자열) } 반환. notFound 면 404 안내 화면 */
export const renderPage = async (url: string, notFound = false) => {
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
  const html = await streamToString(prelude as unknown as ReadableStream<Uint8Array>);
  const seo = notFound ? NOT_FOUND_SEO : (getSeo(url) ?? NOT_FOUND_SEO);
  const head = renderHeadHtml(url, seo);
  const jsonLd = `<script type="application/ld+json" data-seo="jsonld">${JSON.stringify(ORGANIZATION_JSON_LD)}</script>`;
  return { html, title: head.title, headTags: `${head.tags}\n    ${jsonLd}`, noindex: isNoindexPath(normalizePath(url)) || notFound };
};

export { INDEXABLE_PATHS, absoluteUrl };
