import type { SportKey } from '../types/sports'

// 탭에 보여줄 종목 (디자인 순서: 축구, 농구, 피구)
// label: 화면 글자이자 대진표 데이터의 sport 값
// TODO: 백엔드 API 나오면 종목 이름이 이 label과 같은지 확인하기
export const SPORTS: { key: SportKey; label: string }[] = [
  { key: 'soccer', label: '축구' },
  { key: 'basketball', label: '농구' },
  { key: 'dodgeball', label: '피구' },
]

// 주소의 ?sport= 값 → 종목 (없거나 모르는 값이면 첫 종목인 축구)
export const toSportKey = (value: string | null): SportKey =>
  SPORTS.find((sport) => sport.key === value)?.key ?? SPORTS[0].key

// 종목 → 화면 글자 (예: basketball → 농구)
export const toSportLabel = (key: SportKey) =>
  SPORTS.find((sport) => sport.key === key)?.label ?? key
