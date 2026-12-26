import { dailyReportGenerator } from '@/ai/demoEngine';
import { sampleInputs } from '@/data/sampleData';

describe('Daily Report Generator (Demo engine)', () => {
  it('classifies completed / pending / delayed lines', () => {
    const r = dailyReportGenerator(sampleInputs.report, '27 Dec 2026', 'Coordination Team');
    expect((r.structured.completed as string[]).length).toBe(2);
    expect((r.structured.pending as string[]).length).toBe(2);
    expect((r.structured.delayed as string[]).length).toBe(1);
  });

  it('management summary counts match the sections', () => {
    const r = dailyReportGenerator(sampleInputs.report, '27 Dec 2026', 'Coordination Team');
    expect(r.summary).toContain('2 item(s) completed');
    expect(r.summary).toContain('2 in progress');
    expect(r.summary).toContain('1 delayed/blocked');
  });

  it('flags missing report date and author', () => {
    const r = dailyReportGenerator(sampleInputs.report);
    expect(r.missingInformation.some((m) => m.toLowerCase().includes('date'))).toBe(true);
    expect(r.missingInformation.some((m) => m.toLowerCase().includes('author'))).toBe(true);
  });

  it('flags unclassifiable lines instead of forcing a category', () => {
    const r = dailyReportGenerator(
      sampleInputs.report + '\nGeneral discussion happened in the office.',
      '27 Dec 2026',
      'Coordination Team',
    );
    expect((r.structured.unclassified as string[]).length).toBe(1);
    expect(r.missingInformation.some((m) => m.includes('could not be classified'))).toBe(true);
  });
});
