import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

import logoIcon from '../assets/logo-icon.svg'
import logoText from '../assets/logo-text.svg'

type AuthLayoutProps = {
  title: string // 카드 제목 (로그인, DataGSM 로그인)
  children: ReactNode // 카드 안에 들어갈 내용
}

// 로그인 화면·DataGSM 콜백 화면 공통 틀: 배경 + 뒤로가기 + 로고 + 흰 카드
function AuthLayout({ title, children }: AuthLayoutProps) {
  const navigate = useNavigate()

  return (
    // 배경: cream → ivory
    <div className="relative flex min-h-screen flex-col items-center bg-ivory px-5 py-10 sm:px-6 sm:py-16 md:py-20">
      {/* 뒤로가기 버튼: 노란 배경 → 갈색(cocoa) 배경 + 흰 글자 */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="absolute left-5 top-5 flex items-center gap-1 rounded-full bg-cocoa px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-chestnut focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-latte sm:left-8 sm:top-8"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
        뒤로가기
      </button>

      {/* 로고: 디자인처럼 조금 더 크게 */}
      <img src={logoIcon} alt="" className="w-16 sm:w-20" />
      <img src={logoText} alt="Wogle" className="mt-1 w-32 sm:w-36" />

      {/* 흰 카드 */}
      <div className="mt-8 w-full max-w-[390px] rounded-[22px] border border-[#f1e9df] bg-white p-6 shadow-auth sm:p-9">
        {/* 제목: 진한 갈색 → 거의 검정(ink) */}
        <h1 className="text-center text-[26px] font-extrabold tracking-[-0.03em] text-ink">
          {title}
        </h1>
        {children}
      </div>
    </div>
  )
}

export default AuthLayout
