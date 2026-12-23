import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { ApiError } from '../apis/client'
import { sendEmailCode, verifyEmailCode } from '../apis/email'
import { signup } from '../apis/user'
import AuthLayout from '../components/AuthLayout'
import Input from '../components/Input'

type SignupErrors = {
  name?: string
  email?: string
  code?: string
  password?: string
  passwordConfirm?: string
  form?: string // 가입하기 버튼 아래에 보여줄 에러
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EMAIL_DOMAIN = '@gsm.hs.kr' // 이 도메인만 가입 가능
const DOMAIN_ERROR = 'gsm.hs.kr 이메일만 사용할 수 있어요'

// 한글 2~5자 (가~힣: 완성된 한글 글자만, ㄱ·ㅏ 같은 낱자는 안 됨)
const NAME_REGEX = /^[가-힣]{2,5}$/

// 8자 이상 + 영문, 숫자, 특수문자 각 1개 이상
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/

// 서버 에러 code → 화면 문구 (인증번호 요청)
const SEND_ERRORS: Record<string, string> = {
  EMAIL_DUPLICATED: '이미 가입된 이메일이에요',
  EMAIL_DOMAIN_NOT_ALLOWED: DOMAIN_ERROR,
}

// 서버 에러 code → 화면 문구 (인증번호 확인)
const VERIFY_ERRORS: Record<string, string> = {
  VERIFICATION_CODE_MISMATCH: '인증번호가 달라요',
  VERIFICATION_CODE_EXPIRED: '인증번호가 만료됐어요. 다시 요청해주세요',
  VERIFICATION_NOT_FOUND: '인증 요청을 다시 해주세요',
}

// 에러에 맞는 문구 찾기. 목록에 없거나 서버에 연결이 안 되면 기본 문구 사용
const findMessage = (error: unknown, messages: Record<string, string>, fallback: string) =>
  (error instanceof ApiError && messages[error.code]) || fallback

// 가입 실패 → 어느 자리에 어떤 문구를 보여줄지 정하기
const toSignupErrors = (error: unknown): SignupErrors => {
  if (error instanceof ApiError) {
    if (error.code === 'EMAIL_DUPLICATED') return { email: '이미 가입된 이메일이에요' }
    if (error.code === 'EMAIL_NOT_VERIFIED') return { code: '이메일 인증을 완료해주세요' }
    if (error.code === 'INVALID_NAME') return { name: error.message }
    if (error.code === 'INVALID_PASSWORD_FORMAT') return { password: error.message }
    if (error.code === 'EMAIL_DOMAIN_NOT_ALLOWED')
      return { email: 'gsm.hs.kr 이메일만 가입할 수 있어요' }
    // 그 밖의 서버 에러는 서버 message를 그대로 보여줌
    // (UNKNOWN: 응답에 code가 없음. 예: 서버가 꺼져서 개발용 프록시가 대신 준 에러 → 아래 기본 문구)
    if (error.code !== 'UNKNOWN') return { form: error.message }
  }
  // code 없는 응답이거나, 인터넷 끊김처럼 응답 자체가 없을 때
  return { form: '잠시 후 다시 시도해주세요' }
}

function SignupPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [isCodeSent, setIsCodeSent] = useState(false)
  const [isCodeVerified, setIsCodeVerified] = useState(false)
  const [isLoading, setIsLoading] = useState(false) // 인증 요청·확인 응답을 기다리는 중인지
  const [isSubmitting, setIsSubmitting] = useState(false) // 가입 응답을 기다리는 중인지
  const [errors, setErrors] = useState<SignupErrors>({})

  const isBusy = isLoading || isSubmitting // 어떤 요청이든 진행 중이면 true

  // 특정 칸의 에러와 가입하기 버튼 아래 에러 지우기
  const clearError = (field: keyof SignupErrors) => {
    setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }))
  }

  // 이메일 검사: 문제 있으면 에러 문구, 없으면 undefined
  const checkEmail = () => {
    if (!email) return '이메일을 입력해주세요'
    if (!EMAIL_REGEX.test(email)) return '올바르지 않은 이메일이에요'
    if (!email.toLowerCase().endsWith(EMAIL_DOMAIN)) return DOMAIN_ERROR
    return undefined
  }

  // 인증 요청 버튼
  const handleRequestCode = async () => {
    const emailError = checkEmail()
    if (emailError) {
      setErrors((prev) => ({ ...prev, email: emailError }))
      return
    }

    setIsLoading(true)
    try {
      await sendEmailCode(email)
      // 성공했을 때만 인증번호 칸을 보여줌
      setIsCodeSent(true)
      setIsCodeVerified(false)
      setCode('')
      clearError('email')
      clearError('code')
    } catch (error) {
      const message = findMessage(error, SEND_ERRORS, '인증 요청에 실패했어요')
      setErrors((prev) => ({ ...prev, email: message }))
    } finally {
      setIsLoading(false)
    }
  }

  // 인증번호 확인 버튼
  const handleVerifyCode = async () => {
    if (code.length !== 6) {
      setErrors((prev) => ({ ...prev, code: '인증번호 6자리를 입력해주세요' }))
      return
    }

    setIsLoading(true)
    try {
      await verifyEmailCode(email, code)
      setIsCodeVerified(true)
      clearError('code')
    } catch (error) {
      const message = findMessage(error, VERIFY_ERRORS, '인증번호 확인에 실패했어요')
      setErrors((prev) => ({ ...prev, code: message }))
    } finally {
      setIsLoading(false)
    }
  }

  // 가입하기 전 전체 검사
  const validate = () => {
    const newErrors: SignupErrors = {}

    const trimmedName = name.trim() // 앞뒤 공백 빼기
    if (!trimmedName) newErrors.name = '이름을 입력해주세요'
    else if (!NAME_REGEX.test(trimmedName)) newErrors.name = '이름은 한글 2~5자로 입력해주세요'
    newErrors.email = checkEmail()
    if (!isCodeVerified) {
      const message = '이메일 인증을 완료해주세요'
      // 인증번호 칸이 아직 없으면 이메일 칸 아래에 보여줌
      if (isCodeSent) newErrors.code = message
      else newErrors.email ??= message
    }
    if (!password) newErrors.password = '비밀번호를 입력해주세요'
    else if (!PASSWORD_REGEX.test(password))
      newErrors.password = '비밀번호는 8자 이상, 영문·숫자·특수문자를 포함해야 해요'
    if (password !== passwordConfirm) newErrors.passwordConfirm = '비밀번호가 달라요'

    setErrors(newErrors)
    return Object.values(newErrors).every((message) => !message)
  }

  // 가입하기 버튼
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!validate()) return

    setIsSubmitting(true)
    try {
      await signup(name.trim(), email, password) // 검사한 것과 같은 값(공백 뺀 이름)을 보냄
      // 로그인으로 이동 (replace: 뒤로가기를 눌러도 가입 화면으로 돌아오지 않게 함)
      navigate('/login', { replace: true })
    } catch (error) {
      const newErrors = toSignupErrors(error)
      setErrors(newErrors)
      // 서버가 인증이 안 됐다고 하면, 다시 인증할 수 있게 버튼과 칸을 풀어줌
      if (newErrors.code) setIsCodeVerified(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout title="회원가입">
      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
        <Input
          id="name"
          label="이름"
          placeholder="홍길동"
          value={name}
          readOnly={isSubmitting}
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
          placeholder="wagle@gsm.hs.kr"
          value={email}
          readOnly={isBusy} // 응답을 기다리는 동안 이메일이 바뀌지 않게 함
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
              disabled={isBusy || isCodeVerified}
              className="shrink-0 rounded-full bg-chestnut px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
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
              readOnly={isBusy || isCodeVerified}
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
                  disabled={isBusy || isCodeVerified}
                  className="shrink-0 rounded-full bg-latte px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
                >
                  확인
                </button>
              }
            />
            {/* 안내 문구: brown → caramel */}
            {!errors.code && (
              <p className="text-center text-xs text-caramel">
                {isCodeVerified
                  ? '이메일 인증이 완료됐어요'
                  : '메일로 받은 인증번호를 입력해주세요'}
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
          readOnly={isSubmitting}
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
          readOnly={isSubmitting}
          error={errors.passwordConfirm}
          onChange={(e) => {
            setPasswordConfirm(e.target.value)
            clearError('passwordConfirm')
          }}
        />

        {/* 가입하기 버튼: 요청 중에는 눌리지 않게 막음 */}
        <button
          type="submit"
          disabled={isBusy}
          className="mt-2 w-full rounded-full bg-cocoa py-2.5 text-sm font-bold text-white shadow disabled:opacity-50"
        >
          {isSubmitting ? '가입 중...' : '가입하기'}
        </button>

        {/* 가입하기 버튼 아래 에러 문구 */}
        {errors.form && <p className="text-center text-xs text-error">! {errors.form}</p>}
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
