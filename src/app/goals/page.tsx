import { Target } from "lucide-react";

export default function GoalsPage() {
  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Trading Goals</h1>
        <p className="text-muted-foreground mt-1">Set and track your monthly and yearly objectives.</p>
      </div>

      <div className="border border-dashed border-border rounded-2xl p-12 text-center bg-card/50 backdrop-blur-sm mt-8">
        <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h2 className="text-xl font-semibold mb-2">Goals Dashboard Coming Soon</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          You'll be able to set profit targets, win-rate goals, and track your progress here.
        </p>
      </div>
    </div>
  );
}
