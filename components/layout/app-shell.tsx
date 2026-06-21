"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, PanelLeftClose, Sun } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { APP_NAME, navItems } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useThemePreferences } from "@/hooks/use-theme";
import { ToastProvider } from "@/components/ui/toast";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { preferences, setPreferences } = useThemePreferences();

  const navigation = (
    <nav className="space-y-1" aria-label="Primary navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
              className={cn(
                "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
                active
                ? "bg-[var(--accent-muted)] text-[var(--accent-muted-foreground)]"
                : "text-slate-600 hover:bg-[var(--surface-soft)] hover:text-slate-950 dark:text-slate-300 dark:hover:text-white",
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[var(--app-bg)] text-slate-950 dark:text-slate-50">
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-[var(--border)] bg-[var(--surface)] px-4 py-5 lg:block">
          <div className="mb-8 flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)] text-sm font-bold text-[var(--accent-foreground)]">
              SO
            </div>
            <div>
              <p className="font-semibold">{APP_NAME}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Academic command center</p>
            </div>
          </div>
          {navigation}
        </aside>

        <div className="lg:pl-64">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[color:var(--surface)]/85 px-4 backdrop-blur sm:px-6">
            <div className="flex items-center gap-3">
              <Button type="button" variant="ghost" className="h-9 w-9 px-0 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
                <Menu className="h-5 w-5" />
              </Button>
              <div>
                <p className="text-sm font-semibold sm:text-base">{APP_NAME}</p>
                <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">Plan, measure, and focus</p>
              </div>
            </div>
            <Button
              type="button"
              variant="secondary"
              className="h-9 w-9 px-0"
              aria-label="Toggle theme"
              onClick={() =>
                setPreferences({
                  ...preferences,
                  theme: preferences.theme === "dark" ? "light" : "dark",
                })
              }
            >
              {preferences.theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </header>

          <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>

        <AnimatePresence>
          {mobileOpen ? (
            <motion.div className="fixed inset-0 z-40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <button className="absolute inset-0 bg-slate-950/40" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: "spring", damping: 28, stiffness: 260 }}
                className="relative h-full w-72 border-r border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-xs font-bold text-[var(--accent-foreground)]">
                      SO
                    </div>
                    <span className="font-semibold">{APP_NAME}</span>
                  </div>
                  <Button type="button" variant="ghost" className="h-9 w-9 px-0" onClick={() => setMobileOpen(false)} aria-label="Close navigation">
                    <PanelLeftClose className="h-5 w-5" />
                  </Button>
                </div>
                {navigation}
              </motion.aside>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </ToastProvider>
  );
}
