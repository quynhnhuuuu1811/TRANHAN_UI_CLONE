import type { ReactNode } from 'react'

interface Props {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  icon?: ReactNode
}

export function Switch({ checked, onChange, label, icon }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group inline-flex cursor-pointer select-none items-center gap-2 rounded-md text-left text-[13px] text-content-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40"
    >
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-150 ${
          checked ? 'border-brand-primary bg-brand-primary' : 'border-slate-300 bg-slate-300/80'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform duration-150 ${
            checked ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </span>
      <span className="inline-flex items-center gap-1.5 font-medium transition-colors group-hover:text-content-heading">
        {icon}
        <span>{label}</span>
      </span>
    </button>
  )
}
