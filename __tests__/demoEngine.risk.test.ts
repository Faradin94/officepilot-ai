import { riskFollowupAssistant, NOT_SPECIFIED } from '@/ai/demoEngine';
import type { RiskItem } from '@/ai/types';
import { sampleInputs } from '@/data/sampleData';

describe('Risk Intelligence (Demo engine)', () => {
  const result = riskFollowupAssistant(sampleInputs.risk);
  const risks = result.structured.risks as RiskItem[];

  it('detects at least four risks from the sample update', () => {
    expect(result.status).toBe('ok');
    expect(risks.length).toBeGreaterThanOrEqual(4);
  });

  it('grades overdue and blocked items as High risk', () => {
    const high = risks.filter((r) => r.riskLevel === 'High');
    expect(high.some((r) => r.issue.toLowerCase().includes('overdue'))).toBe(true);
    expect(high.some((r) => r.issue.toLowerCase().includes('blocked'))).toBe(true);
  });

  it('generates exactly one follow-up message per risk', () => {
    const followups = result.structured.followupMessages as string[];
    expect(followups.length).toBe(risks.length);
    expect(followups.every((f) => f.includes('current status'))).toBe(true);
  });

  it('flags unnamed owners and uses a placeholder in the follow-up', () => {
    const unnamed = risks.filter((r) => r.owner === NOT_SPECIFIED);
    expect(unnamed.length).toBeGreaterThan(0);
    expect(result.missingInformation.some((m) => m.includes('Owner not named'))).toBe(true);
    const followups = result.structured.followupMessages as string[];
    expect(followups.some((f) => f.includes('[Owner name]'))).toBe(true);
  });

  it('invents no risks for a healthy update', () => {
    const r = riskFollowupAssistant(
      'All planned activities were completed on schedule today. ' +
        'The team will continue with the regular documentation work tomorrow.',
    );
    expect(r.structured.risks as RiskItem[]).toEqual([]);
    expect(r.summary).toContain('0 risk');
  });
});
