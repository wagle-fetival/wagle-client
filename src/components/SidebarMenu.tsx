import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

// 축제 사이드바들이 같이 쓰는 부품 모음 (동백제, 체육대회) - 새 시안(DongHome.html 등) 모양
// 넓은 화면(lg 이상): 왼쪽 세로 메뉴 / 좁은 화면: 본문 위 가로 메뉴 (옆으로 밀어서 봄)

// 예전 디자인 선택 스타일 (갈색 알약 + 흰 글자): 체육대회 종목 탭(SportTabs)이 아직 씀
// TODO: 체육대회 본문을 새 시안으로 바꿀 때 SportTabs와 같이 정리하기
export const ACTIVE_STYLE = 'rounded-full bg-wagle-taupe text-white'

// 메뉴 한 줄 공통 모양: 높이 39px, 좌우 12px, 모서리 8px (shrink-0: 가로 메뉴에서 글자가 찌그러지지 않게)
const ITEM_STYLE = 'flex min-h-9.75 shrink-0 items-center rounded-lg px-3 whitespace-nowrap'

type SidebarFrameProps = {
  label: string // 화면 읽기 프로그램에 알려줄 메뉴 이름 (예: 동백제 메뉴)
  children: ReactNode // 메뉴 묶음들
}

// 사이드바 틀
// 넓은 화면: 폭 224px, 오른쪽 선, 묶음 사이 26px / 좁은 화면: 아래 선, 가로로 밀어서 보기
export function SidebarFrame({ label, children }: SidebarFrameProps) {
  return (
    <nav
      aria-label={label}
      className="flex gap-0.5 overflow-x-auto border-b border-wg-line bg-white px-3 py-2 font-wg-body text-sm text-wg-text lg:w-56 lg:shrink-0 lg:flex-col lg:gap-6.5 lg:overflow-visible lg:border-r lg:border-b-0 lg:px-4 lg:py-7.5"
    >
      {children}
    </nav>
  )
}

type MenuGroupProps = {
  title: string // 회색 작은 제목 (예: 부스, 공연)
  children: ReactNode // MenuLink, ComingSoon
}

// 메뉴 묶음: 회색 작은 제목 + 메뉴들 (좁은 화면에서는 제목을 숨기고 가로로 이어 붙임)
export function MenuGroup({ title, children }: MenuGroupProps) {
  return (
    <div className="flex shrink-0 gap-0.5 lg:flex-col">
      <div className="hidden px-3 pb-1.25 text-[13px] font-medium text-wg-sub lg:block">
        {title}
      </div>
      {children}
    </div>
  )
}

type MenuLinkProps = {
  to: string
  label: string
  isActive?: boolean // 안 적으면 선택 안 됨 (우리 사이드바가 안 나오는 팀원 페이지 링크용)
}

// 메뉴 링크: 지금 메뉴면 연한 갈색 배경 + 갈색 굵은 글자 (헤더 메뉴와 같은 선택 모양)
export function MenuLink({ to, label, isActive = false }: MenuLinkProps) {
  return (
    <Link
      to={to}
      // aria-current: 화면을 읽어주는 프로그램에 "지금 이 페이지"라고 알려줌
      aria-current={isActive ? 'page' : undefined}
      className={`${ITEM_STYLE} ${isActive ? 'bg-wg-tint font-bold text-wg-primary' : 'font-medium hover:text-wg-primary'}`}
    >
      {label}
    </Link>
  )
}

// 아직 페이지가 없는 메뉴: 흐리게 자리만 보여주고 눌리지 않음
// TODO: 팀원이 페이지를 만들면 MenuLink로 바꾸기
export function ComingSoon({ label }: { label: string }) {
  return (
    <span aria-disabled="true" className={`${ITEM_STYLE} cursor-default font-medium opacity-50`}>
      {label}
    </span>
  )
}
