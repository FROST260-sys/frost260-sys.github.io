export type TaskTag = 'routine' | 'judgment' | 'trust' | 'physical' | 'creative' | 'data'

export type TaskSeed = {
  label: string
  weight: 1 | 2 | 3
  exposure: number
  why: string
  tag?: TaskTag
}

import { extraRoles } from './roles-extra'

export type Role = {
  id: string
  title: string
  family: string
  aliases: string[]
  salary: [number, number]
  demand: 'rising' | 'steady' | 'falling'
  summary: string
  skills: string[]
  adjacent: string[]
  project: string
  artifact: string
  outreach: string
  tasks: TaskSeed[]
}

const t = (label: string, weight: 1 | 2 | 3, exposure: number, why: string): TaskSeed => ({ label, weight, exposure, why })

const baseRoles: Role[] = [
  {
    id: 'marketing-coordinator',
    title: 'Marketing coordinator',
    family: 'Marketing',
    aliases: ['marketing assistant', 'campaign coordinator', 'marketing associate'],
    salary: [48000, 72000],
    demand: 'steady',
    summary: 'You keep campaigns moving: assets, schedules, reports, vendors, and the hundred small approvals between the idea and the launch.',
    skills: ['campaign ops', 'copywriting', 'analytics', 'project management', 'stakeholder comms'],
    adjacent: ['communications-manager', 'learning-designer', 'customer-success', 'project-coordinator'],
    project: 'Rebuild one campaign brief as a one-page launch plan with audience, message, channel, budget, and one success metric.',
    artifact: 'A one-page launch plan with a before-and-after metric.',
    outreach: 'Send it to two marketing managers and ask which part they would challenge first.',
    tasks: [
      t('Campaign reporting and dashboards', 2, 0.8, 'Data pulls, weekly numbers, and recurring report formats are pattern work.'),
      t('Scheduling posts and coordinating assets', 3, 0.7, 'Calendars, specs, and version chasing follow a known sequence.'),
      t('Drafting first-pass copy', 3, 0.7, 'A model can produce usable first drafts from a clear brief.'),
      t('Event and vendor logistics', 2, 0.3, 'Real rooms, real people, and last-minute physical problems need a human.'),
      t('Stakeholder updates and approvals', 2, 0.4, 'The update is easy; reading the room and choosing what to escalate is not.')
    ]
  },
  {
    id: 'content-writer',
    title: 'Content writer',
    family: 'Content',
    aliases: ['copywriter', 'blog writer', 'content strategist', 'editorial assistant'],
    salary: [55000, 85000],
    demand: 'steady',
    summary: 'You turn a brief into words people finish. The draft is the visible part; the judgment, sourcing, and voice are the job.',
    skills: ['writing', 'editing', 'research', 'SEO', 'interviewing'],
    adjacent: ['communications-manager', 'learning-designer', 'grant-writer', 'community-manager'],
    project: 'Take one piece you wrote and rebuild it as a 900-word case study with a named audience, a clear argument, and three primary sources.',
    artifact: 'A sourced case study with a short editor note explaining the choices.',
    outreach: 'Send it to an editor or comms lead and ask for one hard note, not praise.',
    tasks: [
      t('First drafts from a brief', 3, 0.8, 'Drafting is the most exposed part of the work.'),
      t('Research summaries and outlines', 2, 0.7, 'Synthesis is faster with a model, but sourcing still needs a human.'),
      t('SEO briefs and metadata', 2, 0.8, 'Keyword clustering and meta descriptions are structured pattern work.'),
      t('Interviews and subject-matter calls', 2, 0.2, 'A real conversation produces what a model cannot invent.'),
      t('Editing for voice and judgment', 3, 0.3, 'Taste, liability, and audience trust live in the edit.')
    ]
  },
  {
    id: 'social-media-manager',
    title: 'Social media manager',
    family: 'Marketing',
    aliases: ['social manager', 'community lead', 'social strategist'],
    salary: [55000, 85000],
    demand: 'steady',
    summary: 'You read the feed, make the post, answer the comment, and decide when the brand should speak and when it should stay quiet.',
    skills: ['content', 'community', 'trends', 'copywriting', 'crisis comms'],
    adjacent: ['community-manager', 'communications-manager', 'customer-success', 'event-coordinator'],
    project: 'Build a seven-day social plan for one product, with one risky post you would actually defend and a moderation plan.',
    artifact: 'A seven-day calendar plus a one-page moderation guide.',
    outreach: 'Ask a community lead to red-team the risky post before you publish anything.',
    tasks: [
      t('Caption and post drafts', 3, 0.8, 'Short-form copy is cheap to generate and easy to edit.'),
      t('Scheduling and cross-posting', 3, 0.9, 'The scheduling layer is almost entirely automated already.'),
      t('Community replies and moderation', 2, 0.5, 'Tone is human; volume is not.'),
      t('Trend spotting and formats', 2, 0.4, 'Models can summarize trends; knowing which one fits the brand is judgment.'),
      t('Crisis and brand judgment', 2, 0.2, 'The moments that matter are the ones with no clean precedent.')
    ]
  },
  {
    id: 'graphic-designer',
    title: 'Graphic designer',
    family: 'Design',
    aliases: ['visual designer', 'brand designer', 'production designer'],
    salary: [50000, 80000],
    demand: 'steady',
    summary: 'You make the visual system hold together: the concept, the rules, the files, and the hundred resizes nobody sees.',
    skills: ['layout', 'brand systems', 'typography', 'art direction', 'production'],
    adjacent: ['ux-designer', 'event-coordinator', 'communications-manager', 'learning-designer'],
    project: 'Take one brand and produce a three-piece campaign: a launch post, a one-page PDF, and an out-of-home mockup. Include the rules.',
    artifact: 'A small brand kit with three applications and a one-page rationale.',
    outreach: 'Ask a senior designer to critique the system, not the pixels.',
    tasks: [
      t('Layout and size variations', 3, 0.7, 'Resizing and adapting a known system is fast machine work.'),
      t('Asset resizing and cleanup', 3, 0.9, 'Production cleanup is already heavily automated.'),
      t('Stock and reference selection', 2, 0.6, 'Search is easy; taste and licensing judgment are not.'),
      t('Brand systems and rules', 2, 0.3, 'A system is a set of decisions with consequences.'),
      t('Art direction and concept', 3, 0.2, 'The idea and the room-reading are the moat.')
    ]
  },
  {
    id: 'ux-designer',
    title: 'UX / UI designer',
    family: 'Design',
    aliases: ['product designer', 'ui designer', 'interaction designer'],
    salary: [75000, 115000],
    demand: 'steady',
    summary: 'You turn messy human behavior into flows that feel obvious. The screens are the artifact; the research and trade-offs are the work.',
    skills: ['user research', 'interaction design', 'prototyping', 'design systems', 'facilitation'],
    adjacent: ['product-manager', 'solutions-architect', 'learning-designer', 'ai-operations'],
    project: 'Redesign one real onboarding flow. Run three short interviews, ship a clickable prototype, and write the trade-off log.',
    artifact: 'A prototype plus a one-page decision log with evidence.',
    outreach: 'Ask a product manager and an engineer to review the trade-offs together.',
    tasks: [
      t('Wireframes and flows', 3, 0.6, 'First-pass screens are fast to generate and slow to get right.'),
      t('UI production and components', 3, 0.5, 'Component work is increasingly automated inside a system.'),
      t('Research synthesis', 2, 0.7, 'Transcripts and patterns are model-friendly; interpreting stakes is not.'),
      t('Usability testing', 2, 0.3, 'Watching a real person struggle is still the best signal.'),
      t('Stakeholder alignment', 2, 0.2, 'The hardest part is getting the room to choose.')
    ]
  },
  {
    id: 'data-analyst',
    title: 'Data analyst',
    family: 'Data',
    aliases: ['analytics analyst', 'bi analyst', 'reporting analyst'],
    salary: [70000, 105000],
    demand: 'steady',
    summary: 'You turn questions into queries, queries into evidence, and evidence into a decision someone will actually make.',
    skills: ['SQL', 'data visualization', 'statistics', 'stakeholder comms', 'data modeling'],
    adjacent: ['ai-operations', 'cybersecurity-analyst', 'compliance-analyst', 'product-manager'],
    project: 'Pick a public dataset and answer one decision question. Ship the query, a one-page memo, and a dashboard with three charts.',
    artifact: 'A decision memo with a reproducible query and a dashboard.',
    outreach: 'Send the memo to an operator and ask what decision it would change.',
    tasks: [
      t('SQL and query building', 3, 0.7, 'Well-specified queries are model work now.'),
      t('Dashboard and report builds', 3, 0.7, 'Layout and chart generation are increasingly automated.'),
      t('Data cleaning and validation', 3, 0.8, 'The mechanics are automatable; the traps still need a human.'),
      t('Insight narrative', 2, 0.5, 'A model can draft the story; it cannot own the conclusion.'),
      t('Stakeholder questioning', 2, 0.2, 'The real job starts before the query.')
    ]
  },
  {
    id: 'business-analyst',
    title: 'Business analyst',
    family: 'Operations',
    aliases: ['systems analyst', 'process analyst', 'requirements analyst'],
    salary: [75000, 110000],
    demand: 'steady',
    summary: 'You find the real process behind the org chart, write down what must change, and keep the room honest about trade-offs.',
    skills: ['requirements', 'process mapping', 'stakeholder interviews', 'change management', 'domain knowledge'],
    adjacent: ['product-manager', 'project-coordinator', 'compliance-analyst', 'solutions-architect'],
    project: 'Map one real workflow end to end, name three failure points, and propose the smallest change that would fix the worst one.',
    artifact: 'A process map plus a one-page change proposal.',
    outreach: 'Walk the map with one person who does the work and one who owns the budget.',
    tasks: [
      t('Requirements and process docs', 3, 0.7, 'Structured documents are a strong model use case.'),
      t('Process mapping', 2, 0.6, 'The diagram is easy; finding the exception is not.'),
      t('Stakeholder interviews', 2, 0.3, 'People tell a human things they will not type into a form.'),
      t('Gap analysis', 2, 0.5, 'Pattern matching helps; prioritization needs context.'),
      t('Change management', 2, 0.2, 'Adoption is a human problem.')
    ]
  },
  {
    id: 'accountant',
    title: 'Accountant',
    family: 'Finance',
    aliases: ['bookkeeper', 'staff accountant', 'accounts manager'],
    salary: [60000, 95000],
    demand: 'steady',
    summary: 'You keep the numbers true, the trail clean, and the client out of trouble. Software does the arithmetic; you own the judgment.',
    skills: ['reconciliation', 'tax', 'controls', 'client advising', 'reporting'],
    adjacent: ['compliance-analyst', 'procurement-coordinator', 'business-analyst', 'financial-analyst'],
    project: 'Take a messy sample ledger, clean it, reconcile it, and write a one-page note on the three risks you found.',
    artifact: 'A clean reconciliation plus a risk note.',
    outreach: 'Ask a controller to review the note and name what a client would miss.',
    tasks: [
      t('Reconciliation and data entry', 3, 0.8, 'Recurring matching work is heavily automated.'),
      t('Report preparation', 3, 0.7, 'Standard reports are template work.'),
      t('Tax and accounting judgment', 2, 0.3, 'Rules meet facts; the edge cases carry liability.'),
      t('Client advising', 2, 0.2, 'Trust and context are the relationship.'),
      t('Audit trail and controls', 2, 0.4, 'The trail can be automated; the control design is judgment.')
    ]
  },
  {
    id: 'customer-support',
    title: 'Customer support agent',
    family: 'Support',
    aliases: ['support specialist', 'help desk agent', 'customer service rep'],
    salary: [40000, 60000],
    demand: 'steady',
    summary: 'You are the human at the end of the queue. The ticket is the unit of work; the trust is the product.',
    skills: ['troubleshooting', 'de-escalation', 'product knowledge', 'written comms', 'policy judgment'],
    adjacent: ['customer-success', 'care-coordinator', 'community-manager', 'operations-coordinator'],
    project: 'Write a support playbook for the three hardest tickets in one product, including the reply, the escalation, and the follow-up.',
    artifact: 'A playbook with three real replies and a decision tree.',
    outreach: 'Ask a support lead which reply would calm a furious customer fastest.',
    tasks: [
      t('Ticket triage and routing', 3, 0.8, 'Classification is a model-native task.'),
      t('Canned replies and FAQs', 3, 0.9, 'The known-answer layer is already automated in many shops.'),
      t('Refund and policy decisions', 2, 0.5, 'Policy is written; applying it fairly is not.'),
      t('Escalation judgment', 2, 0.3, 'Knowing when to break the script is human.'),
      t('Relationship repair', 2, 0.2, 'The angry human wants a human.')
    ]
  },
  {
    id: 'executive-assistant',
    title: 'Executive assistant',
    family: 'Admin',
    aliases: ['personal assistant', 'administrative assistant', 'EA'],
    salary: [50000, 75000],
    demand: 'steady',
    summary: 'You protect attention, manage the messy edges, and make the principal look calm when the day is not.',
    skills: ['calendar management', 'written comms', 'discretion', 'logistics', 'stakeholder handling'],
    adjacent: ['project-coordinator', 'event-coordinator', 'operations-coordinator', 'customer-success'],
    project: 'Design a one-week executive operating system: calendar rules, inbox triage, meeting notes, and one escalation protocol.',
    artifact: 'A one-page operating system with templates.',
    outreach: 'Ask an EA what they would never automate and why.',
    tasks: [
      t('Calendar and inbox triage', 3, 0.8, 'Scheduling and sorting are automated by default.'),
      t('Travel and logistics', 2, 0.7, 'Bookings are structured; disruption is not.'),
      t('Meeting notes and follow-ups', 3, 0.8, 'Transcription and summary are commodity now.'),
      t('Stakeholder diplomacy', 2, 0.2, 'The unwritten org chart lives in a human head.'),
      t('Confidential judgment', 2, 0.2, 'Discretion is the job.')
    ]
  },
  {
    id: 'hr-coordinator',
    title: 'HR coordinator',
    family: 'People',
    aliases: ['recruiting coordinator', 'people ops coordinator', 'talent coordinator'],
    salary: [50000, 72000],
    demand: 'steady',
    summary: 'You keep the hiring and people process humane: schedules, screens, onboarding, and the conversations nobody puts in the policy.',
    skills: ['recruiting', 'onboarding', 'employee relations', 'policy', 'facilitation'],
    adjacent: ['learning-designer', 'project-coordinator', 'customer-success', 'compliance-analyst'],
    project: 'Redesign one onboarding week so a new hire has a person, a project, and a clear first win by Friday.',
    artifact: 'A one-week onboarding plan with owner, artifact, and check-in.',
    outreach: 'Ask a recent hire what felt impersonal and fix that first.',
    tasks: [
      t('Resume screening', 3, 0.7, 'Keyword matching is fast; bias is the risk.'),
      t('Interview scheduling', 3, 0.8, 'Calendar coordination is automated work.'),
      t('Onboarding docs', 2, 0.7, 'Checklists and welcome copy are template work.'),
      t('Employee relations', 2, 0.2, 'Conflict and care need a human in the room.'),
      t('Culture and retention work', 2, 0.2, 'Belonging is not a document.')
    ]
  },
  {
    id: 'project-coordinator',
    title: 'Project coordinator',
    family: 'Operations',
    aliases: ['PMO coordinator', 'project administrator', 'delivery coordinator'],
    salary: [55000, 80000],
    demand: 'steady',
    summary: 'You keep the work visible: the plan, the owners, the risks, and the follow-up that stops a small slip becoming a launch failure.',
    skills: ['planning', 'risk tracking', 'stakeholder comms', 'budget tracking', 'facilitation'],
    adjacent: ['operations-coordinator', 'event-coordinator', 'product-manager', 'customer-success'],
    project: 'Build a one-page project plan for a real 30-day initiative: milestones, owners, risks, and a weekly review template.',
    artifact: 'A one-page plan plus a risk register.',
    outreach: 'Ask a project lead which risk they would cut first and why.',
    tasks: [
      t('Status reports and notes', 3, 0.8, 'The recurring report is model work.'),
      t('Task tracking and reminders', 3, 0.7, 'The tooling already automates the nudge.'),
      t('Risk escalation', 2, 0.3, 'Knowing which risk is real is judgment.'),
      t('Stakeholder alignment', 2, 0.2, 'The meeting before the meeting is human.'),
      t('Vendor coordination', 2, 0.3, 'Relationships and exceptions need a person.')
    ]
  },
  {
    id: 'operations-coordinator',
    title: 'Operations coordinator',
    family: 'Operations',
    aliases: ['ops coordinator', 'office manager', 'facilities coordinator'],
    salary: [50000, 75000],
    demand: 'steady',
    summary: 'You keep the physical and digital machinery running: inventory, vendors, schedules, safety, and the unexpected thing at 4:55 pm.',
    skills: ['logistics', 'vendor management', 'process improvement', 'safety', 'coordination'],
    adjacent: ['project-coordinator', 'procurement-coordinator', 'event-coordinator', 'care-coordinator'],
    project: 'Audit one recurring operational failure, map the current process, and ship a one-page fix with an owner and a measure.',
    artifact: 'A one-page process fix with before-and-after metrics.',
    outreach: 'Walk the floor with the person who does the task and ask what the map misses.',
    tasks: [
      t('Inventory and scheduling reports', 3, 0.7, 'Recurring counts and schedules are structured work.'),
      t('Vendor follow-up', 2, 0.6, 'Follow-up is automatable; the relationship is not.'),
      t('Process improvement', 2, 0.4, 'Models can suggest; the floor decides.'),
      t('Onsite problem solving', 2, 0.2, 'The broken door does not read email.'),
      t('Safety and compliance judgment', 2, 0.2, 'Physical risk needs a human call.')
    ]
  },
  {
    id: 'sales-development',
    title: 'Sales development rep',
    family: 'Sales',
    aliases: ['SDR', 'BDR', 'sales rep', 'lead generation'],
    salary: [45000, 70000],
    demand: 'steady',
    summary: 'You start conversations with strangers and turn a cold list into a real pipeline. The script is easy; the timing and trust are not.',
    skills: ['prospecting', 'cold outreach', 'discovery', 'CRM', 'negotiation'],
    adjacent: ['customer-success', 'community-manager', 'procurement-coordinator', 'event-coordinator'],
    project: 'Build a 20-account target list with a one-line reason for each, then write three genuinely different openers based on the reason.',
    artifact: 'A target list plus three opener variants and a follow-up sequence.',
    outreach: 'Ask a buyer which opener would earn a reply and which would get you blocked.',
    tasks: [
      t('Cold email and call scripts', 3, 0.8, 'Personalization at volume is model work.'),
      t('Lead research and list building', 3, 0.7, 'Firmographic research is fast to automate.'),
      t('Discovery calls', 2, 0.4, 'Questions can be scripted; listening cannot.'),
      t('Relationship building', 2, 0.2, 'Trust compounds in human contact.'),
      t('Negotiation and closing', 2, 0.3, 'The close is a live read.')
    ]
  },
  {
    id: 'software-developer',
    title: 'Software developer',
    family: 'Engineering',
    aliases: ['software engineer', 'web developer', 'programmer', 'full stack developer'],
    salary: [85000, 130000],
    demand: 'steady',
    summary: 'You turn ambiguity into working software. The code is visible; the system design, review, and incident judgment are the craft.',
    skills: ['programming', 'system design', 'testing', 'code review', 'debugging'],
    adjacent: ['cybersecurity-analyst', 'ai-operations', 'solutions-architect', 'product-manager'],
    project: 'Ship a small tool that solves a real problem for one person. Include tests, a README, and a short incident note about one bug you hit.',
    artifact: 'A working repo with tests and a build note.',
    outreach: 'Ask a senior engineer to review the design, not the formatting.',
    tasks: [
      t('Boilerplate and CRUD code', 3, 0.8, 'Standard patterns are generated quickly.'),
      t('Bug fixes and tests', 3, 0.6, 'Models are useful; reproduction and judgment still matter.'),
      t('System design', 2, 0.3, 'Trade-offs across scale, cost, and team are human.'),
      t('Code review', 2, 0.4, 'A model can spot issues; accountability sits with a person.'),
      t('Incident judgment', 2, 0.2, 'Production pressure is a human environment.')
    ]
  },
  {
    id: 'qa-tester',
    title: 'QA tester',
    family: 'Engineering',
    aliases: ['quality assurance', 'test analyst', 'QA engineer'],
    salary: [55000, 85000],
    demand: 'steady',
    summary: 'You find the thing everyone else missed before a customer does. The test case is the artifact; curiosity is the skill.',
    skills: ['test design', 'exploratory testing', 'bug reporting', 'automation', 'release judgment'],
    adjacent: ['cybersecurity-analyst', 'ai-operations', 'product-manager', 'it-support'],
    project: 'Take one public web app, write a risk-based test plan, find three real issues, and file one clean bug report with reproduction steps.',
    artifact: 'A test plan plus one high-quality bug report.',
    outreach: 'Ask a developer which bug report they would act on first and why.',
    tasks: [
      t('Test case writing', 3, 0.8, 'Structured cases are easy to generate.'),
      t('Regression runs', 3, 0.8, 'Repeatable checks are automation work.'),
      t('Bug reports', 2, 0.7, 'A clear report is template-friendly.'),
      t('Exploratory testing', 2, 0.3, 'The weird click is a human instinct.'),
      t('Release judgment', 2, 0.2, 'Shipping with known risk is an accountable call.')
    ]
  },
  {
    id: 'it-support',
    title: 'IT support specialist',
    family: 'Engineering',
    aliases: ['helpdesk', 'desktop support', 'service desk analyst'],
    salary: [45000, 70000],
    demand: 'steady',
    summary: 'You unblock people and keep the machines safe. The password reset is routine; the security call is not.',
    skills: ['troubleshooting', 'networking', 'security', 'user training', 'ticketing'],
    adjacent: ['cybersecurity-analyst', 'ai-operations', 'operations-coordinator', 'customer-success'],
    project: 'Build a small home-lab incident: break a service, diagnose it, fix it, and write a five-step runbook a non-expert could follow.',
    artifact: 'A runbook plus a short incident timeline.',
    outreach: 'Ask a security analyst which shortcut in your runbook would make them nervous.',
    tasks: [
      t('Password resets and access', 3, 0.9, 'The routine access layer is already self-service.'),
      t('Ticket routing', 3, 0.8, 'Classification is model-native.'),
      t('Hardware setup', 2, 0.5, 'Physical setup is slower to automate.'),
      t('Troubleshooting', 2, 0.4, 'Models suggest fixes; the machine still needs hands.'),
      t('Security judgment', 2, 0.2, 'The phishing call is a human decision.')
    ]
  },
  {
    id: 'teacher',
    title: 'Teacher',
    family: 'Education',
    aliases: ['instructor', 'trainer', 'tutor', 'educator'],
    salary: [45000, 75000],
    demand: 'steady',
    summary: 'You build the room, the plan, and the moment a person discovers they can do it. Content is everywhere; attention is the scarce thing.',
    skills: ['lesson design', 'facilitation', 'assessment', 'classroom management', 'mentoring'],
    adjacent: ['learning-designer', 'care-coordinator', 'community-manager', 'communications-manager'],
    project: 'Design a 45-minute lesson for one real learner. Include a hook, a practice loop, an assessment, and a plan for the learner who gets stuck.',
    artifact: 'A lesson plan plus a one-page facilitation guide.',
    outreach: 'Teach it to one person and ask what they remember ten minutes later.',
    tasks: [
      t('Lesson planning', 3, 0.7, 'Structured plans are strong model output.'),
      t('Grading and feedback', 3, 0.7, 'Rubrics and first-pass comments are automatable.'),
      t('Content delivery', 2, 0.5, 'A model can explain; a room still needs a person.'),
      t('Classroom management', 2, 0.2, 'The live room is unpredictable.'),
      t('Mentoring', 2, 0.2, 'The relationship is the intervention.')
    ]
  },
  {
    id: 'medical-admin',
    title: 'Medical administrative assistant',
    family: 'Health',
    aliases: ['medical receptionist', 'patient coordinator', 'health admin'],
    salary: [38000, 55000],
    demand: 'steady',
    summary: 'You keep the care schedule moving and the patient feeling like a person, not a case number. Compliance is the floor; care is the job.',
    skills: ['scheduling', 'insurance', 'records', 'patient communication', 'compliance'],
    adjacent: ['care-coordinator', 'compliance-analyst', 'customer-success', 'operations-coordinator'],
    project: 'Map one patient journey from first call to follow-up. Find the three places a patient is most likely to fall through.',
    artifact: 'A patient journey map with three fixes.',
    outreach: 'Ask a care coordinator which fix would actually survive a busy Monday.',
    tasks: [
      t('Scheduling', 3, 0.8, 'Calendar work is automated in most systems.'),
      t('Insurance forms', 3, 0.8, 'Structured forms and checks are model work.'),
      t('Records management', 3, 0.7, 'Filing and retrieval are increasingly automated.'),
      t('Patient reassurance', 2, 0.2, 'Fear needs a human voice.'),
      t('Compliance and care coordination', 2, 0.3, 'The rules and the handoffs carry real risk.')
    ]
  },
  {
    id: 'legal-assistant',
    title: 'Legal assistant',
    family: 'Legal',
    aliases: ['paralegal', 'legal secretary', 'law clerk'],
    salary: [45000, 70000],
    demand: 'steady',
    summary: 'You keep the matter moving: documents, deadlines, research, and the client who needs a plain answer without the Latin.',
    skills: ['document review', 'legal research', 'drafting', 'deadlines', 'client comms'],
    adjacent: ['compliance-analyst', 'communications-manager', 'procurement-coordinator', 'project-coordinator'],
    project: 'Take one public contract, summarize the five clauses that carry the most risk, and write a plain-language client note.',
    artifact: 'A clause map plus a one-page client note.',
    outreach: 'Ask an attorney which sentence in the note would create the most trouble.',
    tasks: [
      t('Document review', 3, 0.7, 'First-pass review is a strong model use case.'),
      t('Contract drafting', 2, 0.7, 'Templates are automatable; liability is not.'),
      t('Legal research', 2, 0.6, 'Search is fast; authority and jurisdiction need care.'),
      t('Client communication', 2, 0.3, 'A worried client needs a human.'),
      t('Deadline and filing management', 2, 0.3, 'The consequence of a miss is human.')
    ]
  },
  {
    id: 'product-manager',
    title: 'Product manager',
    family: 'Product',
    aliases: ['PM', 'product owner', 'product lead'],
    salary: [95000, 145000],
    demand: 'steady',
    summary: 'You decide what matters, what waits, and what the team will regret. The document is visible; the trade-off is the job.',
    skills: ['prioritization', 'user research', 'strategy', 'stakeholder alignment', 'communication'],
    adjacent: ['solutions-architect', 'ai-operations', 'communications-manager', 'customer-success'],
    project: 'Write a one-page product bet: the user, the problem, the evidence, the smallest test, and the metric that would make you stop.',
    artifact: 'A one-page product bet with a kill criterion.',
    outreach: 'Ask an engineer and a sales lead to attack the bet from opposite sides.',
    tasks: [
      t('PRDs and tickets', 3, 0.6, 'Structured documents are model-friendly.'),
      t('Backlog grooming', 3, 0.6, 'Sorting and summarizing are automatable.'),
      t('User interviews', 2, 0.3, 'The unscripted follow-up is where the insight lives.'),
      t('Prioritization', 2, 0.3, 'Trade-offs need context and accountability.'),
      t('Stakeholder alignment', 3, 0.2, 'The room is the work.')
    ]
  },
  {
    id: 'researcher',
    title: 'Researcher',
    family: 'Research',
    aliases: ['research assistant', 'research associate', 'policy researcher'],
    salary: [55000, 85000],
    demand: 'steady',
    summary: 'You turn a question into a method, a method into evidence, and evidence into something a decision-maker can use without lying.',
    skills: ['literature review', 'methods', 'analysis', 'writing', 'ethics'],
    adjacent: ['ai-operations', 'learning-designer', 'compliance-analyst', 'product-manager'],
    project: 'Take one public claim, trace it to its primary source, and write a 600-word evidence note with what the data can and cannot support.',
    artifact: 'An evidence note with a source trail.',
    outreach: 'Ask a domain expert to name the strongest alternative explanation.',
    tasks: [
      t('Literature review', 3, 0.7, 'Search and summary are model-native.'),
      t('Data collection', 2, 0.6, 'Structured collection is automatable; access is not.'),
      t('Analysis', 2, 0.5, 'Models assist; method choice is judgment.'),
      t('Hypothesis design', 2, 0.3, 'A good question is a human act.'),
      t('Ethics judgment', 2, 0.2, 'Harm and consent need a person.')
    ]
  },
  {
    id: 'video-editor',
    title: 'Video editor',
    family: 'Media',
    aliases: ['content editor', 'post-production', 'video producer'],
    salary: [50000, 80000],
    demand: 'steady',
    summary: 'You find the story in the footage and make the minutes feel inevitable. The cut is technical; the taste is the job.',
    skills: ['story editing', 'post-production', 'captions', 'color', 'client notes'],
    adjacent: ['communications-manager', 'community-manager', 'learning-designer', 'event-coordinator'],
    project: 'Cut a 60-second story from raw footage with captions, one clear turn, and a title that earns the click without lying.',
    artifact: 'A 60-second cut plus a shot log and caption file.',
    outreach: 'Ask an editor where they would cut five seconds and why.',
    tasks: [
      t('Rough cuts', 3, 0.7, 'Assembly is faster with automated tools.'),
      t('Captions and transcripts', 3, 0.9, 'Transcription is commodity.'),
      t('Color and audio cleanup', 2, 0.6, 'Standard cleanup is automated; taste is not.'),
      t('Story structure', 2, 0.3, 'The turn is a human instinct.'),
      t('Client notes and creative direction', 2, 0.3, 'Taste and trust live in the conversation.')
    ]
  },
  {
    id: 'customer-success',
    title: 'Customer success manager',
    family: 'Support',
    aliases: ['CSM', 'account manager', 'client success'],
    salary: [65000, 95000],
    demand: 'rising',
    summary: 'You keep the customer winning after the sale. The health score is a signal; the relationship is the product.',
    skills: ['account management', 'adoption', 'renewals', 'consulting', 'communication'],
    adjacent: ['community-manager', 'communications-manager', 'product-manager', 'care-coordinator'],
    project: 'Build a 90-day success plan for one fictional account: adoption goal, risk, QBR story, and the moment you would escalate.',
    artifact: 'A 90-day success plan plus a QBR outline.',
    outreach: 'Ask a CSM what they would never put in a health score.',
    tasks: [
      t('Check-ins and health scoring', 3, 0.7, 'The cadence and scoring are automatable.'),
      t('QBR decks', 3, 0.7, 'Recurring decks are template work.'),
      t('Renewal negotiation', 2, 0.3, 'The live conversation carries the deal.'),
      t('Relationship building', 2, 0.2, 'Trust is the moat.'),
      t('Escalation judgment', 2, 0.2, 'Knowing when to go loud is human.')
    ]
  },
  {
    id: 'compliance-analyst',
    title: 'Compliance analyst',
    family: 'Risk',
    aliases: ['compliance officer', 'risk analyst', 'AML analyst'],
    salary: [65000, 95000],
    demand: 'rising',
    summary: 'You translate rules into operating reality and keep the evidence that proves it. The checklist is visible; the judgment is the job.',
    skills: ['regulations', 'testing', 'reporting', 'investigation', 'risk judgment'],
    adjacent: ['cybersecurity-analyst', 'legal-assistant', 'ai-operations', 'business-analyst'],
    project: 'Take one public regulation, map three controls that would satisfy it, and write a test that would prove each control works.',
    artifact: 'A control map plus a test plan.',
    outreach: 'Ask a compliance lead which control looks good on paper and fails in practice.',
    tasks: [
      t('Monitoring and testing', 3, 0.7, 'Routine checks are automatable.'),
      t('Policy mapping', 2, 0.6, 'Mapping is structured; interpretation is not.'),
      t('Reporting', 3, 0.7, 'Recurring reports are template work.'),
      t('Regulatory judgment', 2, 0.2, 'Ambiguity and liability need a human.'),
      t('Investigation', 2, 0.3, 'Facts are gathered with tools; conclusions are accountable.')
    ]
  },
  {
    id: 'cybersecurity-analyst',
    title: 'Cybersecurity analyst',
    family: 'Risk',
    aliases: ['security analyst', 'SOC analyst', 'information security'],
    salary: [80000, 120000],
    demand: 'rising',
    summary: 'You look for the signal in the noise and make the call when the clock is running. Tools find patterns; you own the response.',
    skills: ['alert triage', 'incident response', 'networking', 'threat hunting', 'risk comms'],
    adjacent: ['ai-operations', 'compliance-analyst', 'it-support', 'solutions-architect'],
    project: 'Build a small home-lab, simulate one incident, and write a timeline with detection, containment, and the one control you would add.',
    artifact: 'An incident report with a timeline and a control recommendation.',
    outreach: 'Ask a SOC lead which alert they would ignore first and why.',
    tasks: [
      t('Alert triage', 3, 0.6, 'Classification is increasingly automated.'),
      t('Log analysis', 3, 0.6, 'Pattern finding is a model strength.'),
      t('Incident response', 2, 0.3, 'Pressure and consequence need a human.'),
      t('Threat hunting', 2, 0.3, 'Hypothesis-driven hunting is judgment.'),
      t('Risk communication', 2, 0.3, 'Telling the business the truth is a human skill.')
    ]
  },
  {
    id: 'ai-operations',
    title: 'AI operations specialist',
    family: 'Data',
    aliases: ['AI ops', 'LLM ops', 'AI enablement', 'automation specialist'],
    salary: [85000, 130000],
    demand: 'rising',
    summary: 'You turn AI from a demo into a reliable workflow: prompts, evals, data quality, monitoring, and the governance that keeps it honest.',
    skills: ['evals', 'prompting', 'data quality', 'automation', 'governance'],
    adjacent: ['data-analyst', 'cybersecurity-analyst', 'product-manager', 'solutions-architect'],
    project: 'Build an eval for one real workflow: ten test cases, a scoring rubric, a failure log, and one guardrail that would stop the worst failure.',
    artifact: 'An eval harness plus a failure report.',
    outreach: 'Ask an operator what would make them trust the workflow enough to use it on a Monday.',
    tasks: [
      t('Prompt and eval design', 3, 0.4, 'The craft is new; the judgment is still human.'),
      t('Pipeline building', 3, 0.5, 'Integration work is increasingly automated.'),
      t('Model monitoring', 3, 0.5, 'Dashboards are automatable; interpretation is not.'),
      t('Data quality', 2, 0.5, 'Checks are automatable; ownership is not.'),
      t('Governance', 2, 0.3, 'Accountability cannot be delegated to a model.')
    ]
  },
  {
    id: 'communications-manager',
    title: 'Communications manager',
    family: 'Marketing',
    aliases: ['PR manager', 'comms lead', 'public relations'],
    salary: [75000, 110000],
    demand: 'steady',
    summary: 'You decide what the organization says, when, and to whom. The release is visible; the trust is the asset.',
    skills: ['messaging', 'media relations', 'crisis comms', 'writing', 'stakeholder advising'],
    adjacent: ['community-manager', 'learning-designer', 'customer-success', 'event-coordinator'],
    project: 'Write a crisis response for a realistic product failure: the first statement, the internal note, and the follow-up interview plan.',
    artifact: 'A crisis pack with three statements and a decision log.',
    outreach: 'Ask a journalist what would make them trust the response.',
    tasks: [
      t('Messaging and talking points', 3, 0.5, 'Drafts are fast; choosing the truth is not.'),
      t('Press releases', 2, 0.6, 'The format is template work.'),
      t('Media relations', 2, 0.2, 'Relationships are the channel.'),
      t('Crisis comms', 2, 0.2, 'The room is on fire; judgment is human.'),
      t('Editorial judgment', 2, 0.3, 'What not to say is the skill.')
    ]
  },
  {
    id: 'learning-designer',
    title: 'Learning designer',
    family: 'Education',
    aliases: ['instructional designer', 'curriculum designer', 'training designer'],
    salary: [65000, 95000],
    demand: 'rising',
    summary: 'You design the conditions where someone actually learns. The content is abundant; the sequence and the practice are the craft.',
    skills: ['curriculum', 'assessment', 'facilitation', 'writing', 'learner research'],
    adjacent: ['teacher', 'communications-manager', 'ai-operations', 'community-manager'],
    project: 'Design a 20-minute learning experience with one measurable outcome, a practice loop, and a transfer task for the next day.',
    artifact: 'A facilitator guide plus a learner worksheet.',
    outreach: 'Run it with one person and ask what they did differently the next day.',
    tasks: [
      t('Curriculum design', 3, 0.5, 'Structure is model-friendly; sequence judgment is not.'),
      t('Content drafting', 3, 0.7, 'First drafts are cheap now.'),
      t('Assessment design', 2, 0.5, 'Item writing is automatable; validity is not.'),
      t('Facilitation', 2, 0.3, 'The live room needs a human.'),
      t('Learner empathy', 2, 0.2, 'The real barrier is often unspoken.')
    ]
  },
  {
    id: 'care-coordinator',
    title: 'Care coordinator',
    family: 'Health',
    aliases: ['patient navigator', 'care navigator', 'service coordinator'],
    salary: [40000, 60000],
    demand: 'rising',
    summary: 'You keep a person from falling through the gaps: appointments, insurance, family, and the follow-up that actually happens.',
    skills: ['care planning', 'insurance', 'advocacy', 'communication', 'coordination'],
    adjacent: ['medical-admin', 'customer-success', 'compliance-analyst', 'operations-coordinator'],
    project: 'Map one care journey with three handoff risks, then write the follow-up script that would catch the worst one.',
    artifact: 'A care journey map plus a follow-up script.',
    outreach: 'Ask a navigator what they would fix with one phone call.',
    tasks: [
      t('Scheduling', 3, 0.7, 'Calendar work is automated.'),
      t('Care plans', 2, 0.5, 'Templates help; the person does not fit the template.'),
      t('Insurance coordination', 3, 0.7, 'Rules and forms are structured work.'),
      t('Patient advocacy', 2, 0.2, 'Standing up for someone is human.'),
      t('Family communication', 2, 0.2, 'Fear and trust need a person.')
    ]
  },
  {
    id: 'procurement-coordinator',
    title: 'Procurement coordinator',
    family: 'Operations',
    aliases: ['buyer', 'purchasing coordinator', 'vendor manager'],
    salary: [55000, 80000],
    demand: 'steady',
    summary: 'You turn a need into a supplier, a price, and a contract that holds. The comparison is visible; the negotiation is the job.',
    skills: ['sourcing', 'vendor management', 'negotiation', 'contracts', 'spend analysis'],
    adjacent: ['compliance-analyst', 'operations-coordinator', 'business-analyst', 'customer-success'],
    project: 'Run a mock RFP for one category: three vendors, a scorecard, a negotiation plan, and the risk you would flag to legal.',
    artifact: 'A vendor scorecard plus a negotiation brief.',
    outreach: 'Ask a buyer what they would never award on price alone.',
    tasks: [
      t('RFQs and vendor comparison', 3, 0.6, 'Structured comparison is model work.'),
      t('Contract admin', 2, 0.6, 'Clause tracking is automatable; liability is not.'),
      t('Negotiation', 2, 0.3, 'The live trade is human.'),
      t('Supplier relationships', 2, 0.2, 'Trust is the leverage.'),
      t('Risk judgment', 2, 0.3, 'The hidden dependency is a human catch.')
    ]
  },
  {
    id: 'solutions-architect',
    title: 'Solutions architect',
    family: 'Engineering',
    aliases: ['technical architect', 'presales architect', 'systems architect'],
    salary: [110000, 160000],
    demand: 'rising',
    summary: 'You turn a business problem into a system that can be built, bought, and supported. The diagram is visible; the trade-off is the job.',
    skills: ['system design', 'requirements', 'stakeholder alignment', 'cloud', 'technical judgment'],
    adjacent: ['product-manager', 'cybersecurity-analyst', 'ai-operations', 'software-developer'],
    project: 'Design a system for one real constraint: three components, one build-versus-buy call, and the failure mode you would test first.',
    artifact: 'An architecture diagram plus a one-page decision record.',
    outreach: 'Ask an engineer and a finance lead to attack the decision from opposite sides.',
    tasks: [
      t('Diagrams and documentation', 3, 0.5, 'Diagrams are fast to generate.'),
      t('Requirements shaping', 3, 0.5, 'Structured discovery is partly automatable.'),
      t('System design', 2, 0.3, 'Trade-offs are context and accountability.'),
      t('Stakeholder alignment', 3, 0.2, 'The room decides.'),
      t('Technical judgment', 2, 0.2, 'The failure mode is a human call.')
    ]
  },
  {
    id: 'event-coordinator',
    title: 'Event coordinator',
    family: 'Operations',
    aliases: ['events manager', 'wedding planner', 'conference coordinator'],
    salary: [45000, 70000],
    demand: 'steady',
    summary: 'You make a room full of people feel taken care of. The run-of-show is the plan; the save at 6:58 pm is the job.',
    skills: ['logistics', 'vendor management', 'budgeting', 'on-site problem solving', 'hospitality'],
    adjacent: ['project-coordinator', 'community-manager', 'operations-coordinator', 'customer-success'],
    project: 'Build a run-of-show for a 60-person event with a budget, three vendors, a weather plan, and the one moment you expect to break.',
    artifact: 'A run-of-show plus a vendor and risk sheet.',
    outreach: 'Ask an event lead what they check twice and why.',
    tasks: [
      t('Run-of-show and logistics', 3, 0.6, 'Structured schedules are automatable.'),
      t('Vendor coordination', 2, 0.5, 'Follow-up is easy; relationships are not.'),
      t('Registration and comms', 3, 0.7, 'Email sequences and lists are template work.'),
      t('Onsite problem solving', 2, 0.2, 'The venue has other plans.'),
      t('Attendee experience', 2, 0.3, 'Hospitality is a human read.')
    ]
  },
  {
    id: 'community-manager',
    title: 'Community manager',
    family: 'Marketing',
    aliases: ['community lead', 'forum manager', 'member success'],
    salary: [50000, 75000],
    demand: 'rising',
    summary: 'You make a group of strangers feel like a place. The posts are visible; the norms and the relationships are the work.',
    skills: ['moderation', 'programming', 'content', 'conflict resolution', 'insights'],
    adjacent: ['customer-success', 'communications-manager', 'event-coordinator', 'learning-designer'],
    project: 'Design a 30-day community launch: the first ten members, three rituals, one moderation rule, and the metric that proves it is alive.',
    artifact: 'A community launch plan plus a moderation guide.',
    outreach: 'Ask a community lead what they would do in the first hour of a fight.',
    tasks: [
      t('Community replies and moderation', 3, 0.5, 'Volume is automatable; tone and safety are not.'),
      t('Event and program planning', 2, 0.4, 'Formats are repeatable; the room is not.'),
      t('Content calendars', 3, 0.7, 'Calendars are template work.'),
      t('Member relationships', 2, 0.2, 'Belonging is built one person at a time.'),
      t('Conflict resolution', 2, 0.2, 'The hard conversation is human.')
    ]
  },
  {
    id: 'grant-writer',
    title: 'Grant writer',
    family: 'Content',
    aliases: ['grants manager', 'development writer', 'fundraising writer'],
    salary: [55000, 85000],
    demand: 'steady',
    summary: 'You match a funder\'s priorities to real work and make the case in a way that survives scrutiny. The prose is visible; the fit is the job.',
    skills: ['research', 'persuasive writing', 'budgeting', 'funder relations', 'compliance'],
    adjacent: ['communications-manager', 'compliance-analyst', 'learning-designer', 'community-manager'],
    project: 'Take one real program and write a 500-word letter of inquiry with a budget summary and three measurable outcomes.',
    artifact: 'A letter of inquiry plus an outcome table.',
    outreach: 'Ask a program officer what makes them stop reading.',
    tasks: [
      t('Funding research', 3, 0.6, 'Search and matching are model-friendly.'),
      t('First drafts', 3, 0.7, 'Drafting is the exposed layer.'),
      t('Budget narratives', 2, 0.5, 'Numbers need a human story.'),
      t('Funder relationships', 2, 0.2, 'Trust is the channel.'),
      t('Compliance and reporting', 2, 0.3, 'The funder audit is a human accountability.')
    ]
  },
  {
    id: 'financial-analyst',
    title: 'Financial analyst',
    family: 'Finance',
    aliases: ['FP&A analyst', 'corporate finance', 'investment analyst'],
    salary: [75000, 110000],
    demand: 'steady',
    summary: 'You build the model, find the variance, and tell the business what the numbers mean before it is obvious.',
    skills: ['modeling', 'variance analysis', 'reporting', 'business partnering', 'scenario planning'],
    adjacent: ['ai-operations', 'compliance-analyst', 'procurement-coordinator', 'business-analyst'],
    project: 'Build a three-scenario model for one real decision, then write a one-page memo naming the assumption that would break it.',
    artifact: 'A scenario model plus a one-page decision memo.',
    outreach: 'Ask a CFO which assumption they would challenge first.',
    tasks: [
      t('Model building', 3, 0.7, 'Standard models are fast to generate.'),
      t('Variance analysis', 3, 0.7, 'Explaining the gap is pattern work.'),
      t('Data gathering', 3, 0.8, 'Collection and cleanup are automatable.'),
      t('Business partnering', 2, 0.2, 'The conversation is the value.'),
      t('Scenario judgment', 2, 0.3, 'Choosing the assumptions is accountability.')
    ]
  }
]

