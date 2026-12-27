import { MenuGroup, MenuLink, SidebarFrame } from './SidebarMenu'

// 사이드바에서 선택될 수 있는 메뉴 이름
export type SportsSidebarItem =
  'home' | 'bracket' | 'performances' | 'performanceForm' | 'chat' | 'hallOfFame'

type SportsSidebarProps = {
  active: SportsSidebarItem // 지금 보고 있는 메뉴 (연한 갈색 배경으로 표시)
}

// 체육대회 왼쪽 메뉴 (부품은 SidebarMenu.tsx에서 가져옴, 묶음은 시안 SportHome.html 등)
// 새 시안 사이드바는 그림 없이 글자만 있어서 예전 디자인의 메뉴 그림은 뺌
// 팀 결정: 시안의 "공연 순서"는 시간·순서를 보여주지 않아서 "공연 팀"으로 부름
function SportsSidebar({ active }: SportsSidebarProps) {
  return (
    <SidebarFrame label="체육대회 메뉴">
      <MenuGroup title="체육대회">
        <MenuLink to="/sports" label="축제 홈" isActive={active === 'home'} />
        <MenuLink to="/sports/bracket" label="대진표" isActive={active === 'bracket'} />
      </MenuGroup>

      <MenuGroup title="공연">
        <MenuLink to="/sports/performances" label="공연 팀" isActive={active === 'performances'} />
        <MenuLink
          to="/sports/performances/new"
          label="공연 등록"
          isActive={active === 'performanceForm'}
        />
      </MenuGroup>

      <MenuGroup title="소통과 기록">
        <MenuLink to="/sports/chat" label="응원 톡" isActive={active === 'chat'} />
        <MenuLink
          to="/sports/hall-of-fame"
          label="명예의 전당"
          isActive={active === 'hallOfFame'}
        />
      </MenuGroup>
    </SidebarFrame>
  )
}

export default SportsSidebar
