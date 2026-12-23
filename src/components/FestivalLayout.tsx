import type { ReactNode } from 'react'

import BottomNav from './BottomNav'
import FestivalSidebar, { type SidebarItem } from './FestivalSidebar'
import Header from './Header'

type FestivalLayoutProps = {
  active: SidebarItem // 사이드바에서 선택할 메뉴
  children: ReactNode // 본문 내용 (배너, 카드 등)
}

// 동백제 페이지 공통 틀: 헤더 + 왼쪽 메뉴 + 본문 + 모바일 하단 메뉴
function FestivalLayout({ active, children }: FestivalLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-wagle-paper text-wagle-brown">
      <Header active="dongbaek" />

      <div className="flex flex-1">
        <FestivalSidebar active={active} />

        {/* min-w-0: 내용이 길어도 화면 밖으로 넘치지 않게 함 */}
        <main className="mx-auto w-full max-w-[1200px] min-w-0 flex-1 px-[5%] pb-28 lg:px-14">
          {children}
        </main>
      </div>

      <BottomNav active="dongbaek" />
    </div>
  )
}

export default FestivalLayout
