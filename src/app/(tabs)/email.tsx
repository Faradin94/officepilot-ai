import { ModuleScreen } from '@/components/ModuleScreen';
import { sampleInputs } from '@/data/sampleData';
export default function EmailScreen() {
  return (
    <ModuleScreen
      title="Email Intelligence"
      subtitle="Summary, urgent asks, reply draft"
      placeholder="Paste the full email here…"
      sampleInput={sampleInputs.email}
      module="email_intelligence"
      actionLabel="Analyse"
    />
  );
}
