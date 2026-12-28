import { Plus } from 'lucide-react'
import type { Camera } from '../../data/cameras'
import type { GridSize } from '../../layout/Header'
import { CameraTile } from './CameraTile'

const GRID: Record<GridSize, string> = {
  2: 'grid-cols-1 lg:grid-cols-2 w-full',
  4: 'grid-cols-1 lg:grid-cols-2',
  6: 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
}

interface Props {
  cameras: Camera[]
  grid: GridSize
  fullscreenId: string | null
  onAdd: () => void
  onEdit: (camera: Camera) => void
  onFullscreen: (camera: Camera) => void
  onSave: (camera: Camera) => void
  onNotify: (message: string) => void
}

export function LivePage({ cameras, grid, fullscreenId, onAdd, onEdit, onFullscreen, onSave, onNotify }: Props) {
  const shown = cameras.slice(0, grid)
  return (
    <section aria-label="Danh sách camera trực tiếp" className="w-full min-w-0">
      <div className={`grid gap-2.5 sm:gap-3 ${GRID[grid]}`}>
        {shown.map((camera) => (
          <CameraTile
            key={camera.id}
            camera={camera}
            isFullscreen={fullscreenId === camera.id}
            onFullscreen={() => onFullscreen(camera)}
            onEdit={() => onEdit(camera)}
            onSave={onSave}
            onNotify={onNotify}
          />
        ))}
        {Array.from({ length: grid - shown.length }, (_, i) => (
          <div
            key={i}
            className="flex aspect-video flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-line-strong bg-surface-card/60 p-4 text-center"
          >
            <p className="text-[13px] text-content-muted">Chưa gán camera cho ô này</p>
            <button type="button" className="btn-subtle" onClick={onAdd}>
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              <span>Thêm camera</span>
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
