import FestivalLayout from './FestivalLayout'
export default function BoothPosterPage() {
  return (
    <FestivalLayout section="poster">
      <div className="rounded-3xl bg-white p-6 shadow-card md:p-10">
        <h2 className="text-2xl font-bold">부스 포스터 보기</h2>
        <div className="mt-6 grid min-h-80 place-items-center rounded-2xl border-2 border-dashed border-[#e6d5c0] bg-[#fffaf3] text-center text-wagle-muted">
          <div>
            <div className="text-6xl">🖼️</div>
            <p className="mt-3">등록된 부스 포스터가 없습니다.</p>
            <button className="mt-5 rounded-full bg-wagle-brown px-6 py-3 font-bold text-white">
              포스터 업로드
            </button>
          </div>
        </div>
      </div>
    </FestivalLayout>
  )
}
