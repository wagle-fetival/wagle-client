import { MenuGroup, MenuLink, SidebarFrame } from './SidebarMenu'

// 사이드바에서 선택될 수 있는 메뉴 이름
export type SidebarItem =
  | 'home'
  | 'booths'
  | 'booth-form'
  | 'poster'
  | 'event-booth'
  | 'chat'
  | 'performances'
  | 'performance-apply'

type FestivalSidebarProps = {
  active: SidebarItem // 지금 보고 있는 메뉴 (연한 갈색 배경으로 표시)
}

// 동백제 왼쪽 메뉴
function FestivalSidebar({ active }: FestivalSidebarProps) {
  return (
    <SidebarFrame label="동백제 메뉴">
      <MenuGroup title="동백제">
        <MenuLink to="/dongbaek" label="축제 홈" isActive={active === 'home'} />
      </MenuGroup>

      <MenuGroup title="부스">
        {/* 학년은 부스 보기 페이지 안의 탭에서 고름 */}
        <MenuLink to="/dongbaek/booths" label="부스 보기" isActive={active === 'booths'} />
        <MenuLink to="/dongbaek/booths/new" label="부스 등록" isActive={active === 'booth-form'} />
        <MenuLink to="/festival/poster" label="포스터 보러가기" isActive={active === 'poster'} />
        {/* 팀원(#13)이 만든 이벤트 부스 페이지 */}
        <MenuLink
          to="/dongbaek/event-booth"
          label="이벤트 부스"
          isActive={active === 'event-booth'}
        />
      </MenuGroup>

      <MenuGroup title="소통과 기록">
        <MenuLink to="/dongbaek/chat" label="실시간 채팅" isActive={active === 'chat'} />
      </MenuGroup>

      <MenuGroup title="공연">
        <MenuLink to="/performances" label="공연 정보" isActive={active === 'performances'} />
        {/* 팀원(#24)이 만든 공연 신청 페이지 */}
        <MenuLink
          to="/performance-apply"
          label="공연 신청하기"
          isActive={active === 'performance-apply'}
        />
      </MenuGroup>
    </SidebarFrame>
  )
}

export default FestivalSidebar
