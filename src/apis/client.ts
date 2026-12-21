// 서버 주소 (끝에 /가 있으면 제거). 비어 있으면 지금 화면과 같은 주소로 요청
const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

// 요청이 실패했을 때 던지는 에러 (status: 400, 401 같은 상태 코드)
export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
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

// 서버가 보낸 에러 메시지 꺼내기 (없으면 기본 문구)
function getErrorMessage(body: unknown, status: number): string {
  if (typeof body === 'string' && body) return body
  if (typeof body === 'object' && body !== null && 'message' in body) {
    if (typeof body.message === 'string' && body.message) return body.message
  }
  return `요청에 실패했어요 (${status})`
}

// 모든 API가 같이 쓰는 요청 함수
async function request<T>(method: string, path: string, data?: unknown): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    credentials: 'include', // 로그인 쿠키(JSESSIONID)를 같이 보냄
    // 보낼 값이 있을 때만 JSON으로 바꿔서 보냄
    headers: data === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data),
  })

  const body = await readBody(response)

  // 200번대가 아니면 에러 던지기
  if (!response.ok) throw new ApiError(response.status, getErrorMessage(body, response.status))

  return body as T
}

// 사용 예: api.get<Booth[]>('/api/booths')
export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, data?: unknown) => request<T>('POST', path, data),
  patch: <T>(path: string, data?: unknown) => request<T>('PATCH', path, data),
  // 이 서버는 삭제할 때도 비밀번호를 body로 받아서 data를 보낼 수 있게 함
  delete: <T>(path: string, data?: unknown) => request<T>('DELETE', path, data),
}
