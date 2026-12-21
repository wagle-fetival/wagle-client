import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'

import AuthLayout from '../components/AuthLayout'
import Input from '../components/Input'

type LoginErrors = {
  email?: string
  password?: string
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<LoginErrors>({})

  // 입력값 검사: 문제 없으면 true
  const validate = () => {
    const newErrors: LoginErrors = {}

    if (!email) newErrors.email = '이메일을 입력해주세요'
    else if (!EMAIL_REGEX.test(email)) newErrors.email = '올바르지 않은 이메일이에요'

    if (!password) newErrors.password = '비밀번호를 입력해주세요'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!validate()) return

    // TODO: 백엔드 API 나오면 여기서 로그인 요청
    console.log('로그인 시도', { email, password })
  }

  return (
    <AuthLayout title="로그인">
      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
        <Input
          id="email"
          label="이메일"
          type="email"
          placeholder="wagle@example.com"
          value={email}
          error={errors.email}
          onChange={(e) => {
            setEmail(e.target.value)
            setErrors((prev) => ({ ...prev, email: undefined }))
          }}
        />
        <Input
          id="password"
          label="비밀번호"
          type="password"
          placeholder="••••••"
          value={password}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value)
            setErrors((prev) => ({ ...prev, password: undefined }))
          }}
        />

        {/* 로그인 버튼: brown-dark → cocoa */}
        <button
          type="submit"
          className="mt-2 h-11 w-full rounded-xl bg-cocoa text-sm font-bold text-white shadow-sm transition hover:bg-chestnut focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-latte/30"
        >
          로그인 하기
        </button>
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
