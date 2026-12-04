import React from 'react';
import styles from './DemoIcon.module.scss';

/** public/images/demo/icons 에 있는 단색 SVC 아이콘 (색은 currentColor) */
export type DemoIconName =
  | 'upload'
  | 'upload-btn'
  | 'play'
  | 'play-sm'
  | 'pause-sm'
  | 'chevron'
  | 'chevron-sm'
  | 'x'
  | 'check'
  | 'face'
  | 'body'
  | 'plate'
  | 'blur'
  | 'mosaic'
  | 'mask'
  | 'lock'
  | 'download'
  | 'rewind'
  | 'step-back'
  | 'step-fwd'
  | 'forward';

interface DemoIconProps {
  name: DemoIconName;
  /** 한 변 크기 (rem = px) */
  size?: number;
  className?: string;
  /** 회전 각도 (예: 도입 문의 버튼의 오른쪽 chevron = -90) */
  rotate?: number;
}

/**
 * 데모(SVC) 전용 단색 아이콘 — 2026.12.04 추가
 * 시안 SVC/Icon/*는 24 격자 규격이 아니라(16·20·24·28) 공통 스프라이트에 넣지 않고,
 * SVG를 mask로 써서 글자색(currentColor)을 따르게 합니다.
 */
export const DemoIcon: React.FC<DemoIconProps> = ({ name, size = 20, className, rotate }) => (
  <i
    className={`${styles.icon} ${className ?? ''}`}
    aria-hidden="true"
    style={
      {
        '--demo-icon': `url(/images/demo/icons/${name}.svg)`,
        '--demo-icon-size': `${size}rem`,
        ...(rotate ? { transform: `rotate(${rotate}deg)` } : null),
      } as React.CSSProperties
    }
  />
);
