import AppShell from "@/components/AppShell";
import AnalysisWorkspacePage from "@/components/AnalysisWorkspacePage";

export const metadata = {
  title: "Analysis Workspace — API PoC Lab",
};

export default function AnalysisWorkspaceRoute({
  params,
}: {
  params: { analysisId: string };
}) {
  return (
    <AppShell>
      <AnalysisWorkspacePage analysisId={params.analysisId} />
    </AppShell>
  );
}
