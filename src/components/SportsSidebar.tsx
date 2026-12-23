import type { ReactNode } from 'react'

import { ComingSoon, MenuGroup, SidebarFrame, SubLink } from './SidebarMenu'

// 사이드바에서 선택될 수 있는 메뉴 이름 (지금은 대진표 하나)
export type SportsSidebarItem = 'bracket'

type SportsSidebarProps = {
  active: SportsSidebarItem // 지금 보고 있는 메뉴 (갈색 배경으로 표시)
}

// 메뉴 그림 틀: 선으로 그린 16px 그림, 색은 글자색(currentColor)을 따라감
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-4 shrink-0 fill-none stroke-current"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

// 디자인의 메뉴 그림들 (위치 핀, 공연장, 트로피, 안내, 말풍선)
const icons = {
  schedule: (
    <Icon>
      <path d="M8 14s5-4.5 5-8.5a5 5 0 0 0-10 0C3 9.5 8 14 8 14Z" />
      <circle cx="8" cy="5.5" r="1.8" />
    </Icon>
  ),
  stage: (
    <Icon>
      <path d="M2 6 8 2l6 4M3 6v7h10V6M6 13V9h4v4" />
    </Icon>
  ),
  trophy: (
    <Icon>
      <path d="M5 2h6v4a3 3 0 0 1-6 0V2ZM5 3H2.5A2.5 2.5 0 0 0 5 6M11 3h2.5A2.5 2.5 0 0 1 11 6M8 9v3M5.5 14h5" />
    </Icon>
  ),
  info: (
    <Icon>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 7.5V11M8 5h.01" />
    </Icon>
  ),
  chat: (
    <Icon>
      <path d="M2.5 3h11v8h-6l-3 2.5V11h-2ZM5 6h6M5 8.5h4" />
    </Icon>
  ),
}

// 체육대회 왼쪽 메뉴 (부품은 SidebarMenu.tsx에서 가져옴)
function SportsSidebar({ active }: SportsSidebarProps) {
  return (
    <SidebarFrame label="체육대회 메뉴">
      <MenuGroup title="경기일정" icon={icons.schedule}>
        <SubLink to="/sports" label="대진표" isActive={active === 'bracket'} isDark />
      </MenuGroup>

      {/* 공연 정보는 지금 동백제 공연만 보여줘서, 체육대회 공연이 생기면 연결 */}
      <MenuGroup title="공연" icon={icons.stage}>
        <ComingSoon label="공연 정보" isSub isDark />
        <ComingSoon label="공연 신청하기" isSub isDark />
      </MenuGroup>

      <ComingSoon label="명예의 전당" icon={icons.trophy} />
      <ComingSoon label="안내" icon={icons.info} />
      <ComingSoon label="실시간 채팅" icon={icons.chat} />
    </SidebarFrame>
  )
}

export default SportsSidebar
