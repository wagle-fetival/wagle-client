import { Link, useLocation } from 'react-router-dom'

// 아직 페이지가 없는 메뉴: 흐리게 자리만 보여주고 눌리지 않음
function ComingSoon({ label }: { label: string }) {
  return (
    <span aria-disabled="true" className="block px-3 py-1 opacity-50">
      {label}
    </span>
  )
}

// 동백제 왼쪽 메뉴 (hidden lg:block: 넓은 화면에서만 보임)
function FestivalSidebar() {
  const location = useLocation()
  const isApply = location.pathname === '/performance-apply'
  return (
    <aside className="hidden w-56 shrink-0 border-r border-wagle-line px-5 py-16 font-semibold lg:block">
      <h2 className="text-lg font-bold">☰ 카테고리</h2>
      <nav aria-label="동백제 메뉴" className="mt-5 space-y-10">
        <div>
          {/* 부스 보기는 메인의 동백제 화면에 이미 있음 */}
          <a href="/#dongbaek" className="block px-3 py-1 hover:text-wagle-taupe">
            부스 보기
          </a>
          <div className="pl-3 text-sm">
            <ComingSoon label="1학년" />
            <ComingSoon label="2학년" />
            <ComingSoon label="3학년" />
          </div>
        </div>

        <div>
          <p className="px-3 py-1">공연</p>
          <div className="pl-3 text-sm">
            {/* aria-current: 화면을 읽어주는 프로그램에 "지금 이 페이지"라고 알려줌 */}
            <Link
              to="/performances"
              aria-current={!isApply ? 'page' : undefined}
              className={`block rounded-full px-3 py-1 ${!isApply ? 'bg-wagle-taupe text-white' : ''}`}
            >
              공연 정보
            </Link>
            <Link
              to="/performance-apply"
              aria-current={isApply ? 'page' : undefined}
              className={`block rounded-full px-3 py-1 ${isApply ? 'bg-wagle-taupe text-white' : ''}`}
            >
              공연 신청하기
            </Link>
          </div>
        </div>

        <ComingSoon label="이벤트 부스" />
        <ComingSoon label="안내" />
        <ComingSoon label="실시간 채팅" />
      </nav>
    </aside>
  )
}

export default FestivalSidebar
