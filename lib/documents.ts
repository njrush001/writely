export interface WritingDocument {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

export const DEFAULT_DOCUMENT_ID = "q4-launch-update";

export const SEED_DOCUMENTS: WritingDocument[] = [
  {
    id: "q4-launch-update",
    title: "Q4 launch update",
    updatedAt: 1766800000000,
    content: `Hi team,

I wanted to reach out to you regarding the upcoming launch. We have been working really hard to make sure the new dashboard is ready for our customers, and I think that we are in a really good position to deliver on time.

However I want to be clear about a few things before we proceed. The beta feedback was overwhelmingly positive, but we recieved several requests for better reporting tools. In order to address these, the product team has the ability to ship two new charts this sprint. We should of shared the timeline earlier, and I apoligize for the delay.

Each and every one of us has a part to play. Please review the checklist and let me know if you have any questions. I'm very happy to help. I am confident that this launch will be our best one yet, and I look forward to hear your feedback.

Thanks,
Maya`,
  },
  {
    id: "beta-invite-email",
    title: "Beta invite email",
    updatedAt: 1766710000000,
    content: `Hey Emma,

Thanks for offering to try our new workspace. Your going to love how simple it is to keep your notes and tasks in one place. Let me know if your free for a quick call this week — I'd be happy to walk you through it.

Best,
Jordan`,
  },
  {
    id: "scholarship-essay",
    title: "Scholarship essay",
    updatedAt: 1766620000000,
    content: `Education has always been very important to me. Growing up, I always knew that I wanted to make a difference in my community, and I believe that a scholarship could of helped me reach that goal a lot sooner. I have volunteered at the local library for three years, where I helped children discover the joy of reading. This experience taught me that patience and clear communication are definately essential skills. I am applying for this scholarship becuase I want to continue my studies and give back to others.`,
  },
  {
    id: "team-offsite-notes",
    title: "Team offsite notes",
    updatedAt: 1766530000000,
    content: `Team offsite notes

Date: March 14
Location: Cedar Room

Agenda
• Review the Q2 priorities.
• Confirm owners for each workstream.
• Agree on the next check-in date.

Decision: We will keep the weekly sync on Tuesdays at 10:00 a.m.

Action items: Priya will update the project brief by Friday. Sam will confirm the venue for the customer workshop.`,
  },
];
