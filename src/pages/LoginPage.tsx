import { useEffect, useState } from 'react'

import { getDataGsmLoginUrl } from '../apis/datagsm'
import AuthLayout from '../components/AuthLayout'
import { toDataGsmErrorMessage } from '../utils/datagsmError'

// 로그인 화면: DataGSM 로그인 버튼 하나만 있음 (이메일 로그인·회원가입은 없앰)
// 로그인 기록(markLoggedIn)은 DataGSM에서 돌아오는 OAuthCallbackPage에서 남김
function LoginPage() {
  const [error, setError] = useState<string | null>(null) // 버튼 아래에 보여줄 에러
  const [isRedirecting, setIsRedirecting] = useState(false) // DataGSM 주소를 받아 이동하는 중인지

  // DataGSM 화면에서 뒤로가기로 돌아오면 브라우저가 이전 화면을 그대로 꺼내 줌(persisted)
  // 그때 버튼이 계속 막혀 있지 않게 풀어 줌
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setIsRedirecting(false)
    }
    window.addEventListener('pageshow', handlePageShow)
    return () => window.removeEventListener('pageshow', handlePageShow)
  }, [])

  // DataGSM 로그인: 서버에서 로그인 주소를 받아 그 주소로 페이지 이동
  const handleDataGsmLogin = async () => {
    setError(null)
    setIsRedirecting(true)
    try {
      const loginUrl = await getDataGsmLoginUrl()
      // 다른 사이트로 이동하므로 버튼은 막힌 채로 둠
      window.location.href = loginUrl
    } catch (error) {
      setError(toDataGsmErrorMessage(error))
      setIsRedirecting(false)
    }
  }

  return (
    <AuthLayout title="로그인">
      <div className="mt-6 flex flex-col gap-4">
        {/* DataGSM 로그인 버튼: 갈색(cocoa)으로 꽉 찬 메인 버튼, 요청 중에는 눌리지 않게 막음 */}
        <button
          type="button"
          onClick={handleDataGsmLogin}
          disabled={isRedirecting}
          className="w-full rounded-full bg-cocoa py-2.5 text-sm font-bold text-white shadow disabled:opacity-50"
        >
          {isRedirecting ? 'DataGSM으로 이동 중...' : 'DataGSM으로 로그인'}
        </button>

        {/* 버튼 아래 에러 문구 (role="alert": 화면 읽기 프로그램이 바로 읽어줌) */}
        {error && (
          <p role="alert" className="text-center text-xs text-error">
            ! {error}
          </p>
        )}
      </div>
    </AuthLayout>
  )
}

export default LoginPage
