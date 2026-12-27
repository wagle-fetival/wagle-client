import { MenuGroup, MenuLink, SidebarFrame } from './SidebarMenu'

// 사이드바에서 선택될 수 있는 메뉴 이름
export type SidebarItem =
  | 'booths'
  | 'grade-1'
  | 'grade-2'
  | 'grade-3'
  | 'event-booth'
  | 'poster'
  | 'chat'
  | 'performances'
  | 'performance-apply'

type FestivalSidebarProps = {
  active: SidebarItem // 지금 보고 있는 메뉴 (연한 갈색 배경으로 표시)
}

// 동백제 왼쪽 메뉴 (부품은 SidebarMenu.tsx에서 가져옴, 묶음은 시안 DongHome.html을 따름)
function FestivalSidebar({ active }: FestivalSidebarProps) {
  return (
    <SidebarFrame label="동백제 메뉴">
      <MenuGroup title="동백제">
        {/* /dongbaek 기본 화면(전체 부스)이면 선택 표시 */}
        <MenuLink to="/dongbaek" label="축제 홈" isActive={active === 'booths'} />
      </MenuGroup>

      <MenuGroup title="부스">
        {/* 팀원(#13)이 만든 부스 포스터 페이지 (팀원 틀을 써서 이 사이드바는 안 나옴 → 강조 없음) */}
        <MenuLink to="/festival/poster" label="포스터 보러가기" isActive={active === 'poster'} />
        {/* 학년별 부스: 주소의 grade 값으로 서버에 학년별 조회를 함 (부스 응답의 grade 필드) */}
        {([1, 2, 3] as const).map((grade) => (
          <MenuLink
            key={grade}
            to={`/dongbaek?grade=${grade}`}
            label={`${grade}학년`}
            isActive={active === `grade-${grade}`}
          />
        ))}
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
