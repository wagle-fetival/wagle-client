import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'

import { useMe } from '../hooks/useMe'
import { isAdmin, isLoggedIn } from '../utils/auth'
import BottomNav from './BottomNav'
import Header from './Header'
import { MenuGroup, MenuLink, SidebarFrame } from './SidebarMenu'

// 관리자 사이드바에서 선택될 수 있는 메뉴
export type AdminMenu = 'chat' | 'records'

type AdminLayoutProps = {
  active: AdminMenu // 지금 보고 있는 메뉴 (연한 갈색 배경으로 표시)
  title: string // 큰 제목 (예: 채팅·분류·위치 관리)
  description: string // 제목 아래 설명
  children: ReactNode // 본문 내용 (관리자일 때만 화면에 나옴)
}

// 관리자 페이지 공통 틀 (시안 Admin.html, AdminRecords.html)
// 헤더 + 왼쪽 관리자 메뉴 + 본문 + 모바일 하단 메뉴
function AdminLayout(props: AdminLayoutProps) {
  // 로그인 기록이 없으면 서버에 묻지 않고 바로 로그인 화면으로 (replace: 뒤로가기로 다시 오지 않게)
  if (!isLoggedIn()) return <Navigate to="/login" replace />

  return (
    <div className="flex min-h-screen flex-col bg-white text-sm break-keep text-wg-text">
      {/* 시안 헤더에는 칠해진 메뉴가 없지만 Header는 active가 꼭 필요해서 내 정보로 둠 */}
      <Header active="mypage" />
      <AdminBody {...props} />
      <BottomNav active="mypage" />
    </div>
  )
}

// 내 정보(role)를 확인한 뒤 관리자일 때만 사이드바와 본문을 보여줌
// (훅은 if로 일찍 return한 뒤에 부를 수 없어서 AdminLayout과 나눔)
function AdminBody({ active, title, description, children }: AdminLayoutProps) {
  const { state, retry } = useMe()

  // 로그인이 만료됐으면 로그인 화면으로, 관리자가 아니면 메인으로
  if (state.status === 'unauthorized') return <Navigate to="/login" replace />
  if (state.status === 'success' && !isAdmin(state.user)) return <Navigate to="/" replace />

  // 확인 중이거나 실패: 관리자 화면은 아직 보여주지 않음
  if (state.status !== 'success') {
    return (
      <main className="flex flex-1 flex-col items-start gap-3 px-5 pt-7 pb-28 lg:px-12 lg:pt-9.5">
        {state.status === 'loading' && <p className="text-wg-sub">관리자인지 확인하고 있어요...</p>}
        {state.status === 'error' && (
          <>
            <p role="alert" className="font-semibold text-wg-danger">
              내 정보를 불러오지 못했어요.
            </p>
            <button
              type="button"
              onClick={retry}
              className="inline-flex min-h-10.25 items-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold text-wg-primary"
            >
              다시 시도
            </button>
          </>
        )}
      </main>
    )
  }

  return (
    // 넓은 화면: 왼쪽 메뉴 + 본문 / 좁은 화면: 위 가로 메뉴 + 본문
    <div className="flex flex-1 flex-col lg:flex-row">
      <SidebarFrame label="관리자 메뉴">
        <MenuGroup title="관리자">
          <MenuLink to="/admin" label="채팅·분류·위치" isActive={active === 'chat'} />
          <MenuLink to="/admin/records" label="축제 자료 등록" isActive={active === 'records'} />
        </MenuGroup>
      </SidebarFrame>

      {/* 시안: 최대 폭 1280px, 여백 위 38px·좌우 48px·아래 64px, 묶음 사이 28px */}
      <main className="flex w-full max-w-320 min-w-0 flex-1 flex-col gap-7 px-5 pt-7 pb-28 lg:px-12 lg:pt-9.5 lg:pb-16">
        <div className="flex flex-col gap-1.25">
          <span className="font-bold text-wg-accent">관리자</span>
          <h1 className="font-wg-display text-[31px] leading-[1.3] font-bold text-wg-primary">
            {title}
          </h1>
          <p className="leading-[1.6] text-wg-sub">{description}</p>
        </div>
        {children}
      </main>
    </div>
  )
}

export default AdminLayout
