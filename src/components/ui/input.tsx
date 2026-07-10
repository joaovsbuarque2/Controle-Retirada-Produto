import { cn } from "@/lib/utils"
import * as React from "react"

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, icon, ...props }, ref) => {
    return (
      <div className="relative">
        {icon && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-text-tertiary">
            {icon}
          </div>
        )}
        <input
          type={type}
          className={cn(
            "flex h-14 w-full rounded-xl border border-border bg-surface px-4 py-3 text-lg",
            "text-text-primary placeholder:text-text-tertiary",
            "transition-all duration-200",
            "focus:border-ajinomoto-400 focus:outline-none focus:ring-2 focus:ring-ajinomoto-400/20",
            "hover:border-border/80",
            "dark:bg-surface-secondary dark:border-border",
            icon && "pl-12",
            className
          )}
          ref={ref}
          {...props}
        />
      </div>
    )
  }
)
Input.displayName = "Input"
