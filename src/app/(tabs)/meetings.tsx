import { ModuleScreen } from '@/components/ModuleScreen';
import { sampleInputs } from '@/data/sampleData';
export default function MeetingsScreen() {
  return (
    <ModuleScreen
      title="Meeting Intelligence"
      subtitle="Notes → summary, decisions, action items"
      placeholder="Paste meeting notes or transcript here…"
      sampleInput={sampleInputs.meeting}
      module="meeting_notes_analyzer"
      actionLabel="Analyse"
    />
  );
}
