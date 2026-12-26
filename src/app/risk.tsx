import { ModuleScreen } from '@/components/ModuleScreen';
import { sampleInputs } from '@/data/sampleData';
export default function RiskScreen() {
  return (
    <ModuleScreen
      title="Risk Intelligence"
      subtitle="Delays, blockers and follow-up drafts"
      placeholder="Paste a status update or task list…"
      sampleInput={sampleInputs.risk}
      module="risk_followup_assistant"
      actionLabel="Analyse Risks"
    />
  );
}
