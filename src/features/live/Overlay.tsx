import { useEffect, useRef, type MouseEvent } from 'react'
import type { Camera, Point } from '../../data/cameras'

const FONT = 'Inter, system-ui, sans-serif'
const GREEN = '#22C55E'

function pill(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, h: number, color: string) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 4)
  ctx.fillStyle = color
  ctx.fill()
  ctx.fillStyle = '#FFFFFF'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x + 6, y + h / 2 + 0.5)
}

function trace(ctx: CanvasRenderingContext2D, points: Point[], w: number, h: number, close = true) {
  ctx.beginPath()
  points.forEach((p, i) => (i ? ctx.lineTo(p.x * w, p.y * h) : ctx.moveTo(p.x * w, p.y * h)))
  if (close) ctx.closePath()
}

function handles(ctx: CanvasRenderingContext2D, points: Point[], w: number, h: number, r: number, color: string) {
  for (const p of points) {
    ctx.beginPath()
    ctx.arc(p.x * w, p.y * h, r, 0, 2 * Math.PI)
    ctx.fillStyle = '#FFFFFF'
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = color
    ctx.stroke()
  }
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

function drawLive(ctx: CanvasRenderingContext2D, camera: Camera, w: number, h: number) {
  const { zone, drums, persons } = camera
  ctx.lineJoin = 'round'

  if (zone.length >= 3) {
    trace(ctx, zone, w, h)
    ctx.fillStyle = 'rgba(34, 197, 94, 0.12)'
    ctx.fill()
    ctx.strokeStyle = GREEN
    ctx.lineWidth = 2.5
    ctx.stroke()
    handles(ctx, zone, w, h, 3.5, GREEN)

    // Nhãn đặt ở đỉnh cao nhất không bị bảng HUD che.
    const hudW = Math.min(230, 0.48 * w)
    const hudH = Math.min(120, 0.42 * h)
    const top = [...zone].filter((p) => !(p.x * w < hudW && p.y * h < hudH)).sort((a, b) => a.y - b.y)[0] ?? zone[0]
    const label = `${camera.name.toUpperCase()} · ${persons.length ? `${persons.length} NV` : 'VỪA RỜI VÙNG'}`
    ctx.font = `600 10.5px ${FONT}`
    const lw = ctx.measureText(label).width + 12
    pill(ctx, label, clamp(top.x * w - lw / 2, 8, w - lw - 8), Math.max(8, top.y * h - 24), lw, 18, GREEN)
  }

  for (const p of persons) {
    const x = p.x1 * w
    const y = p.y1 * h
    ctx.strokeStyle = GREEN
    ctx.lineWidth = 2
    ctx.strokeRect(x, y, (p.x2 - p.x1) * w, (p.y2 - p.y1) * h)
    ctx.font = `600 11px ${FONT}`
    const text = `Nhân viên #${p.id}`
    pill(ctx, text, x, y - 38, ctx.measureText(text).width + 12, 18, GREEN)
    ctx.font = `600 9.5px ${FONT}`
    ;['M', 'A', 'Q', 'U'].forEach((part, i) => {
      ctx.beginPath()
      ctx.roundRect(x + i * 18, y - 17, 15, 15, 3)
      ctx.fillStyle = 'rgba(16,185,129,0.88)'
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      ctx.textAlign = 'center'
      ctx.fillText(part, x + i * 18 + 7.5, y - 9)
      ctx.textAlign = 'start'
    })
  }

  for (const d of drums) {
    const color = d.rotating ? '#10B981' : '#94A3B8'
    trace(ctx, d.points, w, h)
    ctx.fillStyle = d.rotating ? 'rgba(16, 185, 129, 0.20)' : 'rgba(148, 163, 184, 0.18)'
    ctx.fill()
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.stroke()

    const cx = (d.points.reduce((s, p) => s + p.x, 0) / d.points.length) * w
    const y = Math.max(6, Math.min(...d.points.map((p) => p.y)) * h - 38)
    ctx.font = `600 10px ${FONT}`
    const nameW = ctx.measureText(d.name).width + 12
    pill(ctx, d.name, clamp(cx - nameW / 2, 6, w - nameW - 6), y, nameW, 16, color)
    const text = d.label + (d.rotating ? ' ⟳' : '')
    const textW = ctx.measureText(text).width + 12
    pill(ctx, text, clamp(cx - textW / 2, 6, w - textW - 6), y + 18, textW, 16, d.alert ? '#DC2626' : '#334155')
  }
}

function drawDraft(ctx: CanvasRenderingContext2D, points: Point[], w: number, h: number) {
  const color = '#0284C7'
  if (points.length > 1) {
    trace(ctx, points, w, h, points.length >= 3)
    if (points.length >= 3) {
      ctx.fillStyle = 'rgba(2, 132, 199, 0.14)'
      ctx.fill()
    }
    ctx.strokeStyle = color
    ctx.lineWidth = 2.5
    ctx.setLineDash([6, 4])
    ctx.stroke()
    ctx.setLineDash([])
  }
  handles(ctx, points, w, h, 5, color)
  ctx.font = `600 10px ${FONT}`
  ctx.fillStyle = '#FFFFFF'
  points.forEach((p, i) => ctx.fillText(String(i + 1), p.x * w + 7, p.y * h - 5))
}

interface Props {
  camera: Camera
  /** Có giá trị khi đang vẽ vùng. */
  draft?: Point[] | null
  onAddPoint?: (point: Point) => void
}

export function Overlay({ camera, draft, onAddPoint }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const draw = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      const ctx = canvas.getContext('2d')!
      ctx.scale(dpr, dpr)
      if (draft) drawDraft(ctx, draft, w, h)
      else drawLive(ctx, camera, w, h)
    }
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    let mounted = true
    void document.fonts.ready.then(() => mounted && draw())
    return () => {
      mounted = false
      observer.disconnect()
    }
  }, [camera, draft])

  const handleClick = (e: MouseEvent<HTMLCanvasElement>) => {
    if (!draft || !onAddPoint) return
    const box = e.currentTarget.getBoundingClientRect()
    onAddPoint({
      x: Number(((e.clientX - box.left) / box.width).toFixed(4)),
      y: Number(((e.clientY - box.top) / box.height).toFixed(4)),
    })
  }

  return (
    <canvas
      ref={ref}
      aria-hidden={!draft}
      onClick={handleClick}
      className={`absolute inset-0 z-[8] h-full w-full ${draft ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'}`}
    />
  )
}
