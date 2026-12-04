import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { NOT_FOUND_SEO, buildHeadTags, fullTitleOf, getSeo, normalizePath } from './seoData';

/**
 * 라우트 변경 시 title · meta · canonical 을 갱신합니다 (2026.12.04 추가).
 * - 처음 접속한 화면의 태그는 빌드 때 사전 렌더링된 HTML 에 이미 들어 있고, 여기서는 이후 화면 이동 때 같은 태그(data-seo)를 갱신합니다.
 * - 등록되지 않은 주소는 404 안내 페이지이므로 noindex 로 둡니다.
 */
export function Seo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const seo = getSeo(pathname) ?? NOT_FOUND_SEO;
    document.title = fullTitleOf(seo);

    const tags = buildHeadTags(normalizePath(pathname), seo);
    const keep = new Set(tags.map((t) => t.key));

    tags.forEach((t) => {
      let el = document.head.querySelector<HTMLElement>(`[data-seo="${t.key}"]`);
      if (!el) {
        el = document.createElement(t.tag);
        el.setAttribute('data-seo', t.key);
        document.head.appendChild(el);
      }
      Object.entries(t.attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    });
    // 이번 화면에 필요 없는 태그(예: noindex 화면의 canonical)는 제거
    document.head.querySelectorAll('[data-seo]').forEach((el) => {
      const key = el.getAttribute('data-seo') ?? '';
      if (key !== 'jsonld' && !keep.has(key)) el.remove(); // 구조화 데이터(jsonld)는 전 페이지 공통이라 유지
    });
  }, [pathname]);

  return null;
}
