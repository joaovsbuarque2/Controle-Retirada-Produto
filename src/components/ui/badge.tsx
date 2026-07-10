import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-surface-tertiary text-text-secondary",
        solicitado: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
        recebido: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
        disponivel: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
        entregue: "bg-gray-50 text-gray-500 dark:bg-gray-800/50 dark:text-gray-400",
        cancelado: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  dot?: boolean
}

export function Badge({ className, variant, dot, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && (
        <span className={cn("h-2 w-2 rounded-full", {
          "bg-amber-400": variant === "solicitado",
          "bg-blue-400": variant === "recebido",
          "bg-emerald-400": variant === "disponivel",
          "bg-gray-400": variant === "entregue",
          "bg-red-400": variant === "cancelado",
        })} />
      )}
      {children}
    </span>
  )
}
