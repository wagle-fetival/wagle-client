import { api } from './client'

// 로그아웃: 서버 세션을 만료시키고 클라이언트의 로그인 상태도 함께 초기화한다.
// 로그인은 DataGSM으로만 함 → apis/datagsm.ts
export const logout = () => api.post<void>('/api/users/logout')
