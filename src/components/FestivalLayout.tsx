import type { ReactNode } from 'react'

import type { Page } from '../types/page'
import BottomNav from './BottomNav'
import Header from './Header'

type FestivalLayoutProps = {
  festival: Extract<Page, 'dongbaek' | 'sports'> // 헤더에서 칠할 축제 메뉴
  sidebar: ReactNode // 왼쪽 메뉴 (동백제는 FestivalSidebar, 체육대회는 SportsSidebar)
  children: ReactNode // 본문 내용 (배너, 카드 등)
}

// 축제 페이지 공통 틀: 헤더 + 왼쪽 메뉴 + 본문 + 모바일 하단 메뉴
// 글자색(text-wagle-brown)은 아직 예전 디자인인 공연정보·체육대회 본문을 위해 그대로 둠
function FestivalLayout({ festival, sidebar, children }: FestivalLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-wagle-brown">
      <Header active={festival} />

      {/* 넓은 화면: 왼쪽 메뉴 + 본문 / 좁은 화면: 위 가로 메뉴 + 본문 */}
      <div className="flex flex-1 flex-col lg:flex-row">
        {sidebar}

        {/* min-w-0: 내용이 길어도 화면 밖으로 넘치지 않게 함 */}
        <main className="mx-auto w-full max-w-[1200px] min-w-0 flex-1 px-[5%] pb-28 lg:px-12 lg:pt-10 lg:pb-10">
          {children}
        </main>
      </div>

      <BottomNav active={festival} />
    </div>
  )
}

export default FestivalLayout
