import { Link } from 'react-router-dom'

import type { SportKey } from '../types/sports'
import { SPORTS } from '../utils/sports'
import { ACTIVE_STYLE } from './SidebarMenu'

type SportTabsProps = {
  active: SportKey // 지금 보고 있는 종목 (갈색 둥근 박스로 표시)
}

// 대진표 위 종목 탭: 누르면 주소가 /sports?sport=... 로 바뀜 (새로고침해도 유지)
function SportTabs({ active }: SportTabsProps) {
  return (
    <nav aria-label="종목 선택" className="flex gap-2">
      {SPORTS.map((sport) => {
        const isActive = sport.key === active
        return (
          <Link
            key={sport.key}
            to={`/sports?sport=${sport.key}`}
            // aria-current: 화면을 읽어주는 프로그램에 "지금 이 종목"이라고 알려줌
            aria-current={isActive ? 'page' : undefined}
            // 선택 스타일은 동백제 사이드바와 같은 ACTIVE_STYLE을 씀
            className={`rounded-full px-5 py-1.5 text-sm font-bold ${isActive ? ACTIVE_STYLE : 'text-wagle-brown hover:text-wagle-taupe'}`}
          >
            {sport.label}
          </Link>
        )
      })}
    </nav>
  )
}

export default SportTabs
