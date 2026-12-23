// 부스·공연 위치 (서버 Location). 예: 1-1, 금봉관 2층 강당
// 브라우저에 이미 Location(주소창 정보)이라는 이름이 있어서 헷갈리지 않게 LocationItem으로 지음
export type LocationItem = {
  id: number
  name: string
}
