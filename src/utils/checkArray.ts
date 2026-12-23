// 서버 주소가 잘못되면 목록 대신 다른 내용이 올 수 있어서 배열인지 확인
export function checkArray<T>(value: T[]) {
  if (!Array.isArray(value)) throw new Error('목록이 배열이 아니에요')
  return value
}
