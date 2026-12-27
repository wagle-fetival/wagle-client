type PerformancePreviewProps = {
  performer: string // 공연 팀 이름 (비어 있으면 안내 글자)
  genre: string // 장르 (비어 있으면 이름표를 숨김: 공연 팀 카드와 같은 규칙)
  description: string // 공연 소개 (비어 있으면 안내 글자)
}

// 공연 등록 오른쪽 "이렇게 보여요" 카드 (시안 SportStageForm.html)
// 입력하는 대로 바로 바뀜. 동백제 공연 신청에서도 쓸 수 있음
function PerformancePreview({ performer, genre, description }: PerformancePreviewProps) {
  const name = performer.trim()
  const genreText = genre.trim()
  const descriptionText = description.trim()

  return (
    <aside className="flex min-w-55.25 flex-[0_1_289px] flex-col gap-3">
      <h2 className="text-sm font-bold text-wg-sub">이렇게 보여요</h2>
      <div className="flex flex-col gap-3 rounded-xl border border-wg-border bg-white p-5">
        <div className="flex items-center justify-between gap-2.5">
          {/* wrap-anywhere: 띄어쓰기 없는 긴 이름도 카드 밖으로 넘치지 않게 줄바꿈 */}
          <strong
            className={`min-w-0 text-lg font-bold tracking-[-0.01em] wrap-anywhere ${name ? 'text-wg-primary' : 'text-wg-sub'}`}
          >
            {name || '공연 팀 이름'}
          </strong>
          {genreText && (
            <span className="inline-flex h-5.75 items-center rounded-wg-badge bg-wg-tint px-2 text-[13px] font-semibold whitespace-nowrap text-wg-primary">
              {genreText}
            </span>
          )}
        </div>
        <p className="leading-[1.6] wrap-anywhere whitespace-pre-line text-wg-sub">
          {descriptionText || '공연 소개가 여기에 보여요.'}
        </p>
      </div>
    </aside>
  )
}

export default PerformancePreview
