import { markLoggedOut } from '../utils/auth'

// 서버 주소 (끝에 /가 있으면 제거). 비어 있으면 지금 화면과 같은 주소로 요청
const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

// 서버가 준 파일 경로(예: /uploads/profile/a.jpg)를 화면에서 열 수 있는 주소로 바꾸기
// 개발: BASE_URL이 비어 있어서 '/uploads/...' 그대로 → Vite 프록시가 백엔드로 전달
// 배포: 'https://wagle-api.https.gsmsv.site/uploads/...' (VITE_API_URL을 앞에 붙임)
// 이미 http(s)로 시작하는 전체 주소면 그대로 씀
export const toServerUrl = (path: string) =>
  /^https?:\/\//.test(path) ? path : `${BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`

// 요청이 실패했을 때 던지는 에러
export class ApiError extends Error {
  status: number // 상태 코드 (400, 401 등)
  code: string // 서버가 정한 에러 종류 (예: EMAIL_DUPLICATED)

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

// 응답 읽기: JSON이면 객체로, 아니면 글자 그대로
async function readBody(response: Response): Promise<unknown> {
  const text = await response.text()
  const isJson = response.headers.get('content-type')?.includes('json')
  if (!text || !isJson) return text

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

// 실패 응답 { code, message }를 ApiError로 바꾸기 (없는 값은 기본값 사용)
function toApiError(status: number, body: unknown): ApiError {
  const { code, message } = (typeof body === 'object' && body !== null ? body : {}) as {
    code?: unknown
    message?: unknown
  }

  return new ApiError(
    status,
    typeof code === 'string' && code ? code : 'UNKNOWN',
    typeof message === 'string' && message ? message : `요청에 실패했어요 (${status})`,
  )
}

// 모든 API가 같이 쓰는 요청 함수
async function request<T>(method: string, path: string, data?: unknown): Promise<T> {
  // 파일(사진)은 FormData로 그대로 보냄. Content-Type은 브라우저가 알아서 정함 (직접 쓰면 안 됨)
  const isForm = data instanceof FormData
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    credentials: 'include', // 로그인 쿠키(JSESSIONID)를 같이 보냄
    // 보낼 값이 있을 때만 JSON으로 바꿔서 보냄
    headers: data === undefined || isForm ? undefined : { 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : isForm ? data : JSON.stringify(data),
  })

  const body = await readBody(response)

  // 200번대가 아니면 에러 던지기 (200, 201은 모두 성공)
  if (!response.ok) {
    // 세션이 만료되면 헤더가 오래된 로그인 상태를 계속 표시하지 않도록 초기화한다.
    if (response.status === 401) markLoggedOut()
    throw toApiError(response.status, body)
  }

  return body as T
}

// 사용 예: api.get<Booth[]>('/api/booths')
export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, data?: unknown) => request<T>('POST', path, data),
  // put: 값을 통째로 정할 때 (예: 응원 톡 잠금)
  put: <T>(path: string, data?: unknown) => request<T>('PUT', path, data),
  patch: <T>(path: string, data?: unknown) => request<T>('PATCH', path, data),
  // 이 서버는 삭제할 때도 비밀번호를 body로 받아서 data를 보낼 수 있게 함
  delete: <T>(path: string, data?: unknown) => request<T>('DELETE', path, data),
}
