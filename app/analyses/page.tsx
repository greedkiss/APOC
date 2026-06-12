import AppShell from "@/components/AppShell";
import AnalysisHistoryPage from "@/components/AnalysisHistoryPage";

export const metadata = {
  title: "Analysis History — API PoC Lab",
};

export default function AnalysesRoute() {
  return (
    <AppShell>
      <AnalysisHistoryPage />
    </AppShell>
  );
}
