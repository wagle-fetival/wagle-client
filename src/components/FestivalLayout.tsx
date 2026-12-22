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
function FestivalLayout({ festival, sidebar, children }: FestivalLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-wagle-paper text-wagle-brown">
      <Header active={festival} />

      <div className="flex flex-1">
        {sidebar}

        {/* min-w-0: 내용이 길어도 화면 밖으로 넘치지 않게 함 */}
        <main className="mx-auto w-full max-w-[1200px] min-w-0 flex-1 px-[5%] pb-28 lg:px-14">
          {children}
        </main>
      </div>

      <BottomNav active={festival} />
    </div>
  )
}

export default FestivalLayout
