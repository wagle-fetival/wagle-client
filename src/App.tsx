// BrowserRouter: 주소(URL)가 바뀌는 걸 감지하는 가장 바깥 틀
// Routes: 지금 주소에 맞는 Route 하나만 골라서 보여주는 상자
// Route: "이 주소면 이 페이지를 보여줘"라는 규칙 한 줄
// Navigate: 다른 주소로 자동으로 이동시키는 컴포넌트
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import LoginPage from './pages/LoginPage'
import MainPage from './pages/MainPage'
import PerformancesPage from './pages/PerformancesPage'
import SignupPage from './pages/SignupPage'
import EventBoothPage from './pages/festival/EventBoothPage'
import PerformanceApplyPage from './pages/festival/PerformanceApplyPage'
import PerformanceEditPage from './pages/festival/PerformanceEditPage'
import BoothPosterPage from './pages/festival/BoothPosterPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 메인 페이지 */}
        <Route path="/" element={<MainPage />} />

        {/* 동백제 공연정보 페이지 */}
        <Route path="/performances" element={<PerformancesPage />} />

        {/* 로그인, 회원가입 페이지 */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/festival/booth" element={<EventBoothPage />} />
        <Route path="/festival/apply" element={<PerformanceApplyPage />} />
        <Route path="/festival/edit" element={<PerformanceEditPage />} />
        <Route path="/festival/poster" element={<BoothPosterPage />} />

        {/* 그 외 주소는 메인으로 이동 (replace: 잘못된 주소를 방문 기록에 남기지 않음) */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
