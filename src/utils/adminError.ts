import { ApiError } from '../apis/client'

// 관리자 기능 에러 → 화면 문구
// 403 ADMIN_ONLY: 관리자가 아닌 사람이 관리자 API를 부름. 나머지는 공통 문구
export const toAdminErrorMessage = (error: unknown) => {
  if (error instanceof ApiError && error.status === 403 && error.code === 'ADMIN_ONLY') {
    return '관리자만 할 수 있어요.'
  }
  return '잠시 후 다시 시도해주세요.'
}
