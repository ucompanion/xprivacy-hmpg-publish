import React, { useEffect, useRef, useState } from 'react';
import { BasicSection } from '../../../../components/domain/Section';
import styles from './ComparisonSection.module.scss';
import { Icon } from '../../../../components/core/Icon/Icon';

type EffectId = 'detect' | 'mosaic' | 'masking' | 'blur' | 'virtual';

const EFFECT_TABS: { id: EffectId; label: string }[] = [
  { id: 'detect', label: '자동 탐지' },
  { id: 'mosaic', label: '모자이크' },
  { id: 'masking', label: '마스킹' },
  { id: 'blur', label: '블러' },
  { id: 'virtual', label: '가상얼굴' },
];

/* 탭별 시안 이미지 (Figma 4249:1336) — 탐지 박스·태그·비식별 효과가 이미지에 포함된 통이미지
   원본: 효과 없는 원본 · 적용 후: 식별 프레임(탐지 박스 포함) */
const IMG = '/images/main/compare';
// 2026.12.04 수정: 모자이크 탭 번호판 모자이크 교체, 모든 처리 탭 PERSON(사람) 처리 교체 (모자이크·마스킹·블러 이미지 PC·MO 6종)

// 2026.12.04 수정: 이미지 alt 정리 (SEO · 접근성) — 의미 있는 이미지에 alt 추가 — 원본 레이어는 aria-hidden 이라 빈 alt 유지
const Stage = ({ pc, mo, alt = '' }: { pc: string; mo: string; alt?: string }) => (
  <picture className={styles.stage}>
    <source media="(max-width: 768px)" srcSet={`${IMG}/${mo}.jpg`} />
    <img src={`${IMG}/${pc}.jpg`} alt={alt} draggable={false} />
  </picture>
);

/** 비교 기준선 초기 위치 (PC 305/1244 · MO 가운데) */
const initialPosition = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches ? 50 : 24.5;

/**
 * 기능별 적용 결과 (Figma PC 1928:521 · MO 1928:1037)
 * 탭으로 처리 방식을 바꾸고, 기준선을 드래그해 원본과 적용 후를 비교합니다.
 */
/** 자동 롤링 간격 (메인 비주얼 배너와 동일 3초) */
const ROLL_MS = 3000;

export const ComparisonSection = () => {
  // 2026.12.04 수정: 기능별 적용 결과 탭 자동 롤링 (자동 탐지 → 모자이크 → 마스킹 → 블러 → 가상얼굴, 3초) — 첫 탭부터 시작하도록 기본 탭을 '자동 탐지'로
  const [effect, setEffect] = useState<EffectId>('detect');
  const [position, setPosition] = useState(initialPosition);
  const demoRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);

  // 화면에 보이는 동안에만 롤링 (섹션의 40% 이상이 보일 때)
  useEffect(() => {
    const el = demoRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 자동 롤링: 탭이 바뀔 때마다(직접 선택 포함) 타이머를 새로 시작해 그 탭부터 이어서 진행.
  // 마우스를 올리거나 기준선을 드래그하는 동안, 브라우저 탭이 가려진 동안, '움직임 줄이기' 설정에서는 멈춤
  useEffect(() => {
    if (!inView || hovered || dragging) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setTimeout(() => {
      if (document.hidden) return;
      const index = EFFECT_TABS.findIndex((t) => t.id === effect);
      setEffect(EFFECT_TABS[(index + 1) % EFFECT_TABS.length].id);
    }, ROLL_MS);
    return () => window.clearTimeout(timer);
  }, [effect, inView, hovered, dragging]);

  const handleTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + EFFECT_TABS.length) % EFFECT_TABS.length;
    setEffect(EFFECT_TABS[next].id);
    document.getElementById(`effect-tab-${EFFECT_TABS[next].id}`)?.focus();
  };

  return (
    <BasicSection
      bg="white"
      align="center"
      className={styles.section}
      headerClassName={styles.header}
      titleClassName={styles.title}
      descriptionClassName={styles.description}
      title={
        <>
          <span className={styles.titleRegular}>탐지부터 비식별화까지</span>
          <br />
          기능별 적용 결과를<br className="heroMoBr" /> 확인하세요
        </>
      }
      description={
        <>
          영상이나 이미지를 업로드하면 AI가 식별 가능한 대상을 탐지합니다.
          <br className={styles.pcBr} /> 필요한 영역을 비식별화하고 처리 결과를 선택해서 확인할 수 있습니다.
        </>
      }
    >
      <div
        className={styles.demo}
        ref={demoRef}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className={styles.tabList} role="tablist" aria-label="비식별 처리 방식">
          {EFFECT_TABS.map((tab, index) => (
            <button
              key={tab.id}
              id={`effect-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={effect === tab.id}
              aria-controls="effect-panel"
              tabIndex={effect === tab.id ? 0 : -1}
              className={`${styles.tab} ${effect === tab.id ? styles.tabActive : ''}`}
              onClick={() => setEffect(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div
          id="effect-panel"
          role="tabpanel"
          aria-labelledby={`effect-tab-${effect}`}
          className={styles.panel}
          style={{ '--split': `${position}%` } as React.CSSProperties}
        >
          {/* 적용 후 (전체) */}
          <div className={styles.layer}>
            <Stage
              pc={`pc_${effect}`}
              mo={`mo_${effect}`}
              alt={`${EFFECT_TABS.find((t) => t.id === effect)?.label ?? ''} 비식별 처리를 적용한 영상 화면 예시`}
            />
            <span className={`${styles.stateTag} ${styles.stateAfter}`}>비식별 처리</span>
          </div>

          {/* 원본 (기준선 왼쪽만 노출) */}
          <div className={`${styles.layer} ${styles.layerOriginal}`} aria-hidden="true">
            <Stage pc="pc_original" mo="mo_original" />
            <span className={styles.originalShade} />
            <span className={`${styles.stateTag} ${styles.stateOriginal}`}>원본</span>
          </div>

          <input
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={position}
            onChange={(e) => setPosition(Number(e.target.value))}
            onPointerDown={() => setDragging(true)}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            onBlur={() => setDragging(false)}
            className={styles.range}
            aria-label="원본과 적용 후 비교 기준선"
          />
          <span className={styles.divider} aria-hidden="true" />
          <span className={styles.handle} aria-hidden="true">
            <Icon name="keyboard-arrow-left" color="var(--color-secondary)" />
            <Icon name="keyboard-arrow-right" color="var(--color-secondary)" />
          </span>
        </div>
      </div>
    </BasicSection>
  );
};
