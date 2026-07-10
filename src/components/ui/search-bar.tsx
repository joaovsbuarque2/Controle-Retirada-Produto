"use client"

import { useRef } from "react"
import { Search } from "lucide-react"

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoFocus?: boolean
}

export function SearchBar({ value, onChange, placeholder = "Pesquisar por nome, RE ou armário...", autoFocus = true }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="relative w-full">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-5 text-text-tertiary">
        <Search className="h-5 w-5" />
      </div>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={`
          h-16 w-full rounded-2xl border border-border bg-surface pl-14 pr-5 text-xl
          text-text-primary placeholder:text-text-tertiary
          transition-all duration-200
          focus:border-ajinomoto-400 focus:outline-none focus:ring-4 focus:ring-ajinomoto-400/15
          hover:border-border/80
          dark:bg-surface-secondary
        `}
      />
    </div>
  )
}
