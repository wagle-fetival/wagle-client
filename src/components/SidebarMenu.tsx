import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

// 축제 사이드바들이 같이 쓰는 부품 모음 (동백제, 체육대회)
// isDark: 하위 메뉴 글자를 진한 갈색으로 (체육대회 디자인). 안 적으면 연한 갈색 (동백제 디자인)
// icon: 메뉴 이름 앞 그림 (체육대회 디자인). 안 적으면 그림 없음

// 선택된 메뉴 스타일: 갈색 둥근 박스 + 흰 글자 (SubLink, MenuLink, MenuGroup 제목이 같이 씀)
export const ACTIVE_STYLE = 'rounded-full bg-wagle-taupe text-white'

type SidebarFrameProps = {
  label: string // 화면 읽기 프로그램에 알려줄 메뉴 이름 (예: 동백제 메뉴)
  children: ReactNode // 메뉴 항목들
}

// 사이드바 틀: ☰ 카테고리 제목 + 메뉴 목록 (hidden lg:block: 넓은 화면에서만 보임)
export function SidebarFrame({ label, children }: SidebarFrameProps) {
  return (
    <aside className="hidden w-56 shrink-0 border-r border-wagle-line px-5 py-16 font-semibold lg:block">
      <h2 className="text-lg font-bold">☰ 카테고리</h2>
      <nav aria-label={label} className="mt-5 space-y-10">
        {children}
      </nav>
    </aside>
  )
}

// 메뉴 이름: 그림이 있으면 그림 + 이름, 없으면 이름만
function MenuLabel({ icon, label }: { icon?: ReactNode; label: string }) {
  if (!icon) return label
  return (
    <span className="flex items-center gap-2">
      {icon}
      {label}
    </span>
  )
}

type SubLinkProps = {
  to: string
  label: string
  isActive?: boolean // 안 적으면 선택 안 됨 (우리 사이드바가 안 나오는 팀원 페이지 링크용)
  isDark?: boolean
}

// 하위 메뉴 링크: 지금 메뉴면 갈색 배경 + 흰 글자
export function SubLink({ to, label, isActive = false, isDark = false }: SubLinkProps) {
  const idleColor = isDark ? 'text-wagle-brown' : 'text-wagle-fawn'
  return (
    <Link
      to={to}
      // aria-current: 화면을 읽어주는 프로그램에 "지금 이 페이지"라고 알려줌
      aria-current={isActive ? 'page' : undefined}
      className={`block rounded-full px-3 py-1 ${isActive ? ACTIVE_STYLE : `${idleColor} hover:text-wagle-taupe`}`}
    >
      {label}
    </Link>
  )
}

type MenuLinkProps = {
  to: string
  label: string
  icon?: ReactNode
  isActive?: boolean
}

// 위쪽 메뉴 링크 (하위 메뉴 없이 바로 이동): ComingSoon과 크기·위치는 같고, 흐리지 않고 눌림
export function MenuLink({ to, label, icon, isActive = false }: MenuLinkProps) {
  return (
    <Link
      to={to}
      aria-current={isActive ? 'page' : undefined}
      className={`block rounded-full px-3 py-1 ${isActive ? ACTIVE_STYLE : 'hover:text-wagle-taupe'}`}
    >
      <MenuLabel icon={icon} label={label} />
    </Link>
  )
}

type ComingSoonProps = {
  label: string
  isSub?: boolean // 하위 메뉴인지
  isDark?: boolean
  icon?: ReactNode
}

// 아직 페이지가 없는 메뉴: 흐리게 자리만 보여주고 눌리지 않음
// TODO: 팀원이 페이지를 만들면 SubLink(하위 메뉴) 또는 MenuLink(위쪽 메뉴)로 바꾸기
export function ComingSoon({ label, isSub = false, isDark = false, icon }: ComingSoonProps) {
  return (
    <span
      aria-disabled="true"
      className={`block px-3 py-1 opacity-50 ${isSub && !isDark ? 'text-wagle-fawn' : ''}`}
    >
      <MenuLabel icon={icon} label={label} />
    </span>
  )
}

type MenuGroupProps = {
  title: string
  icon?: ReactNode
  isActive?: boolean // 이 묶음 자체가 지금 보는 메뉴면 제목을 갈색 박스로 표시
  children: ReactNode
}

// 눌러서 접고 펼 수 있는 메뉴 묶음 (details: 브라우저 기본 접기 기능, open: 처음엔 펼쳐 둠)
export function MenuGroup({ title, icon, isActive = false, children }: MenuGroupProps) {
  return (
    <details open className="group">
      {/* list-none, marker 숨김: 브라우저 기본 ▶ 표시를 지우고 직접 만든 ▾를 씀 */}
      <summary
        aria-current={isActive ? 'page' : undefined}
        className={`flex cursor-pointer list-none items-center justify-between px-3 py-1 [&::-webkit-details-marker]:hidden ${isActive ? ACTIVE_STYLE : ''}`}
      >
        <MenuLabel icon={icon} label={title} />
        {/* group-open: 펼쳐졌을 때 화살표를 뒤집음 */}
        <span aria-hidden="true" className="text-xs transition group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="mt-1 pl-3 text-sm">{children}</div>
    </details>
  )
}