export const roles: Role[] = [...baseRoles, ...extraRoles]

export const roleById = new Map(roles.map((role) => [role.id, role]))

export const families = [...new Set(roles.map((role) => role.family))].sort()

export function searchRoles(query: string, limit = 8): Role[] {
  const q = query.trim().toLowerCase()
  if (!q) return roles.slice(0, limit)
  return roles.filter((role) => {
    const haystack = [role.title, role.family, role.summary, ...role.aliases, ...role.skills].join(' ').toLowerCase()
    return haystack.includes(q)
  }).slice(0, limit)
}

export function inferTag(label: string, exposure: number): TaskTag {
  const text = label.toLowerCase()
  if (/(patient|client|student|family|relationship|conflict|advocacy|care|trust|diplomacy|customer|member)/.test(text)) return 'trust'
  if (/(onsite|on-site|physical|hardware|setup|install|wareshouse|warehouse|floor|venue|travel|inventory|equipment)/.test(text)) return 'physical'
  if (/(data|report|dashboard|query|model|analytics|spreadsheet|metrics|forecast)/.test(text)) return 'data'
  if (/(write|copy|draft|design|creative|story|content|video|visual|brand|lesson)/.test(text)) return 'creative'
  if (/(judgment|strategy|decision|research|review|planning|prioriti|negotiat|risk|ethics|architecture|diagnos)/.test(text)) return 'judgment'
  if (exposure >= 0.65) return 'routine'
  return 'judgment'
}

export function defaultExposure(task: TaskSeed): number {
  return Math.min(0.95, Math.max(0.05, task.exposure))
}

export function exposureLabel(value: number): 'Mostly me' | 'Mixed' | 'Mostly AI' {
  if (value <= 0.35) return 'Mostly me'
  if (value <= 0.65) return 'Mixed'
  return 'Mostly AI'
}

export function exposureValue(label: 'Mostly me' | 'Mixed' | 'Mostly AI'): number {
  if (label === 'Mostly me') return 0.2
  if (label === 'Mixed') return 0.5
  return 0.85
}
