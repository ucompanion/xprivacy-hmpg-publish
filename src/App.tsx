import { Suspense } from 'react'
import { useRoutes } from 'react-router-dom'
import routes from '~react-pages'
import ScrollToTop from './ScrollToTop'
import { Seo } from './seo/Seo'

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ScrollToTop />
      {/* 2026.12.04 추가: SEO 적용 — 화면 이동 시 title·meta·canonical 갱신 */}
      <Seo />
      {useRoutes(routes)}
    </Suspense>
  )
}

export default App
