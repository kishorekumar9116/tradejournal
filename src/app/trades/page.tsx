import { fetchTradesSafe } from "@/lib/server-queries";
import { JournalClient } from "@/components/ui/JournalClient";
import { DatabaseErrorState } from "@/components/ui/DatabaseErrorState";

export const dynamic = "force-dynamic";

export default async function TradesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const result = await fetchTradesSafe(true);

  if (!result.ok) {
    return (
      <DatabaseErrorState
        title="Unable to Load Trading Journal"
        message={result.errorMessage}
        retryHref="/trades"
      />
    );
  }

  const query = resolvedSearchParams.q || "";
  return <JournalClient key={query} initialTrades={result.data} initialQuery={query} />;
}
