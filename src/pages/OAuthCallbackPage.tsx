import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import { loginWithDataGsm } from '../apis/datagsm'
import AuthLayout from '../components/AuthLayout'
import { useDataGsmLogin } from '../hooks/useDataGsmLogin'
import type { User } from '../types/user'
import { markLoggedIn } from '../utils/auth'
import { toDataGsmErrorMessage } from '../utils/datagsmError'

// 이미 보낸 로그인 요청을 code별로 기억 (컴포넌트 밖에 있어서 화면이 다시 만들어져도 유지됨)
// React 개발 모드는 effect를 두 번 실행하는데, state는 한 번만 쓸 수 있어서
// 요청이 두 번 가면 두 번째가 실패함 → 두 번째 실행은 첫 요청의 결과를 같이 기다림
const loginRequests = new Map<string, Promise<User>>()

const requestLoginOnce = (code: string, state: string) => {
  let request = loginRequests.get(code)
  if (!request) {
    request = loginWithDataGsm(code, state)
    loginRequests.set(code, request)
  }
  return request
}

// DataGSM 로그인 후 돌아오는 화면: /oauth/callback?code=...&state=...
// 처리 중이면 LoginPending.html, 실패하면 LoginError.html 모양
function OAuthCallbackPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams() // 주소의 ? 뒤 값 읽기
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const hasError = searchParams.has('error') // 사용자가 취소하는 등 DataGSM이 에러를 돌려준 경우
  const [loginError, setLoginError] = useState<string | null>(null)
  // 실패 화면의 "다시 로그인" 버튼 (로그인 화면 버튼과 같은 동작)
  const retry = useDataGsmLogin()

  // 주소에 문제가 있으면 서버에 요청하지 않고 바로 에러 화면
  let paramError: string | null = null
  if (hasError) paramError = 'DataGSM 로그인이 취소됐거나 실패했어요'
  else if (!code || !state) paramError = '로그인 정보가 없어요. 다시 시도해주세요'

  useEffect(() => {
    if (hasError || !code || !state) return

    let ignore = false // 화면이 사라진 뒤에는 결과를 무시
    requestLoginOnce(code, state)
      .then(() => {
        // 이메일 로그인과 똑같이 로그인 성공을 브라우저에 기록 → 헤더가 로그아웃 버튼으로 바뀜
        // 서버 로그인은 이미 성공했으므로 화면이 사라졌어도(ignore) 기록은 남김
        markLoggedIn()
        // 메인으로 이동 (replace: 뒤로가기로 이 화면에 다시 오지 않게 함)
        if (!ignore) navigate('/', { replace: true })
      })
      .catch((error: unknown) => {
        if (!ignore) setLoginError(toDataGsmErrorMessage(error))
      })

    return () => {
      ignore = true
    }
  }, [code, state, hasError, navigate])

  // 다시 로그인하다 실패하면 그 문구를 먼저 보여줌
  const message = retry.error ?? paramError ?? loginError

  // 실패 화면 (LoginError.html)
  if (message) {
    return (
      <AuthLayout title="로그인하지 못했어요" description="아래 내용을 확인하고 다시 시도해주세요.">
        {/* role="alert": 화면을 읽어주는 프로그램이 에러를 바로 읽어줌 */}
        <p
          role="alert"
          className="rounded-wg-btn border border-wg-danger px-3.75 py-3.5 leading-[1.6] font-semibold text-wg-danger"
        >
          {message}
        </p>

        <button
          type="button"
          onClick={retry.startLogin}
          disabled={retry.isRedirecting}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-wg-btn bg-wg-primary px-4.75 font-semibold text-white disabled:opacity-50"
        >
          {retry.isRedirecting ? 'DataGSM으로 이동 중...' : 'DataGSM으로 다시 로그인'}
        </button>

        <Link
          to="/"
          replace
          className="inline-flex min-h-9.25 items-center self-center text-[13px] font-semibold text-wg-primary hover:text-wg-text"
        >
          로그인 없이 둘러보기
        </Link>
      </AuthLayout>
    )
  }

  // 처리 중 화면 (LoginPending.html)
  return (
    <AuthLayout
      title="로그인하고 있어요"
      description="DataGSM에서 계정을 확인하고 있어요. 잠시만 기다려주세요."
    >
      {/* 진행 바: 연한 선 위에 갈색 60%, 기다리는 중임을 알리게 깜빡임(animate-pulse) */}
      <div
        role="progressbar"
        aria-label="로그인 확인 중"
        className="h-0.75 overflow-hidden rounded-xs bg-wg-line"
      >
        <div className="h-full w-3/5 animate-pulse bg-wg-primary" />
      </div>

      {/* 화면이 안 넘어갈 때 로그인 화면으로 돌아가는 흰 버튼 */}
      <Link
        to="/login"
        replace
        className="inline-flex min-h-11 w-full items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold text-wg-primary"
      >
        화면이 넘어가지 않으면 누르세요
      </Link>
    </AuthLayout>
  )
}

export default OAuthCallbackPage
