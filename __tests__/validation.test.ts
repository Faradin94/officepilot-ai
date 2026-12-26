import {
  checkResultSanity,
  NOT_SPECIFIED,
  OWNER_STOPWORDS,
  validateInput,
} from '@/ai/validation';
import { meetingNotesAnalyzer } from '@/ai/demoEngine';
import { sampleInputs } from '@/data/sampleData';

describe('Input validation + grounding rules', () => {
  it('rejects empty and null input with guidance', () => {
    expect(validateInput('', 'email_intelligence')?.status).toBe('invalid_input');
    expect(validateInput(null, 'email_intelligence')?.status).toBe('invalid_input');
    expect(validateInput(undefined, 'email_intelligence')?.status).toBe('invalid_input');
  });

  it('rejects fragments under the minimum length', () => {
    const r = validateInput('Do it please', 'task_management_assistant');
    expect(r?.status).toBe('invalid_input');
    expect(r?.summary).toMatch(/too short/i);
  });

  it('accepts complete office text', () => {
    expect(validateInput(sampleInputs.meeting, 'meeting_notes_analyzer')).toBeNull();
  });

  it('grounding constant and owner stopwords are in place', () => {
    expect(NOT_SPECIFIED).toBe('Not specified - needs confirmation');
    for (const w of ['action', 'decision', 'someone', 'team', 'pending']) {
      expect(OWNER_STOPWORDS.has(w)).toBe(true);
    }
  });

  it('sanity check passes a real engine result', () => {
    expect(checkResultSanity(meetingNotesAnalyzer(sampleInputs.meeting))).toEqual([]);
  });
});
