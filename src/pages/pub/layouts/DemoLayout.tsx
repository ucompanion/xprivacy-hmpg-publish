import React from 'react';
import styles from './DemoLayout.module.scss';

interface DemoLayoutProps {
  children: React.ReactNode;
  /** 화면별 추가 클래스 (예: 편집 화면의 독립 분기점에 맞춘 간격) */
  className?: string;
}

/**
 * 데모 전용 레이아웃 (DemoLayout) — Figma xPrivacy Demo v2.5 (4981:10441)
 * - 사이트 GNB·Footer 없이 전체 화면을 쓰는 서비스형 화면 (상단 바는 각 화면이 그립니다)
 * - 바탕 #e3e8ff 위에 흰색 카드들이 놓이는 구조
 */
const DemoLayout: React.FC<DemoLayoutProps> = ({ children, className }) => {
  return <div className={`${styles.layout} ${className ?? ''}`}>{children}</div>;
};

export default DemoLayout;
