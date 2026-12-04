import { useEffect, useRef, useState } from 'react';
import GuideLayout from '../layouts/GuideLayout';


const HISTORY_DATA: Record<string, { date: string; tag: string; content: string }[]> = {
  '사용자 메인 (Header/Layout/Footer)': [
    { date: '2026.10.06', tag: '[진행중]', content: '페이지 최초 작업' },
    { date: '2026.10.23', tag: '[수정]', content: '피그마 v2 반영 (메인 비주얼 슬라이드 4종·기능별 결과 비교·처리 단계·활용 환경·도입 방식·FAQ·CTA, PC·MO)' },
    { date: '2026.12.04', tag: '[수정]', content: '공통 Header 로그인 전/후 케이스 반영 (로그인 후: 계정 메뉴 트리거 — 아바타·이름·▾, PC 피그마 Header/v2 Auth=Logged in / 모바일은 시안 없어 계정 이름만 임시 표시)' },
    { date: '2026.12.04', tag: '[추가]', content: '공통 Header 다국어 UI 반영 (PC 언어 버튼·목록 패널, MO 닫힌 헤더 국기 버튼·목록 패널, MO 전체 메뉴 언어 줄 / 언어 전환 로직 제외 · Figma v2.4 Language)' },
    { date: '2026.12.04', tag: '[수정]', content: '공통 Header 로그인 문구 영문 \'Log in\' 고정, 버튼 문구 \'문의\'·\'체험\', 버튼 폭 글자 길이 hug(좌우 20, 최소 폭 없음 · 국문 68), MO 하단 버튼 순서(문의 채움 · 체험 테두리)' },
    { date: '2026.12.04', tag: '[수정]', content: '공통 Header 로그인 후 UI 피그마 반영 (PC: 계정 메뉴 트리거 + 패널 260 — 이름·계정 설정 버튼·이메일·Log out / MO: 메뉴 하단 계정 블록) · Log out 시 로그인 전 상태로 복귀(목업)' },
    { date: '2026.12.04', tag: '[수정]', content: '호버 효과 통일 — 흰색 8% 바닥(모서리 8)을 로그인 전 \'Log in\'에도 적용' },
    { date: '2026.12.04', tag: '[추가]', content: '대시보드 메인 케이스 링크 추가 (로그인 전: /pub/main, 로그인 후: /pub/main?auth=in)' },
    { date: '2026.12.04', tag: '[삭제]', content: 'Footer Technology 메뉴에서 AI Segmentation 링크 삭제 (미사용 결정)' },
  ],
  '제품소개': [
    { date: '2026.10.06', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  '핵심가치': [
    { date: '2026.10.06', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  '왜 xPrivacy인가': [
    { date: '2026.10.06', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  '요금제': [
    { date: '2026.10.06', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  '인증 및 특허': [
    { date: '2026.10.06', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  'AI Detection': [
    { date: '2026.10.06', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  'Security': [
    { date: '2026.10.07', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  'Processing Engine': [
    { date: '2026.10.07', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  'Privacy Engine': [
    { date: '2026.10.07', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  'Virtual Face AI': [
    { date: '2026.10.07', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  'Smart Workflow': [
    { date: '2026.10.07', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  '이미지 비식별': [
    { date: '2026.10.07', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  '영상 비식별': [
    { date: '2026.10.07', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  '대량·병렬 처리': [
    { date: '2026.10.07', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  'AI 자동편집': [
    { date: '2026.10.07', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  '부가기능': [
    { date: '2026.10.07', tag: '[진행중]', content: '페이지 최초 작업' },
  ],
  '로그인': [
    { date: '2026.10.07', tag: '[진행중]', content: '로그인 케이스 3종 퍼블리싱 (기본, 에러, 잠김)' },
    { date: '2026.10.23', tag: '[수정]', content: '피그마 v2 반영 (공통 인증 카드·Text Field/v2·Inline Alert/v2 적용, PC·MO)' },
  ],
  '회원가입': [
    { date: '2026.10.07', tag: '[진행중]', content: '회원가입 케이스 2종 퍼블리싱 (기본, 에러)' },
    { date: '2026.10.23', tag: '[수정]', content: '피그마 v2 반영 (정보입력 기본·오류, 도움말·오류 문구 Text Field/v2)' },
  ],
  '패스워드 찾기': [
    { date: '2026.10.07', tag: '[진행중]', content: '패스워드 찾기 케이스 2종 퍼블리싱 (기본, 발송완료)' },
    { date: '2026.10.23', tag: '[수정]', content: '피그마 v2 반영 (입력·발송안내)' },
  ],
  '비밀번호 재설정': [
    { date: '2026.10.07', tag: '[진행중]', content: '비밀번호 재설정 케이스 3종 퍼블리싱 (기본, 변경완료, 링크만료)' },
    { date: '2026.10.23', tag: '[수정]', content: '피그마 v2 반영 (입력·완료·링크만료, 비밀번호 조건 표시)' },
  ],
  '약관동의': [
    { date: '2026.10.07', tag: '[진행중]', content: '회원가입 1단계 약관동의 퍼블리싱' },
    { date: '2026.10.23', tag: '[수정]', content: '피그마 v2 반영 (단계 표시·전체 동의·약관 본문 펼치기)' },
  ],
  '가입완료': [
    { date: '2026.10.07', tag: '[진행중]', content: '회원가입 3단계 가입완료 화면 퍼블리싱' },
    { date: '2026.10.23', tag: '[수정]', content: '피그마 v2 반영 (인증 메일 발송 안내)' },
  ],
  '탈퇴하기': [
    { date: '2026.10.23', tag: '[완료]', content: '초안 작성 (시안 없음 · 로그인·회원가입 UI 컨셉 적용, 케이스: 기본·비밀번호 오류)' },
  ],
  '탈퇴완료': [
    { date: '2026.10.23', tag: '[완료]', content: '초안 작성 (시안 없음 · 비밀번호 재설정 완료 화면 구성 적용)' },
  ],
  'Demo 첫 화면': [
    { date: '2026.10.07', tag: '[진행중]', content: '데모 전용 레이아웃(DemoLayout) 신설 및 파일 드롭존·처리 옵션 사이드바 퍼블리싱 (이전 시안)' },
    { date: '2026.12.04', tag: '[수정]', content: '피그마 xPrivacy Demo v2.5 반영 — 기존 디자인 폐기 후 첫 화면 재작성 (상단 바·샘플 미리보기·내 파일 업로드·샘플로 체험하기·이용 안내, PC / 모바일 시안 없어 세로 쌓기로 임시 대응)' },
    { date: '2026.12.04', tag: '[수정]', content: 'DemoLayout을 바탕·여백 전용으로 재작성하고 기존 DemoHeader(컴포넌트·스타일) 삭제' },
  ],
  'Demo 편집 화면': [
    { date: '2026.12.04', tag: '[추가]', content: '화면 단위 분리 — 편집 화면(/pub/demo/edit) 신규 (피그마 영상 결과 PC·모바일, 대상·방식·강도 선택, 정식 제품 안내, 재생 컨트롤)' },
    { date: '2026.12.04', tag: '[수정]', content: '왼쪽 설정 열 스크롤 처리 — 공간이 부족하면 왼쪽 열만 스크롤, 스크롤 영역 항상 고정 / 카드 영역(360)은 그대로 두고 스크롤바는 오른쪽 바깥에 배치, 트랙은 문서 바탕색' },
    { date: '2026.12.04', tag: '[수정]', content: '왼쪽 설정 열 간격을 창 크기와 무관한 PC 고정 값으로 조정(가장 긴 상태 = 블러 기준, 웹뷰 높이 약 905 이상에서 스크롤 없음) · 공간이 부족하면 스크롤 / 정식 제품 안내 \'도입 문의\' 버튼 위 최소 여백 확보' },
    { date: '2026.12.04', tag: '[수정]', content: '편집 화면 전용 반응형 분기점 적용(1024 → 1100 변경) — 1100 이하는 모바일 구성(세로 한 열), 1101 이상은 PC 2열 (사이트 공통 분기점 768과 별개)' },
    { date: '2026.12.04', tag: '[추가]', content: '로딩 케이스 반영 — 처리 중(?case=loading): 화면 전체 딤 + 영상 처리 중 안내 카드, 처리 중 칩·버튼 / 첫 화면에서 진입하면 처리 중 → 결과로 자동 전환(목업)' },
  ],
  'Brochure': [
    { date: '2026.10.15', tag: '[진행중]', content: '페이지 최초 작업 (Draft 초안 반영)' },
  ],
  '문의': [
    { date: '2026.10.15', tag: '[진행중]', content: '페이지 최초 작업 (Draft 초안 반영)' },
  ],
  'FAQ': [
    { date: '2026.10.15', tag: '[진행중]', content: '페이지 최초 작업 (카테고리별 아코디언 및 반응형 인터랙션 구현)' },
  ],
  'Company': [
    { date: '2026.10.15', tag: '[진행중]', content: '페이지 최초 작업 (Draft 초안 반영)' },
  ],
  'Blog 목록': [
    { date: '2026.10.23', tag: '[완료]', content: '페이지 최초 작업 (최신 글 · 전체 글 카드 · 페이지 이동, PC·MO 피그마 반영)' },
  ],
  'Blog 상세': [
    { date: '2026.10.23', tag: '[완료]', content: '페이지 최초 작업 (케이스 5종: 기업보안 · 방송미디어 · 자율주행 · 데이터활용 · 공공기관, 공통 블록 렌더러)' },
  ],
};

export default function PubIndex() {
  // 상단 현황(전체·대기·진행중·완료·진행률)은 아래 표의 상태 표시(.status todo/ing/done)를 세어 자동 계산합니다.
  // 표에서 상태 배지만 바꾸면 숫자와 진행 막대가 함께 갱신됩니다. (직접 숫자를 적지 않습니다)
  const tableRef = useRef<HTMLTableElement>(null);
  const [counts, setCounts] = useState({ todo: 0, ing: 0, done: 0 });
  useEffect(() => {
    const badges = tableRef.current?.querySelectorAll('.status') ?? [];
    const next = { todo: 0, ing: 0, done: 0 };
    badges.forEach((el) => {
      if (el.classList.contains('done')) next.done += 1;
      else if (el.classList.contains('ing')) next.ing += 1;
      else if (el.classList.contains('todo')) next.todo += 1;
    });
    setCounts(next);
  }, []);
  const total = counts.todo + counts.ing + counts.done;
  const progress = total > 0 ? Math.round((counts.done / total) * 100) : 0;

  const [popupOpen, setPopupOpen] = useState(false);
  const [popupTitle, setPopupTitle] = useState('');

  const openHistoryPopup = (title: string) => {
    setPopupTitle(title);
    setPopupOpen(true);
  };

  const closeHistoryPopup = () => {
    setPopupOpen(false);
  };

  return (
    <GuideLayout>
      <main className="guide-content dashboard_inner">
      <style>{`
        @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');
        
        .pub-index-wrap {
          /* 🎨 브랜드 및 키 컬러 (사이트 디자인 확정 시 이 부분을 수정하세요) */
          --pub-primary: #0f4c81; 
          --pub-secondary: #e2e8f0;

          /* 📐 배경 및 레이아웃 컬러 */
          --pub-bg: #ffffff;       /* 전체 배경색 (요청에 따라 흰색 적용) */
          --pub-surface: #ffffff;  /* 컨텐츠 박스 배경색 */
          --pub-border: #cbd5e1;   /* 표 및 컨텐츠 테두리 색상 */
          --pub-hover: #f1f5f9;    /* 마우스 오버 시 배경색 */

          /* 📝 텍스트 컬러 */
          --pub-text-main: #1e293b; /* 기본 텍스트 색상 */
          --pub-text-sub: #64748b;  /* 보조/설명 텍스트 색상 */

          /* 🟢 상태(Status) 뱃지 컬러 */
          --pub-status-todo: #94a3b8; /* 대기 */
          --pub-status-ing: #f59e0b;  /* 진행중 */
          --pub-status-done: #10b981; /* 완료 */
          
          font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, system-ui, Roboto, 'Helvetica Neue', 'Segoe UI', 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', sans-serif;
          background: var(--pub-bg);
          color: var(--pub-text-main);
          min-height: 100vh;
          margin: 0;
        }
        
        .pub-index-wrap .container {
          width: 100%;
          margin: 0 auto;
        }
        
        .pub-index-wrap header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 20px;
          padding-bottom: 15px;
        }

        .pub-index-wrap .header-title {
          flex: 1;
        }
        
        .pub-index-wrap h1 {
          font-size: 26px;
          margin: 0 0 8px 0;
          color: var(--pub-primary);
          letter-spacing: -0.5px;
        }
        
        .pub-index-wrap p {
          color: var(--pub-text-sub);
          margin: 0;
          font-size: 15px;
        }

        .pub-index-wrap .status-summary {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 6px;
        }

        .pub-index-wrap .progress-bar {
          width: 250px;
          height: 8px;
          background: var(--pub-secondary);
          border-radius: 4px;
          overflow: hidden;
        }

        .pub-index-wrap .progress-fill {
          height: 100%;
          background: var(--pub-primary);
          border-radius: 4px;
        }

        .pub-index-wrap .status-counts {
          display: flex;
          gap: 12px;
          font-size: 13px;
          color: var(--pub-text-sub);
        }

        .pub-index-wrap .status-counts strong {
          color: var(--pub-text-main);
          font-weight: 700;
          margin-left: 4px;
        }

        .pub-index-wrap .status-counts .text-ing { color: var(--pub-status-ing); }
        .pub-index-wrap .status-counts .text-done { color: var(--pub-status-done); }
        .pub-index-wrap .status-counts .text-primary { color: var(--pub-primary); }
        
        .pub-index-wrap .table-wrap {
          background: var(--pub-surface);
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }
        
        .pub-index-wrap table {
          width: 100%;
          table-layout: fixed;
          border-collapse: collapse;
          text-align: left;
        }
        
        .pub-index-wrap th,
        .pub-index-wrap td {
          padding: 12px;
          border-bottom: 1px solid var(--pub-secondary);
          font-size: 14px;
          word-break: break-all;
        }
        
        .pub-index-wrap th {
          background: var(--pub-primary);
          color: white;
          font-weight: 600;
          white-space: nowrap;
        }
        
        .pub-index-wrap tr:last-child td {
          border-bottom: none;
        }
        
        .pub-index-wrap tr:not(.category):hover td {
          background: var(--pub-hover);
        }
        
        .pub-index-wrap .category td {
          background: #eef2f6;
          font-weight: 700;
          color: var(--pub-primary);
          font-size: 15px;
          border-bottom: 2px solid var(--pub-border);
        }
        
        .pub-index-wrap .status {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
          background: var(--pub-status-todo);
          color: white;
          text-align: center;
          min-width: 40px;
        }
        
        .pub-index-wrap .status.ing {
          background: var(--pub-status-ing);
        }
        
        .pub-index-wrap .status.done {
          background: var(--pub-status-done);
        }
        
        .pub-index-wrap a {
          color: #2563eb;
          text-decoration: none;
          font-weight: 500;
        }
        
        .pub-index-wrap a:hover {
          text-decoration: underline;
        }
        
        .pub-index-wrap .btn-history {
          padding: 4px 8px;
          font-size: 12px;
          background: var(--pub-surface);
          border: 1px solid var(--pub-border);
          border-radius: 4px;
          cursor: pointer;
          color: var(--pub-text-main);
          margin-top: 4px;
        }
        
        .pub-index-wrap .btn-history:hover {
          background: var(--pub-hover);
        }

        /* 팝업 오버레이 */
        .pub-index-wrap .popup-overlay {
          display: none;
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          z-index: 1000;
          align-items: center;
          justify-content: center;
        }

        .pub-index-wrap .popup-overlay.active {
          display: flex;
        }

        .pub-index-wrap .popup-content {
          background: var(--pub-surface);
          width: 90%;
          max-width: 750px;
          border-radius: 12px;
          padding: 30px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
          position: relative;
          max-height: 85vh;
          display: flex;
          flex-direction: column;
        }

        .pub-index-wrap .popup-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 1px solid var(--pub-secondary);
        }

        .pub-index-wrap .popup-header h2 {
          margin: 0;
          font-size: 18px;
          color: var(--pub-primary);
        }

        .pub-index-wrap .btn-close {
          background: none;
          border: none;
          font-size: 24px;
          line-height: 1;
          cursor: pointer;
          color: var(--pub-text-sub);
        }
      `}</style>

      <div className="pub-index-wrap">
        <div className="container">
          <header>
            <div className="header-title">
              <h1>월드버텍 xPrivacy 퍼블리싱 산출물 리스트</h1>
              <p>UI/UX 및 퍼블리싱 작업 산출물을 관리하는 페이지입니다.</p>
            </div>

            <div className="status-summary">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }}></div>
              </div>
              <div className="status-counts">
                <span>전체 <strong>{total}</strong></span>
                <span>대기 <strong>{counts.todo}</strong></span>
                <span>진행중 <strong className="text-ing">{counts.ing}</strong></span>
                <span>완료 <strong className="text-done">{counts.done}</strong></span>
                <span>진행률 <strong className="text-primary">{progress}%</strong></span>
              </div>
            </div>
          </header>

          <div className="table-wrap">
            <table ref={tableRef}>
              <colgroup>
                <col width="60px" />
                <col width="35%" />
                <col width="auto" />
                <col width="100px" />
                <col width="100px" />
                <col width="120px" />
                <col width="100px" />
              </colgroup>
              <thead>
                <tr>
                  <th>No</th>
                  <th>화면명</th>
                  <th>라우트 경로 (Link)</th>
                  <th>담당자</th>
                  <th>상태</th>
                  <th>최종날짜</th>
                  <th>비고</th>
                </tr>
              </thead>
              <tbody>
                <tr className="category">
                  <td colSpan={7}>▶ 메인/공통</td>
                </tr>
                <tr>
                  <td>1</td>
                  <td>사용자 메인 (Header/Layout/Footer)</td>
                  <td>
                    <div>
                      <a href="/pub/main" target="_blank" rel="noreferrer">/pub/main</a>
                    </div>
                    {/* 2026.12.04 추가: 공통 Header 로그인 전/후 케이스 */}
                    <div style={{ marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      <a href="/pub/main" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>로그인 전</a>
                      <a href="/pub/main?auth=in" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>로그인 후</a>
                    </div>
                  </td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.12.04</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('사용자 메인 (Header/Layout/Footer)')}>수정내역</button>
                  </td>
                </tr>
                <tr className="category">
                  <td colSpan={7}>▶ Product</td>
                </tr>
                <tr>
                  <td>2</td>
                  <td>제품소개</td>
                  <td><a href="/pub/product/intro" target="_blank" rel="noreferrer">/pub/product/intro</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('제품소개')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>3</td>
                  <td>핵심가치</td>
                  <td><a href="/pub/product/core-values" target="_blank" rel="noreferrer">/pub/product/core-values</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('핵심가치')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>4</td>
                  <td>왜 xPrivacy인가</td>
                  <td><a href="/pub/product/why" target="_blank" rel="noreferrer">/pub/product/why</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('왜 xPrivacy인가')}>수정내역</button>
                  </td>
                </tr>

                <tr>
                  <td>5</td>
                  <td>요금제</td>
                  <td><a href="/pub/product/pricing" target="_blank" rel="noreferrer">/pub/product/pricing</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('요금제')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>6</td>
                  <td>인증 및 특허</td>
                  <td><a href="/pub/product/certification" target="_blank" rel="noreferrer">/pub/product/certification</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('인증 및 특허')}>수정내역</button>
                  </td>
                </tr>
                <tr className="category">
                  <td colSpan={7}>▶ Technology</td>
                </tr>
                <tr>
                  <td>7</td>
                  <td>AI Detection</td>
                  <td><a href="/pub/technology/ai-detection" target="_blank" rel="noreferrer">/pub/technology/ai-detection</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('AI Detection')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>8</td>
                  <td>Security</td>
                  <td><a href="/pub/technology/security" target="_blank" rel="noreferrer">/pub/technology/security</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('Security')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>9</td>
                  <td>Processing Engine</td>
                  <td><a href="/pub/technology/processing-engine" target="_blank" rel="noreferrer">/pub/technology/processing-engine</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('Processing Engine')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>10</td>
                  <td>Privacy Engine</td>
                  <td><a href="/pub/technology/privacy-engine" target="_blank" rel="noreferrer">/pub/technology/privacy-engine</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('Privacy Engine')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>11</td>
                  <td>Virtual Face AI</td>
                  <td><a href="/pub/technology/virtual-face-ai" target="_blank" rel="noreferrer">/pub/technology/virtual-face-ai</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('Virtual Face AI')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>12</td>
                  <td>Smart Workflow</td>
                  <td><a href="/pub/technology/smart-workflow" target="_blank" rel="noreferrer">/pub/technology/smart-workflow</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('Smart Workflow')}>수정내역</button>
                  </td>
                </tr>

                <tr className="category">
                  <td colSpan={7}>▶ Features</td>
                </tr>
                <tr>
                  <td>13</td>
                  <td>이미지 비식별</td>
                  <td><a href="/pub/features/image-deid" target="_blank" rel="noreferrer">/pub/features/image-deid</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('이미지 비식별')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>14</td>
                  <td>영상 비식별</td>
                  <td><a href="/pub/features/video-deid" target="_blank" rel="noreferrer">/pub/features/video-deid</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('영상 비식별')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>15</td>
                  <td>대량·병렬 처리</td>
                  <td><a href="/pub/features/batch-processing" target="_blank" rel="noreferrer">/pub/features/batch-processing</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('대량·병렬 처리')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>16</td>
                  <td>AI 자동편집</td>
                  <td><a href="/pub/features/ai-auto-editing" target="_blank" rel="noreferrer">/pub/features/ai-auto-editing</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('AI 자동편집')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>17</td>
                  <td>부가기능</td>
                  <td><a href="/pub/features/rest-api" target="_blank" rel="noreferrer">/pub/features/rest-api</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('부가기능')}>수정내역</button>
                  </td>
                </tr>
                <tr className="category">
                  <td colSpan={7}>▶ Solutions</td>
                </tr>
                <tr>
                  <td>18</td>
                  <td>
                    <div>Solutions (원페이지)</div>
                    <div style={{ fontSize: '12px', color: 'var(--pub-text-sub)', marginTop: '2px' }}>
                      CCTV / 공공기관 / 방송 / 미디어 / AI Data / Smart City / 금융 / 제조 / 의료
                    </div>
                  </td>
                  <td><a href="/pub/solutions" target="_blank" rel="noreferrer">/pub/solutions</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.11.17</td>
                  <td>-</td>
                </tr>
                <tr className="category">
                  <td colSpan={7}>▶ Demo</td>
                </tr>
                <tr>
                  <td>19</td>
                  <td>Demo 첫 화면</td>
                  <td>
                    <div>
                      <a href="/pub/demo/demo" target="_blank" rel="noreferrer">/pub/demo/demo</a>
                    </div>
                    <div style={{ marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      <a href="/pub/demo/demo" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>로그인 전</a>
                      <a href="/pub/demo/demo?auth=in" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>로그인 후</a>
                    </div>
                  </td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.12.04</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('Demo 첫 화면')}>수정내역</button>
                  </td>
                </tr>
                {/* 2026.12.04 추가: 화면 단위 — 편집 화면(케이스: 결과 / 처리 중 로딩) */}
                <tr>
                  <td>20</td>
                  <td>Demo 편집 화면</td>
                  <td>
                    <div>
                      <a href="/pub/demo/edit" target="_blank" rel="noreferrer">/pub/demo/edit</a>
                    </div>
                    <div style={{ marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      <a href="/pub/demo/edit?case=result" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>결과</a>
                      <a href="/pub/demo/edit?case=loading" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>처리 중 (로딩)</a>
                      <a href="/pub/demo/edit?case=result&auth=in" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>로그인 후</a>
                    </div>
                  </td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.12.04</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('Demo 편집 화면')}>수정내역</button>
                  </td>
                </tr>
                {/* 나중에 필요 시 사용하기 위해 임시 숨김 처리
                <tr>
                  <td>21</td>
                  <td>이미지 체험</td>
                  <td><a href="/pub/demo/image" target="_blank" rel="noreferrer">/pub/demo/image</a></td>
                  <td>조찬기</td>
                  <td><span className="status todo">대기</span></td>
                  <td>-</td>
                  <td>-</td>
                </tr>
                <tr>
                  <td>22</td>
                  <td>영상 체험</td>
                  <td><a href="/pub/demo/video" target="_blank" rel="noreferrer">/pub/demo/video</a></td>
                  <td>조찬기</td>
                  <td><span className="status todo">대기</span></td>
                  <td>-</td>
                  <td>-</td>
                </tr>
                */}

                <tr className="category">
                  <td colSpan={7}>▶ Contact</td>
                </tr>
                <tr>
                  <td>23</td>
                  <td>Brochure</td>
                  <td><a href="/pub/contact/brochure" target="_blank" rel="noreferrer">/pub/contact/brochure</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.11.11</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('Brochure')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>24</td>
                  <td>문의</td>
                  <td>
                    <div>
                      <a href="/pub/contact/inquiry" target="_blank" rel="noreferrer">/pub/contact/inquiry</a>
                    </div>
                    <div style={{ marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      <a href="/pub/contact/inquiry?alert=done" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>접수 완료</a>
                      <a href="/pub/contact/inquiry?alert=required" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>필수 입력</a>
                      <a href="/pub/contact/inquiry?alert=email" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>이메일 형식</a>
                      <a href="/pub/contact/inquiry?alert=agree" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>동의 필요</a>
                      <a href="/pub/contact/inquiry?alert=error" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>접수 실패</a>
                    </div>
                  </td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('문의')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>25</td>
                  <td>FAQ</td>
                  <td><a href="/pub/contact/faq" target="_blank" rel="noreferrer">/pub/contact/faq</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.22</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('FAQ')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>26</td>
                  <td>Company</td>
                  <td><a href="/pub/contact/company" target="_blank" rel="noreferrer">/pub/contact/company</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.11.11</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('Company')}>수정내역</button>
                  </td>
                </tr>
                <tr className="category">
                  <td colSpan={7}>▶ Blog</td>
                </tr>
                <tr>
                  <td>27</td>
                  <td>Blog 목록</td>
                  <td><a href="/pub/blog" target="_blank" rel="noreferrer">/pub/blog</a></td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.23</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('Blog 목록')}>수정내역</button>
                  </td>
                </tr>
                <tr>
                  <td>28</td>
                  <td>Blog 상세</td>
                  <td>
                    <div>
                      <a href="/pub/blog/detail" target="_blank" rel="noreferrer">/pub/blog/detail</a>
                    </div>
                    <div style={{ marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      <a href="/pub/blog/detail?case=security" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>기업보안</a>
                      <a href="/pub/blog/detail?case=media" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>방송미디어</a>
                      <a href="/pub/blog/detail?case=driving" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>자율주행</a>
                      <a href="/pub/blog/detail?case=data" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>데이터활용</a>
                      <a href="/pub/blog/detail?case=cctv" target="_blank" rel="noreferrer" style={{ fontSize: '11px', padding: '2px 6px', background: 'var(--pub-surface)', border: '1px solid var(--pub-border)', borderRadius: '3px' }}>공공기관</a>
                    </div>
                  </td>
                  <td>조찬기</td>
                  <td><span className="status done">완료</span></td>
                  <td>2026.10.23</td>
                  <td>
                    <button type="button" className="btn-history" onClick={() => openHistoryPopup('Blog 상세')}>수정내역</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 수정내역 팝업 */}
          <div className={`popup-overlay ${popupOpen ? 'active' : ''}`}>
            <div className="popup-content">
              <div className="popup-header">
                <h2>{popupTitle} 수정내역</h2>
                <button type="button" className="btn-close" onClick={closeHistoryPopup}>&times;</button>
              </div>
              <div className="popup-body">
                {HISTORY_DATA[popupTitle]?.length ? (
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    {HISTORY_DATA[popupTitle].map((item) => (
                      <li key={`${item.date}-${item.tag}-${item.content}`} style={{ padding: '12px 0', borderBottom: '1px dashed var(--pub-border)', fontSize: '14px' }}>
                        <span style={{ fontSize: '12px', color: 'var(--pub-text-sub)', marginBottom: '4px', display: 'block' }}>{item.date}</span>
                        <span style={{ fontWeight: 600, color: 'var(--pub-status-done)', marginRight: '6px' }}>{item.tag}</span>
                        {item.content}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--pub-text-sub)', fontSize: '14px' }}>
                    등록된 작업 내역이 없습니다.
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
          </main>
    </GuideLayout>
  );
}
