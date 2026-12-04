import React from 'react';
import { Link } from 'react-router-dom';
import styles from './DemoLogo.module.scss';

/**
 * 데모 상단 로고 (Figma 5220:22006) — 어두운 글자 + 파랑→초록 그라데이션 x
 * 폭은 CSS 변수 --demo-logo-w 로 지정합니다 (PC 144.88 · 모바일 113.39). 이미지 높이는 비율에 맞춰 PC 46 / MO 36.
 * 워드마크 위쪽 투명 여백이 이미지에 포함되어 있어, 높이 46 상자를 헤더 가운데에 두면 워드마크가 가운데에 옵니다.
 */
export const DemoLogo: React.FC<{ className?: string }> = ({ className = '' }) => (
  <Link to="/pub/main" className={`${styles.logo} ${className}`.trim()} aria-label="xPrivacy 홈페이지로 이동">
    <img src="/images/demo/logo.svg" alt="" className={styles.img} />
  </Link>
);
