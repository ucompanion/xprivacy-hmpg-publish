import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '../../core/Icon/Icon';
import styles from './DemoAccount.module.scss';

/** 2026.12.04 추가: 데모 로그인 후 계정 표시 (퍼블리싱 목업 · 실제 서비스에서는 로그인 세션의 사용자 정보로 교체) */
const MOCK_USER = { name: '홍길동', initial: '홍', email: 'name@company.com' };

interface DemoAccountProps {
  /** pc: 아바타 + 이름 + chevron / mo: 아바타 + chevron */
  variant?: 'pc' | 'mo';
  className?: string;
}

/**
 * 데모 헤더 로그인 영역 (Figma 5165:2 · 5166:269 · 5166:300)
 * - 로그인 전: '로그인' 링크 버튼 (호버 시 회색 바닥)
 * - 로그인 후(?auth=in): 계정 메뉴 트리거 + 계정 패널(이름·계정 설정·이메일·Log out)
 */
export const DemoAccount: React.FC<DemoAccountProps> = ({ variant = 'pc', className = '' }) => {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isLoggedIn = searchParams.get('auth') === 'in';
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Esc · 바깥 클릭으로 닫기
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open]);

  /** 로그아웃(목업) — 주소의 ?auth=in 만 지워 로그인 전 상태로 되돌립니다 */
  const logout = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('auth');
    setOpen(false);
    void navigate({ pathname, search: next.toString() ? `?${next.toString()}` : '', hash });
  };

  if (!isLoggedIn) {
    return <button type="button" className={`${styles.login} ${className}`}>로그인</button>;
  }

  return (
    <div className={`${styles.wrap} ${styles[variant]} ${className}`} ref={wrapRef}>
      <button
        type="button"
        className={`${styles.trigger} ${open ? styles.is_open : ''}`}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`${MOCK_USER.name} 계정 메뉴`}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={styles.avatar} aria-hidden="true">{MOCK_USER.initial}</span>
        {variant === 'pc' && <span className={styles.name}>{MOCK_USER.name}</span>}
        <Icon name="chevron-down" size={16} className={styles.chevron} />
      </button>
      {open && (
        <div className={styles.panel}>
          <div className={styles.info}>
            <div className={styles.row}>
              <p className={styles.row_name}>{MOCK_USER.name}</p>
              <button type="button" className={styles.settings} aria-label="계정 설정">
                <Icon name="settings" size={24} />
              </button>
            </div>
            <p className={styles.email}>{MOCK_USER.email}</p>
          </div>
          <hr className={styles.divider} />
          <button type="button" className={styles.logout} onClick={logout}>Log out</button>
        </div>
      )}
    </div>
  );
};
