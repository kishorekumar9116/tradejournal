import { User, Settings, CreditCard, HelpCircle, LogOut, ChevronRight } from "lucide-react";
import Link from "next/link";

const menuItems = [
  { icon: User, label: "Profile Settings", href: "#", description: "Manage your account and preferences" },
  { icon: Settings, label: "App Settings", href: "#", description: "Configure default pairs, risk, and layout" },
  { icon: CreditCard, label: "Subscription", href: "#", description: "Upgrade to Pro for AI insights" },
  { icon: HelpCircle, label: "Help & Support", href: "#", description: "Read docs or contact support" },
];

export default function MoreOptionsPage() {
  return (
    <div className="max-w-3xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">More Options</h1>
        <p className="text-muted-foreground mt-1">Manage your TradeSphere account and settings.</p>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-border bg-secondary/30 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-2xl border-2 border-primary/30">
            TS
          </div>
          <div>
            <h2 className="text-xl font-bold">Pro Trader</h2>
            <p className="text-muted-foreground text-sm">trader@tradesphere.app</p>
          </div>
        </div>

        <div className="divide-y divide-border">
          {menuItems.map((item, idx) => (
            <Link key={idx} href={item.href} className="flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors group">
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
          <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-trade-red font-medium hover:bg-trade-red/10 transition-colors">
            <LogOut className="w-5 h-5" />
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}
