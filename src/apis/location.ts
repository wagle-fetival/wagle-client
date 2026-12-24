import type { LocationItem } from '../types/location'
import { api } from './client'

// 위치 목록 보기
export const getLocations = () => api.get<LocationItem[]>('/api/location')

// 위치 추가. body: { name }
export const createLocation = (name: string) => api.post<LocationItem>('/api/location', { name })

// 위치 이름 바꾸기. body: { name }
export const updateLocation = (locationId: number, name: string) =>
  api.patch<LocationItem>(`/api/location/${locationId}`, { name })

// 위치 삭제 (성공하면 서버가 글자를 돌려줌)
export const deleteLocation = (locationId: number) =>
  api.delete<string>(`/api/location/${locationId}`)
