import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './assets/scss/global.scss'
import App from './App.tsx'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// 2026.12.04 추가: SEO 적용 — 사전 렌더링 HTML 이어받기(hydrate)
// 사전 렌더링된 HTML이 들어 있으면 이어받고(hydrate), 없으면(개발 서버 · 가이드 화면) 새로 그립니다
if (root.firstElementChild) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
