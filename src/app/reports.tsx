import { ModuleScreen } from '@/components/ModuleScreen';
import { sampleInputs } from '@/data/sampleData';
export default function ReportsScreen() {
  return (
    <ModuleScreen
      title="Daily Reports"
      subtitle="Completed, pending, delayed — management-ready"
      placeholder="Paste your rough daily update, one item per line…"
      sampleInput={sampleInputs.report}
      module="daily_report_generator"
      actionLabel="Generate Report"
    />
  );
}
