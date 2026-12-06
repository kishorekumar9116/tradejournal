"use client";

import {
  Settings,
  CalendarDays,
  Target,
  FileText,
  PieChart,
  BookOpen,
  ChevronRight,
  PlusCircle,
} from "lucide-react";
import Link from "next/link";
import { useJournalSettings } from "@/lib/hooks";

const menuItems = [
  {
    icon: BookOpen,
    label: "Trade Journal",
    href: "/trades",
    description: "Browse, filter, and inspect all recorded trades",
  },
  {
    icon: CalendarDays,
    label: "Trading Calendar",
    href: "/calendar",
    description: "Review daily performance and session history",
  },
  {
    icon: Target,
    label: "Profit Goals",
    href: "/goals",
    description: "Set profit targets and monitor daily pacing",
  },
  {
    icon: PieChart,
    label: "Analytics",
    href: "/analytics",
    description: "Explore strategy, session, and mindset metrics",
  },
  {
    icon: FileText,
    label: "Reports & CSV Export",
    href: "/reports",
    description: "Generate filtered statements and download CSV/PDF",
  },
  {
    icon: Settings,
    label: "Settings & Backups",
    href: "/settings",
    description: "Configure profile, trading defaults, and JSON backups",
  },
];

export default function MoreOptionsPage() {
  const [settings] = useJournalSettings();
  const initials = `${settings.firstName.charAt(0) || "T"}${
    settings.lastName.charAt(0) || "R"
  }`.toUpperCase();
  const displayName = `${settings.firstName} ${settings.lastName}`.trim() || "Trader";

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">More Options</h1>
        <p className="text-muted-foreground mt-1">
          Quick access to all MyJournal modules and account settings.
        </p>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-border bg-secondary/30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-2xl border-2 border-primary/30">
              {initials}
            </div>
            <div>
              <h2 className="text-xl font-bold">{displayName}</h2>
              <p className="text-muted-foreground text-sm">{settings.email}</p>
            </div>
          </div>
          <Link
            href="/settings"
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-secondary border border-border hover:bg-secondary/80 transition-colors"
          >
            Edit Profile
          </Link>
        </div>

        <div className="divide-y divide-border">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground">{item.label}</h3>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
            </Link>
          ))}
        </div>

        <div className="p-4 bg-secondary/20">
          <Link
            href="/trades/new"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          >
            <PlusCircle className="w-5 h-5" />
            Log New Trade
          </Link>
        </div>
      </div>
    </div>
  );
}
