import { emailIntelligence, NOT_SPECIFIED } from '@/ai/demoEngine';
import { sampleInputs } from '@/data/sampleData';

describe('Email Intelligence (Demo engine)', () => {
  const result = emailIntelligence(sampleInputs.email);

  it('detects urgent requests from urgency wording', () => {
    const urgent = result.structured.urgentRequests as string[];
    expect(result.status).toBe('ok');
    expect(urgent.length).toBeGreaterThan(0);
    expect(urgent.join(' ').toLowerCase()).toMatch(/urgent|today itself/);
  });

  it('extracts instructions/asks separately', () => {
    const instructions = result.structured.instructions as string[];
    expect(instructions.length).toBeGreaterThan(0);
    expect(instructions.join(' ').toLowerCase()).toContain('confirm');
  });

  it('reply draft uses placeholders and makes no invented date commitment', () => {
    const reply = result.structured.suggestedReply as string;
    expect(reply).toContain('[confirm date before sending]');
    expect(reply).toContain('[Sender name]');
    expect(reply).not.toMatch(/I will update you by (tomorrow|Friday|Monday|\d)/i);
  });

  it('flags a missing deadline instead of inventing one', () => {
    const r = emailIntelligence(
      'Please review the attached proposal and share your comments. ' +
        'Kindly confirm if the approach is acceptable for the client.',
    );
    expect(r.structured.deadline).toBe(NOT_SPECIFIED);
    expect(r.missingInformation.length).toBeGreaterThan(0);
  });

  it('accepts and records the reply tone', () => {
    const r = emailIntelligence(sampleInputs.email, 'friendly');
    expect(r.structured.replyTone).toBe('friendly');
    expect(r.status).toBe('ok');
  });
});
