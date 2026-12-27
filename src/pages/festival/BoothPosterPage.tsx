import FestivalLayout from '../../components/FestivalLayout'
import FestivalSidebar from '../../components/FestivalSidebar'

export default function BoothPosterPage() {
  return (
    <FestivalLayout festival="dongbaek" sidebar={<FestivalSidebar active="poster" />}>
      <div className="rounded-3xl border border-[#eadbca] bg-white p-6 shadow-card md:p-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="text-xs font-bold tracking-[0.16em] text-wagle-taupe">
              BOOTH ASSETS
            </span>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">부스 포스터</h2>
            <p className="mt-2 text-sm leading-6 text-wagle-muted">
              행사에 사용할 포스터를 등록하고 참가자에게 보여주세요.
            </p>
          </div>
          <span className="w-fit rounded-full bg-[#fff3df] px-3 py-1 text-xs font-bold text-wagle-brown">
            등록 전
          </span>
        </div>
        <div className="mt-8 grid min-h-80 place-items-center rounded-2xl border-2 border-dashed border-wg-outline bg-[#fffaf3] px-5 py-10 text-center">
          <div className="max-w-sm">
            <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#f3e9dd] text-4xl">
              🖼️
            </div>
            <h3 className="mt-5 text-lg font-bold text-wagle-brown">아직 등록된 포스터가 없어요</h3>
            <p className="mt-2 text-sm leading-6 text-wagle-muted">
              JPG, PNG 형식의 포스터를 업로드해주세요.
              <br />
              권장 사이즈는 1080 × 1440px입니다.
            </p>
            <button className="mt-6 rounded-wg-btn bg-wg-primary px-6 py-3 font-bold text-white transition-colors hover:bg-wg-primary/90">
              포스터 업로드
            </button>
          </div>
        </div>
      </div>
    </FestivalLayout>
  )
}
