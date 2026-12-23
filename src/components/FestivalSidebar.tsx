import { ComingSoon, MenuGroup, MenuLink, SidebarFrame } from './SidebarMenu'

export type SidebarItem =
  | 'booths'
  | 'grade-1'
  | 'grade-2'
  | 'grade-3'
  | 'performances'
  | 'performance-apply'
  | 'chat'

type FestivalSidebarProps = { active: SidebarItem }

function FestivalSidebar({ active }: FestivalSidebarProps) {
  return (
    <SidebarFrame label="동백제 메뉴">
      <MenuGroup title="부스 보기">
        <MenuLink to="/festival/poster" label="포스터 보러가기" />
        {([1, 2, 3] as const).map((grade) => (
          <MenuLink
            key={grade}
            to={`/dongbaek?grade=${grade}`}
            label={`${grade}학년`}
            isActive={active === `grade-${grade}`}
          />
        ))}
      </MenuGroup>

      <MenuGroup title="공연">
        <MenuLink to="/performances" label="공연 정보" isActive={active === 'performances'} />
        <MenuLink
          to="/performance-apply"
          label="공연 신청하기"
          isActive={active === 'performance-apply'}
        />
      </MenuGroup>

      <MenuGroup title="더보기">
        <MenuLink to="/festival/booth" label="이벤트 부스" />
        <ComingSoon label="명예의 전당" />
        <ComingSoon label="안내" />
        <MenuLink to="/chat" label="실시간 채팅" isActive={active === 'chat'} />
      </MenuGroup>
    </SidebarFrame>
  )
}

export default FestivalSidebar
