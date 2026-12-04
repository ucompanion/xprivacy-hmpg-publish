/**
 * SEO 데이터
 * - 페이지별 title · description 과 색인 제외(noindex) 규칙을 한 곳에서 관리합니다.
 * - 클라이언트(src/seo/Seo.tsx)와 빌드 시 사전 렌더링(src/entry-server.tsx)이 같은 데이터를 씁니다.
 * - 운영 도메인은 환경변수 VITE_SITE_URL 로 바꿀 수 있습니다 (canonical · sitemap · OG 절대 주소).
 */

export const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://xprivacy.io').replace(/\/$/, '');
export const SITE_NAME = 'xPrivacy';
export const DEFAULT_OG_IMAGE = '/images/og-default.jpg';

export interface SeoEntry {
  /** 페이지명. 화면 title 은 `페이지명 | xPrivacy` (메인은 fullTitle 사용) */
  title: string;
  description: string;
  /** 전체 title 을 그대로 쓸 때 */
  fullTitle?: string;
  /** 검색 결과 노출 제외 */
  noindex?: boolean;
}

const MAIN_DESC =
  'AI 정밀탐지로 영상·이미지 속 개인정보를 탐지하고, 비식별 처리부터 검수·관리까지 하나의 흐름으로 연결하는 솔루션입니다.';

export const DEFAULT_SEO: SeoEntry = {
  title: 'xPrivacy',
  fullTitle: 'OFF:ON xPrivacy - AI 개인정보 비식별화 솔루션',
  description: MAIN_DESC,
};

/** 공개 페이지 (index 대상) */
const PAGES: Record<string, SeoEntry> = {
  '/pub/main': { ...DEFAULT_SEO },
  '/pub/product/intro': {
    title: '제품소개',
    description: 'xPrivacy가 영상·이미지 속 개인정보를 탐지·비식별 처리하고 검수·관리하는 방식을 소개합니다.',
  },
  '/pub/product/core-values': {
    title: '핵심가치',
    description: '정밀한 탐지, 빠른 처리, 안전한 보안 등 xPrivacy가 제공하는 핵심가치를 확인하세요.',
  },
  '/pub/product/why': {
    title: '왜 xPrivacy인가',
    description: '기존 수작업 비식별 방식과 비교해 xPrivacy를 선택해야 하는 이유를 설명합니다.',
  },
  '/pub/product/pricing': {
    title: '요금제',
    description: '업무 환경에 맞는 xPrivacy 요금제와 도입 방식을 안내합니다.',
  },
  '/pub/product/certification': {
    title: '인증 및 특허',
    description: 'xPrivacy가 보유한 인증과 특허 현황을 안내합니다.',
  },
  '/pub/technology/ai-detection': {
    title: 'AI Detection',
    description: '얼굴·신체·번호판 등 개인정보 객체를 정밀하게 탐지하는 AI 탐지 기술을 소개합니다.',
  },
  '/pub/technology/security': {
    title: 'Security',
    description: '영상 데이터를 안전하게 다루는 xPrivacy의 보안 구조와 정책을 안내합니다.',
  },
  '/pub/technology/processing-engine': {
    title: 'Processing Engine',
    description: '대용량 영상을 빠르게 처리하는 고속 처리 엔진의 구조와 특징을 소개합니다.',
  },
  '/pub/technology/privacy-engine': {
    title: 'Privacy Engine',
    description: '탐지된 개인정보를 블러·모자이크·마스크로 비식별 처리하는 Privacy Engine을 소개합니다.',
  },
  '/pub/technology/virtual-face-ai': {
    title: 'Virtual Face AI',
    description: '얼굴을 가상 얼굴로 변환해 원본 정보를 보호하면서 영상의 자연스러움을 유지하는 기술입니다.',
  },
  '/pub/technology/smart-workflow': {
    title: 'Smart Workflow',
    description: '탐지·처리·검수·관리를 하나로 잇는 스마트 워크플로우를 소개합니다.',
  },
  '/pub/features/image-deid': {
    title: '이미지 비식별',
    description: '이미지 속 얼굴·번호판 등 개인정보를 자동으로 탐지해 비식별 처리하는 기능입니다.',
  },
  '/pub/features/video-deid': {
    title: '영상 비식별',
    description: '대용량 영상의 개인정보를 자동 추적해 비식별 처리하고, 타임라인에서 검수·수정할 수 있습니다.',
  },
  '/pub/features/batch-processing': {
    title: '대량·병렬 처리',
    description: '많은 파일을 병렬로 한꺼번에 처리하는 대량 처리 기능을 소개합니다.',
  },
  '/pub/features/ai-auto-editing': {
    title: 'AI 자동편집',
    description: 'AI가 탐지 결과를 자동으로 편집해 수작업을 줄여 주는 기능입니다.',
  },
  '/pub/features/rest-api': {
    title: '부가기능',
    description: 'REST API 등 업무 시스템과 연동하는 부가기능을 안내합니다.',
  },
  '/pub/solutions': {
    title: 'Solutions',
    description: 'CCTV, 공공기관, 방송·미디어, AI Data, 금융, 제조, 의료 등 산업별 활용 환경을 소개합니다.',
  },
  '/pub/demo/demo': {
    title: '데모 체험',
    description: '내 파일이나 샘플로 비식별화 결과를 직접 확인해 보세요.',
  },
  '/pub/contact/brochure': {
    title: 'Brochure',
    description: 'xPrivacy 소개서를 다운로드하세요.',
  },
  '/pub/contact/inquiry': {
    title: '도입 문의',
    description: '기관·기업 환경에 맞는 xPrivacy 도입 방식을 상담받으세요.',
  },
  '/pub/contact/faq': {
    title: 'FAQ',
    description: 'xPrivacy 도입과 사용에 대한 자주 묻는 질문입니다.',
  },
  '/pub/contact/company': {
    title: 'Company',
    description: 'xPrivacy를 만드는 월드버텍(주)를 소개합니다.',
  },
  '/pub/blog': {
    title: 'Blog',
    description: '개인정보 비식별화와 영상 보안 관련 소식과 인사이트를 전합니다.',
  },
  '/pub/blog/detail': {
    title: 'Blog',
    description: '개인정보 비식별화와 영상 보안 관련 소식과 인사이트를 전합니다.',
  },
};

