"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  PlusCircle,
  BookOpen,
  PieChart,
  CalendarDays,
  Target,
  FileText,
  Settings,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useJournalSettings } from "@/lib/hooks";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "New Trade", href: "/trades/new", icon: PlusCircle },
  { name: "Journal", href: "/trades", icon: BookOpen },
  { name: "Analytics", href: "/analytics", icon: PieChart },
  { name: "Calendar", href: "/calendar", icon: CalendarDays },
  { name: "Goals", href: "/goals", icon: Target },
  { name: "Reports", href: "/reports", icon: FileText },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [settings] = useJournalSettings();

  const initials = `${settings.firstName.charAt(0) || "T"}${settings.lastName.charAt(0) || "R"}`.toUpperCase();
  const displayName = `${settings.firstName} ${settings.lastName}`.trim() || "Trader";

  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card/50 backdrop-blur-xl h-screen sticky top-0 left-0 p-4">
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-trade-purple flex items-center justify-center">
          <Activity className="text-white w-5 h-5" />
        </div>
        <span className="text-xl font-bold tracking-tight text-foreground">MyJournal</span>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" &&
              item.href !== "/trades" &&
              pathname.startsWith(item.href)) ||
            (item.href === "/trades" &&
              (pathname === "/trades" ||
                (pathname.startsWith("/trades/") && pathname !== "/trades/new")));

          return (
            <Link key={item.name} href={item.href}>
              <span
                className={cn(
                  "group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all relative overflow-hidden",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-primary/10 rounded-lg"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <item.icon
                  className={cn(
                    "w-5 h-5 relative z-10",
                    isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                <span className="relative z-10">{item.name}</span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-border pt-4 space-y-4">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-secondary/30 justify-between">
          <Link href="/settings" className="flex items-center gap-3 min-w-0 hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-medium shrink-0 text-xs">
              {initials}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium truncate">{displayName}</span>
              <span className="text-xs text-muted-foreground truncate">{settings.planLabel}</span>
            </div>
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
