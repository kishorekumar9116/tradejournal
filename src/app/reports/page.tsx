import { fetchTradesSafe } from "@/lib/server-queries";
import { ReportsClient } from "@/components/reports/ReportsClient";
import { DatabaseErrorState } from "@/components/ui/DatabaseErrorState";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const result = await fetchTradesSafe(true);
  if (!result.ok) {
    return (
      <DatabaseErrorState
        title="Unable to Load Reports"
        message={result.errorMessage}
        retryHref="/reports"
      />
    );
  }

  return <ReportsClient trades={result.data} />;
}
