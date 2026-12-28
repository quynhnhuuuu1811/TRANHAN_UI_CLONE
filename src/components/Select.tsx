import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

export interface Option {
  value: string
  label: string
}

interface Props {
  options: Option[]
  value: string
  onChange: (value: string) => void
  id?: string
  label?: string
  icon?: ReactNode
  className?: string
}

export function Select({ options, value, onChange, id, label, icon, className = '' }: Props) {
  const [rect, setRect] = useState<DOMRect | null>(null)
  const [active, setActive] = useState(0)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const open = rect !== null
  const selected = options.find((o) => o.value === value)

  useEffect(() => {
    if (!open) return
    const close = (e: Event) => {
      const target = e.target as Node
      if (!listRef.current?.contains(target) && !buttonRef.current?.contains(target)) setRect(null)
    }
    document.addEventListener('mousedown', close)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('mousedown', close)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  const show = () => {
    setActive(
      Math.max(
        0,
        options.findIndex((o) => o.value === value),
      ),
    )
    setRect(buttonRef.current!.getBoundingClientRect())
  }
  const pick = (v: string) => {
    onChange(v)
    setRect(null)
  }

  const listHeight = Math.min(280, options.length * 36 + 10)
  const above = rect !== null && rect.bottom + listHeight + 8 > window.innerHeight && rect.top > listHeight

  return (
    <>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setRect(null) : show())}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation()
            setRect(null)
          } else if (e.key === 'Tab') {
            setRect(null)
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            if (!open) return show()
            setActive((i) => (i + (e.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length)
          } else if ((e.key === 'Enter' || e.key === ' ') && open) {
            e.preventDefault()
            pick(options[active].value)
          }
        }}
        className={`inline-flex w-full cursor-pointer select-none items-center justify-between gap-2 rounded-md border bg-surface-subtle px-3 text-left text-content-heading transition-colors duration-150 focus-visible:border-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/25 ${
          open ? 'border-brand-primary' : 'border-line hover:border-line-strong'
        } ${className || 'h-10 text-[14px]'}`}
      >
        {icon && <span className="inline-flex shrink-0 items-center text-content-muted">{icon}</span>}
        <span className="flex-1 truncate">{selected?.label}</span>
        <ChevronDown
          strokeWidth={1.75}
          className={`h-4 w-4 shrink-0 transition-transform duration-150 ${open ? 'rotate-180 text-brand-primary' : 'text-content-muted'}`}
        />
      </button>
      {rect &&
        createPortal(
          <div
            ref={listRef}
            role="listbox"
            aria-label={label}
            style={{
              left: rect.left,
              width: rect.width,
              maxHeight: 280,
              ...(above ? { bottom: window.innerHeight - rect.top + 4 } : { top: rect.bottom + 4 }),
            }}
            className="fixed z-[80] overflow-y-auto rounded-lg border border-line bg-surface-card py-1 shadow-card-hover"
          >
            {options.map((o, i) => (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={o.value === value}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(o.value)}
                className={`flex min-h-[38px] w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-[13px] leading-snug transition-colors duration-100 sm:min-h-[34px] ${
                  o.value === value
                    ? 'bg-brand-primary/[0.08] font-semibold text-brand-primary'
                    : i === active
                      ? 'bg-surface-subtle text-content-heading'
                      : 'text-content-primary'
                }`}
              >
                <span className="truncate-vi">{o.label}</span>
                {o.value === value && <Check className="h-3.5 w-3.5 shrink-0 text-brand-primary" strokeWidth={2.25} />}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  )
}
