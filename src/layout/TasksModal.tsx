import { X } from 'lucide-react'
import { useDialog } from '../components/useDialog'

const TASKS = [
  {
    color: 'bg-brand-primary',
    title: 'Bài toán 1: Cảnh báo thời gian vắng mặt trong xưởng theo dãy cối trên 15 phút',
    text: 'Giám sát liên tục sự hiện diện của nhân sự theo từng dãy cối trong xưởng và phát cảnh báo khi thời gian vắng mặt vượt quá 15 phút.',
  },
  {
    color: 'bg-status-present',
    title: 'Bài toán 2: Cảnh báo sau 06 giờ sáng và Sau 18h tối không có nhân sự tại dãy cối',
    text: 'Kiểm soát quân số trực vận hành tại dãy cối theo khung giờ ca làm việc, cảnh báo khi không có nhân sự sau 06:00 sáng hoặc sau 18:00 tối.',
  },
  {
    color: 'bg-status-empty',
    title: 'Bài toán 3: Tác phong làm việc: Dùng điện thoại, Đùa giỡn, Thiếu đồ bảo hộ',
    text: 'Phát hiện và ghi nhận các hành vi vi phạm tác phong và an toàn lao động trong xưởng: sử dụng điện thoại, đùa giỡn hoặc thiếu trang bị bảo hộ.',
  },
  {
    color: 'bg-brand-warm',
    title: 'Bài toán 4: Kiểm soát quy trình công nhân thao tác đủ các bước',
    text: 'Theo dõi và đối chiếu trình tự thao tác của công nhân theo đúng quy trình nhiều bước chuẩn hóa tại phân xưởng.',
  },
]

export function TasksModal({ onClose }: { onClose: () => void }) {
  const ref = useDialog<HTMLDivElement>(onClose)
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-modal-title"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 outline-none backdrop-blur-sm"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-card border border-line bg-surface-card shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-line-muted px-6 py-4">
          <h2 id="brief-modal-title" className="text-[18px] font-semibold text-content-heading">
            Bài toán giám sát AI cho nhà máy Trần Hân
          </h2>
          <button type="button" className="icon-btn" title="Đóng" aria-label="Đóng" onClick={onClose}>
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <div className="space-y-3 overflow-y-auto p-6">
          {TASKS.map((task) => (
            <div
              key={task.title}
              className="flex items-start gap-3 rounded-lg border border-line-muted bg-surface-subtle p-3.5"
            >
              <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${task.color}`} />
              <div>
                <div className="text-[14px] font-semibold text-content-heading">{task.title}</div>
                <p className="mt-1 text-[13px] text-content-secondary">{task.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
