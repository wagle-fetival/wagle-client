// BrowserRouter: 주소(URL)가 바뀌는 걸 감지하는 가장 바깥 틀
// Routes: 지금 주소에 맞는 Route 하나만 골라서 보여주는 상자
// Route: "이 주소면 이 페이지를 보여줘"라는 규칙 한 줄
// Navigate: 다른 주소로 자동으로 이동시키는 컴포넌트
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import AdminPage from './pages/AdminPage'
import AdminRecordsPage from './pages/AdminRecordsPage'
import DongbaekBoothFormPage from './pages/DongbaekBoothFormPage'
import DongbaekBoothsPage from './pages/DongbaekBoothsPage'
import DongbaekPage from './pages/DongbaekPage'
import LoginPage from './pages/LoginPage'
import MainPage from './pages/MainPage'
import MyPage from './pages/MyPage'
import OAuthCallbackPage from './pages/OAuthCallbackPage'
import PerformancesPage from './pages/PerformancesPage'
import PerformanceApplyPage from './pages/PerformanceApplyPage'
import EventBoothPage from './pages/festival/EventBoothPage'
import PerformanceEditPage from './pages/festival/PerformanceEditPage'
import BoothPosterPage from './pages/festival/BoothPosterPage'
import DongbaekChatPage from './pages/DongbaekChatPage'
import FestivalPeriodGuard from './components/FestivalPeriodGuard'
import SportsBracketPage from './pages/SportsBracketPage'
import SportsChatPage from './pages/SportsChatPage'
import SportsHomePage from './pages/SportsHomePage'
import SportsPerformanceFormPage from './pages/SportsPerformanceFormPage'
import SportsPerformancesPage from './pages/SportsPerformancesPage'
import SportsPage from './pages/SportsPage'
import IdeaFestivalPage from './pages/IdeaFestivalPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 메인 페이지 */}
        <Route path="/" element={<MainPage />} />
        <Route path="/idea/:page" element={<IdeaFestivalPage />} />

        {/* 동백제 메인 페이지 (예전 ?grade=1 링크는 부스 보기로 보냄) */}
        <Route
          path="/dongbaek"
          element={
            <FestivalPeriodGuard festivalName="동백제">
              <DongbaekPage />
            </FestivalPeriodGuard>
          }
        />
        {/* 동백제 부스 보기 (?grade=1 처럼 학년을 고를 수 있음) */}
        <Route
          path="/dongbaek/booths"
          element={
            <FestivalPeriodGuard festivalName="동백제">
              <DongbaekBoothsPage />
            </FestivalPeriodGuard>
          }
        />
        {/* 동백제 부스 등록 (로그인 필요) */}
        <Route
          path="/dongbaek/booths/new"
          element={
            <FestivalPeriodGuard festivalName="동백제">
              <DongbaekBoothFormPage />
            </FestivalPeriodGuard>
          }
        />
        <Route
          path="/dongbaek/event-booth"
          element={
            <FestivalPeriodGuard festivalName="동백제">
              <EventBoothPage />
            </FestivalPeriodGuard>
          }
        />
        <Route
          path="/dongbaek/chat"
          element={
            <FestivalPeriodGuard festivalName="동백제">
              <DongbaekChatPage />
            </FestivalPeriodGuard>
          }
        />

        {/* 동백제 공연정보 페이지 */}
        <Route path="/performances" element={<PerformancesPage />} />
        <Route path="/performance-apply" element={<PerformanceApplyPage />} />

        {/* 체육대회 축제 홈 (종목별 결과 + 대진표·공연 팀 바로 가기) */}
        <Route path="/sports" element={<SportsHomePage />} />
        {/* 체육대회 대진표 페이지 (?sport=basketball 처럼 종목을 고를 수 있음) */}
        <Route path="/sports/bracket" element={<SportsBracketPage />} />
        {/* 체육대회 명예의 전당 (종목별 1등 팀) */}
        <Route path="/sports/hall-of-fame" element={<SportsPage />} />
        {/* 체육대회 공연 팀, 공연 등록 (등록은 로그인 필요) */}
        <Route path="/sports/performances" element={<SportsPerformancesPage />} />
        <Route path="/sports/performances/new" element={<SportsPerformanceFormPage />} />
        {/* 체육대회 응원 톡 (보내기는 로그인 필요, 보기는 누구나) */}
        <Route path="/sports/chat" element={<SportsChatPage />} />

        {/* 로그인 페이지 (DataGSM 로그인만 있음, 회원가입은 없음) */}
        <Route path="/login" element={<LoginPage />} />
        {/* DataGSM 로그인 후 돌아오는 페이지 (백엔드에 등록된 주소라 바꾸면 안 됨) */}
        <Route path="/oauth/callback" element={<OAuthCallbackPage />} />
        {/* 내 정보 페이지 (로그인 안 됐으면 /login으로 보냄) */}
        <Route path="/mypage" element={<MyPage />} />

        {/* 관리자 페이지 (로그인 안 했으면 /login, 관리자가 아니면 /로 보냄 → AdminLayout) */}
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/records" element={<AdminRecordsPage />} />

        {/* 팀원(#13)이 만든 이벤트 부스, 공연 수정, 부스 포스터 페이지 */}
        <Route path="/festival/booth" element={<EventBoothPage />} />
        <Route path="/festival/edit" element={<PerformanceEditPage />} />
        <Route path="/festival/poster" element={<BoothPosterPage />} />

        {/* 그 외 주소는 메인으로 이동 (replace: 잘못된 주소를 방문 기록에 남기지 않음) */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
