// 서버가 보내주는 회원 정보 (화면에서 쓸 값만 적음)
export type User = {
  userId: number
  email: string
  name: string
  profileImage: string | null
  role: string
}
