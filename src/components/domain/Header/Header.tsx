import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../../core/Button/Button';
import styles from './Header.module.scss';
import { Icon } from '../../core/Icon/Icon';

interface NavItem {
  label: string;
  /** 이동 경로 (해시 포함 가능) */
  to: string;
}

interface NavGroup {
  label: string;
  /** 대메뉴 클릭 시 이동 경로 · 현재 페이지 판별에도 사용 */
  to: string;
  /** 현재 페이지가 이 메뉴에 속하는지 판별하는 경로 접두어 */
  base: string;
  /** 하위 메뉴 (없으면 단일 링크) */
  items?: NavItem[];
}

/**
 * GNB 메뉴 데이터 (PC 메가 메뉴 · 모바일 아코디언이 같은 데이터를 씁니다)
 * 메뉴 구조를 바꿀 때는 Footer 사이트맵 · 가이드 대시보드 · pub 라우트도 함께 맞춥니다(AGENTS.md Gate 7).
 */
const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Product',
    to: '/pub/product/intro',
    base: '/pub/product',
    items: [
      { label: '제품소개', to: '/pub/product/intro' },
      { label: '핵심가치', to: '/pub/product/core-values' },
      { label: '왜 xPrivacy인가', to: '/pub/product/why' },
      { label: '요금제', to: '/pub/product/pricing' },
      { label: '인증 및 특허', to: '/pub/product/certification' },
    ],
  },
  {
    label: 'Technology',
    to: '/pub/technology/ai-detection',
    base: '/pub/technology',
    items: [
      { label: 'AI Detection', to: '/pub/technology/ai-detection' },
      { label: 'Security', to: '/pub/technology/security' },
      { label: 'Processing Engine', to: '/pub/technology/processing-engine' },
      { label: 'Privacy Engine', to: '/pub/technology/privacy-engine' },
      { label: 'Virtual Face AI', to: '/pub/technology/virtual-face-ai' },
      { label: 'Smart Workflow', to: '/pub/technology/smart-workflow' },
    ],
  },
  {
    label: 'Features',
    to: '/pub/features/image-deid',
    base: '/pub/features',
    items: [
      { label: '이미지 비식별', to: '/pub/features/image-deid' },
      { label: '영상 비식별', to: '/pub/features/video-deid' },
      { label: '대량·병렬 처리', to: '/pub/features/batch-processing' },
      { label: 'AI 자동편집', to: '/pub/features/ai-auto-editing' },
      { label: '부가기능', to: '/pub/features/rest-api' },
    ],
  },
  {
    label: 'Solutions',
    to: '/pub/solutions',
    base: '/pub/solutions',
    items: [
      { label: 'CCTV', to: '/pub/solutions#cctv' },
      { label: '공공기관', to: '/pub/solutions#public-institutions' },
      { label: '방송 / 미디어', to: '/pub/solutions#broadcasting' },
      { label: 'AI Data', to: '/pub/solutions#ai-data' },
      { label: 'Smart City', to: '/pub/solutions#smart-city' },
      { label: '금융', to: '/pub/solutions#finance' },
      { label: '제조', to: '/pub/solutions#manufacturing' },
      { label: '의료', to: '/pub/solutions#medical' },
    ],
  },
  {
    label: 'Demo',
    to: '/pub/demo/demo',
    base: '/pub/demo',
    items: [
      // 2026.12.04 수정: Demo 메뉴 이미지 체험/영상 체험 구분 연결 (?mode=)
      { label: '이미지 체험', to: '/pub/demo/demo?mode=image' },
      { label: '영상 체험', to: '/pub/demo/demo?mode=video' },
    ],
  },
  {
    label: 'Contact',
    to: '/pub/contact/brochure',
    base: '/pub/contact',
    items: [
      { label: 'Brochure', to: '/pub/contact/brochure' },
      { label: '문의', to: '/pub/contact/inquiry' },
      { label: 'FAQ', to: '/pub/contact/faq' },
      { label: 'Company', to: '/pub/contact/company' },
    ],
  },
  { label: 'Blog', to: '/pub/blog', base: '/pub/blog' },
];

/** 2026.12.04 추가: 언어 메뉴 데이터 (Figma Language Menu/Flag · 목록은 각 언어의 자국어 이름, 국기는 장식)
 *  ※ UI만 구현 — 언어 전환(번역·라우팅)은 미정이라 선택 표시만 바뀝니다. */
