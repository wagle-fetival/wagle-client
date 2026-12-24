import { ComingSoon, MenuGroup, MenuLink, SidebarFrame } from './SidebarMenu'

// 사이드바에서 선택될 수 있는 메뉴 이름
export type SportsSidebarItem = 'bracket' | 'hallOfFame'

type SportsSidebarProps = {
  active: SportsSidebarItem // 지금 보고 있는 메뉴 (연한 갈색 배경으로 표시)
}

// 체육대회 왼쪽 메뉴 (부품은 SidebarMenu.tsx에서 가져옴, 묶음은 시안 Bracket.html·SportHallOfFame.html)
// 새 시안 사이드바는 그림 없이 글자만 있어서 예전 디자인의 메뉴 그림은 뺌
function SportsSidebar({ active }: SportsSidebarProps) {
  return (
    <SidebarFrame label="체육대회 메뉴">
      <MenuGroup title="체육대회">
        <MenuLink to="/sports/bracket" label="대진표" isActive={active === 'bracket'} />
      </MenuGroup>

      {/* 공연 정보는 지금 동백제 공연만 보여줘서, 체육대회 공연이 생기면 연결 */}
      <MenuGroup title="공연">
        <ComingSoon label="공연 정보" />
        <ComingSoon label="공연 신청하기" />
      </MenuGroup>

      {/* 명예의 전당: /sports 페이지 / 안내, 실시간 채팅: 아직 페이지가 없어서 흐리게 둠 */}
      <MenuGroup title="소통과 기록">
        <MenuLink to="/sports" label="명예의 전당" isActive={active === 'hallOfFame'} />
        <ComingSoon label="안내" />
        <ComingSoon label="실시간 채팅" />
      </MenuGroup>
    </SidebarFrame>
  )
}

export default SportsSidebar
