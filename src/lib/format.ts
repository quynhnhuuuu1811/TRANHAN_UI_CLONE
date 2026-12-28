const pad = (n: number) => String(n).padStart(2, '0')

/** 127 -> "02:07", 11323 -> "03:08:43" */
export function duration(totalSeconds: number, alwaysHours = false) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(s / 3600)
  const rest = `${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
  return h > 0 || alwaysHours ? `${pad(h)}:${rest}` : rest
}

export const minutes = (s: number) => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`
export const time = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
export const date = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
export const dateTime = (d: Date) => `${time(d)} · ${date(d)}`

export function timeAgo(d: Date) {
  const min = Math.floor((Date.now() - d.getTime()) / 60000)
  if (min < 1) return 'vừa xong'
  if (min < 60) return `${min} phút trước`
  if (min < 1440) return `${Math.floor(min / 60)} giờ trước`
  return `${Math.floor(min / 1440)} ngày trước`
}

export function hint(seconds: number) {
  return seconds >= 60 && seconds % 60 === 0 && seconds !== 60 ? `${seconds / 60} phút` : `${seconds}s`
}
