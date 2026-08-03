import { FileText, Download } from "lucide-react";

export default function ReportsPage() {
  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground mt-1">Generate and download detailed performance reports.</p>
        </div>
        <button className="flex items-center gap-2 text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors">
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="border border-dashed border-border rounded-2xl p-12 text-center bg-card/50 backdrop-blur-sm mt-8">
        <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h2 className="text-xl font-semibold mb-2">Reports Coming Soon</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          Detailed PDF and CSV reports for your tax and performance review needs will be available here.
        </p>
      </div>
    </div>
  );
}
