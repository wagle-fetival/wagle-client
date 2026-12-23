import type { Category } from '../types/category'
import { api } from './client'

// 부스 분류 목록 보기
export const getCategories = () => api.get<Category[]>('/api/category')

// 부스 분류 추가. body: { name }
export const createCategory = (name: string) => api.post<Category>('/api/category', { name })

// 부스 분류 이름 바꾸기. body: { name }
export const updateCategory = (categoryId: number, name: string) =>
  api.patch<Category>(`/api/category/${categoryId}`, { name })

// 부스 분류 삭제 (성공하면 서버가 글자를 돌려줌)
export const deleteCategory = (categoryId: number) =>
  api.delete<string>(`/api/category/${categoryId}`)
