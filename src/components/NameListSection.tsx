import { useEffect, useId, useState, type SubmitEvent } from 'react'

import { toAdminErrorMessage } from '../utils/adminError'
import { checkArray } from '../utils/checkArray'
import Input from './Input'

// 이름 하나만 있는 항목 (부스 분류, 위치)
type NamedItem = { id: number; name: string }

type NameListSectionProps = {
  title: string // 묶음 제목 (예: 부스 분류)
  inputLabel: string // 새 이름 입력창 이름 (placeholder로도 씀)
  note: string // 목록 아래 회색 안내
  load: () => Promise<NamedItem[]> // 목록 불러오기
  create: (name: string) => Promise<NamedItem> // 추가
  update: (id: number, name: string) => Promise<NamedItem> // 이름 바꾸기
  remove: (id: number) => Promise<unknown> // 삭제
}

// 흰 테두리 버튼 (추가, 다시 시도)
const OUTLINE_BUTTON =
  'inline-flex min-h-10.25 shrink-0 items-center justify-center rounded-wg-btn border border-wg-outline bg-white px-4.75 font-semibold whitespace-nowrap text-wg-primary disabled:opacity-50'
// 목록 줄의 글자 버튼 (수정, 삭제, 저장, 취소)
const TEXT_BUTTON = 'min-h-9.25 shrink-0 px-2.5 font-bold disabled:opacity-50'

// 이름 목록 관리: 추가 + 목록(수정·삭제) + 안내 (시안 Admin.html의 부스 분류, 위치)
// 분류와 위치는 모양과 동작이 같아서 API 함수만 바꿔 끼워 씀
function NameListSection({
  title,
  inputLabel,
  note,
  load,
  create,
  update,
  remove,
}: NameListSectionProps) {
  const inputId = useId() // 분류·위치 입력창 id가 겹치지 않게 React가 만들어 줌
  const [items, setItems] = useState<NamedItem[] | null>(null) // null: 불러오는 중
  const [loadFailed, setLoadFailed] = useState(false)
  const [tryCount, setTryCount] = useState(0) // 숫자가 바뀌면 목록을 다시 불러옴
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null) // 이름을 고치는 중인 줄
  const [editName, setEditName] = useState('')
  const [isBusy, setIsBusy] = useState(false) // 추가·수정·삭제 요청 중
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false // 페이지를 떠난 뒤에 온 응답은 무시

    load()
      .then((list) => {
        // checkArray가 에러를 던지면 아래 catch로 감
        if (!ignore) setItems(checkArray(list))
      })
      .catch((error: unknown) => {
        if (ignore) return
        console.error(error)
        setLoadFailed(true)
      })

    return () => {
      ignore = true
    }
  }, [load, tryCount])

  const retry = () => {
    setItems(null)
    setLoadFailed(false)
    setTryCount((count) => count + 1)
  }

  // 서버 요청 하나 실행: 도는 동안 버튼을 막고, 실패하면 문구를 보여줌
  const run = async (action: () => Promise<void>) => {
    setIsBusy(true)
    setError(null)
    try {
      await action()
    } catch (error) {
      console.error(error)
      // 403 ADMIN_ONLY면 "관리자만 할 수 있어요.", 나머지(쓰고 있어서 삭제 불가 등)는 공통 문구
      setError(toAdminErrorMessage(error))
    } finally {
      setIsBusy(false)
    }
  }

  const handleAdd = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault() // 폼 제출로 페이지가 새로고침되지 않게 막음
    const name = newName.trim()
    if (!name) {
      setError('이름을 적어주세요.')
      return
    }
    await run(async () => {
      const created = await create(name)
      setItems((prev) => [...(prev ?? []), created]) // 서버가 돌려준 새 항목을 맨 아래에 붙임
      setNewName('')
    })
  }

  const startEdit = (item: NamedItem) => {
    setEditingId(item.id)
    setEditName(item.name)
    setError(null)
  }

  const handleSave = async (event: SubmitEvent<HTMLFormElement>, id: number) => {
    event.preventDefault()
    const name = editName.trim()
    if (!name) {
      setError('이름을 적어주세요.')
      return
    }
    await run(async () => {
      const updated = await update(id, name)
      setItems((prev) => prev?.map((item) => (item.id === id ? updated : item)) ?? null)
      setEditingId(null)
    })
  }

  const handleDelete = async (item: NamedItem) => {
    // 실수로 지우지 않게 한 번 물어봄
    if (!window.confirm(`'${item.name}'을(를) 삭제할까요?`)) return
    await run(async () => {
      await remove(item.id)
      setItems((prev) => prev?.filter((other) => other.id !== item.id) ?? null)
    })
  }

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="text-[15px] font-bold tracking-[-0.025em]">{title}</h2>

      {/* 새 이름 + 추가 버튼 (라벨은 화면에서 숨기고 스크린리더용으로만 남김, 시안 그대로) */}
      <form onSubmit={handleAdd}>
        <Input
          id={`${inputId}-new`}
          label={inputLabel}
          hideLabel
          placeholder={inputLabel}
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          disabled={isBusy}
          action={
            <button type="submit" disabled={isBusy} className={OUTLINE_BUTTON}>
              추가
            </button>
          }
        />
      </form>

      {items === null && !loadFailed && (
        <p className="py-1.75 text-wg-sub">목록을 불러오고 있어요...</p>
      )}
      {loadFailed && (
        <div className="flex flex-wrap items-center gap-3 py-1.75">
          <p role="alert" className="text-wg-danger">
            목록을 불러오지 못했어요.
          </p>
          <button type="button" onClick={retry} className={OUTLINE_BUTTON}>
            다시 시도
          </button>
        </div>
      )}
      {items !== null && items.length === 0 && (
        <p className="py-1.75 text-wg-sub">아직 등록된 항목이 없어요.</p>
      )}

      {items !== null && items.length > 0 && (
        <ul>
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-1.25 border-b border-wg-line py-1.75"
            >
              {editingId === item.id ? (
                // 고치는 중: 이름 입력창 + 저장·취소
                <form onSubmit={(event) => handleSave(event, item.id)} className="flex-1">
                  <Input
                    id={`${inputId}-edit`}
                    label={`${item.name} 새 이름`}
                    hideLabel
                    value={editName}
                    onChange={(event) => setEditName(event.target.value)}
                    disabled={isBusy}
                    action={
                      <>
                        <button
                          type="submit"
                          disabled={isBusy}
                          className={`${TEXT_BUTTON} text-wg-primary`}
                        >
                          저장
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          disabled={isBusy}
                          className={`${TEXT_BUTTON} text-wg-sub`}
                        >
                          취소
                        </button>
                      </>
                    }
                  />
                </form>
              ) : (
                // 보통: 이름 + 수정·삭제
                <>
                  <span className="flex-1 font-medium">{item.name}</span>
                  <button
                    type="button"
                    aria-label={`${item.name} 수정`}
                    onClick={() => startEdit(item)}
                    disabled={isBusy}
                    className={`${TEXT_BUTTON} text-wg-primary`}
                  >
                    수정
                  </button>
                  <button
                    type="button"
                    aria-label={`${item.name} 삭제`}
                    onClick={() => handleDelete(item)}
                    disabled={isBusy}
                    className={`${TEXT_BUTTON} text-wg-danger`}
                  >
                    삭제
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p role="alert" className="text-[13px] text-wg-danger">
          {error}
        </p>
      )}
      <p className="text-[13px] leading-[1.6] text-wg-sub">{note}</p>
    </section>
  )
}

export default NameListSection
