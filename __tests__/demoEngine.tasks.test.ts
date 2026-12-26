import { taskManagementAssistant, NOT_SPECIFIED } from '@/ai/demoEngine';
import type { TaskItem } from '@/ai/types';

const INPUT = [
  'Anita will update the project dashboard by Monday.',
  'Vikram to circulate the meeting minutes to all attendees.',
  'Someone should book the meeting room for the client call.',
  'Priya will prepare the attendance report by 31 Dec 2026.',
  'Prepare the final presentation for management.',
].join('\n');

describe('Smart Task Manager extraction (Demo engine)', () => {
  const result = taskManagementAssistant(INPUT);
  const tasks = result.structured.tasks as TaskItem[];
  const unassigned = result.structured.unassigned as TaskItem[];

  it('marks owned tasks with deadlines as Ready', () => {
    const anita = tasks.find((t) => t.owner === 'Anita');
    const priya = tasks.find((t) => t.owner === 'Priya');
    expect(anita?.status).toBe('Ready');
    expect(priya?.status).toBe('Ready');
  });

  it('flags a missing deadline without inventing one', () => {
    const vikram = tasks.find((t) => t.owner === 'Vikram');
    expect(vikram?.deadline).toBe(NOT_SPECIFIED);
    expect(vikram?.status).toBe('Missing deadline');
    expect(result.missingInformation.some((m) => m.includes('Vikram'))).toBe(true);
  });

  it('treats "Someone should…" as unassigned, never as an owner', () => {
    expect(tasks.map((t) => t.owner)).not.toContain('Someone');
    expect(unassigned.some((t) => t.task.toLowerCase().includes('meeting room'))).toBe(true);
  });

  it('flags ownerless instructions as Missing owner', () => {
    expect(unassigned.length).toBeGreaterThanOrEqual(2);
    expect(unassigned.every((t) => t.owner === NOT_SPECIFIED && t.status === 'Missing owner')).toBe(true);
    expect(result.missingInformation.some((m) => m.includes('no named owner'))).toBe(true);
  });

  it('markdown tracking table contains statuses', () => {
    expect(result.markdown).toContain('Task Tracking Table');
    expect(result.markdown).toContain('Ready');
    expect(result.markdown).toContain('Missing owner');
    expect(result.markdown).toContain('Missing deadline');
  });
});
