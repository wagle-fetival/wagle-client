import type { Page } from '../types/page'

type BottomNavProps = {
  active: Page // 지금 보고 있는 메뉴 (연한 갈색으로 표시)
}

// href: 누르면 갈 주소 (동백제는 별도 페이지, 나머지는 메인 안의 화면)
const items: { id: Page; label: string; href: string }[] = [
  { id: 'home', label: '홈', href: '/#home' },
  { id: 'devfest', label: 'DevFest', href: '/#devfest' },
  { id: 'ape', label: '아페', href: '/#ape' },
  { id: 'dongbaek', label: '동백제', href: '/dongbaek' },
  { id: 'mypage', label: 'MY', href: '/#mypage' },
]

// 휴대폰·태블릿용 하단 메뉴 (lg:hidden: 넓은 화면에서는 숨김)
// Header와 같은 이유로 주소를 /#이름 으로 적고 a 태그를 사용
function BottomNav({ active }: BottomNavProps) {
  return (
    <nav
      aria-label="빠른 메뉴"
      className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-wagle-line bg-white px-1 pb-[max(10px,env(safe-area-inset-bottom))] pt-3 text-xs font-semibold lg:hidden"
    >
      {items.map((item) => (
        <a
          key={item.id}
          href={item.href}
          className={active === item.id ? 'text-wagle-taupe' : 'text-wagle-brown'}
        >
          {item.label}
        </a>
      ))}
    </nav>
  )
}

export default BottomNav
