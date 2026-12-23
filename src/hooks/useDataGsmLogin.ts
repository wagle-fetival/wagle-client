import { useEffect, useState } from 'react'

import { getDataGsmLoginUrl } from '../apis/datagsm'
import { toDataGsmErrorMessage } from '../utils/datagsmError'

// DataGSM 로그인 시작하기: 서버에서 로그인 주소를 받아 그 주소로 페이지 이동
// 로그인 화면(LoginPage)과 로그인 실패 화면(OAuthCallbackPage)의 버튼이 같이 씀
export function useDataGsmLogin() {
  const [error, setError] = useState<string | null>(null) // 주소를 못 받았을 때 보여줄 문구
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

  const startLogin = async () => {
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

  return { error, isRedirecting, startLogin }
}
