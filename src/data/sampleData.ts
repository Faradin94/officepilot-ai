/**
 * Fictional sample data for Demo Mode. No real person or organisation.
 * Reused from ../sample_data/sample_office_data.json (Phase: prototype).
 */
export const demoUser = { name: 'Chinn', role: 'Project Coordinator', initials: 'C' };

export type SampleTask = {
  id: string;
  title: string;
  owner: string;
  deadline: string;
  status: 'on-track' | 'at-risk' | 'overdue' | 'done';
  done: boolean;
};

export const sampleTasks: SampleTask[] = [
  { id: 't1', title: 'Vendor comparison sheet', owner: 'Priya', deadline: 'Friday', status: 'on-track', done: false },
  { id: 't2', title: 'Updated project schedule', owner: 'Rahul', deadline: 'Not specified - needs confirmation', status: 'at-risk', done: false },
  { id: 't3', title: 'Book the training hall', owner: 'Anita', deadline: '30 Dec 2026', status: 'on-track', done: false },
  { id: 't4', title: 'Circulate meeting minutes', owner: 'Vikram', deadline: 'Not specified - needs confirmation', status: 'at-risk', done: false },
  { id: 't5', title: 'Attendance report', owner: 'Priya', deadline: '31 Dec 2026', status: 'on-track', done: false },
  { id: 't6', title: 'Monthly report submission', owner: 'Not specified - needs confirmation', deadline: 'Monday (overdue)', status: 'overdue', done: false },
  { id: 't7', title: 'Weekly project tracker', owner: 'Chinn', deadline: 'Submitted', status: 'done', done: true },
  { id: 't8', title: 'Vendor comparison (draft)', owner: 'Chinn', deadline: 'Completed', status: 'done', done: true },
];

export const sampleInputs = {
  meeting:
    'Weekly operations review with the coordination team. It was decided to freeze the vendor shortlist at three vendors. Priya will prepare the vendor comparison sheet by Friday. Rahul to send the updated project schedule to all stakeholders. Anita will book the training hall by 30 Dec 2026. Action: confirm the final budget approval with finance. The team also agreed to move the weekly review to Monday mornings.',
  email:
    'Dear Team, Please share the updated project tracker today itself, as the management review is scheduled for tomorrow morning. This is urgent. Kindly also confirm the status of the pending approvals and highlight any item that is blocked. Please ensure the tracker includes the latest dates for all open tasks. Regards, Operations Manager',
  report:
    'Submitted the weekly project tracker to the manager.\nCompleted the vendor comparison sheet.\nWorking on the training schedule for January.\nTravel approval is delayed, waiting for finance team confirmation.\nPending: update the document register.',
  risk:
    'Material delivery from the vendor is delayed by one week.\nPriya is waiting for vendor confirmation on the revised quotation.\nMonthly report submission is overdue since Monday.\nRahul is blocked on system access approval.\nRegular documentation work is in progress.',
};

export type OutputSection = { title: string; lines: string[] };

/** Structured sample outputs. Owners/dates only where the sample input states them. */
export const sampleOutputs: Record<string, OutputSection[]> = {
  meeting: [
    { title: 'Meeting Summary', lines: ['Weekly operations review: vendor shortlist frozen, weekly review moved to Monday mornings.'] },
    { title: 'Decisions (confirmed)', lines: ['Freeze the vendor shortlist at three vendors.', 'Move the weekly review to Monday mornings.'] },
    { title: 'Action Items', lines: ['Priya — Prepare vendor comparison sheet — Friday', 'Rahul — Send updated project schedule — Not specified - needs confirmation', 'Anita — Book the training hall — 30 Dec 2026'] },
    { title: 'Missing Information', lines: ['Deadline missing for Rahul\u2019s task.', 'Action without a named owner: confirm final budget approval with finance.'] },
  ],
  email: [
    { title: 'Email Summary', lines: ['Updated project tracker requested today before tomorrow\u2019s management review; pending approvals and blockers to be confirmed.'] },
    { title: 'Urgent Requests', lines: ['Share the updated project tracker today itself — management review tomorrow morning.'] },
    { title: 'Instructions / Asks', lines: ['Confirm status of pending approvals.', 'Highlight any blocked item.', 'Include latest dates for all open tasks.'] },
    { title: 'Suggested Reply', lines: ['Dear [Sender name], Thank you for your email. I have noted the points and understand this is urgent. I will update you by [confirm date before sending]. Regards, [Your name]'] },
    { title: 'Missing Information', lines: ['No exact time stated for today\u2019s submission — confirm before committing.'] },
  ],
  report: [
    { title: 'Completed', lines: ['Submitted the weekly project tracker to the manager.', 'Completed the vendor comparison sheet.'] },
    { title: 'In Progress / Pending', lines: ['Working on the training schedule for January.', 'Pending: update the document register.'] },
    { title: 'Delayed / Blocked', lines: ['Travel approval is delayed, waiting for finance team confirmation.'] },
    { title: 'Management Summary', lines: ['2 items completed, 2 in progress, 1 delayed/blocked and needing attention.'] },
    { title: 'Missing Information', lines: ['Report date and author are added from your profile in the full version — confirm before circulating.'] },
  ],
  risk: [
    { title: 'Risks & Unresolved Issues', lines: ['HIGH — Monthly report submission overdue since Monday (owner not named).', 'HIGH — Rahul blocked on system access approval.', 'MEDIUM — Material delivery delayed by one week.', 'MEDIUM — Priya waiting for vendor confirmation on revised quotation.'] },
    { title: 'Needs Management Attention', lines: ['Overdue monthly report — assign an owner today.', 'System access approval blocking Rahul.'] },
    { title: 'Suggested Follow-up', lines: ['Hi [Owner name], following up on the monthly report submission. Could you please share the current status and expected completion date? If there is a blocker, please highlight it so it can be escalated in time. Thank you.'] },
    { title: 'Missing Information', lines: ['Owner not named for the overdue monthly report.', 'No revised delivery date stated by the vendor.'] },
  ],
};
