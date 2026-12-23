import { Link } from 'react-router-dom'

import AuthLayout from '../components/AuthLayout'
import DataGsmButton from '../components/DataGsmButton'
import { useDataGsmLogin } from '../hooks/useDataGsmLogin'

// 로그인 화면: 가운데 와글 로고 + 한 줄 소개 + DataGSM 로그인 버튼
// 로그인 기록(markLoggedIn)은 DataGSM에서 돌아오는 OAuthCallbackPage에서 남김
function LoginPage() {
  const { error, isRedirecting, startLogin } = useDataGsmLogin()

  return (
    <AuthLayout
      header={
        // 헤더와 같은 로고 이미지를 크게, 제목(h1) 역할은 로고가 맡음
        <div className="flex flex-col items-center gap-3 text-center">
          <h1>
            <img src="/logo.png" alt="와글" className="h-12 w-auto" />
          </h1>
          <p className="text-[15px] leading-[1.6] text-wg-sub">GSM 축제를 한곳에서</p>
        </div>
      }
    >
      {/* DataGSM 로그인 버튼: 요청 중에는 눌리지 않게 막음 (로직 그대로) */}
      <DataGsmButton
        label="DataGSM으로 로그인"
        isRedirecting={isRedirecting}
        onClick={startLogin}
      />

      {/* 로그인 주소를 못 받았을 때: 실패 화면과 같은 빨간 테두리 상자 */}
      {error && (
        <p
          role="alert"
          className="rounded-wg-btn border border-wg-danger px-3.75 py-3.5 leading-[1.6] font-semibold text-wg-danger"
        >
          {error}
        </p>
      )}

      {/* 학교 계정 안내: 위에 구분선 */}
      <p className="border-t border-wg-line pt-4.25 text-[13px] leading-[1.7] text-wg-sub">
        @gsm.hs.kr 학교 계정만 이용할 수 있어요. 로그인하면 부스와 공연을 등록하고 응원 톡을 보낼 수
        있어요.
      </p>

      <Link
        to="/"
        className="inline-flex min-h-9.25 items-center self-center text-[13px] font-semibold text-wg-primary hover:text-wg-text"
      >
        로그인 없이 둘러보기
      </Link>
    </AuthLayout>
  )
}

export default LoginPage
