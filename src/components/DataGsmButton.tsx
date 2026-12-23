type DataGsmButtonProps = {
  label: string // 버튼 글자 (DataGSM으로 로그인, DataGSM으로 다시 로그인)
  isRedirecting: boolean // DataGSM으로 이동 중이면 글자를 바꾸고 누르지 못하게 막음
  onClick: () => void
}

// DataGSM 로그인 버튼 (다른 학교 서비스와 같은 모양): 진한 회색 + 왼쪽 흰 D 로고 + 흰 글씨
function DataGsmButton({ label, isRedirecting, onClick }: DataGsmButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isRedirecting}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-wg-btn bg-wg-datagsm px-4.75 font-semibold text-white disabled:opacity-50"
    >
      {/* public/datagsm-logo.svg를 20px로 (글자가 있으니 그림 설명은 비워 둠) */}
      <img src="/datagsm-logo.svg" alt="" aria-hidden="true" className="size-5 shrink-0" />
      {isRedirecting ? 'DataGSM으로 이동 중...' : label}
    </button>
  )
}

export default DataGsmButton
