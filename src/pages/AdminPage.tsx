import { createCategory, deleteCategory, getCategories, updateCategory } from '../apis/category'
import { createLocation, deleteLocation, getLocations, updateLocation } from '../apis/location'
import AdminLayout from '../components/AdminLayout'
import ChatLockSection from '../components/ChatLockSection'
import NameListSection from '../components/NameListSection'

// 관리자: 채팅·분류·위치 관리 (시안 Admin.html): /admin
function AdminPage() {
  return (
    <AdminLayout
      active="chat"
      title="채팅·분류·위치 관리"
      description="관리자만 볼 수 있는 화면이에요."
    >
      <ChatLockSection />

      {/* 분류·위치: 넓으면 두 칸, 좁으면 한 칸 (한 칸 최소 289px, 사이 41px) */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(289px,100%),1fr))] gap-10.25">
        <NameListSection
          title="부스 분류"
          inputLabel="새 분류 이름"
          note="부스가 쓰고 있는 분류는 삭제할 수 없어요."
          load={getCategories}
          create={createCategory}
          update={updateCategory}
          remove={deleteCategory}
        />
        <NameListSection
          title="위치"
          inputLabel="새 위치 이름"
          note="부스나 공연이 쓰고 있는 위치는 삭제할 수 없어요."
          load={getLocations}
          create={createLocation}
          update={updateLocation}
          remove={deleteLocation}
        />
      </div>
    </AdminLayout>
  )
}

export default AdminPage
