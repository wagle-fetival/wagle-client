import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'

import AuthLayout from '../components/AuthLayout'
import Input from '../components/Input'

type SignupErrors = {
  name?: string
  email?: string
  code?: string
  password?: string
  passwordConfirm?: string
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function SignupPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [isCodeSent, setIsCodeSent] = useState(false)
  const [isCodeVerified, setIsCodeVerified] = useState(false)
  const [errors, setErrors] = useState<SignupErrors>({})

  // 특정 칸의 에러 하나만 지우기
  const clearError = (field: keyof SignupErrors) => {
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  // 이메일 검사: 문제 있으면 에러 문구, 없으면 undefined
  const checkEmail = () => {
    if (!email) return '이메일을 입력해주세요'
    if (!EMAIL_REGEX.test(email)) return '올바르지 않은 이메일이에요'
    return undefined
  }

  // 인증 요청 버튼
  const handleRequestCode = () => {
    const emailError = checkEmail()
    if (emailError) {
      setErrors((prev) => ({ ...prev, email: emailError }))
      return
    }

    // TODO: 백엔드 API 나오면 인증 메일 요청
    console.log('인증 요청', email)
    setIsCodeVerified(false)
    setCode('')
    clearError('code')
    setIsCodeSent(true)
  }

  // 인증번호 확인 버튼
  const handleVerifyCode = () => {
    if (code.length !== 6) {
      setErrors((prev) => ({ ...prev, code: '인증번호 6자리를 입력해주세요' }))
      return
    }

    // TODO: 백엔드 API 나오면 인증번호 확인 요청
    console.log('인증번호 확인', code)
    // 인증 API가 연결되면 성공 응답을 받은 경우에만 true로 설정합니다.
    setIsCodeVerified(false)
    setErrors((prev) => ({
      ...prev,
      code: '인증 기능을 사용할 수 없습니다. 잠시 후 다시 시도해주세요.',
    }))
  }

  // 가입하기 전 전체 검사
  const validate = () => {
    const newErrors: SignupErrors = {}

    if (!name) newErrors.name = '이름을 입력해주세요'
    newErrors.email = checkEmail()
    if (!isCodeSent || !isCodeVerified) {
      newErrors.code = '이메일 인증을 완료해주세요'
    }
    if (!password) newErrors.password = '비밀번호를 입력해주세요'
    if (password !== passwordConfirm) newErrors.passwordConfirm = '비밀번호가 달라요'

    setErrors(newErrors)
    return Object.values(newErrors).every((message) => !message)
  }

  // 가입하기 버튼
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!validate()) return

    // TODO: 백엔드 API 나오면 회원가입 요청 후 로그인 페이지로 이동
    console.log('회원가입 시도', { name, email, password })
  }

  return (
    <AuthLayout title="회원가입">
      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
        <Input
          id="name"
          label="이름"
          placeholder="홍길동"
          value={name}
          error={errors.name}
          onChange={(e) => {
            setName(e.target.value)
            clearError('name')
          }}
        />
        <Input
          id="email"
          label="이메일"
          type="email"
          placeholder="wagle@example.com"
          value={email}
          error={errors.email}
          onChange={(e) => {
            setEmail(e.target.value)
            setIsCodeSent(false)
            setIsCodeVerified(false)
            setCode('')
            clearError('email')
            clearError('code')
          }}
          action={
            // 인증 요청 버튼: brown-dark → chestnut
            <button
              type="button"
              onClick={handleRequestCode}
              className="h-10 shrink-0 rounded-xl bg-chestnut px-4 text-xs font-bold text-white transition hover:bg-cocoa focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-latte"
            >
              인증 요청
            </button>
          }
        />

        {/* 인증 요청을 눌렀을 때만 보여줌 */}
        {isCodeSent && (
          <div className="flex flex-col gap-1">
            <Input
              id="code"
              label="인증번호"
              inputMode="numeric"
              maxLength={6}
              placeholder="6자리 코드"
              value={code}
              error={errors.code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, '')) // 숫자만 남김
                setIsCodeVerified(false)
                clearError('code')
              }}
              action={
                // 확인 버튼: 노란색 → 연한 갈색(latte) + 흰 글자
                <button
                  type="button"
                  onClick={handleVerifyCode}
                  className="h-10 shrink-0 rounded-xl bg-latte px-5 text-xs font-bold text-white transition hover:bg-cocoa focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-latte"
                >
                  확인
                </button>
              }
            />
            {/* 안내 문구: brown → caramel */}
            {!errors.code && (
              <p className="text-center text-xs text-caramel">
                메일로 받은 인증번호를 입력해주세요
              </p>
            )}
          </div>
        )}

        <Input
          id="password"
          label="비밀번호"
          type="password"
          placeholder="••••••"
          value={password}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value)
            clearError('password')
          }}
        />
        <Input
          id="passwordConfirm"
          label="비밀번호 확인"
          type="password"
          placeholder="••••••"
          value={passwordConfirm}
          error={errors.passwordConfirm}
          onChange={(e) => {
            setPasswordConfirm(e.target.value)
            clearError('passwordConfirm')
          }}
        />

        {/* 가입하기 버튼: brown-dark → cocoa */}
        <button
          type="submit"
          className="mt-2 h-11 w-full rounded-xl bg-cocoa text-sm font-bold text-white shadow-sm transition hover:bg-chestnut focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-latte/30"
        >
          가입하기
        </button>
      </form>

      {/* 로그인 링크: 로그인 페이지와 같은 스타일 */}
      <p className="mt-5 text-center text-sm font-semibold text-cocoa">
        이미 계정이 있으신가요?{' '}
        <Link to="/login" className="text-latte underline underline-offset-2">
          로그인
        </Link>
      </p>
    </AuthLayout>
  )
}

export default SignupPage