/** 색인 제외(noindex) — 가이드, 편집 화면, 비어 있는 준비 중 페이지, 404 */
const NOINDEX_PATHS = [
  '/pub/demo/edit',
  '/pub/demo/image',
  '/pub/demo/video',
  '/pub/demo/before-after',
  '/pub/contact/demo-request',
  '/pub/contact/partner',
  '/pub/contact/quote',
];
const NOINDEX_PREFIXES = ['/guide'];

export const NOT_FOUND_SEO: SeoEntry = {
  title: '페이지를 찾을 수 없습니다',
  description: '요청하신 페이지를 찾을 수 없습니다.',
  noindex: true,
};

export const normalizePath = (pathname: string) => {
  const p = pathname.split('?')[0].split('#')[0];
  return p.length > 1 ? p.replace(/\/+$/, '') : p;
};

export const isNoindexPath = (path: string) =>
  NOINDEX_PATHS.includes(path) || NOINDEX_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));

/** 색인 대상 페이지 주소 목록 (sitemap 용) */
export const INDEXABLE_PATHS = Object.keys(PAGES);

/** 실제 서비스 페이지 주소 (색인 대상 + 색인 제외 페이지). 이 밖의 주소는 404 */
export const KNOWN_PATHS = [...INDEXABLE_PATHS, ...NOINDEX_PATHS];

/** 주소에 맞는 SEO 데이터. 등록되지 않은 주소는 undefined (404 또는 가이드) */
export const getSeo = (pathname: string): SeoEntry | undefined => {
  const path = normalizePath(pathname);
  if (isNoindexPath(path)) {
    const base = PAGES[path];
    // 색인 제외 페이지 title 이 'xPrivacy | xPrivacy' 로 중복되지 않도록 fullTitle 지정
    return { ...(base ?? { title: 'xPrivacy', fullTitle: 'xPrivacy', description: MAIN_DESC }), noindex: true };
  }
  return PAGES[path];
};

/* ---- head 태그 ---- */

export interface HeadTag {
  /** 태그 식별 키 (클라이언트에서 같은 태그를 찾아 갱신할 때 사용) */
  key: string;
  tag: 'meta' | 'link';
  attrs: Record<string, string>;
}

export const absoluteUrl = (path: string) => `${SITE_URL}${path === '/' ? '' : path}`;

export const fullTitleOf = (seo: SeoEntry) => seo.fullTitle ?? `${seo.title} | ${SITE_NAME}`;

export const buildHeadTags = (pathname: string, seo: SeoEntry): HeadTag[] => {
  const path = normalizePath(pathname);
  const title = fullTitleOf(seo);
  const url = absoluteUrl(path);
  const image = absoluteUrl(DEFAULT_OG_IMAGE);
  const meta = (key: string, attr: 'name' | 'property', content: string): HeadTag => ({
    key,
    tag: 'meta',
    attrs: { [attr]: key, content },
  });

  const tags: HeadTag[] = [
    meta('description', 'name', seo.description),
    meta('robots', 'name', seo.noindex ? 'noindex, nofollow' : 'index, follow'),
    meta('og:type', 'property', 'website'),
    meta('og:site_name', 'property', SITE_NAME),
    meta('og:locale', 'property', 'ko_KR'),
    meta('og:title', 'property', title),
    meta('og:description', 'property', seo.description),
    meta('og:url', 'property', url),
    meta('og:image', 'property', image),
    meta('og:image:width', 'property', '1200'),
    meta('og:image:height', 'property', '630'),
    meta('twitter:card', 'name', 'summary_large_image'),
    meta('twitter:title', 'name', title),
    meta('twitter:description', 'name', seo.description),
    meta('twitter:image', 'name', image),
  ];
  if (!seo.noindex) {
    tags.push({ key: 'canonical', tag: 'link', attrs: { rel: 'canonical', href: url } });
  }
  return tags;
};

const escapeAttr = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** 사전 렌더링용: <title> 과 meta·link 문자열 */
export const renderHeadHtml = (pathname: string, seo: SeoEntry) => {
  const tags = buildHeadTags(pathname, seo)
    .map((t) => {
      const attrs = Object.entries(t.attrs)
        .map(([k, v]) => `${k}="${escapeAttr(v)}"`)
        .join(' ');
      return `<${t.tag} data-seo="${t.key}" ${attrs} />`;
    })
    .join('\n    ');
  return { title: escapeAttr(fullTitleOf(seo)), tags };
};

/** 회사 정보 구조화 데이터 (Organization · WebSite) — 전 페이지 공통 */
export const ORGANIZATION_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: '월드버텍(주)',
      alternateName: 'xPrivacy',
      url: SITE_URL,
      logo: `${SITE_URL}/images/common/logo.png`,
      telephone: '+82-2-576-3776',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '강남대로 148, 3층 (양재동, 상록빌딩)',
        addressLocality: '서초구',
        addressRegion: '서울',
        postalCode: '06748',
        addressCountry: 'KR',
      },
    },
    { '@type': 'WebSite', name: 'xPrivacy', url: SITE_URL, inLanguage: 'ko-KR' },
  ],
};
