import { Bell, CircleCheck, HardDrive, Plus, RefreshCw, Save, Send, ShieldCheck, X } from 'lucide-react'
import { useState, type FormEvent, type InputHTMLAttributes } from 'react'
import type { FactoryEvent } from '../../data/events'
import { dateTime } from '../../lib/format'

const CARD = 'min-w-0 space-y-4 rounded-lg border border-line bg-surface-card p-3.5 sm:p-5'
const CHECKBOX = 'rounded border-line text-brand-primary'
const LABEL = 'block font-medium text-content-secondary'
const SMALL_INPUT = 'form-input h-9 text-[13px]'

// Giá trị mẫu, không phải cấu hình thật.
const DEMO_CHAT = { id: 'zgr-demo0000000000000001', name: 'Nhóm Demo' }
const DEMO_TOKEN = 'demo...0000'

function NumberInput({
  label,
  note,
  small,
  ...input
}: { label: string; note?: string; small?: boolean } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1">
      <label htmlFor={input.id} className={`${LABEL} ${small ? 'text-[12px]' : 'text-[12.5px]'}`}>
        {label}
      </label>
      <input type="number" required className={`${SMALL_INPUT} tabular-nums`} {...input} />
      {note && <span className="text-[11px] leading-snug text-content-muted">{note}</span>}
    </div>
  )
}

