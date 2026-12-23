import type { User } from '../types/user'
import { ApiError, api } from './client'

// DataGSM 로그인 후 돌아올 주소 (백엔드에 등록된 주소와 끝까지 똑같아야 함, 끝에 / 없음)
// 배포: https://wagle.https.gsmsv.site/oauth/callback, 로컬: http://localhost:5173/oauth/callback
const getRedirectUri = () => `${window.location.origin}/oauth/callback`

// 응답에서 로그인 주소 꺼내기: 글자 그대로 와도, { url } JSON으로 와도 처리
// TODO: 백엔드 API 나오면 실제 응답 형식을 확인하고 한쪽만 남기기
const toLoginUrl = (body: unknown): string => {
  if (typeof body === 'string' && body) return body
  if (typeof body === 'object' && body !== null && 'url' in body && typeof body.url === 'string') {
    return body.url
  }
  throw new ApiError(500, 'UNKNOWN', '로그인 주소를 받지 못했어요')
}

// DataGSM 로그인 주소 받기 (서버가 state를 세션에 저장하므로 쿠키가 꼭 같이 가야 함)
export const getDataGsmLoginUrl = async () => {
  // encodeURIComponent: 주소 안의 :, / 같은 글자가 깨지지 않게 바꿔서 보냄
  const redirectUri = encodeURIComponent(getRedirectUri())
  const body = await api.get<unknown>(`/api/auth/datagsm/login-url?redirectUri=${redirectUri}`)
  return toLoginUrl(body)
}

// DataGSM에서 받은 code, state로 로그인 (성공하면 이메일 로그인과 같은 세션 쿠키를 받음)
export const loginWithDataGsm = (code: string, state: string) =>
  api.post<User>('/api/auth/datagsm/login', { code, state })