type LangCode = 'ko' | 'en' | 'ja';
const LANGS: { code: LangCode; name: string; ariaLabel: string }[] = [
  { code: 'ko', name: '한국어', ariaLabel: '언어 선택: 한국어' },
  { code: 'en', name: 'English', ariaLabel: 'Language: English' },
  { code: 'ja', name: '日本語', ariaLabel: '言語: 日本語' },
];
const FLAG_SRC: Record<LangCode, string> = {
  ko: '/images/common/flags/flag-kr.svg',
  en: '/images/common/flags/flag-us.svg',
  ja: '/images/common/flags/flag-jp.svg',
};

/** 국기 24×16 (장식 · alt="") */
const Flag: React.FC<{ code: LangCode; className?: string }> = ({ code, className }) => (
  <span className={`${styles.flag} ${className ?? ''}`}>
    <img src={FLAG_SRC[code]} alt="" width={24} height={16} />
  </span>
);

/** 헤더 숨김 판단 기준: 스크롤 위치가 이 값을 넘고, 스크롤 방향이 아래일 때만 숨김 (rem 단위 1 = 1px) */
const HIDE_THRESHOLD = 72;
/** 방향 전환으로 인정하는 최소 스크롤 이동량(떨림 방지) */
const SCROLL_DELTA = 6;

/** 2026.12.04 추가: 로그인 후 계정 표시 (퍼블리싱 목업 · 실제 서비스에서는 로그인 세션의 사용자 정보로 교체) */
const MOCK_USER = { name: '홍길동', initial: '홍', email: 'name@company.com' };

