import { useState } from 'react'

import { toAdminErrorMessage } from '../utils/adminError'

// 등록 폼 공통 상태: 보내는 중 / 에러 문구 / 완료 문구
export function useRecordSubmit() {
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  // 보내기 전 입력 확인에 걸렸을 때 문구 보여주기
  const fail = (message: string) => {
    setDone(null)
    setError(message)
  }

  // 서버에 보내기: 성공하면 완료 문구, 실패하면 에러 문구. 성공했는지 true/false로 돌려줌
  const submit = async (send: () => Promise<unknown>, doneMessage: string) => {
    setIsBusy(true)
    setError(null)
    setDone(null)
    try {
      await send()
      setDone(doneMessage)
      return true
    } catch (error) {
      console.error(error)
      setError(toAdminErrorMessage(error)) // 403 ADMIN_ONLY면 "관리자만 할 수 있어요."
      return false
    } finally {
      setIsBusy(false)
    }
  }

  return { isBusy, error, done, fail, submit }
}
