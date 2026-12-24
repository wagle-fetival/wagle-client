import { useState } from 'react'

import { createTeam } from '../apis/team'
import { useRecordSubmit } from '../hooks/useRecordSubmit'
import type { Festival } from '../types/festival'
import FestivalSelect from './FestivalSelect'
import Input from './Input'
import RecordForm, { FieldRow } from './RecordForm'
import TextArea from './TextArea'

type TeamRecordFormProps = {
  festivals: Festival[]
  defaultFestivalId: number // 처음에 골라 둘 축제
}

// 참가 팀 등록 폼 (시안 AdminRecords.html의 "참가 팀" 탭)
function TeamRecordForm({ festivals, defaultFestivalId }: TeamRecordFormProps) {
  const [festivalId, setFestivalId] = useState(defaultFestivalId)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [members, setMembers] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const { isBusy, error, done, fail, submit } = useRecordSubmit()

  const handleSubmit = async () => {
    if (!name.trim() || !description.trim()) {
      fail('팀 이름과 팀 소개를 적어주세요.')
      return
    }

    const ok = await submit(
      () =>
        createTeam(festivalId, {
          name: name.trim(),
          description: description.trim(),
          // 선택 칸은 적었을 때만 보냄
          members: members.trim() || undefined,
          imageUrl: imageUrl.trim() || undefined,
        }),
      '참가 팀을 등록했어요.',
    )

    // 성공하면 다음 팀을 바로 적을 수 있게 칸을 비움 (축제는 그대로)
    if (ok) {
      setName('')
      setDescription('')
      setMembers('')
      setImageUrl('')
    }
  }

  return (
    <RecordForm onSubmit={handleSubmit} isBusy={isBusy} error={error} done={done}>
      <FestivalSelect
        id="team-festival"
        festivals={festivals}
        value={festivalId}
        onChange={setFestivalId}
        disabled={isBusy}
      />
      <Input
        id="team-name"
        label="팀 이름"
        placeholder="예: 와구리다"
        value={name}
        onChange={(event) => setName(event.target.value)}
        disabled={isBusy}
      />
      <TextArea
        id="team-description"
        label="팀 소개"
        placeholder="어떤 팀인지 적어주세요"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        disabled={isBusy}
      />
      <FieldRow>
        <Input
          id="team-members"
          label="팀원 (선택)"
          placeholder="이름을 쉼표로 나눠 적어주세요"
          value={members}
          onChange={(event) => setMembers(event.target.value)}
          disabled={isBusy}
        />
        <Input
          id="team-image"
          type="url"
          label="이미지 주소 (선택)"
          placeholder="https://"
          value={imageUrl}
          onChange={(event) => setImageUrl(event.target.value)}
          disabled={isBusy}
        />
      </FieldRow>
    </RecordForm>
  )
}

export default TeamRecordForm
