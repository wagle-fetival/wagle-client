import { findUpcomingFestival } from './festivals'

export function isFestivalInPeriod(name: string, now = new Date()) {
  const festival = findUpcomingFestival(name)
  if (!festival?.startDate) return true
  const start = new Date(`${festival.startDate}T00:00:00`)
  const end = new Date(`${festival.endDate ?? festival.startDate}T23:59:59`)
  return now >= start && now <= end
}
