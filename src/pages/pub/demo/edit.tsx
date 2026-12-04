import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import DemoLayout from '../layouts/DemoLayout';
import { DemoAccount } from '../../../components/domain/Demo/DemoAccount';
import { DemoLogo } from '../../../components/domain/Demo/DemoLogo';
import { DemoIcon, type DemoIconName } from '../../../components/domain/Demo/DemoIcon';
import { RESULT_FACES } from '../../../components/domain/Demo/demoFaces';
import styles from './edit.module.scss';

type Target = 'face' | 'body' | 'plate';
type Method = 'blur' | 'mosaic' | 'mask';
type View = 'original' | 'result';

const TARGETS: { key: Target; label: string; icon: DemoIconName }[] = [
  { key: 'face', label: '얼굴', icon: 'face' },
  { key: 'body', label: '신체', icon: 'body' },
  { key: 'plate', label: '번호판', icon: 'plate' },
];

const METHODS: { key: Method; label: string; icon: DemoIconName }[] = [
  { key: 'blur', label: '블러', icon: 'blur' },
  { key: 'mosaic', label: '모자이크', icon: 'mosaic' },
  { key: 'mask', label: '마스크', icon: 'mask' },
];

/** 방식별 강도 범위 (Figma SVC/Strength: 얼굴·신체 1~10, 번호판 블러 3~61, 번호판 모자이크 3~30, 마스크는 슬라이더 없음) */
const strengthRange = (target: Target, method: Method): { min: number; max: number } | null => {
  if (method === 'mask') return null;
  if (target === 'plate') return method === 'blur' ? { min: 3, max: 61 } : { min: 3, max: 30 };
  return { min: 1, max: 10 };
};

/** 정식 도입 시 이용 가능 — 같은 사람 묶기 예시 썸네일 (faces.png 크롭 위치) */
const LOCKED_FACES = [
  { left: '-195.83%', top: '-272.92%' },
  { left: '-453.33%', top: '-249.48%' },
  { left: '-664.17%', top: '-333.85%' },
  { left: '-733.33%', top: '-313.7%' },
];

const DEFAULT_FILE_NAME = { video: '인터뷰_0412.mp4', image: '인터뷰_0412.png' } as const;
/** 샘플 영상 (실제 영상이 들어갈 자리 — 샘플 이미지를 짧은 영상으로 만든 파일) */
const SAMPLE_VIDEO = '/images/demo/interview.mp4';
const SAMPLE_POSTER = '/images/demo/interview.png';
/** 한 프레임 이동 단위 (24fps) · 이동 초 */
const FRAME = 1 / 24;
const SKIP_SECONDS = 5;
const RATES = [0.5, 1, 1.5, 2];

