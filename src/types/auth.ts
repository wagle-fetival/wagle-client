// DataGSM 로그인 주소 응답: GET /api/auth/datagsm/login-url
export type DataGsmLoginUrlResponse = {
  url: string // DataGSM 로그인 화면 주소 (state, PKCE 값이 들어 있음)
}