export const Header: React.FC = () => {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  // 2026.12.04 추가: 로그인 전/후 케이스 — 대시보드에서 ?auth=in 으로 로그인 후 상태를 확인합니다 (기본은 로그인 전)
  const [searchParams] = useSearchParams();
  const isLoggedIn = searchParams.get('auth') === 'in';

  // 모바일: 전체 메뉴 오버레이 + 대메뉴 아코디언(클릭으로 하위 메뉴 노출)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileOpenIndex, setMobileOpenIndex] = useState<number | null>(null);

  // PC: 대메뉴 호버(또는 키보드 포커스) 시 전폭 메가 메뉴 노출
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  // 호버·포커스 중인 대메뉴 (하위 메뉴가 없는 대메뉴 포함) — 이 값이 있으면 하단 막대를 현재 페이지 대신 이 메뉴에 표시
  const [markIndex, setMarkIndex] = useState<number | null>(null);

  // 2026.12.04 추가: 언어 메뉴(PC 패널 · MO 패널) 열림 / 현재 언어 — UI 표시용 (언어 전환 로직 없음)
  const [lang, setLang] = useState<LangCode>('ko');
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  // 2026.12.04 추가: 로그인 후 계정 메뉴 패널 열림 (PC)
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const mobileLangRef = useRef<HTMLDivElement>(null);
  const currentLang = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  // 스크롤 다운 시 숨김 · 스크롤 업 시 노출
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  const openGroup = openIndex !== null ? NAV_GROUPS[openIndex] : null;
  const hasMega = !!openGroup?.items;

  const closeMega = useCallback(() => {
    setOpenIndex(null);
    setMarkIndex(null);
  }, []);

  // 모바일 메뉴를 열 때 현재 페이지가 속한 대메뉴를 펼쳐 둡니다 (Figma 메뉴 열림 상태)
  const toggleMobileMenu = () => {
    const idx = NAV_GROUPS.findIndex((g) => pathname.startsWith(g.base) && g.items);
    setIsMobileMenuOpen((prev) => !prev);
    setMobileOpenIndex(isMobileMenuOpen || idx < 0 ? null : idx);
    setLangOpen(false); // 언어 메뉴와 전체 메뉴는 동시에 열리지 않음
    setAccountOpen(false);
  };

  // 페이지 이동 시 열린 메뉴 닫기
  useEffect(() => {
    setOpenIndex(null);
    setMarkIndex(null);
    setIsMobileMenuOpen(false);
    setMobileOpenIndex(null);
    setLangOpen(false);
    setAccountOpen(false);
  }, [pathname, hash]);

  // 2026.12.04 추가: 계정 메뉴 — Esc · 바깥 클릭으로 닫기
  useEffect(() => {
    if (!accountOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (!accountRef.current?.contains(e.target as Node)) setAccountOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [accountOpen]);

  /** 2026.12.04 추가: 로그아웃(목업) — 주소의 ?auth=in 을 지워 로그인 전 상태로 되돌립니다 */
  const logout = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('auth');
    setAccountOpen(false);
    setIsMobileMenuOpen(false);
    void navigate({ pathname, search: next.toString() ? `?${next.toString()}` : '', hash });
  };

  // 2026.12.04 추가: 언어 메뉴 — Esc · 바깥 클릭으로 닫기 (시안 '확인 필요사항' 미확정 → 일반 드롭다운 동작으로 임시 적용)
  useEffect(() => {
    if (!langOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!langRef.current?.contains(t) && !mobileLangRef.current?.contains(t)) setLangOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [langOpen]);

  // 모바일 메뉴가 열린 채 PC 폭(1025px 이상)으로 전환되면 닫기 (PC에서는 GNB가 보이므로 모바일 패널·Dim을 숨김)
  // matchMedia 변경 + resize를 함께 감지하고, CSS(.mobile_panel · .dim_mobile)도 PC 폭에서 숨겨 이중으로 보장합니다.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1025px)');
    const closeIfPc = () => {
      if (mq.matches) {
        setIsMobileMenuOpen(false);
        setMobileOpenIndex(null);
      }
    };
    mq.addEventListener('change', closeIfPc);
    window.addEventListener('resize', closeIfPc);
    return () => {
      mq.removeEventListener('change', closeIfPc);
      window.removeEventListener('resize', closeIfPc);
    };
  }, []);

  // Esc로 메가 메뉴 닫기
  useEffect(() => {
    if (!hasMega) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenIndex(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasMega]);

  // 스크롤 방향에 따른 헤더 숨김/노출 (상태가 같으면 React가 리렌더를 건너뛰므로 스크롤마다 바로 계산)
  useEffect(() => {
    lastScrollY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const diff = y - lastScrollY.current;
      if (y <= HIDE_THRESHOLD) {
        setHidden(false);
        lastScrollY.current = y;
      } else if (Math.abs(diff) >= SCROLL_DELTA) {
        setHidden(diff > 0);
        lastScrollY.current = y;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 메뉴가 열려 있는 동안에는 숨기지 않고, GNB 메뉴 노출 시 헤더 불투명 처리
  const isOpaque = hasMega || isMobileMenuOpen;
  const isHidden = hidden && !isOpaque;

  // 헤더 노출 상태를 문서에 알려 줍니다 — GNB 아래에 고정되는 화면 요소(예: 솔루션즈 산업군 탭)가 헤더가 숨겨지면 맨 위로 붙도록
  // (useLayoutEffect: 헤더의 숨김 전환과 같은 프레임에 반영해야 고정 요소와 틈이 생기지 않음)
  useLayoutEffect(() => {
    document.documentElement.dataset.headerHidden = String(isHidden);
    return () => {
      delete document.documentElement.dataset.headerHidden;
    };
  }, [isHidden]);

  const isActiveGroup = (g: NavGroup) => pathname.startsWith(g.base);
  const isActiveItem = (item: NavItem) => {
    const [pathAndQuery, itemHash] = item.to.split('#');
    const [path, query] = pathAndQuery.split('?');
    if (pathname !== path) return false;
    // 2026.12.04 추가: ?mode= 로 구분되는 메뉴(데모 이미지/영상 체험) — 주소에 mode가 없으면 영상 체험이 기본
    const itemMode = new URLSearchParams(query ?? '').get('mode');
    if (itemMode && (searchParams.get('mode') === 'image' ? 'image' : 'video') !== itemMode) return false;
    return itemHash ? hash === `#${itemHash}` : true;
  };

  return (
    <header
      className={`${styles.header} ${isHidden ? styles.is_hidden : ''} ${isOpaque ? styles.is_opaque : ''}`}
      onMouseLeave={closeMega}
      onBlur={(e) => {
        // 헤더 밖으로 포커스가 나가면 메가 메뉴 닫기
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) closeMega();
      }}
    >
      <div className={styles.container}>
        {/* 2026.12.04 수정: 헤더·푸터 로고 교체 (피그마 5213-3779, 크기 유지·위치 보정) — 워드마크 PC 30 / MO 24 */}
        <Link to="/pub/main" className={styles.logo}>
          <img src="/images/common/logo.png" alt="xPrivacy" className={styles.logo_img} />
        </Link>

        {/* GNB (PC Only) */}
        <nav className={styles.nav} aria-label="주 메뉴">
          {NAV_GROUPS.map((group, index) => (
            <div
              key={group.label}
              className={styles.nav_item}
              onMouseEnter={() => {
                setOpenIndex(group.items ? index : null);
                setMarkIndex(index);
                setLangOpen(false);
                setAccountOpen(false);
              }}
              onFocus={() => {
                setOpenIndex(group.items ? index : null);
                setMarkIndex(index);
                setLangOpen(false);
                setAccountOpen(false);
              }}
            >
              <Link
                to={group.to}
                className={`${styles.nav_link} ${isActiveGroup(group) ? styles.is_active : ''} ${
                  (markIndex === null ? isActiveGroup(group) : markIndex === index) ? styles.is_bar : ''
                }`}
                aria-haspopup={group.items ? 'true' : undefined}
                aria-expanded={group.items ? openIndex === index : undefined}
                aria-current={isActiveGroup(group) ? 'page' : undefined}
              >
                {group.label}
              </Link>
            </div>
          ))}
        </nav>

        {/* Actions (PC Only) */}
        <div className={styles.actions}>
          {/* 2026.12.04 추가: 언어 메뉴 트리거 + 목록 패널 (Figma Language Menu/Flag · Panel). 마우스를 올리면 2Depth 메뉴는 닫힘 */}
          <div className={styles.lang} ref={langRef} onMouseEnter={closeMega}>
            <button
              type="button"
              className={`${styles.lang_trigger} ${langOpen ? styles.is_open : ''}`}
              aria-label={currentLang.ariaLabel}
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              onClick={() => {
                setAccountOpen(false);
                setLangOpen((v) => !v);
              }}
            >
              <Flag code={lang} />
              <Icon name="chevron-down" size={16} className={styles.lang_chevron} />
            </button>
            {langOpen && (
              <ul className={styles.lang_panel} role="listbox" aria-label={currentLang.ariaLabel}>
                {LANGS.map((l) => (
                  <li key={l.code} role="option" aria-selected={l.code === lang} lang={l.code}>
                    <button
                      type="button"
                      className={`${styles.lang_item} ${l.code === lang ? styles.is_current : ''}`}
                      onClick={() => {
                        setLang(l.code);
                        setLangOpen(false);
                      }}
                    >
                      <span className={styles.lang_item_label}>
                        <Flag code={l.code} />
                        <span className={l.code === 'ja' ? styles.lang_ja : undefined}>{l.name}</span>
                      </span>
                      {l.code === lang && <Icon name="check" size={20} />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {/* 2026.12.04 수정: 로그인 전 = 'Log in' / 로그인 후 = 계정 메뉴(아바타·이름·chevron + 패널) (Figma Header/v2.4 Account Menu) */}
          {isLoggedIn ? (
            <div className={styles.account_wrap} ref={accountRef} onMouseEnter={closeMega}>
              <button
                type="button"
                className={`${styles.account} ${accountOpen ? styles.is_open : ''}`}
                aria-haspopup="true"
                aria-expanded={accountOpen}
                aria-label={`${MOCK_USER.name} 계정 메뉴`}
                onClick={() => {
                  setLangOpen(false);
                  setAccountOpen((v) => !v);
                }}
              >
                <span className={styles.account_profile}>
                  <span className={styles.account_avatar} aria-hidden="true">{MOCK_USER.initial}</span>
                  <span className={styles.account_name}>{MOCK_USER.name}</span>
                </span>
                <Icon name="chevron-down" size={16} className={styles.account_chevron} />
              </button>
              {accountOpen && (
                <div className={styles.account_panel}>
                  <div className={styles.account_info}>
                    <div className={styles.account_row}>
                      <p className={styles.account_row_name}>{MOCK_USER.name}</p>
                      <button type="button" className={styles.account_settings} aria-label="계정 설정">
                        <Icon name="settings" size={24} />
                      </button>
                    </div>
                    <p className={styles.account_email}>{MOCK_USER.email}</p>
                  </div>
                  <hr className={styles.account_divider} />
                  <button type="button" className={styles.account_logout} onClick={logout}>Log out</button>
                </div>
              )}
            </div>
          ) : (
            <button type="button" className={styles.login_link}>Log in</button>
          )}
          <div className={styles.buttons_group}>
            {/* 2026.12.04 수정: 버튼 문구 국문 '문의' · '체험' (Figma 규칙 6) · 폭은 좌우 20 hug + 최소 100 */}
            <Link to="/pub/contact/inquiry" className={styles.btn_inquiry}>문의</Link>
            <button type="button" className={styles.btn_trial}>체험</button>
          </div>
        </div>

        {/* 2026.12.04 추가: MO 닫힌 헤더 = 로고 · 국기 버튼 · 햄버거 (Figma 규칙 3). 목록은 Language Panel 160 */}
        <div className={styles.m_lang} ref={mobileLangRef}>
          <button
            type="button"
            className={`${styles.lang_trigger} ${langOpen ? styles.is_open : ''}`}
            aria-label={currentLang.ariaLabel}
            aria-haspopup="listbox"
            aria-expanded={langOpen}
            onClick={() => {
              setIsMobileMenuOpen(false);
              setMobileOpenIndex(null);
              setLangOpen((v) => !v);
            }}
          >
            <Flag code={lang} />
            <Icon name="chevron-down" size={16} className={styles.lang_chevron} />
          </button>
          {langOpen && (
            <ul className={`${styles.lang_panel} ${styles.lang_panel_mo}`} role="listbox" aria-label={currentLang.ariaLabel}>
              {LANGS.map((l) => (
                <li key={l.code} role="option" aria-selected={l.code === lang} lang={l.code}>
                  <button
                    type="button"
                    className={`${styles.lang_item} ${l.code === lang ? styles.is_current : ''}`}
                    onClick={() => {
                      setLang(l.code);
                      setLangOpen(false);
                    }}
                  >
                    <span className={styles.lang_item_label}>
                      <Flag code={l.code} />
                      <span className={l.code === 'ja' ? styles.lang_ja : undefined}>{l.name}</span>
                    </span>
                    {l.code === lang && <Icon name="check" size={20} />}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Hamburger (Mobile Only): 열리면 닫기 아이콘으로 전환 */}
        <button
          className={styles.hamburger}
          aria-label={isMobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
          aria-expanded={isMobileMenuOpen}
          onClick={toggleMobileMenu}
        >
          {isMobileMenuOpen ? (
            <Icon name="close" color="var(--color-text-inverse)" />
          ) : (
            <>
              <span className={styles.line}></span>
              <span className={styles.line}></span>
              <span className={styles.line}></span>
            </>
          )}
        </button>
      </div>

      {/* PC Mega Menu (Figma Mega Menu · Product 3971:28967) + Dim */}
      {/* Dim은 body로 포털: 헤더의 backdrop-filter 안에서는 헤더 밖 영역이 그려지지 않습니다 */}
      {(hasMega || isMobileMenuOpen) &&
        createPortal(
          <div
            className={`${styles.dim} ${isMobileMenuOpen ? styles.dim_mobile : ''}`}
            onMouseEnter={closeMega}
            onClick={() => {
              closeMega();
              setIsMobileMenuOpen(false);
              setMobileOpenIndex(null);
            }}
            aria-hidden="true"
          />,
          document.body
        )}

      {hasMega && openGroup?.items && (
        <>
          <div className={styles.mega} role="region" aria-label={`${openGroup.label} 하위 메뉴`}>
            <div className={styles.mega_container}>
              <p className={styles.mega_title}>{openGroup.label}</p>
              <ul className={styles.mega_items}>
                {openGroup.items.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className={`${styles.mega_item} ${isActiveItem(item) ? styles.is_current : ''}`}
                      aria-current={isActiveItem(item) ? 'page' : undefined}
                    >
                      <span>{item.label}</span>
                      <Icon name="arrow-right" size={16} color="var(--color-text-black)" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to="/pub/contact/inquiry" className={styles.promo}>
                <span className={styles.promo_art} aria-hidden="true">
                  <i className={styles.promo_glow} />
                  <i className={styles.promo_bubble_a} />
                  <i className={styles.promo_bubble_b} />
                  <i className={styles.promo_dots}>
                    <b />
                    <b />
                    <b />
                  </i>
                </span>
                <span className={styles.promo_eyebrow}>CONTACT</span>
                <span className={styles.promo_title}>
                  운영 환경에 맞는
                  <br />
                  도입 방식을 선택하세요
                </span>
                <span className={styles.promo_arrow} aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </>
      )}

      {/* Mobile 전체 메뉴 (Figma HD-MO_v2.4 메뉴열림 3971:29035): 헤더 아래로 펼쳐지는 흰 패널
          행(대메뉴)을 눌러 하위 메뉴를 펼치고, 현재 섹션 행은 왼쪽 2px primary 막대로 표시합니다. */}
      {isMobileMenuOpen && (
        <div className={styles.mobile_panel}>
          <nav className={styles.mobile_nav} aria-label="모바일 메뉴">
            {NAV_GROUPS.map((group, index) => {
              const expanded = mobileOpenIndex === index;
              const current = isActiveGroup(group);
              if (!group.items) {
                return (
                  <div key={group.label} className={`${styles.m_group} ${current ? styles.is_current_section : ''}`}>
                    <Link to={group.to} className={styles.m_row} onClick={toggleMobileMenu}>
                      <span className={styles.m_label}>{group.label}</span>
                      <span className={styles.m_caret} aria-hidden="true">→</span>
                    </Link>
                  </div>
                );
              }
              return (
                <div key={group.label} className={`${styles.m_group} ${current ? styles.is_current_section : ''}`}>
                  <button
                    type="button"
                    className={`${styles.m_row} ${expanded ? styles.is_expanded : ''}`}
                    aria-expanded={expanded}
                    aria-controls={`mobile-sub-${index}`}
                    onClick={() => setMobileOpenIndex(expanded ? null : index)}
                  >
                    <span className={styles.m_label}>{group.label}</span>
                    <Icon name="chevron-down" size={16} className={`${styles.m_chevron} ${expanded ? styles.chevron_open : ''}`} />
                  </button>
                  {expanded && (
                    <ul id={`mobile-sub-${index}`} className={styles.m_sub}>
                      {group.items.map((item) => (
                        <li key={item.to}>
                          <Link
                            to={item.to}
                            className={`${styles.m_sub_item} ${isActiveItem(item) ? styles.is_current : ''}`}
                            aria-current={isActiveItem(item) ? 'page' : undefined}
                            onClick={toggleMobileMenu}
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </nav>

          {/* 2026.12.04 수정: 하단 순서 문의(파란 채움) · 체험(테두리) · Log in · 언어 줄 (Figma 규칙 4) */}
          <div className={styles.mobile_actions}>
            <Button
              type="button"
              variant="solid"
              color="primary"
              size="xl"
              className={styles.m_button}
              onClick={() => {
                toggleMobileMenu();
                void navigate('/pub/contact/inquiry');
              }}
            >
              문의
            </Button>
            <Button
              type="button"
              variant="subtle"
              bordered
              size="xl"
              className={`${styles.m_button} ${styles.m_button_secondary}`}
            >
              체험
            </Button>
            {/* 2026.12.04 수정: 로그인 전 = Log in / 로그인 후 = 계정 블록(이름·계정 설정·이메일·Log out) (Figma Actions · 체험 / 문의 / 계정) */}
            {isLoggedIn ? (
              <div className={styles.m_account}>
                <div className={styles.m_account_info}>
                  <div className={styles.account_row}>
                    <p className={styles.account_row_name}>{MOCK_USER.name}</p>
                    <button type="button" className={styles.account_settings} aria-label="계정 설정">
                      <Icon name="settings" size={24} />
                    </button>
                  </div>
                  <p className={styles.account_email}>{MOCK_USER.email}</p>
                </div>
                <hr className={styles.account_divider} />
                <button type="button" className={styles.m_account_logout} onClick={logout}>Log out</button>
              </div>
            ) : (
              <button type="button" className={styles.mobile_login_link} onClick={toggleMobileMenu}>Log in</button>
            )}
            {/* 2026.12.04 추가: 언어 줄 (Figma Language Row/Mobile · 버튼 3 × 116.7×44) */}
            <div className={styles.m_lang_row} role="group" aria-label={currentLang.ariaLabel}>
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  lang={l.code}
                  className={`${styles.m_lang_btn} ${l.code === lang ? styles.is_current : ''}`}
                  aria-pressed={l.code === lang}
                  onClick={() => setLang(l.code)}
                >
                  <Flag code={l.code} />
                  <span className={l.code === 'ja' ? styles.lang_ja : undefined}>{l.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
