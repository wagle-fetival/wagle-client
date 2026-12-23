import { useState } from 'react'

import { createHallOfFame } from '../apis/hallOfFame'
import { useRecordSubmit } from '../hooks/useRecordSubmit'
import type { Festival } from '../types/festival'
import FestivalSelect from './FestivalSelect'
import Input from './Input'
import RecordForm, { FieldRow } from './RecordForm'
import TextArea from './TextArea'

type HallOfFameRecordFormProps = {
  festivals: Festival[]
  defaultFestivalId: number // 처음에 골라 둘 축제
}

// 1 이상의 정수인지 확인 (빈칸은 Number('') = 0이라 걸러짐)
const isPositiveInteger = (value: number) => Number.isInteger(value) && value >= 1

// 명예의 전당 등록 폼 (시안 AdminRecords.html의 "명예의 전당" 탭)
function HallOfFameRecordForm({ festivals, defaultFestivalId }: HallOfFameRecordFormProps) {
  const [festivalId, setFestivalId] = useState(defaultFestivalId)
  // 숫자 칸도 입력 중에는 글자로 들고 있다가 보낼 때 숫자로 바꿈
  const [year, setYear] = useState('')
  const [rank, setRank] = useState('')
  const [awardName, setAwardName] = useState('')
  const [teamName, setTeamName] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const { isBusy, error, done, fail, submit } = useRecordSubmit()

  const handleSubmit = async () => {
    const yearNumber = Number(year)
    const rankNumber = Number(rank)
    if (!isPositiveInteger(yearNumber)) {
      fail('연도를 숫자로 적어주세요.')
      return
    }
    if (!isPositiveInteger(rankNumber)) {
      fail('순위는 1 이상의 숫자로 적어주세요.')
      return
    }
    if (!awardName.trim() || !teamName.trim() || !title.trim() || !description.trim()) {
      fail('수상명, 팀 이름, 작품 이름, 설명을 모두 적어주세요.')
      return
    }

    const ok = await submit(
      () =>
        createHallOfFame({
          festivalId,
          year: yearNumber,
          rank: rankNumber,
          awardName: awardName.trim(),
          teamName: teamName.trim(),
          title: title.trim(),
          description: description.trim(),
          imageUrl: imageUrl.trim() || undefined, // 선택 칸은 적었을 때만 보냄
        }),
      '수상 기록을 등록했어요.',
    )

    // 성공하면 다음 기록을 바로 적을 수 있게 칸을 비움 (축제·연도는 그대로)
    if (ok) {
      setRank('')
      setAwardName('')
      setTeamName('')
      setTitle('')
      setDescription('')
      setImageUrl('')
    }
  }

  return (
    <RecordForm onSubmit={handleSubmit} isBusy={isBusy} error={error} done={done}>
      <FieldRow>
        <FestivalSelect
          id="hall-festival"
          festivals={festivals}
          value={festivalId}
          onChange={setFestivalId}
          disabled={isBusy}
        />
        <Input
          id="hall-year"
          type="number"
          label="연도"
          placeholder="2026"
          value={year}
          onChange={(event) => setYear(event.target.value)}
          disabled={isBusy}
        />
      </FieldRow>
      <FieldRow>
        <Input
          id="hall-rank"
          type="number"
          label="순위"
          placeholder="1"
          value={rank}
          onChange={(event) => setRank(event.target.value)}
          disabled={isBusy}
        />
        <Input
          id="hall-award"
          label="수상명"
          placeholder="예: 대상"
          value={awardName}
          onChange={(event) => setAwardName(event.target.value)}
          disabled={isBusy}
        />
      </FieldRow>
      <FieldRow>
        <Input
          id="hall-team"
          label="팀 이름"
          placeholder="예: 와구리다"
          value={teamName}
          onChange={(event) => setTeamName(event.target.value)}
          disabled={isBusy}
        />
        <Input
          id="hall-title"
          label="작품 이름"
          placeholder="작품이나 경기 이름"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={isBusy}
        />
      </FieldRow>
      <TextArea
        id="hall-description"
        label="설명"
        placeholder="어떤 작품인지 적어주세요"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        disabled={isBusy}
      />
      <Input
        id="hall-image"
        type="url"
        label="이미지 주소 (선택)"
        placeholder="https://"
        value={imageUrl}
        onChange={(event) => setImageUrl(event.target.value)}
        disabled={isBusy}
      />
    </RecordForm>
  )
}

export default HallOfFameRecordForm
