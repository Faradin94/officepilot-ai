import { promptLibrary, promptFor } from '@/ai/promptLibrary';
import type { AiModuleId } from '@/ai/types';

const MODULES: AiModuleId[] = [
  'meeting_notes_analyzer',
  'email_intelligence',
  'task_management_assistant',
  'daily_report_generator',
  'risk_followup_assistant',
];

describe('Prompt library completeness', () => {
  it('contains exactly the five AI modules', () => {
    expect(Object.keys(promptLibrary).sort()).toEqual([...MODULES].sort());
  });

  it('every module has system prompt, template, schema, rules and few-shot', () => {
    for (const id of MODULES) {
      const p = promptFor(id);
      expect(p.systemPrompt.length).toBeGreaterThan(50);
      expect(p.userTemplate).toContain('{{input}}');
      expect(p.outputSchema).toContain('missingInformation');
      expect(p.validationRules.length).toBeGreaterThanOrEqual(3);
      expect(p.fewShotExample.length).toBeGreaterThan(30);
      expect(p.variables).toContain('input');
    }
  });

  it('every system prompt carries the no-invention grounding rule', () => {
    for (const id of MODULES) {
      const s = promptFor(id).systemPrompt;
      expect(s).toContain('Never invent');
      expect(s).toContain('Not specified - needs confirmation');
    }
  });

  it('email prompt requires bracketed placeholders, not commitments', () => {
    expect(promptFor('email_intelligence').userTemplate).toContain(
      '[confirm date before sending]',
    );
  });
});
