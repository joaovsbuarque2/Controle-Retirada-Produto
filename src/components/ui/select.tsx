"use client"

import { cn } from "@/lib/utils"
import * as Select from "@radix-ui/react-select"
import { ChevronDown } from "lucide-react"

interface SelectProps {
  options: { value: string; label: string }[]
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

export function SelectField({ options, value, onChange, placeholder, className }: SelectProps) {
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger
        className={cn(
          "flex h-12 items-center justify-between gap-2 rounded-xl border border-border bg-surface px-4 text-base",
          "text-text-primary transition-all duration-200",
          "focus:border-ajinomoto-400 focus:outline-none focus:ring-2 focus:ring-ajinomoto-400/20",
          "hover:border-border/80",
          "dark:bg-surface-secondary",
          className
        )}
      >
        <Select.Value placeholder={placeholder} />
        <Select.Icon>
          <ChevronDown className="h-4 w-4 text-text-tertiary" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          className={cn(
            "z-50 overflow-hidden rounded-xl border border-border bg-surface shadow-elevated",
            "dark:bg-surface-secondary"
          )}
        >
          <Select.Viewport className="p-1">
            {options.map((option) => (
              <Select.Item
                key={option.value}
                value={option.value}
                className={cn(
                  "relative flex cursor-pointer items-center rounded-lg px-3 py-2.5 text-base",
                  "text-text-primary transition-colors",
                  "data-[highlighted]:bg-surface-secondary data-[highlighted]:outline-none",
                  "data-[state=checked]:bg-ajinomoto-50 data-[state=checked]:text-ajinomoto-700",
                  "dark:data-[state=checked]:bg-ajinomoto-900/30 dark:data-[state=checked]:text-ajinomoto-300"
                )}
              >
                <Select.ItemText>{option.label}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  )
}
