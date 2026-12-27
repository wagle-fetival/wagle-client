import { Link, useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'

const items = [
  ['booth', '이벤트 부스'],
  ['edit', '공연 신청 내용 수정'],
  ['poster', '부스 포스터 보기'],
]

export default function FestivalLayout({
  section,
  children,
}: {
  section: string
  children: ReactNode
}) {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-wagle-paper text-wagle-brown">
      <header className="border-b border-wagle-line bg-white/80 px-5 py-5 md:px-12">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link to="/" aria-label="와글 홈">
            <img src="/logo.png" alt="와글" className="h-8 w-auto" />
          </Link>
          <button
            onClick={() => navigate(-1)}
            className="rounded-full bg-wagle-brown px-4 py-2 text-sm font-bold text-white"
          >
            뒤로가기
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8 md:px-12 md:py-14">
        <h1 className="text-3xl font-extrabold md:text-5xl">축제 신청 관리</h1>
        <p className="mt-3 text-wagle-muted">이벤트와 공연에 대한 신청 내용을 관리해보세요.</p>
        <div className="mt-9 grid gap-8 lg:grid-cols-[280px_1fr]">
          <nav
            aria-label="축제 관리 메뉴"
            className="h-fit overflow-hidden rounded-2xl border border-[#eadbca] bg-white shadow-card"
          >
            {items.map(([key, title]) => (
              <Link
                key={key}
                to={`/festival/${key}`}
                className={`flex items-center gap-3 border-b border-[#eee5db] px-5 py-4 font-bold last:border-0 ${section === key ? 'bg-[#f1e8dc] text-wagle-brown' : 'text-[#75695d] hover:bg-[#fffaf3]'}`}
              >
                <span className="text-2xl">▱</span>
                {title}
              </Link>
            ))}
          </nav>
          <section>{children}</section>
        </div>
      </main>
    </div>
  )
}
