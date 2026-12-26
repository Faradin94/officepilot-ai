/**
 * Single AI entry point for all screens (Phase 4).
 * Routes by mode: demo → on-device demoEngine (labelled simulated output),
 * live → server-side LLM via liveClient (never silently substituted).
 */
import { demoEngine } from './demoEngine';
import { runLiveModule } from './liveClient';
import type { AiModuleId, AiResult, AiRunOptions } from './types';
import { NOT_SPECIFIED } from './validation';

export async function runAiModule(
  module: AiModuleId,
  input: string,
  options: AiRunOptions = {},
): Promise<AiResult> {
  const mode = options.mode ?? 'demo';
  if (mode === 'live') return runLiveModule(module, input, options);
  switch (module) {
    case 'meeting_notes_analyzer':
      return demoEngine.meeting_notes_analyzer(input);
    case 'email_intelligence':
      return demoEngine.email_intelligence(input, options.replyTone ?? 'professional');
    case 'task_management_assistant':
      return demoEngine.task_management_assistant(input);
    case 'daily_report_generator':
      return demoEngine.daily_report_generator(
        input,
        options.reportDate ?? NOT_SPECIFIED,
        options.author ?? NOT_SPECIFIED,
      );
    case 'risk_followup_assistant':
      return demoEngine.risk_followup_assistant(input);
  }
}
