import { ApiError } from '../apis/client'

// DataGSM 로그인 에러 code → 화면 문구
const MESSAGES = new Map<string, string>([
  ['OAUTH_NOT_CONFIGURED', 'DataGSM 로그인을 아직 사용할 수 없어요'],
  ['OAUTH_REDIRECT_URI_NOT_ALLOWED', '허용되지 않은 주소에서 로그인을 시도했어요'],
  ['OAUTH_STATE_INVALID', '로그인 시간이 지났어요. 다시 시도해주세요'],
  ['OAUTH_CODE_INVALID', '로그인 정보가 올바르지 않아요. 다시 시도해주세요'],
  ['OAUTH_PROFILE_NOT_FOUND', 'DataGSM에서 학생 정보를 찾을 수 없어요'],
  ['OAUTH_SERVER_ERROR', 'DataGSM 서버에 문제가 있어요. 잠시 후 다시 시도해주세요'],
])

// 로그인 화면(주소 받기)과 콜백 화면(로그인)이 같이 씀
export const toDataGsmErrorMessage = (error: unknown) => {
  const code = error instanceof ApiError ? error.code : 'UNKNOWN'
  return MESSAGES.get(code) ?? '잠시 후 다시 시도해주세요'
}
