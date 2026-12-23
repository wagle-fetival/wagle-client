import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { logout } from '../apis/user'
import type { Page } from '../types/page'
import { isLoggedIn, markLoggedOut } from '../utils/auth'

type HeaderProps = {
  active: Page // 지금 보고 있는 메뉴 (연한 갈색 배경으로 표시)
}

// href: 누르면 갈 주소 (동백제·체육대회는 별도 페이지, 나머지는 메인 안의 화면)
const navItems: { id: Page; label: string; href: string }[] = [
  { id: 'ape', label: 'Idea Festival', href: '/#ape' },
  { id: 'devfest', label: 'DevFest', href: '/#devfest' },
  { id: 'dongbaek', label: '동백제', href: '/dongbaek' },
  { id: 'sports', label: '체육대회', href: '/sports' },
]

// 시안(Main.html, MyPage.html) 위쪽 헤더: 흰 배경 + 로고 + 축제 메뉴 + 로그인 버튼 / 내 정보
// 메뉴 주소를 /#이름 으로 적어야 메인이 아닌 페이지(/performances)에서도 메인으로 이동함
// 메인은 hashchange 신호로 화면을 바꾸는데, Link는 이 신호를 안 보내서 a 태그를 사용
function Header({ active }: HeaderProps) {
  const navigate = useNavigate()
  const [loggedIn, setLoggedIn] = useState(() => isLoggedIn())

  // 다른 탭에서 로그인·로그아웃하면 이 탭의 헤더도 맞춰 바꿈
  useEffect(() => {
    const syncAuthState = () => setLoggedIn(isLoggedIn())
    window.addEventListener('storage', syncAuthState)
    return () => window.removeEventListener('storage', syncAuthState)
  }, [])

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      // 서버 요청이 실패해도 클라이언트 상태는 반드시 정리한다.
      console.error('로그아웃 요청에 실패했어요.', error)
    } finally {
      markLoggedOut()
      setLoggedIn(false)
      navigate('/', { replace: true })
    }
  }

  return (
    // sticky: 스크롤해도 위에 붙어 있음 / 아래 선 wg-line, 흰 배경
    <header className="sticky top-0 z-20 border-b border-wg-line bg-white font-wg-body text-sm text-wg-text">
      {/* min-h-16.5: 높이 최소 66px / 좌우 여백 16px, md부터 32px / 로고와 메뉴 사이 32px */}
      <div className="flex min-h-16.5 items-center gap-8 px-4 py-2 md:px-8 md:py-0">
        <a href="/#home" aria-label="와글 메인" className="flex shrink-0">
          <img src="/logo.png" alt="와글" className="h-8 w-auto" />
        </a>

        {/* 축제 메뉴: 로고 바로 오른쪽 (휴대폰은 아래 BottomNav가 있어서 lg부터 보임) */}
        <nav aria-label="축제 메뉴" className="hidden flex-1 gap-0.75 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-current={active === item.id ? 'page' : undefined}
              // 높이 39px, 좌우 14px, 모서리 8px / 선택되면 굵게 + 갈색 글자 + 연한 갈색 배경
              className={`flex h-9.75 items-center rounded-lg px-3.5 whitespace-nowrap ${active === item.id ? 'bg-wg-tint font-bold text-wg-primary' : 'font-medium hover:text-wg-primary'}`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* ml-auto: 휴대폰에서 메뉴가 숨겨져도 오른쪽 끝에 붙음 */}
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {loggedIn ? (
            <>
              {/* 내 정보: 사람 그림 + 글자 (마이페이지는 메인 안의 화면이라 a 태그) */}
              <a
                href="/#mypage"
                aria-current={active === 'mypage' ? 'page' : undefined}
                className="inline-flex min-h-10.25 items-center gap-1.75 rounded-wg-btn px-2.5 font-semibold whitespace-nowrap hover:text-wg-primary"
              >
                <svg
                  aria-hidden="true"
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
                </svg>
                내 정보
              </a>
              {/* TODO: 마이페이지를 새 디자인으로 바꾸면 로그아웃은 마이페이지로 옮기고 여기서 지우기 */}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-10.25 items-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold whitespace-nowrap text-wg-primary"
              >
                로그아웃
              </button>
            </>
          ) : (
            // 로그인 버튼: 갈색으로 꽉 찬 버튼 (높이 41px, 좌우 19px, 모서리 7px)
            <Link
              to="/login"
              className="inline-flex min-h-10.25 items-center rounded-wg-btn bg-wg-primary px-4.75 font-semibold whitespace-nowrap text-white"
            >
              로그인
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
