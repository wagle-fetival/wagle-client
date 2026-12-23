// 서버가 보내주는 회원 정보 (화면에서 쓸 값만 적음)
export type User = {
  userId: number // 서버가 붙인 회원 번호 (학번 아님)
  email: string
  name: string
  profileImage: string | null
  role: string
  // 학번 (백엔드 추가 예정). 선생님처럼 학번이 없는 계정은 null, 배포 전 서버는 필드 자체가 없음
  studentNumber?: number | null
}
