// 학년 (1, 2, 3 중 하나)
export type Grade = 1 | 2 | 3

// 서버가 보내주는 부스 정보 (화면에서 쓸 값만 적음)
export type Booth = {
  boothId: number
  festivalId: number
  userId: number // 등록한 사람 번호 (내 정보 페이지에서 내 부스만 고를 때 씀)
  name: string // 부스 이름 (예: 라면가게)
  description: string // 부스 설명
  locationName: string | null // 위치 이름 (예: 1-1). 없으면 null
  categoryName: string | null // 분류 이름 (예: 음식). 없으면 null
  grade: Grade | null // 학년. 기존 부스는 null → 화면에 "미지정"
  posterUrl: string | null // 포스터 경로 (예: /uploads/booth-poster/a.jpg). 없으면 null
}
