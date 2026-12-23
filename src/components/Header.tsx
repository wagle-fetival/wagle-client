import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { logout } from '../apis/user'
import type { Page } from '../types/page'
import { isLoggedIn, markLoggedOut } from '../utils/auth'

type HeaderProps = {
  active: Page // 지금 보고 있는 메뉴 (갈색으로 칠해짐)
}

// href: 누르면 갈 주소 (동백제·체육대회는 별도 페이지, 나머지는 메인 안의 화면)
const navItems: { id: Page; label: string; href: string }[] = [
  { id: 'ape', label: 'Idea Festival', href: '/#ape' },
  { id: 'devfest', label: 'DevFest', href: '/#devfest' },
  { id: 'dongbaek', label: '동백제', href: '/dongbaek' },
  { id: 'sports', label: '체육대회', href: '/sports' },
]

// 여러 페이지가 같이 쓰는 상단 헤더: 로고 + 축제 메뉴 + 로그인/회원가입 + 마이페이지
// 메뉴 주소를 /#이름 으로 적어야 메인이 아닌 페이지(/performances)에서도 메인으로 이동함
// 메인은 hashchange 신호로 화면을 바꾸는데, Link는 이 신호를 안 보내서 a 태그를 사용
function Header({ active }: HeaderProps) {
  const navigate = useNavigate()
  const [loggedIn, setLoggedIn] = useState(() => isLoggedIn())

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
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-wagle-line bg-wagle-paper/95 px-4 backdrop-blur md:h-[116px] md:px-[3%]">
      <a href="/#home" aria-label="와글 메인" className="flex w-[150px] items-center md:w-[240px]">
        <img src="/logo.png" alt="와글" className="h-auto w-full object-contain" />
      </a>
      <nav
        aria-label="축제 메뉴"
        className="hidden flex-1 items-center justify-center gap-3 lg:flex xl:gap-10"
      >
        {navItems.map((item) => (
          <a
            key={item.id}
            href={item.href}
            className={`rounded-full px-4 py-3 text-base font-semibold transition xl:text-xl ${active === item.id ? 'bg-wagle-taupe text-white' : 'text-wagle-brown hover:bg-wagle-taupe/10'}`}
          >
            {item.label}
          </a>
        ))}
      </nav>
      {/* shrink-0: 좁은 화면에서 글자 대신 로고가 줄어들게 함 */}
      <div className="flex shrink-0 items-center gap-3">
        {/* 휴대폰에서는 글자와 간격을 작게, md(768px) 이상은 기존 크기 */}
        {loggedIn ? (
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs font-semibold text-wagle-brown hover:text-wagle-taupe md:text-sm"
          >
            로그아웃
          </button>
        ) : (
          <div className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap md:gap-2 md:text-sm">
            {/* 로그인·회원가입은 별도 페이지라서 Link로 이동 */}
            <Link to="/login" className="text-wagle-brown hover:text-wagle-taupe">
              로그인
            </Link>
            <span className="text-wagle-line">|</span>
            <Link to="/signup" className="text-wagle-taupe hover:text-wagle-brown">
              회원가입
            </Link>
          </div>
        )}
        <a
          href="/#mypage"
          aria-label="마이페이지"
          className="grid size-11 place-items-center rounded-full bg-[#f0e5d9] text-2xl md:size-14"
        >
          👤
        </a>
      </div>
    </header>
  )
}

export default Header
