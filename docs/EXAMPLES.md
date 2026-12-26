# OfficePilot AI — Input / Output Examples

Every example below uses **fictional sample data** (Priya, Rahul, Anita — no
real people or organisations) and shows the **actual Demo Mode output**
produced by the on-device engine (`src/ai/demoEngine.ts`) for that input,
captured on 27 Dec 2026. Demo Mode output is deterministic rule-based
analysis, clearly labelled in the app as simulated AI output — it is not a
live LLM response. Live AI uses the prompt workflows in
[PROMPT_WORKFLOWS.md](PROMPT_WORKFLOWS.md) with the same output structure.

Notice the pattern in every example: owners and dates appear only where the
input states them; everything else is flagged
`Not specified - needs confirmation`.

---

## 1. Meeting Intelligence

**Input**

> Weekly operations review with the coordination team. It was decided to
> freeze the vendor shortlist at three vendors. Priya will prepare the vendor
> comparison sheet by Friday. Rahul to send the updated project schedule to
> all stakeholders. Anita will book the training hall by 30 Dec 2026. Action:
> confirm the final budget approval with finance. The team also agreed to
> move the weekly review to Monday mornings.

**Demo Mode output**

### Meeting Summary
- Weekly operations review with the coordination team.

### Decisions (confirmed in notes)
- It was decided to freeze the vendor shortlist at three vendors.
- The team also agreed to move the weekly review to Monday mornings.

### Action Items

| # | Task | Owner | Deadline |
|---|---|---|---|
| 1 | Prepare the vendor comparison sheet by Friday | Priya | by Friday |
| 2 | Send the updated project schedule to all stakeholders | Rahul | Not specified - needs confirmation |
| 3 | Book the training hall by 30 Dec 2026 | Anita | 30 Dec 2026 |

### Missing Information (needs confirmation)
- Deadline missing for task owned by Rahul: "Send the updated project schedule to all stakeholders"
- Action mentioned without a named owner: "Action: confirm the final budget approval with finance."

**What to notice:** Rahul's deadline and the budget-approval owner are
flagged, not invented. Decisions are listed only because the notes say
"decided" / "agreed".

---

## 2. Email Intelligence

**Input**

> Dear Team, Please share the updated project tracker today itself, as the
> management review is scheduled for tomorrow morning. This is urgent. Kindly
> also confirm the status of the pending approvals and highlight any item
> that is blocked. Please ensure the tracker includes the latest dates for
> all open tasks. Regards, Operations Manager

**Demo Mode output (excerpt)**

### Email Summary
- Dear Team, Please share the updated project tracker today itself, as the management review is scheduled for tomorrow morning. This is urgent.

### Urgent Requests
- Dear Team, Please share the updated project tracker today itself, as the management review is scheduled for tomorrow morning.
- This is urgent.

### Instructions / Asks
- Kindly also confirm the status of the pending approvals and highlight any item that is blocked.
- Please ensure the tracker includes the latest dates for all open tasks.

### Deadline Mentioned
- today

### Suggested Reply (review placeholders before sending)

```text
Subject: Re: [Original subject]

Dear [Sender name],

Thank you for your email. I have noted the points mentioned and understand this is urgent.
…

I will update you by [confirm date before sending]. Please let me know if anything else is required from my side.

Regards,
[Your name]
[Your role / team]
```

**What to notice:** urgency comes from the email's own wording; the reply
draft commits to nothing — every unapproved value is a bracketed placeholder
the sender must fill in.

---

## 3. Smart Task Manager (AI extraction)

**Input** (one instruction per line)

> Anita will update the dashboard by Monday.
> Someone should book the meeting room.
> Priya to circulate the minutes.

**Demo Mode output**

### Task Tracking Table

| # | Task | Owner | Deadline | Status |
|---|---|---|---|---|
| 1 | Update the dashboard by Monday | Anita | by Monday | Ready |
| 2 | Circulate the minutes | Priya | Not specified - needs confirmation | Missing deadline |
| 3 | Someone should book the meeting room. | Not specified - needs confirmation | Not specified - needs confirmation | Missing owner |

### Missing Information (needs confirmation)
- "Circulate the minutes" (Priya) has no deadline.
- "Someone should book the meeting room." has no named owner.

**What to notice:** "Someone" is treated as unassigned, never as a person's
name; each gap gets an explicit status instead of a silent blank.

---

## 4. Daily Report Generator

**Input**

> Submitted the weekly project tracker to the manager.
> Completed the vendor comparison sheet.
> Working on the training schedule for January.
> Travel approval is delayed, waiting for finance team confirmation.
> Pending: update the document register.

**Demo Mode output**

### Daily Progress Report
- Date: 27 Dec 2026
- Prepared by: Chinn

### Completed
- Submitted the weekly project tracker to the manager.
- Completed the vendor comparison sheet.

### In Progress / Pending
- Working on the training schedule for January.
- Pending: update the document register.

### Delayed / Blocked (attention needed)
- Travel approval is delayed, waiting for finance team confirmation.

### Management Summary
- 2 item(s) completed, 2 in progress, 1 delayed/blocked and needing attention.

**What to notice:** the delayed item is surfaced in its own section, not
hidden inside Pending, and the summary counts match the sections exactly.

---

## 5. Risk Intelligence

**Input**

> Material delivery from the vendor is delayed by one week.
> Priya is waiting for vendor confirmation on the revised quotation.
> Monthly report submission is overdue since Monday.
> Rahul is blocked on system access approval.
> Regular documentation work is in progress.

**Demo Mode output (excerpt)**

### Risks & Unresolved Issues

| # | Issue | Risk | Owner | Deadline |
|---|---|---|---|---|
| 1 | Material delivery from the vendor is delayed by one week. | Medium | Not specified - needs confirmation | Not specified - needs confirmation |
| 2 | Priya is waiting for vendor confirmation on the revised quotation. | Medium | Not specified - needs confirmation | Not specified - needs confirmation |
| 3 | Monthly report submission is overdue since Monday. | High | Not specified - needs confirmation | Monday |
| 4 | Rahul is blocked on system access approval. | High | Not specified - needs confirmation | Not specified - needs confirmation |

### Needs Management Attention
- Monthly report submission is overdue since Monday.
- Rahul is blocked on system access approval.

### Suggested Follow-up Messages
- Hi [Owner name], following up on: "Monthly report submission is overdue since Monday.". Could you please share the current status and the expected completion date? If there is a blocker, please highlight it so it can be escalated in time. Thank you.
- (one polite follow-up per risk, each with `[Owner name]` placeholder)

**What to notice:** High risk is graded from overdue/blocked wording;
"Regular documentation work is in progress" correctly produces **no** risk;
owners are flagged rather than guessed from nearby names.

---

## 6. Input validation

**Input:** *(empty)*

**Output:**

### Input needed

Input text is empty. Paste the office text to analyse.

**What to notice:** the system asks for complete text instead of guessing —
the same rule the Live AI prompts carry.
