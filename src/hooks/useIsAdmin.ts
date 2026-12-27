import { useEffect, useState } from 'react'

import { getMe } from '../apis/user'
import { isAdmin } from '../utils/auth'
import { useLoginState } from './useLoginState'

// 지금 로그인한 사람이 관리자인지 알려주는 훅 (확인 중이거나 실패하면 false)
// 로그인하지 않은 방문자는 서버에 묻지 않음
export function useIsAdmin() {
  const maybeLoggedIn = useLoginState() !== 'loggedOut'
  const [admin, setAdmin] = useState(false)

  useEffect(() => {
    if (!maybeLoggedIn) return
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시하기 위한 표시

    getMe() // 헤더와 동시에 불러도 요청은 한 번만 감
      .then((user) => {
        if (!ignore) setAdmin(isAdmin(user))
      })
      .catch((error: unknown) => console.error(error))

    return () => {
      ignore = true
    }
  }, [maybeLoggedIn])

  return maybeLoggedIn && admin
}
