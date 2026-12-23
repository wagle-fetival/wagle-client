import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import searchIcon from '../assets/redesign/search.svg'
import userIcon from '../assets/redesign/user.svg'
import type { Page } from '../types/page'
import { isLoggedIn } from '../utils/auth'

type HeaderProps = { active: Page }

const navItems: { id: Page; label: string; href: string }[] = [
  { id: 'ape', label: 'Idea Festival', href: '/#ape' },
  { id: 'devfest', label: 'DevFest', href: '/#devfest' },
  { id: 'dongbaek', label: '동백제', href: '/dongbaek' },
  { id: 'sports', label: '체육대회', href: '/sports' },
]

function Header({ active }: HeaderProps) {
  const [loggedIn, setLoggedIn] = useState(() => isLoggedIn())

  useEffect(() => {
    const syncAuthState = () => setLoggedIn(isLoggedIn())
    window.addEventListener('storage', syncAuthState)
    return () => window.removeEventListener('storage', syncAuthState)
  }, [])

  return (
    <header className="sticky top-0 z-20 h-[72px] border-b border-wg-line bg-white font-wg-body text-sm text-wg-text">
      <div className="flex h-full items-center justify-between gap-6 px-5 md:px-10">
        <a
          href="/#home"
          aria-label="와글 메인"
          className="flex h-10 w-[104px] shrink-0 items-center"
        >
          <img src="/logo.png" alt="와글" className="h-10 w-[104px] object-contain" />
        </a>

        <nav aria-label="축제 메뉴" className="hidden flex-1 gap-1 lg:ml-8 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-current={active === item.id ? 'page' : undefined}
              className={`flex h-10 items-center rounded-lg px-3.5 whitespace-nowrap transition-colors ${active === item.id ? 'bg-wg-tint font-bold text-wg-primary' : 'font-medium text-wg-sub hover:text-wg-primary'}`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <Link
            to="/dongbaek#booths"
            aria-label="부스 찾기"
            title="부스 찾기"
            className="grid size-10 place-items-center rounded-[10px] text-wg-sub hover:bg-wg-gray hover:text-wg-primary"
          >
            <img src={searchIcon} alt="" aria-hidden="true" className="size-5" />
          </Link>
          <Link
            to={loggedIn ? '/mypage' : '/login'}
            aria-label={loggedIn ? '내 정보' : '로그인'}
            title={loggedIn ? '내 정보' : '로그인'}
            aria-current={active === 'mypage' ? 'page' : undefined}
            className={`grid size-10 place-items-center rounded-[10px] hover:bg-wg-gray ${active === 'mypage' ? 'bg-wg-tint' : ''}`}
          >
            <img src={userIcon} alt="" aria-hidden="true" className="size-5" />
          </Link>
        </div>
      </div>
    </header>
  )
}

export default Header
