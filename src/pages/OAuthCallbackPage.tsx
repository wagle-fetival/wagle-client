import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import { loginWithDataGsm } from '../apis/datagsm'
import AuthLayout from '../components/AuthLayout'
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
function OAuthCallbackPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams() // 주소의 ? 뒤 값 읽기
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const hasError = searchParams.has('error') // 사용자가 취소하는 등 DataGSM이 에러를 돌려준 경우
  const [loginError, setLoginError] = useState<string | null>(null)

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

  const message = paramError ?? loginError

  return (
    <AuthLayout title="DataGSM 로그인">
      {message ? (
        <div className="mt-6 flex flex-col gap-4">
          {/* role="alert": 화면을 읽어주는 프로그램이 에러를 바로 읽어줌 */}
          <p role="alert" className="text-center text-sm text-error">
            ! {message}
          </p>
          <Link
            to="/login"
            replace
            className="block w-full rounded-full bg-cocoa py-2.5 text-center text-sm font-bold text-white shadow"
          >
            로그인 화면으로
          </Link>
        </div>
      ) : (
        // role="status": 진행 상황을 알려주는 글자
        <p role="status" className="mt-6 text-center text-sm font-semibold text-cocoa">
          로그인 중...
        </p>
      )}
    </AuthLayout>
  )
}

export default OAuthCallbackPage
