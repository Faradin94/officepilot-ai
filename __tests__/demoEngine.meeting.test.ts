import { meetingNotesAnalyzer, NOT_SPECIFIED } from '@/ai/demoEngine';
import type { TaskItem } from '@/ai/types';
import { sampleInputs } from '@/data/sampleData';

const tasksOf = (r: ReturnType<typeof meetingNotesAnalyzer>) =>
  r.structured.actionItems as TaskItem[];

describe('Meeting Intelligence (Demo engine)', () => {
  const result = meetingNotesAnalyzer(sampleInputs.meeting);

  it('extracts explicitly recorded decisions', () => {
    const decisions = result.structured.decisions as string[];
    expect(result.status).toBe('ok');
    expect(decisions.some((d) => d.toLowerCase().includes('freeze the vendor shortlist'))).toBe(true);
    expect(decisions.some((d) => d.toLowerCase().includes('monday mornings'))).toBe(true);
  });

  it('extracts action items with named owners Priya, Rahul and Anita', () => {
    const owners = tasksOf(result).map((t) => t.owner);
    expect(owners).toEqual(expect.arrayContaining(['Priya', 'Rahul', 'Anita']));
  });

  it('never invents Rahul\u2019s deadline and flags it as missing', () => {
    const rahul = tasksOf(result).find((t) => t.owner === 'Rahul');
    expect(rahul?.deadline).toBe(NOT_SPECIFIED);
    expect(result.missingInformation.some((m) => m.includes('Rahul'))).toBe(true);
  });

  it('flags the unassigned budget-approval action', () => {
    const unassigned = result.structured.unassignedActions as string[];
    expect(unassigned.some((u) => u.toLowerCase().includes('budget approval'))).toBe(true);
    expect(result.missingInformation.some((m) => m.includes('without a named owner'))).toBe(true);
  });

  it('does not create a fake owner named "Action"', () => {
    expect(tasksOf(result).map((t) => t.owner)).not.toContain('Action');
  });

  it('rejects empty input instead of guessing', () => {
    const r = meetingNotesAnalyzer('   ');
    expect(r.status).toBe('invalid_input');
    expect(r.missingInformation.length).toBeGreaterThan(0);
  });

  it('rejects too-short fragments', () => {
    expect(meetingNotesAnalyzer('Priya will do it').status).toBe('invalid_input');
  });

  it('handles bullet-list notes as well as paragraphs', () => {
    const r = meetingNotesAnalyzer(
      '- Priya will prepare the weekly report by Friday\n' +
        '- Rahul to send the updated schedule\n' +
        '- It was decided to launch the pilot next week.',
    );
    expect(r.status).toBe('ok');
    expect(tasksOf(r).map((t) => t.owner)).toEqual(expect.arrayContaining(['Priya', 'Rahul']));
    expect((r.structured.decisions as string[]).length).toBeGreaterThan(0);
  });
});
