import { Link } from 'react-router-dom'

import type { SportKey } from '../types/sports'
import { SPORTS } from '../utils/sports'

type SportTabsProps = {
  active: SportKey // 지금 보고 있는 종목 (연한 갈색 배경으로 표시)
}

// 대진표 위 종목 버튼 (시안 Bracket.html): 누르면 주소가 /sports/bracket?sport=... 로 바뀜 (새로고침해도 유지)
// 높이 37px, 좌우 15px, 모서리 7px / 선택: 연한 갈색 배경 + 갈색 굵은 글자
function SportTabs({ active }: SportTabsProps) {
  return (
    <nav aria-label="종목 선택" className="flex flex-wrap gap-1.75">
      {SPORTS.map((sport) => {
        const isActive = sport.key === active
        return (
          <Link
            key={sport.key}
            to={`/sports/bracket?sport=${sport.key}`}
            // aria-current: 화면을 읽어주는 프로그램에 "지금 이 종목"이라고 알려줌
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex min-h-9.25 items-center rounded-wg-btn border px-3.75 text-[13px] ${isActive ? 'border-wg-outline-active bg-wg-tint font-bold text-wg-primary' : 'border-wg-outline bg-white font-medium text-wg-text hover:text-wg-primary'}`}
          >
            {sport.label}
          </Link>
        )
      })}
    </nav>
  )
}

export default SportTabs
