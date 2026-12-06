import type { Role, TaskSeed } from './roles'

const t = (label: string, weight: 1 | 2 | 3, exposure: number, why: string, tag: TaskSeed['tag']): TaskSeed => ({ label, weight, exposure, why, tag })

export const extraRoles: Role[] = [
  {
    id: 'data-engineer',
    title: 'Data engineer',
    family: 'Data',
    aliases: ['etl developer', 'analytics engineer', 'data platform engineer'],
    salary: [95000, 140000],
    demand: 'rising',
    summary: 'You build the pipes that make data trustworthy. The SQL is visible; the ownership of what breaks at 3am is the job.',
    skills: ['sql', 'python', 'data modeling', 'orchestration', 'reliability'],
    adjacent: ['data-analyst', 'ai-operations', 'solutions-architect', 'cybersecurity-analyst'],
    project: 'Build a small pipeline over a public dataset: ingest, transform, test, and one alert that would have caught a real failure.',
    artifact: 'A repo with a pipeline, three data tests, and an incident note.',
    outreach: 'Ask a data platform lead which test they would never remove and why.',
    tasks: [
      t('Pipeline and SQL builds', 3, 0.7, 'Standard transformations are generated quickly.', 'data'),
      t('Schema and model design', 2, 0.4, 'Trade-offs depend on how the business actually reads data.', 'judgment'),
      t('Data quality tests', 2, 0.6, 'Test scaffolding is automatable; deciding what must never break is not.', 'data'),
      t('Incident response', 2, 0.2, 'Pressure, blast radius, and communication need a human.', 'judgment'),
      t('Stakeholder requirements', 2, 0.3, 'The real constraint is usually unspoken.', 'trust')
    ]
  },
  {
    id: 'devops-engineer',
    title: 'DevOps engineer',
    family: 'Engineering',
    aliases: ['platform engineer', 'sre', 'infrastructure engineer'],
    salary: [100000, 150000],
    demand: 'rising',
    summary: 'You keep the road open: deploys, observability, cost, and the calm voice when production is down.',
    skills: ['cloud', 'linux', 'automation', 'observability', 'incident command'],
    adjacent: ['cybersecurity-analyst', 'solutions-architect', 'software-developer', 'ai-operations'],
    project: 'Take a small app from laptop to deployed with one command, a rollback path, and a dashboard that shows the golden signals.',
    artifact: 'An infra repo, a runbook, and a rollback drill log.',
    outreach: 'Ask an SRE what they would page someone for at 2am.',
    tasks: [
      t('CI/CD configuration', 3, 0.7, 'Pipeline YAML is pattern work.', 'routine'),
      t('Cloud provisioning', 3, 0.6, 'IaC is structured; blast radius is judgment.', 'judgment'),
      t('Monitoring and alerts', 2, 0.5, 'Dashboards are automatable; signal choice is not.', 'data'),
      t('Incident command', 2, 0.2, 'The room needs a calm human.', 'trust'),
      t('Cost and reliability trade-offs', 2, 0.3, 'Every decision has an owner and a budget.', 'judgment')
    ]
  },
  {
    id: 'account-executive',
    title: 'Account executive',
    family: 'Sales',
    aliases: ['closer', 'enterprise sales', 'sales manager'],
    salary: [80000, 160000],
    demand: 'steady',
    summary: 'You turn a problem into a signed contract. The deck is visible; the trust and the timing are the deal.',
    skills: ['discovery', 'negotiation', 'forecasting', 'relationship building', 'business acumen'],
    adjacent: ['customer-success', 'solutions-architect', 'procurement-coordinator', 'communications-manager'],
    project: 'Build a deal room for one fictional account: stakeholder map, business case, mutual action plan, and the objection you fear most.',
    artifact: 'A deal room with a stakeholder map and a mutual action plan.',
    outreach: 'Ask a buyer what made them trust the last rep who closed them.',
    tasks: [
      t('Prospecting and sequences', 3, 0.7, 'Personalization at volume is model work.', 'routine'),
      t('Discovery calls', 3, 0.4, 'Listening and following the thread is human.', 'trust'),
      t('Business case and proposals', 2, 0.6, 'Drafts are fast; the numbers still need an owner.', 'data'),
      t('Negotiation', 2, 0.2, 'The live trade and the read of the room are human.', 'trust'),
      t('Forecast discipline', 2, 0.4, 'Patterns help; accountability for the call is human.', 'judgment')
    ]
  },
  {
    id: 'recruiter',
    title: 'Recruiter',
    family: 'People',
    aliases: ['talent partner', 'talent acquisition', 'sourcer'],
    salary: [60000, 95000],
    demand: 'steady',
    summary: 'You find people, sell the work honestly, and protect the candidate experience. The pipeline is visible; the judgment is the hire.',
    skills: ['sourcing', 'screening', 'interviewing', 'closing', 'market knowledge'],
    adjacent: ['hr-coordinator', 'customer-success', 'community-manager', 'learning-designer'],
    project: 'Run a mock search for one role: a sourcing plan, a scorecard, three outreach messages, and a candidate experience map.',
    artifact: 'A search pack with a scorecard and candidate journey.',
    outreach: 'Ask a candidate what made the last recruiter feel trustworthy.',
    tasks: [
      t('Sourcing and list building', 3, 0.7, 'Search and enrichment are automatable.', 'data'),
      t('Screening calls', 2, 0.5, 'Structure can be scripted; read of the person cannot.', 'trust'),
      t('Scheduling and coordination', 3, 0.8, 'Calendars are automated work.', 'routine'),
      t('Closing and negotiation', 2, 0.2, 'The last mile is a human relationship.', 'trust'),
      t('Hiring manager calibration', 2, 0.3, 'Shared standards are built in conversation.', 'judgment')
    ]
  },
  {
    id: 'nurse',
    title: 'Registered nurse',
    family: 'Health',
    aliases: ['rn', 'staff nurse', 'clinical nurse'],
    salary: [70000, 110000],
    demand: 'rising',
    summary: 'You keep a person safe in a system that is always short on time. Charting is visible; assessment and presence are the job.',
    skills: ['clinical assessment', 'patient care', 'documentation', 'triage', 'family communication'],
    adjacent: ['care-coordinator', 'medical-admin', 'learning-designer', 'compliance-analyst'],
    project: 'Write a shift handoff for a complex fictional patient: what changed, what to watch, what the family needs to hear.',
    artifact: 'A handoff note plus a patient communication script.',
    outreach: 'Ask a charge nurse what a new grad always misses in the first month.',
    tasks: [
      t('Charting and documentation', 3, 0.6, 'Structured notes are increasingly automated.', 'routine'),
      t('Clinical assessment', 3, 0.15, 'The body does not read a model output.', 'judgment'),
      t('Medication and orders', 3, 0.25, 'Verification is a human safety layer.', 'judgment'),
      t('Patient and family communication', 2, 0.15, 'Fear needs a present human.', 'trust'),
      t('Triage and escalation', 3, 0.15, 'Deterioration is read in person.', 'judgment')
    ]
  },
  {
    id: 'electrician',
    title: 'Electrician',
    family: 'Trades',
    aliases: ['journeyman electrician', 'electrical technician', 'sparky'],
    salary: [55000, 90000],
    demand: 'rising',
    summary: 'You make buildings safe and power move. The code is written; the diagnosis happens with your hands in a panel.',
    skills: ['wiring', 'diagnostics', 'code compliance', 'safety', 'customer communication'],
    adjacent: ['operations-coordinator', 'it-support', 'event-coordinator', 'procurement-coordinator'],
    project: 'Document a real (or simulated) fault-finding job: the symptoms, the meter readings, the call, and the make-safe step.',
    artifact: 'A job log with readings, decision points, and a safety note.',
    outreach: 'Ask a master electrician which code rule homeowners always misunderstand.',
    tasks: [
      t('Estimating and quotes', 2, 0.5, 'Template pricing is automatable; site conditions are not.', 'data'),
      t('Wiring and installation', 3, 0.05, 'The work is physical and local.', 'physical'),
      t('Fault diagnosis', 3, 0.1, 'The meter and the building tell the story.', 'judgment'),
      t('Code compliance', 2, 0.3, 'Lookup is easy; liability is human.', 'judgment'),
      t('Customer explanation', 2, 0.2, 'Trust is earned on site.', 'trust')
    ]
  },
  {
    id: 'plumber',
    title: 'Plumber',
    family: 'Trades',
    aliases: ['pipefitter', 'service plumber', 'heating engineer'],
    salary: [50000, 85000],
    demand: 'rising',
    summary: 'You solve problems that are wet, urgent, and behind a wall. The diagnosis is physical; the trust is immediate.',
    skills: ['pipefitting', 'diagnostics', 'safety', 'estimating', 'customer service'],
    adjacent: ['electrician', 'operations-coordinator', 'event-coordinator', 'facilities-manager'],
    project: 'Write a service call teardown: symptoms, pressure readings, the two likely causes, and how you would rule one out.',
    artifact: 'A diagnostic log with photos described and a repair plan.',
    outreach: 'Ask a service plumber what job they refuse to quote blind.',
    tasks: [
      t('Scheduling and dispatch', 3, 0.7, 'Routing is automated work.', 'routine'),
      t('Onsite diagnosis', 3, 0.05, 'Access and observation are physical.', 'physical'),
      t('Repair and installation', 3, 0.05, 'Hands, parts, and torque.', 'physical'),
      t('Estimating and customer trust', 2, 0.2, 'The quote is a conversation.', 'trust'),
      t('Code and safety', 2, 0.3, 'Compliance carries real liability.', 'judgment')
    ]
  },
  {
    id: 'facilities-manager',
    title: 'Facilities manager',
    family: 'Operations',
    aliases: ['building manager', 'property operations', 'site manager'],
    salary: [65000, 100000],
    demand: 'steady',
    summary: 'You keep a building alive: vendors, safety, budget, and the leak that starts at 4:55 on Friday.',
    skills: ['vendor management', 'budgeting', 'safety', 'preventive maintenance', 'coordination'],
    adjacent: ['operations-coordinator', 'event-coordinator', 'procurement-coordinator', 'project-coordinator'],
    project: 'Build a preventive maintenance calendar for one building with three vendors, a budget line, and an escalation path.',
    artifact: 'A maintenance calendar plus a vendor scorecard.',
    outreach: 'Ask a facilities lead what failure costs the most per hour and why.',
    tasks: [
      t('Work orders and scheduling', 3, 0.7, 'Ticketing and routing are automatable.', 'routine'),
      t('Vendor negotiation and management', 2, 0.3, 'The relationship carries the service.', 'trust'),
      t('Budget tracking', 2, 0.6, 'Spreadsheets are fast; priorities are judgment.', 'data'),
      t('Onsite problem solving', 3, 0.1, 'The building does not read email.', 'physical'),
      t('Safety and compliance', 2, 0.2, 'Physical risk needs a human call.', 'judgment')
    ]
  },
  {
    id: 'logistics-coordinator',
    title: 'Logistics coordinator',
    family: 'Operations',
    aliases: ['supply chain coordinator', 'shipping coordinator', 'dispatch'],
    salary: [50000, 75000],
    demand: 'steady',
    summary: 'You move things through a world that keeps changing its mind. The tracking is visible; the recovery is the job.',
    skills: ['dispatch', 'carrier management', 'inventory', 'problem solving', 'customer communication'],
    adjacent: ['procurement-coordinator', 'operations-coordinator', 'customer-success', 'project-coordinator'],
    project: 'Recover a fictional shipment crisis: three options, the cost of each, the customer message, and the rule you would set after.',
    artifact: 'A recovery plan with a cost table and customer note.',
    outreach: 'Ask a dispatcher what they do in the first ten minutes of a missed pickup.',
    tasks: [
      t('Tracking and status updates', 3, 0.8, 'Tracking is a data feed.', 'routine'),
      t('Routing and dispatch', 3, 0.6, 'Optimizers beat instinct; exceptions still need people.', 'data'),
      t('Carrier negotiation', 2, 0.4, 'The trade is human.', 'trust'),
      t('Exception recovery', 2, 0.15, 'The world breaks in novel ways.', 'judgment'),
      t('Customer communication', 2, 0.3, 'Bad news needs a person.', 'trust')
    ]
  },
  {
    id: 'paralegal',
    title: 'Paralegal',
    family: 'Legal',
    aliases: ['legal assistant', 'litigation paralegal', 'legal analyst'],
    salary: [55000, 85000],
    demand: 'steady',
    summary: 'You keep a matter moving and the record clean. The documents are visible; the judgment about what matters is the craft.',
    skills: ['document review', 'legal research', 'drafting', 'case management', 'client communication'],
    adjacent: ['compliance-analyst', 'legal-assistant', 'communications-manager', 'project-coordinator'],
    project: 'Build a matter chronology from a public filing set and write a one-page issues memo a partner could act on.',
    artifact: 'A chronology plus an issues memo with citations.',
    outreach: 'Ask a paralegal what they check twice before a filing deadline.',
    tasks: [
      t('Document review and tagging', 3, 0.7, 'First-pass review is a strong model use case.', 'data'),
      t('Legal research', 2, 0.6, 'Search is fast; authority still needs verification.', 'judgment'),
      t('Drafting routine filings', 2, 0.6, 'Templates are automatable.', 'routine'),
      t('Client updates', 2, 0.25, 'A worried person needs a human.', 'trust'),
      t('Deadline and record management', 2, 0.4, 'The consequence of a miss is human.', 'judgment')
    ]
  },
  {
    id: 'architect',
    title: 'Architect',
    family: 'Trades',
    aliases: ['building architect', 'project architect', 'design architect'],
    salary: [75000, 120000],
    demand: 'steady',
    summary: 'You turn constraints into a building people can live in. The drawing is visible; the coordination and liability are the work.',
    skills: ['design', 'building codes', 'coordination', 'client communication', 'technical detailing'],
    adjacent: ['ux-designer', 'project-coordinator', 'solutions-architect', 'facilities-manager'],
    project: 'Take one site constraint and produce a concept package: three massing options, code risks, and the question you would ask the client.',
    artifact: 'A concept board plus a risk and question sheet.',
    outreach: 'Ask an architect which drawing always changes last and why.',
    tasks: [
      t('Concept sketches and massing', 3, 0.4, 'Images are fast; the design decision is not.', 'creative'),
      t('Construction documents', 3, 0.5, 'Drafting is increasingly automated.', 'routine'),
      t('Code and permit coordination', 2, 0.4, 'The rules are written; the interpretation is liability.', 'judgment'),
      t('Client and consultant coordination', 2, 0.2, 'The room is the project.', 'trust'),
      t('Site observation', 2, 0.1, 'The building is physical.', 'physical')
    ]
  },
  {
    id: 'journalist',
    title: 'Journalist',
    family: 'Media',
    aliases: ['reporter', 'editorial writer', 'news producer'],
    salary: [45000, 80000],
    demand: 'falling',
    summary: 'You find what someone wants hidden and make it legible. The draft is visible; the sourcing and the spine are the job.',
    skills: ['reporting', 'interviewing', 'verification', 'writing', 'ethics'],
    adjacent: ['communications-manager', 'researcher', 'community-manager', 'grant-writer'],
    project: 'Report one local story from documents and two interviews. Publish a 900-word piece with a source trail and a corrections policy.',
    artifact: 'A published story plus a source and fact-check log.',
    outreach: 'Ask an editor what they cut first when a story runs long.',
    tasks: [
      t('Research and document review', 3, 0.6, 'Search and summary are model strengths.', 'data'),
      t('Interviewing', 3, 0.15, 'The unscripted follow-up is the story.', 'trust'),
      t('Drafting', 3, 0.6, 'First drafts are cheap; voice and accuracy are not.', 'creative'),
      t('Verification', 3, 0.2, 'Being wrong has a name on it.', 'judgment'),
      t('Editorial judgment', 2, 0.2, 'What to publish and what to protect is human.', 'judgment')
    ]
  },
  {
    id: 'photographer',
    title: 'Photographer',
    family: 'Media',
    aliases: ['event photographer', 'portrait photographer', 'content photographer'],
    salary: [40000, 75000],
    demand: 'steady',
    summary: 'You make a moment hold still. The edit is visible; the room, the light, and the trust are the craft.',
    skills: ['lighting', 'composition', 'editing', 'client direction', 'business'],
    adjacent: ['video-editor', 'event-coordinator', 'graphic-designer', 'community-manager'],
    project: 'Shoot one portrait session with a written brief, three lighting setups, and a tight 12-image edit with a rationale.',
    artifact: 'A 12-image set plus a shot list and edit notes.',
    outreach: 'Ask a working photographer what they charge for the edit, not the shoot.',
    tasks: [
      t('Editing and culling', 3, 0.7, 'Culling and basic retouch are automatable.', 'routine'),
      t('Lighting and composition', 3, 0.1, 'The room and the light are physical.', 'creative'),
      t('Client direction', 3, 0.15, 'People relax around a human.', 'trust'),
      t('Retouching for truth', 2, 0.4, 'Taste and ethics are judgment.', 'judgment'),
      t('Business and pricing', 2, 0.4, 'Positioning is a human decision.', 'judgment')
    ]
  },
  {
    id: 'chef',
    title: 'Chef',
    family: 'Trades',
    aliases: ['line cook', 'head chef', 'kitchen manager'],
    salary: [40000, 75000],
    demand: 'steady',
    summary: 'You run a service: timing, taste, cost, and a team that has to move together. Recipes are visible; the room is not.',
    skills: ['cooking', 'menu design', 'cost control', 'team leadership', 'food safety'],
    adjacent: ['event-coordinator', 'operations-coordinator', 'facilities-manager', 'customer-success'],
    project: 'Design a three-dish menu with cost per plate, a prep timeline, and the one service failure you would plan for.',
    artifact: 'A menu pack with costing and a service plan.',
    outreach: 'Ask a chef what they would never let a recipe app decide.',
    tasks: [
      t('Recipe and menu writing', 2, 0.6, 'Recipes are structured content.', 'creative'),
      t('Costing and ordering', 2, 0.6, 'Spreadsheets are fast; supplier trust is not.', 'data'),
      t('Cooking and plating', 3, 0.05, 'Hands, heat, and timing.', 'physical'),
      t('Service leadership', 3, 0.1, 'The pass is a live room.', 'trust'),
      t('Food safety', 2, 0.2, 'Consequence is physical.', 'judgment')
    ]
  },
  {
    id: 'personal-trainer',
    title: 'Personal trainer',
    family: 'Health',
    aliases: ['fitness coach', 'strength coach', 'wellness coach'],
    salary: [40000, 70000],
    demand: 'rising',
    summary: 'You get a person to show up and keep showing up. The program is visible; the relationship is the intervention.',
    skills: ['programming', 'coaching', 'assessment', 'motivation', 'business'],
    adjacent: ['care-coordinator', 'teacher', 'community-manager', 'event-coordinator'],
    project: 'Build an eight-week program for one real person with a constraint, a measurable milestone, and the week you expect them to quit.',
    artifact: 'A program plus a coaching script for the hard week.',
    outreach: 'Ask a coach what they say when a client stops believing the plan.',
    tasks: [
      t('Program writing', 3, 0.5, 'Templates are fast; adaptation needs eyes.', 'creative'),
      t('Session coaching', 3, 0.05, 'Form and presence are physical.', 'physical'),
      t('Progress tracking', 2, 0.6, 'Numbers are automatable.', 'data'),
      t('Motivation and accountability', 3, 0.1, 'The relationship is the product.', 'trust'),
      t('Business and retention', 2, 0.4, 'Trust and pricing are human.', 'judgment')
    ]
  },
  {
    id: 'therapist',
    title: 'Therapist',
    family: 'Health',
    aliases: ['counselor', 'clinician', 'mental health counselor'],
    salary: [55000, 95000],
    demand: 'rising',
    summary: 'You hold a room where someone can tell the truth. Notes are visible; the alliance is the work.',
    skills: ['assessment', 'therapy modalities', 'crisis response', 'documentation', 'ethics'],
    adjacent: ['care-coordinator', 'learning-designer', 'community-manager', 'researcher'],
    project: 'Write a case formulation for a fictional client: the story, the hypothesis, the treatment frame, and the risk you would watch.',
    artifact: 'A formulation plus a session plan and risk note.',
    outreach: 'Ask a clinician what they do in the first five minutes of a hard session.',
    tasks: [
      t('Notes and documentation', 3, 0.5, 'Structured notes can be drafted; clinical judgment cannot.', 'routine'),
      t('Assessment and formulation', 3, 0.2, 'The hypothesis is a human act.', 'judgment'),
      t('Therapeutic presence', 3, 0.05, 'The alliance is irreducibly human.', 'trust'),
      t('Crisis response', 3, 0.05, 'Safety is a live human call.', 'judgment'),
      t('Treatment planning', 2, 0.3, 'Plans are structured; the person is not.', 'judgment')
    ]
  },
  {
    id: 'policy-analyst',
    title: 'Policy analyst',
    family: 'Research',
    aliases: ['policy advisor', 'public policy analyst', 'program analyst'],
    salary: [65000, 100000],
    demand: 'steady',
    summary: 'You turn a messy public problem into options a decision-maker can defend. The memo is visible; the trade-offs are the work.',
    skills: ['research', 'quantitative analysis', 'writing', 'stakeholder engagement', 'implementation'],
    adjacent: ['researcher', 'compliance-analyst', 'communications-manager', 'business-analyst'],
    project: 'Write a two-page options memo for one real policy problem: three options, cost, equity impact, and the one you would choose.',
    artifact: 'An options memo with a recommendation and a risk table.',
    outreach: 'Ask a former policy lead what they wish analysts understood about implementation.',
    tasks: [
      t('Literature and data review', 3, 0.6, 'Synthesis is model-friendly.', 'data'),
      t('Options analysis', 2, 0.4, 'Framing is judgment.', 'judgment'),
      t('Memo writing', 3, 0.6, 'Drafts are fast; the argument is not.', 'creative'),
      t('Stakeholder engagement', 2, 0.2, 'Coalition building is human.', 'trust'),
      t('Implementation judgment', 2, 0.25, 'The field decides what works.', 'judgment')
    ]
  },
  {
    id: 'social-worker',
    title: 'Social worker',
    family: 'Health',
    aliases: ['case worker', 'child welfare worker', 'community social worker'],
    salary: [45000, 70000],
    demand: 'rising',
    summary: 'You walk into the worst week of someone\'s life and find the next safe step. The paperwork is visible; the relationship is the intervention.',
    skills: ['assessment', 'crisis intervention', 'case management', 'advocacy', 'ethics'],
    adjacent: ['care-coordinator', 'therapist', 'community-manager', 'policy-analyst'],
    project: 'Map a fictional family\'s situation: three risks, two resources, the first call, and the boundary you would hold.',
    artifact: 'A case map plus a safety plan and boundary note.',
    outreach: 'Ask a social worker what makes a referral actually happen.',
    tasks: [
      t('Case notes and reports', 3, 0.5, 'Documentation is structured.', 'routine'),
      t('Home visits and assessment', 3, 0.05, 'The room tells you what the file cannot.', 'physical'),
      t('Crisis intervention', 3, 0.05, 'Safety is human and immediate.', 'judgment'),
      t('Advocacy and navigation', 2, 0.15, 'Standing beside someone is human.', 'trust'),
      t('Multi-agency coordination', 2, 0.2, 'The handoff is where people fall.', 'judgment')
    ]
  },
  {
    id: 'product-designer',
    title: 'Product designer',
    family: 'Design',
    aliases: ['senior product designer', 'design lead', 'experience designer'],
    salary: [95000, 145000],
    demand: 'rising',
    summary: 'You decide what the product should feel like and why. The screens are visible; the argument and the research are the work.',
    skills: ['user research', 'interaction design', 'systems thinking', 'facilitation', 'strategy'],
    adjacent: ['ux-designer', 'product-manager', 'solutions-architect', 'learning-designer'],
    project: 'Take a real product friction point, run three interviews, and ship a prototype with a measured hypothesis and a decision log.',
    artifact: 'A prototype plus a research summary and decision log.',
    outreach: 'Ask an engineer which design decision cost them the most and why.',
    tasks: [
      t('Wireframes and prototypes', 3, 0.6, 'First-pass screens are generated fast.', 'creative'),
      t('Design systems', 3, 0.4, 'Component work is structured.', 'routine'),
      t('User research', 3, 0.25, 'The follow-up question is human.', 'trust'),
      t('Product strategy', 2, 0.2, 'Trade-offs need an owner.', 'judgment'),
      t('Cross-team facilitation', 3, 0.15, 'The room is the work.', 'trust')
    ]
  },
  {
    id: 'operations-manager',
    title: 'Operations manager',
    family: 'Operations',
    aliases: ['business operations', 'ops lead', 'general manager'],
    salary: [85000, 130000],
    demand: 'steady',
    summary: 'You make the machine run without drama: metrics, people, process, and the decision nobody wants to make.',
    skills: ['process design', 'people leadership', 'metrics', 'budgeting', 'cross-functional influence'],
    adjacent: ['project-coordinator', 'business-analyst', 'facilities-manager', 'customer-success'],
    project: 'Diagnose one underperforming process from data and floor interviews, then ship a one-page operating change with an owner and a metric.',
    artifact: 'A one-page operating change plus a before/after metric.',
    outreach: 'Ask an ops lead which metric they trust least and why.',
    tasks: [
      t('Reporting and dashboards', 3, 0.6, 'Recurring reporting is automatable.', 'data'),
      t('Process design', 2, 0.35, 'The map is easy; adoption is human.', 'judgment'),
      t('People leadership', 3, 0.1, 'Coaching and consequences are human.', 'trust'),
      t('Budget and vendor decisions', 2, 0.4, 'Numbers inform; accountability decides.', 'judgment'),
      t('Cross-functional influence', 3, 0.15, 'The meeting before the meeting.', 'trust')
    ]
  },
  {
    id: 'cybersecurity-engineer',
    title: 'Security engineer',
    family: 'Risk',
    aliases: ['appsec engineer', 'security engineer', 'cloud security'],
    salary: [110000, 165000],
    demand: 'rising',
    summary: 'You build the locks and then try to pick them. The tooling is visible; the threat model and the judgment are the craft.',
    skills: ['threat modeling', 'secure design', 'exploitation', 'cloud security', 'incident response'],
    adjacent: ['cybersecurity-analyst', 'devops-engineer', 'software-developer', 'solutions-architect'],
    project: 'Threat-model one small app, find one real weakness in a lab, and write the fix with a test that proves it.',
    artifact: 'A threat model plus a finding, fix, and verification note.',
    outreach: 'Ask a security engineer which finding they would fix first in a startup with no budget.',
    tasks: [
      t('Vulnerability scanning and triage', 3, 0.6, 'Tooling and classification are automatable.', 'data'),
      t('Threat modeling', 2, 0.2, 'The adversary is imagined by a human.', 'judgment'),
      t('Secure code review', 2, 0.4, 'Patterns are findable; ownership is human.', 'judgment'),
      t('Exploitation and verification', 2, 0.3, 'Judgment under uncertainty.', 'judgment'),
      t('Incident response', 2, 0.15, 'Pressure needs a person.', 'trust')
    ]
  }
]
