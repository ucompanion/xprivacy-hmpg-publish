import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import DemoLayout from '../layouts/DemoLayout';
import { DemoAccount } from '../../../components/domain/Demo/DemoAccount';
import { DemoLogo } from '../../../components/domain/Demo/DemoLogo';
import { DemoIcon } from '../../../components/domain/Demo/DemoIcon';
import { ENTRY_FACES } from '../../../components/domain/Demo/demoFaces';
import styles from './demo.module.scss';

/** 샘플로 체험하기 목록 (Figma Sample Item) */
const SAMPLES: { name: string; meta: string; thumb: string; kind: 'image' | 'video' }[] = [
  { name: '거리 인터뷰', meta: '동영상 · 얼굴·신체', thumb: '/images/demo/interview.png', kind: 'video' },
  { name: '제조라인 현장', meta: '이미지 · 얼굴·신체', thumb: '/images/demo/sample-factory.png', kind: 'image' },
  { name: '아파트 단지 도로', meta: '이미지 · 번호판', thumb: '/images/demo/sample-road.png', kind: 'image' },
  { name: '카페 테라스', meta: '동영상 · 얼굴·신체', thumb: '/images/demo/sample-cafe.png', kind: 'video' },
];

const formatTime = (sec: number) => {
  const t = Number.isFinite(sec) ? Math.max(0, Math.floor(sec)) : 0;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/** 체험 모드별 문구·허용 형식 (GNB Demo > 이미지 체험 / 영상 체험이 ?mode=image | video 로 진입) */
// 체험 모드(?mode=image|video)별 샘플·업로드 형식·문구
const MODE_TEXT = {
  video: {
    desc: '샘플을 선택하거나 영상을 올려 비식별화 결과를 확인해 보세요.',
    formats: 'MP4, MOV, AVI · 1개 · 최대 50MB',
    accept: '.mp4,.mov,.avi',
    caption: '거리 인터뷰 · 동영상 · 얼굴 블러',
  },
  image: {
    desc: '샘플을 선택하거나 사진을 올려 비식별화 결과를 확인해 보세요.',
    formats: 'JPG, PNG, GIF · 1개 · 최대 50MB',
    accept: '.jpg,.jpeg,.png,.gif',
    caption: '거리 인터뷰 · 이미지 · 얼굴 블러',
  },
} as const;

/** 이용 안내 문구 (Figma 이용 안내 · 숨김 처리된 '지원 형식' 줄은 제외) */
const NOTICES = [
  '파일은 한 번에 1개씩 처리됩니다.',
  '하루 10회까지 체험할 수 있습니다.',
  '결과 미리보기는 로그인 없이 이용할 수 있으며, 다운로드는 로그인 후 가능합니다.',
  '처리 결과는 이 화면에서만 확인할 수 있습니다. 화면을 나가면 결과가 사라집니다.',
];

/**
 * Demo · 첫 화면 (Figma 01 · 첫 화면 4981:10442)
 * 샘플을 고르거나 내 파일을 올리면 편집 화면(/pub/demo/edit)의 '처리 중' 상태로 이동합니다.
 * ※ 퍼블리싱 목업이라 실제 업로드·처리는 없고, 처리 중 → 결과 전환만 시뮬레이션합니다.
 */
export default function PubDemoDemo() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  /** 체험 모드: 기본은 영상 */
  const mode = searchParams.get('mode') === 'image' ? 'image' : 'video';
  const text = MODE_TEXT[mode];
  const samples = SAMPLES.filter((s) => s.kind === mode);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // 샘플 미리보기 영상: 재생 버튼은 편집 화면으로 이동하지 않고 이 자리에서 재생만 합니다
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  // 영상이 캐시로 먼저 준비돼 이벤트를 놓쳐도 길이를 읽어 옵니다
  useEffect(() => {
    const v = videoRef.current;
    if (v && v.readyState >= 1) setDuration(v.duration);
  }, [mode]);
  // 재생 버튼은 편집 화면으로 이동하지 않고 제자리에서 재생/일시정지
  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  /** 편집 화면으로 이동 — auto=1: 처리 중 화면이 잠시 뒤 결과로 바뀜 */
  const goEdit = (fileName?: string) => {
    const params = new URLSearchParams({ mode, case: 'loading', auto: '1' });
    if (fileName) params.set('name', fileName);
    void navigate(`/pub/demo/edit?${params.toString()}`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) goEdit(file.name);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) goEdit(file.name);
  };

  return (
    <DemoLayout>
      {/* SVC/Top Bar — PC: 로고(카드 없음) + 제목·도입 문의·로그인 카드 / MO: 로고 + 도입 문의·로그인 */}
      <header className={styles.top}>
        <DemoLogo className={styles.top_logo} />
        <div className={styles.top_bar}>
          <p className={styles.top_title}>xPrivacy Demo</p>
          <div className={styles.top_actions}>
            <Link to="/pub/contact/inquiry" className={styles.btn_inquiry}>도입 문의</Link>
            <DemoAccount />
          </div>
        </div>
        <div className={styles.top_mo}>
          <Link to="/pub/contact/inquiry" className={styles.mo_inquiry}>도입 문의</Link>
          <div className={styles.mo_login}>
            <DemoAccount variant="mo" />
          </div>
        </div>
      </header>

      <main className={styles.content}>
        {/* Hero */}
        <div className={styles.hero}>
          <h1 className={styles.hero_title}>내 파일로 비식별화를 직접 확인해 보세요</h1>
          <p className={styles.hero_desc}>{text.desc}</p>
        </div>

        <div className={styles.row}>
          {/* 샘플 미리보기 */}
          <section className={styles.preview_card} aria-label="샘플 미리보기">
            <div className={styles.media}>
              {mode === 'video' ? (
                <video
                  ref={videoRef}
                  className={styles.media_img}
                  src="/images/demo/interview.mp4"
                  poster="/images/demo/interview.png"
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                  onDurationChange={(e) => setDuration(e.currentTarget.duration)}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onClick={togglePlay}
                />
              ) : (
                <img src="/images/demo/interview.png" alt="" className={styles.media_img} />
              )}
              {ENTRY_FACES.map((f) => (
                <span
                  key={`${f.left}-${f.top}`}
                  className={styles.face}
                  style={{ left: f.left, top: f.top, width: f.width, height: f.height, backdropFilter: f.filter }}
                />
              ))}
              <span className={styles.media_label}>샘플 예시 화면</span>
              {mode === 'video' && (
                <>
                  {!playing && (
                    <button
                      type="button"
                      className={styles.play}
                      aria-label="샘플 영상 재생"
                      onClick={togglePlay}
                    >
                      <DemoIcon name="play" size={28} />
                    </button>
                  )}
                  <span className={styles.duration}>{formatTime(duration)}</span>
                </>
              )}
            </div>
            <p className={styles.preview_caption}>{text.caption}</p>
          </section>

          <div className={styles.side}>
            {/* 내 파일 업로드 */}
            <section
              className={styles.upload_card}
              aria-label="내 파일 업로드"
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
            >
              <div className={styles.upload_info}>
                <span className={styles.upload_icon}>
                  <DemoIcon name="upload" size={24} />
                </span>
                <div className={styles.upload_text}>
                  <p className={styles.upload_title}>내 파일로 체험하기</p>
                  <p className={styles.upload_caption}>파일을 이 영역에 끌어다 놓으세요.</p>
                  <p className={styles.upload_caption}>{text.formats}</p>
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                className={styles.hidden_input}
                accept={text.accept}
                onChange={handleFileChange}
              />
              <button type="button" className={styles.btn_upload} onClick={() => fileInputRef.current?.click()}>
                <DemoIcon name="upload-btn" size={20} />
                내 파일 선택
              </button>
            </section>

            {/* 샘플로 체험하기 */}
            <section className={styles.sample_card} aria-label="샘플로 체험하기">
              <h2 className={styles.sample_title}>샘플로 체험하기</h2>
              <ul className={styles.sample_list}>
                {samples.map((s) => (
                  <li key={s.name}>
                    <button type="button" className={styles.sample_item} onClick={() => goEdit()}>
                      <img src={s.thumb} alt="" className={styles.sample_thumb} />
                      <span className={styles.sample_text}>
                        <span className={styles.sample_name}>{s.name}</span>
                        <span className={styles.sample_meta}>{s.meta}</span>
                      </span>
                      <DemoIcon name="chevron" size={20} rotate={-90} className={styles.sample_arrow} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {/* 이용 안내 */}
        <section className={styles.notice} aria-label="이용 안내">
          <h2 className={styles.notice_title}>이용 안내</h2>
          <ul className={styles.notice_list}>
            {NOTICES.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
      </main>
    </DemoLayout>
  );
}