export function SettingsPage({ events, onNotify }: { events: FactoryEvent[]; onNotify: (message: string) => void }) {
  const [enabled, setEnabled] = useState(true)
  const [hasToken, setHasToken] = useState(true)
  const [token, setToken] = useState('')
  const [chats, setChats] = useState([DEMO_CHAT])
  const [chatId, setChatId] = useState('')

  const addChat = (chat: { id: string; name: string }) => {
    if (!chat.id) return
    if (chats.some((c) => c.id === chat.id)) return onNotify('Chat ID này đã có trong danh sách')
    setChats([...chats, chat])
    setChatId('')
  }
  const save = (message: string) => (e: FormEvent) => {
    e.preventDefault()
    if (token.trim()) {
      setHasToken(true)
      setToken('')
    }
    onNotify(message)
  }
  const active = enabled && hasToken && chats.length > 0

  return (
    <section
      aria-label="Cài đặt thông báo và lưu trữ"
      className="grid w-full min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-12"
    >
      <section className={`${CARD} xl:col-span-7`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-brand-primary" strokeWidth={1.75} />
            <h2 className="text-[15.5px] font-semibold text-content-heading">Zalo Bot Outbox & Thông báo</h2>
          </div>
          <button
            type="button"
            className="btn-subtle min-h-[32px] px-2.5 text-[12px]"
            onClick={() => onNotify('Đã tải lại cài đặt')}
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Tải lại</span>
          </button>
        </div>

        <div
          className={`flex items-start gap-2 rounded-md border px-3.5 py-2.5 text-[12.5px] ${
            active
              ? 'border-status-present/35 bg-status-present/10 text-emerald-900'
              : 'border-status-empty/35 bg-status-empty/10 text-amber-800'
          }`}
        >
          <ShieldCheck
            className={`mt-0.5 h-4 w-4 shrink-0 ${active ? 'text-emerald-700' : 'text-amber-700'}`}
            strokeWidth={1.75}
          />
          <span>
            {active
              ? `Zalo Bot đang hoạt động · Người nhận: ${chats.map((c) => c.name).join(', ')}`
              : 'Zalo Bot chưa hoạt động · Cần bật gửi cảnh báo, có Token và ít nhất một người nhận'}
          </span>
        </div>

        <div className="space-y-1.5 rounded-md border border-line bg-surface-subtle/50 p-3">
          <div className="flex flex-wrap items-center justify-between gap-1 text-[12.5px]">
            <span className="font-medium text-content-heading">Đã gửi tháng này: 640 / 2.800 tin</span>
            <span className="text-[11.5px] text-content-muted">Trần Zalo Free: 3,000 tin/tháng</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full border border-line bg-surface-subtle">
            <div className="h-full bg-status-present" style={{ width: '22.9%' }} />
          </div>
        </div>

        <form className="space-y-3.5" onSubmit={save('Đã lưu cấu hình Zalo')}>
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-[13.5px] font-medium text-content-heading">
            <input
              type="checkbox"
              className={CHECKBOX}
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
            />
            <span>Kích hoạt gửi cảnh báo qua Zalo Bot</span>
          </label>
          <div className="space-y-1 rounded-lg border border-line bg-surface-subtle/50 px-3 py-2.5">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-content-heading">
              <input type="checkbox" className={`${CHECKBOX} disabled:opacity-50`} defaultChecked disabled={!enabled} />
              <span>Gửi Zalo Bot khi mất kết nối / khôi phục nguồn camera (Trần Hân)</span>
            </label>
            <p className="pl-6 text-[11.5px] leading-snug text-content-muted">
              Tắt tạm thời khi nhà máy mất điện hoặc bảo trì để ngừng bắn tin mất kết nối lên Zalo (sự kiện vẫn được ghi
              nhận trên Web).
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="zalo-bot-token" className="text-[12.5px] font-medium text-content-secondary">
                Zalo Bot Token
              </label>
              {hasToken && (
                <button
                  type="button"
                  onClick={() => setHasToken(false)}
                  className="cursor-pointer text-[11.5px] text-status-alert hover:underline"
                >
                  Đã lưu ({DEMO_TOKEN}) · Xóa
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                id="zalo-bot-token"
                type="password"
                autoComplete="off"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder={
                  hasToken ? `Đã lưu token (${DEMO_TOKEN}) — để trống nếu giữ nguyên` : 'Nhập Zalo Bot Token...'
                }
                className={`${SMALL_INPUT} flex-1`}
              />
              <button
                type="button"
                className="btn-subtle shrink-0 px-3 text-[12.5px]"
                onClick={() => onNotify(hasToken || token ? 'Token hợp lệ (mô phỏng)' : 'Chưa có token để kiểm tra')}
              >
                <CircleCheck className="h-4 w-4" strokeWidth={1.75} />
                <span>Kiểm tra Token</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className={`${LABEL} text-[12.5px]`}>Danh sách Chat ID nhận cảnh báo</span>
            <div className="flex min-h-[32px] flex-wrap items-center gap-1.5">
              {chats.length === 0 && (
                <span className="text-[12px] text-content-muted">Chưa có người/nhóm nhận nào.</span>
              )}
              {chats.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1.5 rounded-pill bg-brand-primary/10 px-2.5 py-1 text-[12px] font-medium text-brand-primary"
                >
                  <span className="break-all">{c.name === c.id ? c.id : `${c.name} (${c.id})`}</span>
                  <button
                    type="button"
                    aria-label={`Gỡ ${c.id}`}
                    onClick={() => setChats(chats.filter((x) => x.id !== c.id))}
                    className="cursor-pointer hover:text-status-alert"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={chatId}
                onChange={(e) => setChatId(e.target.value)}
                aria-label="Chat ID"
                placeholder="Nhập Chat ID thủ công..."
                className={`${SMALL_INPUT} min-w-0 flex-1`}
              />
              <button
                type="button"
                className="btn-subtle px-3 text-[12.5px]"
                onClick={() => addChat({ id: chatId.trim(), name: chatId.trim() })}
              >
                <Plus className="h-4 w-4" strokeWidth={1.75} />
                <span>Thêm ID</span>
              </button>
              <button
                type="button"
                className="btn-subtle px-3 text-[12.5px]"
                onClick={() => onNotify('Đã đăng ký lại Webhook (mô phỏng)')}
              >
                <ShieldCheck className="h-4 w-4 text-emerald-700" strokeWidth={1.75} />
                <span>Đăng ký lại Webhook</span>
              </button>
              <button
                type="button"
                className="btn-subtle px-3 text-[12.5px]"
                onClick={() => onNotify('Đã làm mới danh sách nhóm')}
              >
                <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
                <span>Làm mới nhóm</span>
              </button>
            </div>
            <p className="text-[11.5px] text-emerald-700">
              Webhook đang bật (
              <code className="break-all font-mono">https://example.com/api/v1/settings/zalo/webhook</code>). Hãy nhắn{' '}
              <code className="rounded bg-surface-subtle px-1 py-0.5">@Tên_Bot hi</code> trong nhóm Zalo (hoặc nhắn trực
              tiếp cho Bot), sau đó bấm <strong>Làm mới nhóm</strong>.
            </p>
            <div className="space-y-1.5 rounded-md border border-line bg-surface-subtle/50 p-2.5">
              <div className="text-[11.5px] font-semibold text-content-secondary">Nhóm / người dùng tìm thấy:</div>
              <div className="flex items-center justify-between gap-2 rounded border border-line bg-surface-card px-2.5 py-1.5 text-[12.5px]">
                <div className="truncate">
                  <span className="font-medium text-content-heading">{DEMO_CHAT.name}</span>{' '}
                  <span className="font-mono text-[11.5px] text-content-muted">({DEMO_CHAT.id} · group)</span>
                </div>
                <button
                  type="button"
                  className="btn-subtle min-h-[28px] shrink-0 px-2 text-[11.5px]"
                  onClick={() => addChat(DEMO_CHAT)}
                >
                  + Thêm
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="public-base-url" className={`${LABEL} text-[12.5px]`}>
              Public Base URL (tạo Signed Snapshot URL & Deep-link)
            </label>
            <input id="public-base-url" type="url" defaultValue="https://example.com" className={SMALL_INPUT} />
          </div>

          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            {['Gửi kèm ảnh Snapshot HD', 'Gửi tin nhắc lại khi vẫn Đỏ'].map((label) => (
              <label
                key={label}
                className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-content-primary"
              >
                <input type="checkbox" defaultChecked className={CHECKBOX} />
                <span>{label}</span>
              </label>
            ))}
            <NumberInput
              small
              id="max-sends"
              label="Số lần gửi tối đa / sự kiện"
              min={0}
              max={100}
              defaultValue={0}
              note="Nhập 0 để gửi mọi lần nhắc lại (không giới hạn theo sự kiện; vẫn được bảo vệ bởi hạn mức tháng)."
            />
            <NumberInput small id="quota" label="Giới hạn Quota tháng" min={1} max={100000} defaultValue={2800} />
            <NumberInput small id="cooldown" label="Cooldown chống spam (giây)" min={0} max={3600} defaultValue={60} />
          </div>

          <details className="rounded-md border border-line bg-surface-subtle/30 p-3">
            <summary className="cursor-pointer text-[12.5px] font-medium text-content-secondary">
              Webhook URL dự phòng (tùy chọn)
            </summary>
            <div className="mt-2.5">
              <input
                type="url"
                aria-label="Webhook URL dự phòng"
                placeholder="https://example.com/webhook/atin-alerts"
                className={SMALL_INPUT}
              />
            </div>
          </details>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button type="submit" className="btn-primary min-h-[38px] px-4">
              <Save className="h-4 w-4" strokeWidth={1.75} />
              <span>Lưu cấu hình Zalo</span>
            </button>
            <button
              type="button"
              disabled={!active}
              className="btn-subtle min-h-[38px] px-4"
              onClick={() => onNotify('Đã gửi tin nhắn thử (mô phỏng)')}
            >
              <Send className="h-4 w-4" strokeWidth={1.75} />
              <span>Gửi tin nhắn thử</span>
            </button>
          </div>
        </form>

        <div className="space-y-2 border-t border-line pt-2">
          <h3 className="text-[13px] font-semibold text-content-heading">10 lần gửi gần nhất</h3>
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-[12px]">
              <thead>
                <tr className="border-b border-line text-[11px] uppercase text-content-muted">
                  <th className="py-2 pr-2">Thời gian</th>
                  <th className="px-2 py-2">Sự kiện</th>
                  <th className="px-2 py-2">Kênh</th>
                  <th className="px-2 py-2">Người nhận</th>
                  <th className="px-2 py-2">Trạng thái</th>
                  <th className="py-2 pl-2 text-right">Thử lại</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {events.slice(0, 10).map((e) => {
                  const viaZalo = !e.sop
                  return (
                    <tr key={e.id}>
                      <td className="whitespace-nowrap py-2 pr-2 tabular-nums text-content-secondary">
                        {dateTime(e.startedAt)}
                      </td>
                      <td className="whitespace-nowrap px-2 py-2 font-mono">#EVT-{e.id}</td>
                      <td className="whitespace-nowrap px-2 py-2">{viaZalo ? 'zalo_bot' : 'web'}</td>
                      <td className="whitespace-nowrap px-2 py-2 font-mono text-[11.5px]">
                        {viaZalo ? DEMO_CHAT.id : '—'}
                      </td>
                      <td className="whitespace-nowrap px-2 py-2">
                        <span className="inline-flex rounded-pill bg-status-present/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          Đã gửi
                        </span>
                      </td>
                      <td className="py-2 pl-2 text-right tabular-nums">0</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className={`${CARD} xl:col-span-5`}>
        <div className="flex items-center gap-2">
          <HardDrive className="h-5 w-5 text-brand-primary" strokeWidth={1.75} />
          <h2 className="text-[15.5px] font-semibold text-content-heading">Dung lượng NVMe & Chính sách Lưu trữ</h2>
        </div>
        <div className="space-y-2.5 rounded-md border border-line bg-surface-subtle/50 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-1 text-[12.5px]">
            <span className="font-medium text-content-heading">Đã dùng: 200.0 GB / 1000.0 GB</span>
            <span className="font-semibold tabular-nums text-emerald-700">Còn trống: 800.0 GB</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full border border-line bg-surface-subtle">
            <div className="h-full bg-brand-primary" style={{ width: '20%' }} />
          </div>
          <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
            {[
              ['Thư mục Sự kiện (events)', '4500.0 MB'],
              ['Video Dataset (videos)', '7200.0 MB'],
            ].map(([label, value]) => (
              <div key={label} className="rounded border border-line bg-surface-card px-3 py-2">
                <div className="text-[11px] text-content-muted">{label}</div>
                <div className="text-[13.5px] font-semibold tabular-nums text-content-heading">{value}</div>
              </div>
            ))}
          </div>
        </div>
        <form className="space-y-3" onSubmit={save('Đã lưu chính sách lưu trữ')}>
          <NumberInput
            id="ret-days"
            label="Số ngày giữ clip & ảnh sự kiện (1 – 365 ngày)"
            min={1}
            max={365}
            defaultValue={30}
          />
          <NumberInput id="ret-max-gb" label="Trần tối đa thư mục sự kiện (GB)" min={1} max={500} defaultValue={200} />
          <NumberInput
            id="ret-min-free"
            label="Dung lượng trống NVMe tối thiểu (GB)"
            min={5}
            max={200}
            defaultValue={30}
          />
          <button type="submit" className="btn-primary min-h-[38px] w-full px-4">
            <Save className="h-4 w-4" strokeWidth={1.75} />
            <span>Lưu chính sách lưu trữ</span>
          </button>
        </form>
      </section>
    </section>
  )
}
