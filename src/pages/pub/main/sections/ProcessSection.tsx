import React, { useEffect, useRef, useState } from 'react';
import { BasicSection } from '../../../../components/domain/Section';
import { Icon, type IconName } from '../../../../components/core/Icon/Icon';
import styles from './ProcessSection.module.scss';

const POINTS: { icon: IconName; text: string }[] = [
  { icon: 'scan', text: '개인정보를 자동으로 찾습니다.' },
  { icon: 'shield', text: '선택한 방식으로 보호합니다.' },
  { icon: 'eye', text: '처리 결과를 한눈에 보여줍니다.' },
  { icon: 'server', text: '작업 내역을 이어서 관리합니다.' },
];

const STEPS: { icon: IconName; title: string; desc: string }[] = [
  { icon: 'layers', title: '업로드', desc: '영상·이미지 작업 대상 등록' },
  { icon: 'scan', title: 'AI 탐지', desc: '얼굴·사람·번호판 등 개인정보 대상 탐지' },
  { icon: 'shield', title: '비식별 처리', desc: '대상과 정책에 맞는 보호 방식 적용' },
  { icon: 'eye', title: '검수', desc: '필요한 대상만 확인·조정' },
  { icon: 'server', title: '결과 관리', desc: '처리 결과와 이력을 확인·관리' },
];

/* 2026.12.04 수정: 단계 연결선 채움 타이밍·속도 조정 — 기존 2.2s 선형 채움이 답답해 빠르게.
   선 채움 0.7s(빠르게 시작해 끝에서 부드럽게) · 선이 화살표 시작 지점에 닿는 0.38s에 화살표 채움 시작(0.26s) · 0.7s 머문 뒤 다음 단계 = 한 단계 1.4s */
const STEP_MS = 1400;
const FILL_MS = 700;
const ARROW_DELAY_MS = 380;
const ARROW_MS = 260;

/**
 * AI 탐지 → 사용자 검수 흐름 (Figma PC 1928:611 · MO 1928:1127)
 * 화면에 들어오면 단계가 차례로 진행되고(연결선 채움), 단계에 마우스를 올리거나 누르면 그 단계로 이동합니다.
 */
export const ProcessSection = () => {
  const [active, setActive] = useState(0);
  const [running, setRunning] = useState(false);
  const cardRef = useRef<HTMLOListElement>(null);

  // 카드가 화면에 보일 때만 진행
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setTimeout(() => setActive((prev) => (prev + 1) % STEPS.length), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [active, running]);

  return (
    <BasicSection
      bg="white"
      layout="horizontal"
      className={styles.section}
      contentClassName={styles.layout}
      headerClassName={styles.header}
      descriptionClassName={styles.description}
      title={
        <>
          <span className={styles.titleRegular}>AI가 먼저 탐지하고</span>{' '}
          <br className="splitBr" />
          사용자가 최종 검수합니다.
        </>
      }
      description={
        <>
          반복적인 대상 탐지는 AI가 먼저 수행합니다.
          <br className="splitPcBr" /> 탐지 결과를 확인하고 필요한 영역을 검수 및 조정하세요.
        </>
      }
      headerExtra={
        <ul className={styles.points}>
          {POINTS.map((point) => (
            <li key={point.text} className={styles.point}>
              <span className={styles.pointIcon}>
                <Icon name={point.icon} size={20} />
              </span>
              {point.text}
            </li>
          ))}
        </ul>
      }
    >
      <ol
        ref={cardRef}
        className={`${styles.card} ${running ? styles.running : ''}`}
        style={
          {
            '--step-ms': `${STEP_MS}ms`,
            '--fill-ms': `${FILL_MS}ms`,
            '--arrow-delay': `${ARROW_DELAY_MS}ms`,
            '--arrow-ms': `${ARROW_MS}ms`,
          } as React.CSSProperties
        }
        aria-label="처리 단계"
      >
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className={`${styles.step} ${index === active ? styles.stepActive : ''} ${index < active ? styles.stepDone : ''}`}
          >
            <button
              type="button"
              className={styles.stepButton}
              aria-current={index === active ? 'step' : undefined}
              onClick={() => setActive(index)}
              onFocus={() => setActive(index)}
            >
              <span className={styles.stepIcon}>
                <Icon name={step.icon} size={20} />
              </span>
              <span className={styles.stepText}>
                <strong className={styles.stepTitle}>{step.title}</strong>
                <span className={styles.stepDesc}>{step.desc}</span>
              </span>
            </button>
            {index < STEPS.length - 1 && (
              <span className={styles.connector} aria-hidden="true">
                <span className={styles.connectorFill} />
              </span>
            )}
          </li>
        ))}
      </ol>
    </BasicSection>
  );
};
