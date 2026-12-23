import FestivalForm from './FestivalForm'
import FestivalLayout from './FestivalLayout'
export default function PerformanceEditPage() {
  return (
    <FestivalLayout section="edit">
      <FestivalForm edit cancelTo="/festival/booth" />
    </FestivalLayout>
  )
}
