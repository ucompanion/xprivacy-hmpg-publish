import { Link } from 'react-router-dom';
import FrontLayout from './pub/layouts/FrontLayout';
import '../components/core/Button/Button.scss';
import styles from './not-found.module.scss';

/**
 * 404 안내 페이지 (2026.12.04 추가) — 등록되지 않은 모든 주소가 여기로 옵니다.
 * 배포 시에는 빌드 때 만든 404.html 이 같은 화면을 404 응답 코드로 내려줍니다 (vercel.json 참고).
 */
export default function NotFound() {
  return (
    <FrontLayout>
      <section className={styles.wrap}>
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>페이지를 찾을 수 없습니다</h1>
        <p className={styles.desc}>
          주소가 변경되었거나 삭제된 페이지일 수 있습니다.
          <br />
          입력하신 주소를 다시 확인해 주세요.
        </p>
        <Link to="/pub/main" className="core-btn variant-solid color-primary size-lg">
          메인으로 이동
        </Link>
      </section>
    </FrontLayout>
  );
}
