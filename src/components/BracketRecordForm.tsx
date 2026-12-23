import { useState } from 'react'

import { createBracket } from '../apis/bracket'
import { useRecordSubmit } from '../hooks/useRecordSubmit'
import type { Festival } from '../types/festival'
import type { BracketNode } from '../types/sports'
import FestivalSelect from './FestivalSelect'
import Input from './Input'
import RecordForm, { FieldRow } from './RecordForm'

type BracketRecordFormProps = {
  festivals: Festival[]
  defaultFestivalId: number // 처음에 골라 둘 축제 (보통 체육대회)
}

const SLOT_LABELS = ['첫째 칸 팀', '둘째 칸 팀', '셋째 칸 팀', '넷째 칸 팀']
const FINALIST_LABELS = ['결승 진출 (첫째·둘째 중)', '결승 진출 (셋째·넷째 중)']

// 빈칸이면 null ("미정"), 아니면 앞뒤 공백을 뺀 팀 이름
const toTeam = (value: string) => value.trim() || null

// 입력이 대진표 규칙에 맞는지 확인. 틀리면 문구, 맞으면 null
const checkBracket = (slots: string[], finalists: string[], winner: string) => {
  const [s1, s2, s3, s4] = slots.map((slot) => slot.trim())
  const [f1, f2] = finalists.map((finalist) => finalist.trim())
  const w = winner.trim()

  // 같은 이름이 두 칸에 있으면 누가 올라갔는지 알 수 없음
  const filled = [s1, s2, s3, s4].filter(Boolean)
  if (new Set(filled).size !== filled.length) return '같은 팀 이름이 두 칸에 있어요.'
  // 위로 올라간 팀은 바로 아래 두 칸 중 하나여야 함
  if (f1 && f1 !== s1 && f1 !== s2) return '결승 진출(첫째·둘째 중)은 첫째나 둘째 칸 팀이어야 해요.'
  if (f2 && f2 !== s3 && f2 !== s4) return '결승 진출(셋째·넷째 중)은 셋째나 넷째 칸 팀이어야 해요.'
  if (w && w !== f1 && w !== f2) return '우승은 결승 진출 팀 중 하나여야 해요.'
  return null
}

// 대진표 등록 폼 (시안 AdminRecords.html의 "대진표" 탭) - 지금은 4팀 대진만
// TODO: 8팀 이상(시안: 최대 64팀) 대진표는 칸을 늘리는 기능을 만든 뒤 등록할 수 있게 하기
function BracketRecordForm({ festivals, defaultFestivalId }: BracketRecordFormProps) {
  const [festivalId, setFestivalId] = useState(defaultFestivalId)
  const [sport, setSport] = useState('')
  const [slots, setSlots] = useState(['', '', '', '']) // 맨 아래 팀 4칸
  const [finalists, setFinalists] = useState(['', '']) // 결승 진출 2칸
  const [winner, setWinner] = useState('')
  const { isBusy, error, done, fail, submit } = useRecordSubmit()

  // 배열에서 index번째 칸만 바꾼 새 배열 만들기 (state는 직접 고치면 안 됨)
  const changeAt = (list: string[], index: number, value: string) =>
    list.map((item, i) => (i === index ? value : item))

  const handleSubmit = async () => {
    if (!sport.trim()) {
      fail('종목을 적어주세요.')
      return
    }
    const message = checkBracket(slots, finalists, winner)
    if (message) {
      fail(message)
      return
    }

    // 맨 위 우승 칸 → 결승 진출 2칸 → 맨 아래 팀 4칸 순서의 나무 모양 (types/sports.ts)
    const root: BracketNode = {
      team: toTeam(winner),
      children: [
        {
          team: toTeam(finalists[0]),
          children: [{ team: toTeam(slots[0]) }, { team: toTeam(slots[1]) }],
        },
        {
          team: toTeam(finalists[1]),
          children: [{ team: toTeam(slots[2]) }, { team: toTeam(slots[3]) }],
        },
      ],
    }

    const ok = await submit(
      () => createBracket(festivalId, sport.trim(), root),
      '대진표를 등록했어요.',
    )

    // 성공하면 다음 종목을 바로 적을 수 있게 칸을 비움 (축제는 그대로)
    if (ok) {
      setSport('')
      setSlots(['', '', '', ''])
      setFinalists(['', ''])
      setWinner('')
    }
  }

  return (
    <RecordForm onSubmit={handleSubmit} isBusy={isBusy} error={error} done={done}>
      <FieldRow>
        <FestivalSelect
          id="bracket-festival"
          festivals={festivals}
          value={festivalId}
          onChange={setFestivalId}
          disabled={isBusy}
        />
        <Input
          id="bracket-sport"
          label="종목"
          placeholder="예: 축구"
          value={sport}
          onChange={(event) => setSport(event.target.value)}
          disabled={isBusy}
        />
      </FieldRow>
      <FieldRow>
        {SLOT_LABELS.map((label, index) => (
          <Input
            key={label}
            id={`bracket-slot-${index}`}
            label={label}
            placeholder="비워두면 미정"
            value={slots[index]}
            onChange={(event) => setSlots(changeAt(slots, index, event.target.value))}
            disabled={isBusy}
          />
        ))}
      </FieldRow>
      <FieldRow>
        {FINALIST_LABELS.map((label, index) => (
          <Input
            key={label}
            id={`bracket-final-${index}`}
            label={label}
            placeholder="비워두면 미정"
            value={finalists[index]}
            onChange={(event) => setFinalists(changeAt(finalists, index, event.target.value))}
            disabled={isBusy}
          />
        ))}
      </FieldRow>
      <Input
        id="bracket-winner"
        label="우승"
        placeholder="비워두면 미정"
        value={winner}
        onChange={(event) => setWinner(event.target.value)}
        disabled={isBusy}
      />
      {/* 시안 문장의 "최대 64팀까지 늘릴 수 있어요" 대신 지금 할 수 있는 만큼만 안내 */}
      <p className="text-[13px] leading-[1.6] text-wg-sub">
        위로 올라간 팀은 바로 아래 두 칸 중 하나여야 해요. 지금은 4팀 대진표만 등록할 수 있어요.
      </p>
    </RecordForm>
  )
}

export default BracketRecordForm
