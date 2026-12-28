import { Download, RefreshCw, Scissors, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { CameraFeed } from '../../components/CameraFeed'
import { sampleFrameSets, sampleVideos } from '../../data/videos'

const CARD =
  'flex flex-col gap-4 rounded-card border border-line bg-surface-card p-5 shadow-card transition-shadow hover:shadow-card-hover'
const GRID = 'grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3'

function CardHeader({
  name,
  meta,
  deleteLabel,
  onDelete,
}: {
  name: string
  meta: string
  deleteLabel: string
  onDelete: () => void
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 title={name} className="truncate text-[15px] font-semibold text-content-heading">
          {name}
        </h3>
        <p className="mt-0.5 text-[12px] tabular-nums text-content-secondary">{meta}</p>
      </div>
      <button
        type="button"
        title={deleteLabel}
        aria-label={deleteLabel}
        onClick={() => window.confirm(`${deleteLabel}?`) && onDelete()}
        className="icon-btn shrink-0 hover:!border-status-alert/40 hover:!text-status-alert"
      >
        <Trash2 className="h-4 w-4" strokeWidth={1.75} />
      </button>
    </div>
  )
}

const Empty = ({ children }: { children: string }) => (
  <p className="rounded-card border border-dashed border-line-strong bg-surface-card/60 px-6 py-10 text-center text-[13px] text-content-muted">
    {children}
  </p>
)

export function VideosPage({ onNotify }: { onNotify: (message: string) => void }) {
  const [videos, setVideos] = useState(sampleVideos)
  const [frameSets, setFrameSets] = useState(sampleFrameSets)
  const [skips, setSkips] = useState<Record<string, number>>({})

  const extract = (video: string) => {
    const skip = skips[video] ?? 5
    const name = `${video.replace(/\.mp4$/, '')}_skip${skip}`
    const frames = skip === 5 ? 2000 : 1090
    setFrameSets((list) => [
      { name, skip, size: skip === 5 ? '1.3 GB' : '720.4 MB', frames },
      ...list.filter((f) => f.name !== name),
    ])
    onNotify(`Đã tách ${frames} frame (bỏ qua ${skip} frame liên tiếp)`)
  }
  const unavailable = () => onNotify('Bản demo không có tệp thật để tải')

  return (
    <section aria-label="Quản lý video và tách frame" className="w-full min-w-0 space-y-8">
      <section aria-label="Video đã ghi hình" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-semibold tracking-tight text-content-heading">Video đã ghi hình</h2>
            <p className="mt-0.5 text-[13px] text-content-secondary">
              Lưu tại storages/videos · Tải về hoặc tách frame để gán nhãn huấn luyện mô hình AI
            </p>
          </div>
          <button type="button" className="btn-subtle" onClick={() => onNotify('Đã làm mới danh sách')}>
            <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
            <span>Làm mới danh sách</span>
          </button>
        </div>
        {videos.length === 0 && (
          <Empty>Chưa có video nào được ghi hình. Hãy mở Phóng to một camera và bấm Record để bắt đầu.</Empty>
        )}
        <div className={GRID}>
          {videos.map((v) => (
            <article key={v.name} className={CARD}>
              <CardHeader
                name={v.name}
                meta={v.meta}
                deleteLabel={`Xóa video ${v.name}`}
                onDelete={() => {
                  setVideos((list) => list.filter((x) => x.name !== v.name))
                  onNotify(`Đã xóa ${v.name}`)
                }}
              />
              <div className="space-y-3">
                <div className="segmented-track w-full" role="tablist" aria-label="Mức bỏ qua frame">
                  {[5, 10].map((skip) => {
                    const active = (skips[v.name] ?? 5) === skip
                    return (
                      <button
                        key={skip}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSkips((s) => ({ ...s, [v.name]: skip }))}
                        className={`segmented-tab flex-1 ${active ? 'segmented-tab-active' : ''}`}
                      >
                        Bỏ qua {skip} frame
                      </button>
                    )
                  })}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" className="btn-primary w-full" onClick={() => extract(v.name)}>
                    <Scissors className="h-4 w-4" strokeWidth={1.75} />
                    <span>Tách frame</span>
                  </button>
                  <button type="button" className="btn-subtle w-full" onClick={unavailable}>
                    <Download className="h-4 w-4" strokeWidth={1.75} />
                    <span>Tải MP4</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-label="Bộ frame đã tách" className="space-y-4">
        <div>
          <h2 className="text-[20px] font-semibold tracking-tight text-content-heading">Bộ frame đã tách</h2>
          <p className="mt-0.5 text-[13px] text-content-secondary">
            Lưu tại storages/frames · Tải toàn bộ dưới dạng tệp nén .zip
          </p>
        </div>
        {frameSets.length === 0 && (
          <Empty>Chưa có bộ frame nào được tách. Chọn một video phía trên và bấm Tách frame.</Empty>
        )}
        <div className={GRID}>
          {frameSets.map((f) => (
            <article key={f.name} className={CARD}>
              <CardHeader
                name={f.name}
                meta={`Bỏ qua ${f.skip} frame liên tiếp · ${f.size}`}
                deleteLabel={`Xóa bộ frame ${f.name}`}
                onDelete={() => {
                  setFrameSets((list) => list.filter((x) => x.name !== f.name))
                  onNotify(`Đã xóa ${f.name}`)
                }}
              />
              <div className="flex items-baseline">
                <strong className="text-[43px] font-semibold leading-none tracking-tight tabular-nums text-content-heading">
                  {f.frames}
                </strong>
                <span className="ml-1.5 text-[13px] font-medium text-content-muted">frames</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="aspect-video w-full overflow-hidden rounded-md border border-line-muted bg-slate-900"
                  >
                    <CameraFeed channel={f.name.startsWith('ch18') ? 18 : 21} className="h-full w-full" />
                  </div>
                ))}
              </div>
              <button type="button" className="btn-subtle mt-auto w-full" onClick={unavailable}>
                <Download className="h-4 w-4" strokeWidth={1.75} />
                <span>Tải bộ ảnh (.zip)</span>
              </button>
            </article>
          ))}
        </div>
      </section>
    </section>
  )
}
