"use client"

import { useTheme } from "@/hooks/use-theme"
import { Button } from "@/components/ui/button"
import { DoorOpen, Moon, Sun, Package } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export function Header() {
  const { theme, toggle } = useTheme()
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-surface/80 backdrop-blur-xl dark:bg-surface-secondary/80">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ajinomoto-500">
            <Package className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold text-text-primary">
            Controle de Produtos
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link
            href="/"
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              pathname === "/"
                ? "bg-ajinomoto-50 text-ajinomoto-600 dark:bg-ajinomoto-900/20 dark:text-ajinomoto-400"
                : "text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
            }`}
          >
            Pedidos
          </Link>
          <Link
            href="/armarios"
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              pathname === "/armarios"
                ? "bg-ajinomoto-50 text-ajinomoto-600 dark:bg-ajinomoto-900/20 dark:text-ajinomoto-400"
                : "text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
            }`}
          >
            <DoorOpen className="h-4 w-4" />
            Armários
          </Link>

          <div className="ml-2 h-6 w-px bg-border" />

          <Button variant="ghost" size="icon" onClick={toggle} className="ml-2">
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </Button>
        </nav>
      </div>
    </header>
  )
}