const formatTime = (sec: number) => {
  const t = Number.isFinite(sec) ? Math.max(0, Math.floor(sec)) : 0;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
/** 처리 중 → 결과 전환까지의 시뮬레이션 시간 (ms) */
const MOCK_PROCESS_MS = 2500;
/** 알림 팝업과 '결과 및 실행' 카드 사이 간격 — 시안은 16이지만, 위 카드(간격 12) 아래 테두리가 팝업 밑으로 비치지 않도록 카드 사이 틈 안으로 내림 */
const TOAST_GAP = 8;
/** 모드별 첨부 가능한 파일 형식 (첫 화면과 동일) */
const ACCEPT = { video: '.mp4,.mov,.avi', image: '.jpg,.jpeg,.png,.gif' } as const;
/** 다운로드 알림 팝업이 떠 있는 시간 (ms) */
const TOAST_MS = 2800;

/**
 * Demo · 편집 화면 (Figma 02 · 영상 처리 중 4981:10534 / 03 · 영상 결과 4981:10643 / 03 · 모바일 4981:10748)
 * 케이스: ?case=loading (처리 중 · 화면 전체 딤 + 안내 카드) / ?case=result (결과, 기본)
 * 모드: ?mode=video (영상, 기본 · 영상 + 재생 컨트롤 카드) / ?mode=image (이미지 · 재생 컨트롤 없이 비주얼 영역이 전체를 채움)
 * - ?auto=1 이면 처리 중 화면이 잠시 뒤 결과로 바뀝니다 (첫 화면에서 진입할 때)
 * ※ 퍼블리싱 목업: 실제 업로드·처리·재생은 없습니다.
 */
export default function PubDemoEdit() {
  const [searchParams] = useSearchParams();
  const caseParam = searchParams.get('case');
  // 이미지 모드(?mode=image): 영상 대신 이미지, 재생 컨트롤 없이 비주얼 영역이 전체를 채움
  const mode = searchParams.get('mode') === 'image' ? 'image' : 'video';
  const isImage = mode === 'image';
  const fileName = searchParams.get('name') ?? DEFAULT_FILE_NAME[mode];
  const demoHome = `/pub/demo/demo?mode=${mode}`;
  const navigate = useNavigate();
  // '다른 파일 선택'은 첫 화면 이동이 아니라 파일 첨부 — 고른 파일로 처리 중 → 결과 화면을 다시 진행 (목업이라 실제 업로드·처리는 없음)
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // 같은 파일을 다시 골라도 동작하도록 초기화
    if (!file) return;
    const params = new URLSearchParams(searchParams);
    params.set('mode', mode);
    params.set('case', 'loading');
    params.set('auto', '1');
    params.set('name', file.name);
    void navigate(`/pub/demo/edit?${params.toString()}`);
  };
  const auto = searchParams.get('auto') === '1';

  const [loading, setLoading] = useState(caseParam === 'loading');
  // 다운로드 클릭 시 알림 팝업 (피그마 5166:337 · '다운로드를 시작했습니다.') — 퍼블리싱 목업이라 실제 다운로드는 없음
  const [toast, setToast] = useState(false);
  /** 팝업 위치: '결과 및 실행' 카드 바로 위(간격 TOAST_GAP) · 카드 오른쪽 끝에 맞춤 — 카드가 스크롤 영역 안에 있어 화면 기준(fixed)으로 계산 */
  const [toastPos, setToastPos] = useState<{ right: number; bottom: number }>({ right: 16, bottom: 16 });
  const actionsRef = useRef<HTMLElement>(null);
  const toastRegionRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const showDownloadToast = () => {
    window.clearTimeout(toastTimer.current);
    const box = actionsRef.current?.getBoundingClientRect();
    const area = toastRegionRef.current?.getBoundingClientRect(); // 팝업이 놓이는 고정 영역 기준으로 계산 (모바일 뷰포트 높이 차이 보정)
    if (box && area) setToastPos({ right: area.right - box.right, bottom: area.bottom - box.top + TOAST_GAP });
    setToast(true);
    toastTimer.current = window.setTimeout(() => setToast(false), TOAST_MS);
  };
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);
  const [view, setView] = useState<View>('result');
  const [target, setTarget] = useState<Target>('face');
  const [method, setMethod] = useState<Method>('blur');
  const [strength, setStrength] = useState(5);

  // 영상 플레이어 상태
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const [rateOpen, setRateOpen] = useState(false);
  const rateRef = useRef<HTMLDivElement>(null);

  // 영상이 캐시로 먼저 준비돼 이벤트를 놓쳐도 길이를 읽어 옵니다
  useEffect(() => {
    const v = videoRef.current;
    if (v && v.readyState >= 1) setDuration(v.duration);
  }, []);

  // 재생 속도 드롭다운: Esc · 바깥 클릭으로 닫기
  useEffect(() => {
    if (!rateOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setRateOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (!rateRef.current?.contains(e.target as Node)) setRateOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [rateOpen]);

  // 주소의 케이스가 바뀌면 상태 동기화
  useEffect(() => {
    setLoading(caseParam === 'loading');
  }, [caseParam]);

  // 첫 화면에서 들어온 경우: 잠시 처리 중을 보여 준 뒤 결과로 전환
  useEffect(() => {
    if (!loading || !auto) return undefined;
    const timer = window.setTimeout(() => setLoading(false), MOCK_PROCESS_MS);
    return () => window.clearTimeout(timer);
  }, [loading, auto]);

  const range = strengthRange(target, method);
  const methodLabel = METHODS.find((m) => m.key === method)?.label ?? '';
  const targetLabel = TARGETS.find((t) => t.key === target)?.label ?? '';
  const clamped = range ? Math.min(Math.max(strength, range.min), range.max) : strength;
  const fillPercent = range ? ((clamped - range.min) / (range.max - range.min)) * 100 : 0;
  const strengthText = range ? ` · 강도 ${clamped}` : '';
  const summary = loading
    ? `${targetLabel} ${methodLabel}${strengthText}`
    : `${targetLabel} ${methodLabel} 적용${strengthText}`;

  const selectTarget = (next: Target) => {
    setTarget(next);
    const r = strengthRange(next, method);
    if (r) setStrength(Math.min(Math.max(strength, r.min), r.max));
  };
  const selectMethod = (next: Method) => {
    setMethod(next);
    const r = strengthRange(target, next);
    if (r) setStrength(Math.min(Math.max(strength, r.min), r.max));
  };

  const seek = (sec: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.min(Math.max(sec, 0), v.duration || 0);
  };
  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };
  const stepFrame = (dir: 1 | -1) => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    seek(v.currentTime + dir * FRAME);
  };
  /** 재생 속도 선택 — 드롭다운(위로 펼침)에서 고른 값을 영상에 적용 */
  const selectRate = (next: number) => {
    setRate(next);
    setRateOpen(false);
    if (videoRef.current) videoRef.current.playbackRate = next;
  };
  const onTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    seek(((e.clientX - box.left) / box.width) * duration);
  };
  const progress = duration ? (current / duration) * 100 : 0;

  /** 처리 중에는 원본 프레임, 결과 + '비식별 결과' 보기에서만 블러를 얹습니다 */
  const showBlur = !loading && view === 'result';

  /* ---- 조각: 보기 전환 · 파일 선택 (PC Header B / 모바일 보기 바에서 같이 사용) ---- */
  const viewToggle = (
    <div className={styles.view_toggle} role="group" aria-label="보기 전환">
      <button
        type="button"
        className={`${styles.view_btn} ${view === 'original' ? styles.is_active : ''}`}
        aria-pressed={view === 'original'}
        onClick={() => setView('original')}
      >
        원본
      </button>
      <button
        type="button"
        className={`${styles.view_btn} ${view === 'result' ? styles.is_active : ''}`}
        aria-pressed={view === 'result'}
        onClick={() => setView('result')}
      >
        비식별 결과
      </button>
    </div>
  );

  /** 파일 버튼: PC(헤더 왼쪽, 라벨 '다른 파일') / 모바일(보기 바 왼쪽, 라벨 '다른 파일 선택') */
  const renderFileButtons = (kind: 'pc' | 'mo') => {
    const btn = kind === 'pc' ? styles.btn_file_pc : styles.btn_file_mo;
    return (
      <>
        <button type="button" className={btn} onClick={() => fileInputRef.current?.click()}>
          {kind === 'pc' ? '다른 파일' : '다른 파일 선택'}
        </button>
        <Link to={demoHome} className={btn}>샘플 선택</Link>
      </>
    );
  };

  return (
    <DemoLayout className={styles.layout}>
      {/* Header Row — PC: [로고 + 파일 버튼] [파일 정보 · 보기 전환 · 도입 문의/로그인 카드] / MO: 로고+도입 문의/로그인 → 파일 정보 카드 → 파일 버튼+보기 전환 */}
      <header className={styles.header_row}>
        <div className={styles.header_left}>
          <DemoLogo />
          <div className={styles.file_buttons_pc}>{renderFileButtons('pc')}</div>
        </div>

        <div className={styles.header_b}>
          <div className={styles.file_info}>
            <p className={styles.file_name} title={fileName}>{fileName}</p>
            <span className={styles.badge}>{isImage ? '이미지' : '동영상'}</span>
            <span className={styles.info_gap} aria-hidden="true" />
            <Link to="/pub/main" className={styles.btn_close_pc} aria-label="홈페이지로 이동">
              <DemoIcon name="x" size={20} />
            </Link>
          </div>
          {viewToggle}
          <div className={styles.top_actions}>
            <Link to="/pub/contact/inquiry" className={styles.btn_inquiry}>도입 문의</Link>
            <DemoAccount />
          </div>
        </div>

        <div className={styles.mo_top}>
          <DemoLogo />
          <div className={styles.mo_actions}>
            <Link to="/pub/contact/inquiry" className={styles.mo_inquiry}>도입 문의</Link>
            <div className={styles.mo_login}>
              <DemoAccount variant="mo" />
            </div>
          </div>
        </div>

        <div className={styles.header_a}>
          <p className={styles.file_name} title={fileName}>{fileName}</p>
          <span className={styles.badge}>{isImage ? '이미지' : '동영상'}</span>
          <Link to="/pub/main" className={styles.btn_close} aria-label="홈페이지로 이동">
            <DemoIcon name="x" size={20} />
          </Link>
        </div>
      </header>

      {/* 모바일: 파일 버튼 + 보기 전환 */}
      <div className={styles.m_bar}>
        <div className={styles.file_buttons_mo}>{renderFileButtons('mo')}</div>
        {viewToggle}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        className={styles.hidden_input}
        accept={ACCEPT[mode]}
        onChange={handleFileChange}
        tabIndex={-1}
        aria-hidden="true"
      />

      <main className={styles.body} aria-busy={loading}>
        <div className={styles.left}>
          {/* 비식별 설정 */}
          <section className={`${styles.card} ${styles.settings}`} aria-label="비식별 설정">
            <div className={styles.status}>
              <span className={styles.status_title}>비식별 설정</span>
              {loading ? (
                <span className={`${styles.chip} ${styles.chip_processing}`}>비식별 처리 중</span>
              ) : (
                <span className={`${styles.chip} ${styles.chip_done}`}>
                  <DemoIcon name="check" size={16} />
                  비식별 완료
                </span>
              )}
            </div>

            <div className={styles.field}>
              <p className={styles.field_label}>대상</p>
              <div className={styles.segmented} role="group" aria-label="대상">
                {TARGETS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    className={`${styles.segment} ${target === t.key ? styles.is_active : ''}`}
                    aria-pressed={target === t.key}
                    onClick={() => selectTarget(t.key)}
                  >
                    <DemoIcon name={t.icon} size={16} />
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.field}>
              <p className={styles.field_label}>방식</p>
              <div className={styles.tiles} role="group" aria-label="방식">
                {METHODS.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    className={`${styles.tile} ${method === m.key ? styles.is_active : ''}`}
                    aria-pressed={method === m.key}
                    onClick={() => selectMethod(m.key)}
                  >
                    <DemoIcon name={m.icon} size={20} />
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {range && (
              <div className={styles.strength}>
                <div className={styles.strength_head}>
                  <label htmlFor="demo-strength" className={styles.field_label}>{methodLabel} 강도</label>
                  <output className={styles.strength_value} htmlFor="demo-strength">{clamped}</output>
                </div>
                <input
                  id="demo-strength"
                  type="range"
                  className={styles.slider}
                  min={range.min}
                  max={range.max}
                  step={1}
                  value={clamped}
                  style={{ '--fill': `${fillPercent}%` } as React.CSSProperties}
                  onChange={(e) => setStrength(Number(e.target.value))}
                />
                <div className={styles.strength_ends}>
                  <span>약하게</span>
                  <span>강하게</span>
                </div>
              </div>
            )}
          </section>

          {/* 정식 제품 안내 */}
          <section className={`${styles.card} ${styles.locked}`} aria-label="정식 제품 안내">
            <div className={styles.locked_head}>
              <DemoIcon name="lock" size={16} />
              정식 도입 시 이용 가능
            </div>
            <div className={styles.locked_options} aria-hidden="true">
              <div className={styles.locked_faces}>
                {LOCKED_FACES.map((f) => (
                  <span key={f.left} className={styles.locked_face}>
                    <img src="/images/demo/faces.png" alt="" style={{ left: f.left, top: f.top }} />
                  </span>
                ))}
              </div>
              <div className={styles.locked_row}>
                <span>같은 사람 묶기</span>
              </div>
              <div className={styles.locked_row}>
                <span>가림 색상</span>
                <span className={styles.swatches}>
                  <img src="/images/demo/icons/swatches.svg" alt="" />
                </span>
              </div>
              <div className={styles.locked_row}>
                <span>같은 사람 한꺼번에 적용</span>
                <img src="/images/demo/icons/toggle-off.svg" alt="" className={styles.toggle} />
              </div>
              <div className={styles.locked_row}>
                <span>가상 얼굴 변환</span>
                <span className={styles.premium}>프리미엄</span>
              </div>
            </div>
            <Link to="/pub/contact/inquiry" className={styles.btn_locked_inquiry}>
              도입 문의
              <DemoIcon name="chevron-sm" size={16} rotate={-90} />
            </Link>
          </section>

          {/* 결과 및 실행 */}
          <section ref={actionsRef} className={`${styles.card} ${styles.actions}`} aria-label="결과 및 실행">
            <div className={styles.action_buttons}>
              {loading ? (
                <button type="button" className={`${styles.btn} ${styles.btn_secondary}`} disabled>처리 중</button>
              ) : (
                <>
                  <button type="button" className={`${styles.btn} ${styles.btn_primary}`} onClick={showDownloadToast}>
                    <DemoIcon name="download" size={20} />
                    다운로드
                  </button>
                  <button type="button" className={`${styles.btn} ${styles.btn_secondary}`} disabled>다시 처리하기</button>
                </>
              )}
            </div>
            <p className={styles.action_summary}>{summary}</p>
            <p className={styles.action_note}>
              {loading ? '처리가 끝나면 결과를 확인할 수 있습니다.' : '화면을 나가면 결과가 사라집니다.'}
            </p>
          </section>
        </div>

        <div className={styles.right}>
          {/* 영상 카드 · 16:9 */}
          <section className={styles.video_card} aria-label={isImage ? '이미지' : '영상'}>
            <div className={styles.media}>
              {isImage ? (
                <img className={styles.media_img} src={SAMPLE_POSTER} alt="" />
              ) : (
              <video
                ref={videoRef}
                className={styles.media_img}
                src={SAMPLE_VIDEO}
                poster={SAMPLE_POSTER}
                muted
                loop
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                onDurationChange={(e) => setDuration(e.currentTarget.duration)}
                onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
              />
              )}
              {showBlur &&
                RESULT_FACES.map((f) => (
                  <span
                  key={`${f.left}-${f.top}`}
                  className={styles.face}
                  style={{ left: f.left, top: f.top, width: f.width, height: f.height, backdropFilter: f.filter }}
                />
                ))}
              {/* cover로 프레임이 카드보다 커질 수 있어(가운데 기준 잘림) 라벨은 카드 기준으로 둡니다 */}
            </div>
            {showBlur && <span className={`${styles.media_label} ${styles.media_label_card}`}>샘플 결과 예시</span>}
          </section>

          {/* 재생 컨트롤 카드 — 영상 모드에서만 (이미지 모드는 비주얼 영역이 전체를 채움) */}
          {!isImage && (
          <section className={`${styles.card} ${styles.player}`} aria-label="재생 컨트롤">
            <div className={styles.timeline}>
              <span className={styles.time}>{formatTime(current)}</span>
              <div className={styles.track} onClick={onTrackClick} role="presentation">
                <span className={styles.track_bar} />
                <span className={styles.track_fill} style={{ width: `${progress}%` }} />
                <span className={styles.track_head} style={{ left: `${progress}%` }} />
              </div>
              <span className={`${styles.time} ${styles.time_end}`}>{formatTime(duration)}</span>
            </div>
            <div className={styles.controls}>
              <button type="button" className={styles.icon_btn} aria-label="5초 뒤로" onClick={() => seek((videoRef.current?.currentTime ?? 0) - SKIP_SECONDS)}><DemoIcon name="rewind" size={20} /></button>
              <button type="button" className={styles.icon_btn} aria-label="이전 프레임" onClick={() => stepFrame(-1)}><DemoIcon name="step-back" size={20} /></button>
              <button type="button" className={`${styles.icon_btn} ${styles.icon_btn_play}`} aria-label={playing ? '일시정지' : '재생'} onClick={togglePlay}><DemoIcon name={playing ? 'pause-sm' : 'play-sm'} size={20} /></button>
              <button type="button" className={styles.icon_btn} aria-label="다음 프레임" onClick={() => stepFrame(1)}><DemoIcon name="step-fwd" size={20} /></button>
              <button type="button" className={styles.icon_btn} aria-label="5초 앞으로" onClick={() => seek((videoRef.current?.currentTime ?? 0) + SKIP_SECONDS)}><DemoIcon name="forward" size={20} /></button>
            </div>
            <div className={styles.speed_wrap} ref={rateRef}>
              <button
                type="button"
                className={`${styles.speed} ${rateOpen ? styles.is_open : ''}`}
                aria-label={`재생 속도 ${rate}배`}
                aria-haspopup="listbox"
                aria-expanded={rateOpen}
                onClick={() => setRateOpen((v) => !v)}
              >
                {rate}x
                <DemoIcon name="chevron" size={16} className={styles.speed_chevron} />
              </button>
              {rateOpen && (
                <ul className={styles.speed_list} role="listbox" aria-label="재생 속도">
                  {RATES.map((r) => (
                    <li key={r} role="option" aria-selected={r === rate}>
                      <button
                        type="button"
                        className={`${styles.speed_item} ${r === rate ? styles.is_current : ''}`}
                        onClick={() => selectRate(r)}
                      >
                        {r}x
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
          )}
        </div>
      </main>

      {/* 다운로드 시작 알림 팝업 (스크린리더에는 상태 메시지로 알림) */}
      <div ref={toastRegionRef} className={styles.toast_region} role="status" aria-live="polite">
        {toast && (
          <div className={styles.toast} style={{ right: toastPos.right, bottom: toastPos.bottom }}>
            <DemoIcon name="check" size={20} className={styles.toast_icon} />
            <p className={styles.toast_text}>다운로드를 시작했습니다.</p>
          </div>
        )}
      </div>

      {/* 처리 중: 화면 전체 딤 + 안내 카드 (Figma 처리 중 · 화면 전체 딤 / 영상 처리 중 안내) */}
      {loading && (
        <div className={styles.dim}>
          <div className={styles.status_card} role="status" aria-live="polite">
            <div className={styles.upload_done}>
              <DemoIcon name="check" size={16} />
              {isImage ? '이미지 불러오기 완료' : '영상 불러오기 완료'}
            </div>
            <div className={styles.processing}>
              <img src="/images/demo/icons/spinner.svg" alt="" className={styles.spinner} />
              <div className={styles.processing_text}>
                <p className={styles.processing_title}>비식별 처리 중</p>
                <p className={styles.processing_desc}>{isImage ? '이미지 크기에 따라 시간이 걸릴 수 있습니다.' : '영상 길이에 따라 시간이 걸릴 수 있습니다.'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </DemoLayout>
  );
}
