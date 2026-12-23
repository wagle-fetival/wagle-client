import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

// 사이드바에서 선택될 수 있는 메뉴 이름
export type SidebarItem =
  'booths' | 'grade-1' | 'grade-2' | 'grade-3' | 'performances' | 'performance-apply'

type FestivalSidebarProps = {
  active: SidebarItem // 지금 보고 있는 메뉴 (갈색 배경으로 표시)
}

// 선택된 메뉴 스타일: 갈색 둥근 박스 + 흰 글자 (SubLink, MenuGroup 제목이 같이 씀)
const ACTIVE_STYLE = 'rounded-full bg-wagle-taupe text-white'

// 하위 메뉴 링크: 지금 메뉴면 갈색 배경 + 흰 글자
function SubLink({ to, label, isActive }: { to: string; label: string; isActive: boolean }) {
  return (
    <Link
      to={to}
      // aria-current: 화면을 읽어주는 프로그램에 "지금 이 페이지"라고 알려줌
      aria-current={isActive ? 'page' : undefined}
      className={`block rounded-full px-3 py-1 ${isActive ? ACTIVE_STYLE : 'text-wagle-fawn hover:text-wagle-taupe'}`}
    >
      {label}
    </Link>
  )
}

// 아직 페이지가 없는 메뉴: 흐리게 자리만 보여주고 눌리지 않음
// TODO: 팀원이 페이지를 만들면 Link로 바꾸기
function ComingSoon({ label, isSub = false }: { label: string; isSub?: boolean }) {
  return (
    <span
      aria-disabled="true"
      className={`block px-3 py-1 opacity-50 ${isSub ? 'text-wagle-fawn' : ''}`}
    >
      {label}
    </span>
  )
}

type MenuGroupProps = {
  title: string
  isActive?: boolean // 이 묶음 자체가 지금 보는 메뉴면 제목을 갈색 박스로 표시
  children: ReactNode
}

// 눌러서 접고 펼 수 있는 메뉴 묶음 (details: 브라우저 기본 접기 기능, open: 처음엔 펼쳐 둠)
function MenuGroup({ title, isActive = false, children }: MenuGroupProps) {
  return (
    <details open className="group">
      {/* list-none, marker 숨김: 브라우저 기본 ▶ 표시를 지우고 직접 만든 ▾를 씀 */}
      <summary
        aria-current={isActive ? 'page' : undefined}
        className={`flex cursor-pointer list-none items-center justify-between px-3 py-1 [&::-webkit-details-marker]:hidden ${isActive ? ACTIVE_STYLE : ''}`}
      >
        {title}
        {/* group-open: 펼쳐졌을 때 화살표를 뒤집음 */}
        <span aria-hidden="true" className="text-xs transition group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="mt-1 pl-3 text-sm">{children}</div>
    </details>
  )
}

// 동백제 왼쪽 메뉴 (hidden lg:block: 넓은 화면에서만 보임)
function FestivalSidebar({ active }: FestivalSidebarProps) {
  return (
    <aside className="hidden w-56 shrink-0 border-r border-wagle-line px-5 py-16 font-semibold lg:block">
      <h2 className="text-lg font-bold">☰ 카테고리</h2>
      <nav aria-label="동백제 메뉴" className="mt-5 space-y-10">
        {/* /dongbaek 기본 화면(전체 부스)이면 '부스 보기' 제목을 선택 상태로 표시 */}
        <MenuGroup title="부스 보기" isActive={active === 'booths'}>
          <ComingSoon label="포스터 보러가기" isSub />
          {/* 학년별 부스: 주소의 grade 값으로 서버에 학년별 조회를 함 (부스 응답의 grade 필드) */}
          {([1, 2, 3] as const).map((grade) => (
            <SubLink
              key={grade}
              to={`/dongbaek?grade=${grade}`}
              label={`${grade}학년`}
              isActive={active === `grade-${grade}`}
            />
          ))}
        </MenuGroup>

        <MenuGroup title="공연">
          <SubLink to="/performances" label="공연 정보" isActive={active === 'performances'} />
          {/* 팀원(#24)이 만든 공연 신청 페이지 */}
          <SubLink
            to="/performance-apply"
            label="공연 신청하기"
            isActive={active === 'performance-apply'}
          />
        </MenuGroup>

        <ComingSoon label="이벤트 부스" />
        <ComingSoon label="안내" />
        <ComingSoon label="실시간 채팅" />
      </nav>
    </aside>
  )
}

export default FestivalSidebar
