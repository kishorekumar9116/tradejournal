"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  PlusCircle, 
  BookOpen, 
  PieChart, 
  Menu
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Journal", href: "/trades", icon: BookOpen },
  { name: "New", href: "/trades/new", icon: PlusCircle, isMain: true },
  { name: "Analytics", href: "/analytics", icon: PieChart },
  { name: "More", href: "/more", icon: Menu },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-card/90 backdrop-blur-xl border-t border-border flex items-center justify-around px-2 z-50 shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.3)]">
      {navItems.map((item) => {
        const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
        
        return (
          <Link key={item.name} href={item.href} className="relative flex flex-col items-center justify-center w-full h-full">
            {item.isMain ? (
              <div className="absolute -top-7 w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/30 border-[4px] border-card transform transition-transform hover:scale-105 active:scale-95">
                <item.icon className="w-7 h-7 text-white" />
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1 mt-1">
                <item.icon className={cn("w-[22px] h-[22px] transition-colors", isActive ? "text-primary" : "text-muted-foreground")} />
                <span className={cn("text-[10px] font-medium transition-colors", isActive ? "text-primary" : "text-muted-foreground")}>
                  {item.name}
                </span>
              </div>
            )}
          </Link>
        );
      })}
    </div>
  );
}
