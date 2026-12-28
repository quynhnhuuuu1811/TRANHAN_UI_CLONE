/** Khung hình minh hoạ thay cho luồng camera thật. */
export function CameraFeed({ channel, className = '' }: { channel: number; className?: string }) {
  const id = `feed-${channel}`
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="none"
      className={className}
      role="img"
      aria-label={`Hình minh hoạ camera CH ${channel}`}
    >
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b6b7f" />
          <stop offset="1" stopColor="#8494a6" />
        </linearGradient>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#77869a" />
          <stop offset="1" stopColor="#4a586b" />
        </linearGradient>
        <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c3ccd6" />
          <stop offset="0.5" stopColor="#8290a1" />
          <stop offset="1" stopColor="#566376" />
        </linearGradient>
      </defs>
      <rect width="1600" height="270" fill={`url(#${id}-wall)`} />
      <rect y="270" width="1600" height="630" fill={`url(#${id}-floor)`} />
      <g stroke="#ffffff" strokeOpacity="0.08" strokeWidth="2">
        {[-1200, -700, -250, 200, 600, 1000, 1400, 1850, 2350].map((x) => (
          <line key={x} x1="800" y1="60" x2={x} y2="900" />
        ))}
        {[330, 410, 520, 670].map((y) => (
          <line key={y} x1="0" x2="1600" y1={y} y2={y} />
        ))}
      </g>
      {[0, 1, 2, 3].map((i) => {
        const r = 62 + i * 26
        const y = 330 + i * 135
        return [470 - i * 128, 1130 + i * 128].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={y} rx={r} ry={r * 1.12} fill={`url(#${id}-steel)`} />
            <ellipse cx={x} cy={y} rx={r * 0.66} ry={r * 0.76} fill="#2b3645" />
          </g>
        ))
      })}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${700 - i * 34} ${330 + i * 165}) scale(${1 + i * 0.35})`}>
          <rect width="200" height="92" rx="10" fill={(i + channel) % 2 ? '#2563a8' : '#d9b84a'} />
          <rect x="12" y="8" width="176" height="34" rx="8" fill="#e8eef4" />
        </g>
      ))}
      <text
        x="1560"
        y="70"
        textAnchor="end"
        fill="#ffffff"
        fillOpacity="0.75"
        fontSize="34"
        fontFamily="ui-monospace, monospace"
      >
        CH {channel} · MÔ PHỎNG
      </text>
    </svg>
  )
}
