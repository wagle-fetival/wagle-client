import { Link } from 'react-router-dom'

import AuthLayout from '../components/AuthLayout'
import { useDataGsmLogin } from '../hooks/useDataGsmLogin'

// 로그인 화면 (시안 Login.html): DataGSM 로그인만 있음
// 로그인 기록(markLoggedIn)은 DataGSM에서 돌아오는 OAuthCallbackPage에서 남김
function LoginPage() {
  const { error, isRedirecting, startLogin } = useDataGsmLogin()

  return (
    <AuthLayout
      title="로그인"
      description={
        <>
          DataGSM 계정으로 와글을 시작하세요.
          <br />
          따로 회원가입하지 않아도 돼요.
        </>
      }
    >
      {/* DataGSM 로그인 버튼: 갈색으로 꽉 찬 버튼, 요청 중에는 눌리지 않게 막음 */}
      <button
        type="button"
        onClick={startLogin}
        disabled={isRedirecting}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-wg-btn bg-wg-primary px-4.75 font-semibold text-white disabled:opacity-50"
      >
        {isRedirecting ? 'DataGSM으로 이동 중...' : 'DataGSM으로 로그인'}
      </button>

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
