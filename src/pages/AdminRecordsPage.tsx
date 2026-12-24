import { useState } from 'react'

import AdminLayout from '../components/AdminLayout'
import BracketRecordForm from '../components/BracketRecordForm'
import FestivalRecordForm from '../components/FestivalRecordForm'
import HallOfFameRecordForm from '../components/HallOfFameRecordForm'
import PillButton from '../components/PillButton'
import TeamRecordForm from '../components/TeamRecordForm'
import { useFestivals } from '../hooks/useFestivals'
import type { Festival } from '../types/festival'

// 팀 결정: 체육대회는 대진표를 보여주지 않아서 관리자 "대진표" 탭도 숨김
// TODO: 대진표를 다시 보여주기로 하면 true로 바꾸기 (BracketRecordForm, apis/bracket.ts는 남겨 둠)
const SHOW_BRACKET_TAB: boolean = false

// 자료 종류 탭 (시안 순서 그대로)
type RecordTab = 'team' | 'hallOfFame' | 'bracket' | 'festival'
const ALL_TABS: { id: RecordTab; label: string }[] = [
  { id: 'team', label: '참가 팀' },
  { id: 'hallOfFame', label: '명예의 전당' },
  { id: 'bracket', label: '대진표' },
  { id: 'festival', label: '축제' },
]
// 화면에 보여줄 탭 (대진표는 SHOW_BRACKET_TAB이 true일 때만)
const TABS = ALL_TABS.filter((item) => SHOW_BRACKET_TAB || item.id !== 'bracket')

// 흰 테두리 버튼 (다시 시도)
const OUTLINE_BUTTON =
  'inline-flex min-h-10.25 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold whitespace-nowrap text-wg-primary'

// 이름이 "체육대회"인 축제 중 가장 최근 해 (축제 id는 코드에 쓰지 않고 이름으로 찾음). 없으면 undefined
const findSportsFestival = (festivals: Festival[]) =>
  festivals.filter((festival) => festival.name === '체육대회').sort((a, b) => b.year - a.year)[0]

// 관리자: 축제 자료 등록 (시안 AdminRecords.html): /admin/records
function AdminRecordsPage() {
  return (
    <AdminLayout
      active="records"
      title="축제 자료 등록"
      description="축제, 참가 팀, 수상 기록을 올려요."
    >
      <RecordsContent />
    </AdminLayout>
  )
}

// 탭 + 고른 탭의 등록 폼 (관리자 확인이 끝난 뒤에만 만들어져서 그때 축제 목록을 불러옴)
// 탭을 바꿔도 쓰던 내용이 남도록 폼을 모두 만들어 두고, 고르지 않은 탭은 hidden으로 숨기기만 함
function RecordsContent() {
  const [tab, setTab] = useState<RecordTab>('team') // 시안 기본값: 참가 팀
  const { state, retry, addFestival } = useFestivals()

  // 참가 팀·명예의 전당(·대진표)은 축제를 골라야 해서 축제 목록이 필요함
  const needsFestival = tab !== 'festival'
  const festivals = state.status === 'success' ? state.festivals : []
  const firstId = festivals[0]?.id

  return (
    <>
      {/* role="group" + aria-label: 화면 읽기 프로그램에 "자료 종류" 버튼 묶음이라고 알려줌 */}
      <div role="group" aria-label="자료 종류" className="flex flex-wrap gap-1.75">
        {TABS.map((item) => (
          <PillButton key={item.id} isSelected={tab === item.id} onClick={() => setTab(item.id)}>
            {item.label}
          </PillButton>
        ))}
      </div>

      {/* hidden: 화면에서 숨기기만 하고 폼은 그대로 있어서 입력값이 지워지지 않음 */}
      <div hidden={tab !== 'festival'}>
        <FestivalRecordForm onCreated={addFestival} />
      </div>

      {/* 축제가 필요한 탭인데 목록이 아직 없을 때 */}
      {needsFestival && state.status === 'loading' && (
        <p className="text-wg-sub">축제 목록을 불러오고 있어요...</p>
      )}
      {needsFestival && state.status === 'error' && (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert" className="text-wg-danger">
            축제 목록을 불러오지 못했어요.
          </p>
          <button type="button" onClick={retry} className={OUTLINE_BUTTON}>
            다시 시도
          </button>
        </div>
      )}
      {needsFestival && state.status === 'success' && firstId === undefined && (
        <p className="text-wg-sub">먼저 '축제' 탭에서 축제를 등록해주세요.</p>
      )}

      {/* 축제 목록이 생기면 폼들을 만들어 둠 (고른 탭만 보임) */}
      {firstId !== undefined && (
        <>
          <div hidden={tab !== 'team'}>
            <TeamRecordForm festivals={festivals} defaultFestivalId={firstId} />
          </div>
          <div hidden={tab !== 'hallOfFame'}>
            <HallOfFameRecordForm festivals={festivals} defaultFestivalId={firstId} />
          </div>
          {/* 대진표 탭을 숨긴 동안에는 폼도 만들지 않음 (체육대회를 먼저 골라 둠, 없으면 첫 축제) */}
          {SHOW_BRACKET_TAB && (
            <div hidden={tab !== 'bracket'}>
              <BracketRecordForm
                festivals={festivals}
                defaultFestivalId={findSportsFestival(festivals)?.id ?? firstId}
              />
            </div>
          )}
        </>
      )}
    </>
  )
}

export default AdminRecordsPage
