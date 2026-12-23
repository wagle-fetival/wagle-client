import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { ApiError } from '../apis/client'
import { getDataGsmLoginUrl } from '../apis/datagsm'
import { login } from '../apis/user'
import AuthLayout from '../components/AuthLayout'
import Input from '../components/Input'
import { markLoggedIn } from '../utils/auth'
import { toDataGsmErrorMessage } from '../utils/datagsmError'

type LoginErrors = {
  email?: string
  password?: string
  form?: string // 로그인 버튼 아래에 보여줄 에러
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EMAIL_DOMAIN = '@gsm.hs.kr' // 이 도메인만 사용 가능

// 로그인 실패 → 어느 자리에 어떤 문구를 보여줄지 정하기
const toLoginErrors = (error: unknown): LoginErrors => {
  const code = error instanceof ApiError ? error.code : 'UNKNOWN'

  if (code === 'EMAIL_NOT_FOUND') return { form: '계정이 존재하지 않아요' }
  if (code === 'PASSWORD_MISMATCH') return { password: '비밀번호가 틀렸어요' }
  return { form: '잠시 후 다시 시도해주세요' }
}

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<LoginErrors>({})
  const [isLoading, setIsLoading] = useState(false) // 로그인 응답을 기다리는 중인지
  const [isRedirecting, setIsRedirecting] = useState(false) // DataGSM 주소를 받아 이동하는 중인지
  const isBusy = isLoading || isRedirecting // 둘 중 하나라도 진행 중이면 버튼을 막음

  // DataGSM 화면에서 뒤로가기로 돌아오면 브라우저가 이전 화면을 그대로 꺼내 줌(persisted)
  // 그때 버튼이 계속 막혀 있지 않게 풀어 줌
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setIsRedirecting(false)
    }
    window.addEventListener('pageshow', handlePageShow)
    return () => window.removeEventListener('pageshow', handlePageShow)
  }, [])

  // 입력값 검사: 문제 없으면 true
  const validate = () => {
    const newErrors: LoginErrors = {}

    if (!email) newErrors.email = '이메일을 입력해주세요'
    else if (!EMAIL_REGEX.test(email)) newErrors.email = '올바르지 않은 이메일이에요'
    else if (!email.toLowerCase().endsWith(EMAIL_DOMAIN))
      newErrors.email = 'gsm.hs.kr 이메일만 사용할 수 있어요'

    if (!password) newErrors.password = '비밀번호를 입력해주세요'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!validate()) return

    setIsLoading(true)
    try {
      await login(email, password)
      markLoggedIn() // 로그인 성공을 브라우저에 기록 → 헤더가 로그아웃 버튼으로 바뀜
      // 메인으로 이동 (replace: 뒤로가기를 눌러도 로그인 화면으로 돌아오지 않게 함)
      navigate('/', { replace: true })
    } catch (error) {
      setErrors(toLoginErrors(error))
    } finally {
      setIsLoading(false)
    }
  }

  // DataGSM 로그인: 서버에서 로그인 주소를 받아 그 주소로 페이지 이동
  const handleDataGsmLogin = async () => {
    setErrors({})
    setIsRedirecting(true)
    try {
      const loginUrl = await getDataGsmLoginUrl()
      // 다른 사이트로 이동하므로 버튼은 막힌 채로 둠
      window.location.href = loginUrl
    } catch (error) {
      setErrors({ form: toDataGsmErrorMessage(error) })
      setIsRedirecting(false)
    }
  }

  return (
    <AuthLayout title="로그인">
      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
        <Input
          id="email"
          label="이메일"
          type="email"
          placeholder="wagle@gsm.hs.kr"
          value={email}
          readOnly={isBusy}
          error={errors.email}
          onChange={(e) => {
            setEmail(e.target.value)
            setErrors((prev) => ({ ...prev, email: undefined, form: undefined }))
          }}
        />
        <Input
          id="password"
          label="비밀번호"
          type="password"
          placeholder="••••••"
          value={password}
          readOnly={isBusy}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value)
            setErrors((prev) => ({ ...prev, password: undefined, form: undefined }))
          }}
        />

        {/* 로그인 버튼: 요청 중에는 눌리지 않게 막음 */}
        <button
          type="submit"
          disabled={isBusy}
          className="mt-2 w-full rounded-full bg-cocoa py-2.5 text-sm font-bold text-white shadow disabled:opacity-50"
        >
          {isLoading ? '로그인 중...' : '로그인 하기'}
        </button>

        {/* DataGSM 로그인 버튼: 흰 배경 + cocoa 테두리·글자 (type="button": 폼 제출 안 함) */}
        <button
          type="button"
          onClick={handleDataGsmLogin}
          disabled={isBusy}
          className="w-full rounded-full border border-cocoa bg-white py-2.5 text-sm font-bold text-cocoa shadow disabled:opacity-50"
        >
          {isRedirecting ? 'DataGSM으로 이동 중...' : 'DataGSM으로 로그인'}
        </button>

        {/* 로그인 버튼 아래 에러 문구 */}
        {errors.form && <p className="text-center text-xs text-error">! {errors.form}</p>}
      </form>

      {/* 구분선: 연한 갈색으로 */}
      <hr className="my-5 border-latte/40" />

      {/* 회원가입 링크: 질문 글자는 cocoa, 링크는 연한 갈색(latte) + 밑줄 */}
      <p className="text-center text-sm font-semibold text-cocoa">
        회원이 아니신가요?{' '}
        <Link to="/signup" className="text-latte underline underline-offset-2">
          회원가입
        </Link>
      </p>
    </AuthLayout>
  )
}

export default LoginPage
