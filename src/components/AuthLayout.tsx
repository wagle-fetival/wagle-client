import type { ReactNode } from 'react'

type AuthLayoutProps = {
  title?: string // 큰 제목 (로그인하고 있어요, 로그인하지 못했어요)
  description?: ReactNode // 제목 아래 회색 안내 문구 (<br />로 줄을 나눌 수 있게 ReactNode)
  header?: ReactNode // 주면 제목·안내 대신 이 내용을 위에 보여줌 (로그인 화면의 로고 + 소개)
  children: ReactNode // 버튼, 진행 바, 에러 상자 등
}

// 로그인 관련 화면 공통 틀 (시안 Login.html, LoginPending.html, LoginError.html)
// 흰 배경 가운데에 최대 340px 폭으로 위쪽(제목 또는 header) + 내용을 세로로 놓음
function AuthLayout({ title, description, header, children }: AuthLayoutProps) {
  return (
    // break-keep: 한글이 단어 중간에서 줄바꿈되지 않게 함
    <main className="flex min-h-screen items-center justify-center bg-white px-5 py-10 text-sm break-keep text-wg-text">
      <div className="flex w-full max-w-85 flex-col gap-6">
        {header ?? (
          <div className="flex flex-col gap-2.5">
            {/* 제목: Fredoka 굵은 글꼴, 갈색 (한글은 IBM Plex Sans KR로 보임) */}
            <h1 className="font-wg-display text-[29px] leading-[1.3] font-bold text-wg-primary">
              {title}
            </h1>
            {description && <p className="leading-[1.7] text-wg-sub">{description}</p>}
          </div>
        )}
        {children}
      </div>
    </main>
  )
}

export default AuthLayout
