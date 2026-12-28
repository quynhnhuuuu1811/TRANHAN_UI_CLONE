import { Camera, Film, Monitor, Settings, TriangleAlert, type LucideIcon } from 'lucide-react'

export type Page = 'live' | 'events' | 'cameras' | 'settings' | 'videos'

export const PAGE_TITLE: Record<Page, string> = {
  live: 'Giám sát trực tiếp',
  events: 'Cảnh báo & Sự kiện',
  cameras: 'Quản lý Camera & AI',
  settings: 'Cài đặt & Zalo Bot',
  videos: 'Video & Tách frame',
}

export const NAV_GROUPS: { title: string; items: { page: Page; icon: LucideIcon }[] }[] = [
  {
    title: 'Vận hành',
    items: [
      { page: 'live', icon: Monitor },
      { page: 'events', icon: TriangleAlert },
    ],
  },
  {
    title: 'Cấu hình & dữ liệu',
    items: [
      { page: 'cameras', icon: Camera },
      { page: 'settings', icon: Settings },
      { page: 'videos', icon: Film },
    ],
  },
]
