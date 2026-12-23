import { useState } from 'react'

import { createFestival } from '../apis/festival'
import { useRecordSubmit } from '../hooks/useRecordSubmit'
import type { Festival } from '../types/festival'
import Input from './Input'
import RecordForm, { FieldRow } from './RecordForm'
import TextArea from './TextArea'

type FestivalRecordFormProps = {
  onCreated: (festival: Festival) => void // 등록한 축제를 다른 탭의 축제 목록에 넣기
}

// 축제 등록 폼 (시안 AdminRecords.html의 "축제" 탭)
function FestivalRecordForm({ onCreated }: FestivalRecordFormProps) {
  const [name, setName] = useState('')
  const [year, setYear] = useState('') // 입력 중에는 글자, 보낼 때 숫자로 바꿈
  const [startDate, setStartDate] = useState('') // input type="date"는 'YYYY-MM-DD' 글자를 줌
  const [endDate, setEndDate] = useState('')
  const [description, setDescription] = useState('')
  const [password, setPassword] = useState('')
  const { isBusy, error, done, fail, submit } = useRecordSubmit()

  const handleSubmit = async () => {
    const yearNumber = Number(year)
    if (!name.trim() || !description.trim() || !startDate || !endDate || !password) {
      fail('비어 있는 칸을 모두 적어주세요.')
      return
    }
    if (!Number.isInteger(yearNumber) || yearNumber < 1) {
      fail('연도를 숫자로 적어주세요.')
      return
    }
    // 'YYYY-MM-DD' 글자는 글자끼리 비교해도 날짜 순서와 같음
    if (endDate < startDate) {
      fail('끝나는 날짜는 시작 날짜와 같거나 뒤여야 해요.')
      return
    }

    const ok = await submit(async () => {
      const festival = await createFestival({
        name: name.trim(),
        year: yearNumber,
        startDate,
        endDate,
        description: description.trim(),
        password,
      })
      onCreated(festival)
    }, '축제를 등록했어요.')

    if (ok) {
      setName('')
      setYear('')
      setStartDate('')
      setEndDate('')
      setDescription('')
      setPassword('')
    }
  }

  return (
    <RecordForm onSubmit={handleSubmit} isBusy={isBusy} error={error} done={done}>
      <FieldRow>
        <Input
          id="festival-name"
          label="축제 이름"
          placeholder="예: 동백제"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={isBusy}
        />
        <Input
          id="festival-year"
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
          id="festival-start"
          type="date"
          label="시작 날짜"
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
          disabled={isBusy}
        />
        <Input
          id="festival-end"
          type="date"
          label="끝나는 날짜"
          value={endDate}
          onChange={(event) => setEndDate(event.target.value)}
          disabled={isBusy}
        />
      </FieldRow>
      <TextArea
        id="festival-description"
        label="축제 설명"
        placeholder="어떤 축제인지 적어주세요"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        disabled={isBusy}
      />
      <Input
        id="festival-password"
        type="password"
        label="비밀번호"
        placeholder="비밀번호"
        hint="수정하거나 삭제할 때 필요해요. 잊지 않게 적어두세요."
        // 브라우저가 로그인 비밀번호를 자동으로 채우지 않게 함
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        disabled={isBusy}
      />
    </RecordForm>
  )
}

export default FestivalRecordForm
