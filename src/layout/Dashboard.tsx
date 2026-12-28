import { useCallback, useEffect, useRef, useState } from 'react'
import { sampleCameras, type Camera } from '../data/cameras'
import { sampleEvents, type FactoryEvent } from '../data/events'
import type { User } from '../features/auth/authService'
import { CameraFormModal } from '../features/cameras/CameraFormModal'
import { CamerasPage } from '../features/cameras/CamerasPage'
import { EventDetailModal } from '../features/events/EventDetailModal'
import { EventsPage } from '../features/events/EventsPage'
import { FullscreenView } from '../features/live/FullscreenView'
import { LivePage } from '../features/live/LivePage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { VideosPage } from '../features/videos/VideosPage'
import { Header, type GridSize, type Recording } from './Header'
import type { Page } from './nav'
import { NotificationBell } from './NotificationBell'
import { Sidebar } from './Sidebar'
import { TasksModal } from './TasksModal'

const COLLAPSED_KEY = 'sidebar-collapsed'

export function Dashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [page, setPage] = useState<Page>('live')
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === '1')
  const [menuOpen, setMenuOpen] = useState(false)
  const [tasksOpen, setTasksOpen] = useState(false)
  const [grid, setGrid] = useState<GridSize>(2)
  const [cameras, setCameras] = useState(sampleCameras)
  const [events, setEvents] = useState(sampleEvents)
  const [recording, setRecording] = useState<Recording | null>(() => ({ channel: 21, endsAt: Date.now() + 2492_000 }))
  const [editing, setEditing] = useState<Camera | 'new' | null>(null)
  const [fullscreenId, setFullscreenId] = useState<string | null>(null)
  const [eventId, setEventId] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const notify = useCallback((text: string) => {
    clearTimeout(timer.current)
    setMessage(text)
    timer.current = setTimeout(() => setMessage(''), 2800)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  const pending = events.filter((e) => !e.ack).length
  const openEvent = events.find((e) => e.id === eventId)
  const fullscreen = cameras.find((c) => c.id === fullscreenId)

  const navigate = (next: Page) => {
    setPage(next)
    setMenuOpen(false)
    window.scrollTo(0, 0)
  }
  const showEvent = (e: FactoryEvent) => {
    setEvents((list) => list.map((x) => (x.id === e.id ? { ...x, read: true } : x)))
    setEventId(e.id)
  }
  const acknowledge = (ids: number[], note: string) => {
    setEvents((list) =>
      list.map((x) => (ids.includes(x.id) ? { ...x, read: true, ack: { by: user.username, note } } : x)),
    )
    notify(`Đã xác nhận ${ids.length} sự kiện`)
  }
  const saveCamera = (camera: Camera) => {
    const exists = cameras.some((c) => c.id === camera.id)
    setCameras((list) => (exists ? list.map((c) => (c.id === camera.id ? camera : c)) : [...list, camera]))
  }
  const deleteCamera = (camera: Camera) => {
    setCameras((list) => list.filter((c) => c.id !== camera.id))
    notify(`Đã xóa camera ${camera.name}`)
  }

  const sidebarProps = {
    page,
    pending,
    onNavigate: navigate,
    onToggleCollapsed: () => {
      localStorage.setItem(COLLAPSED_KEY, collapsed ? '0' : '1')
      setCollapsed(!collapsed)
    },
    onOpenTasks: () => {
      setMenuOpen(false)
      setTasksOpen(true)
    },
  }

  const livePadding = grid === 2 ? 'lg:py-4 xl:px-5 xl:pb-6 xl:pt-6 2xl:pt-10' : 'lg:py-3.5'

  return (
    <div className="flex min-h-screen w-full max-w-full overflow-x-clip bg-surface-page">
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col self-start border-r border-line bg-surface-card transition-[width] duration-200 ease-out lg:flex ${
          collapsed ? 'w-[60px]' : 'w-[244px]'
        }`}
      >
        <Sidebar {...sidebarProps} collapsed={collapsed} />
      </aside>
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-brand-ink/40" onClick={() => setMenuOpen(false)} />
          <aside className="relative z-10 h-full w-[248px] max-w-[82vw] border-r border-line bg-surface-card shadow-xl">
            <Sidebar {...sidebarProps} collapsed={false} onClose={() => setMenuOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex w-full min-w-0 max-w-full flex-1 flex-col">
        <Header
          page={page}
          username={user.username}
          grid={grid}
          recording={recording}
          onGrid={setGrid}
          onRefresh={() => notify('Đã kết nối lại toàn bộ camera')}
          onAddCamera={() => setEditing('new')}
          onOpenMenu={() => setMenuOpen(true)}
          onLogout={onLogout}
          bell={
            <NotificationBell
              events={events}
              onOpenEvent={showEvent}
              onReadAll={() => setEvents((list) => list.map((e) => ({ ...e, read: true })))}
              onViewAll={() => navigate('events')}
            />
          }
        />
        <main
          className={
            page === 'live'
              ? `flex w-full min-w-0 flex-1 flex-col px-2.5 py-2.5 sm:px-3 sm:py-3 lg:px-4 ${livePadding}`
              : 'mx-auto w-full min-w-0 max-w-[1680px] flex-1 px-3 py-3 sm:px-4 sm:py-4 md:px-6'
          }
        >
          {page === 'live' && (
            <LivePage
              cameras={cameras}
              grid={grid}
              fullscreenId={fullscreenId}
              onAdd={() => setEditing('new')}
              onEdit={setEditing}
              onFullscreen={(c) => setFullscreenId(c.id)}
              onSave={saveCamera}
              onNotify={notify}
            />
          )}
          {page === 'events' && (
            <EventsPage
              events={events}
              cameras={cameras}
              onOpen={showEvent}
              onAcknowledge={acknowledge}
            />
          )}
          {page === 'cameras' && (
            <CamerasPage
              cameras={cameras}
              onAdd={() => setEditing('new')}
              onEdit={setEditing}
              onDelete={deleteCamera}
              onSave={saveCamera}
              onNotify={notify}
            />
          )}
          {page === 'settings' && <SettingsPage events={events} onNotify={notify} />}
          {page === 'videos' && <VideosPage onNotify={notify} />}
        </main>
      </div>

      {tasksOpen && <TasksModal onClose={() => setTasksOpen(false)} />}
      {fullscreen && (
        <FullscreenView
          camera={fullscreen}
          recording={recording?.channel === fullscreen.channel ? recording : null}
          onRecord={(min) => {
            setRecording({ channel: fullscreen.channel, endsAt: Date.now() + min * 60_000 })
            saveCamera({ ...fullscreen, recording: true })
          }}
          onStop={() => {
            setRecording(null)
            saveCamera({ ...fullscreen, recording: false })
          }}
          onClose={() => setFullscreenId(null)}
        />
      )}
      {editing && (
        <CameraFormModal
          camera={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={saveCamera}
          onDelete={deleteCamera}
          onNotify={notify}
        />
      )}
      {openEvent && (
        <EventDetailModal
          key={openEvent.id}
          event={openEvent}
          onClose={() => setEventId(null)}
          onAcknowledge={(note) => acknowledge([openEvent.id], note)}
        />
      )}
      {message && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[60] max-w-[90vw] -translate-x-1/2 truncate rounded-pill border border-white/10 bg-brand-ink px-4 py-2.5 text-[13px] font-medium text-white shadow-xl"
        >
          {message}
        </div>
      )}
    </div>
  )
}
