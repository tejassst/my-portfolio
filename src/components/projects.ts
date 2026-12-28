// Portfolio content. Index i maps to prism Artifact_i in portfolio.glb. The
// camera passes the prisms in the order 0, 1, 3, 2, 4, 6, 7, 5, so entries are
// placed to make that walk read About, Orcus, ZenAir, RushiGo, UMBC GIS,
// CBT Knowledge Infusion, KG Embeddings, myBucks. The GLB has 8 prisms, so
// every one is now taken.

export type Project = {
  kind?: 'about' | 'project';
  title: string;
  description: string;
  image?: string;
  live?: string;
  code?: string;
  // Project-shard extras
  tagline?: string; // one-line subtitle under the title
  highlights?: string[]; // bulleted key points
  stack?: string[]; // tech tags
  // About-shard extras
  role?: string;
  skills?: { category: string; items: string[] }[];
  socials?: { label: string; href: string; icon: string }[];
};

// All project content lives here. Index i maps to prism Artifact_i.
// Every number below is backed by ~/Documents/Resume/evidence/EVIDENCE.md;
// don't add a metric that isn't measured there.
export const PROJECTS: Project[] = [
  {
    kind: 'about',
    title: 'About Me',
    description: `Hi, I'm Tejas Tyagi. I graduated from UMBC in December 2026 with a B.S. in Computer Science (AI concentration, minor in Entrepreneurship & Innovation), Magna Cum Laude with a 3.8 GPA.

I build software that has to work on real machines: an OS-control agent with a deny-by-default safety gate, firmware and an app for a breathing device we've filed a patent on, and full-stack web platforms in FastAPI and React. On the research side, I fine-tuned a 421M-parameter classifier that beat the LLM that labeled its training data.

I co-founded ZenAir Tech, which won 3rd place at UMBC's Cangialosi Business Innovation Competition and reached the TEDCO expo finals. I also TA'd Calculus I for over two years and volunteered in UMBC's Future Sensing and Interaction Lab.

I run Arch Linux and spend too much time tuning it. If you're hiring for software, systems or AI agent work, I'd like to hear from you.`,
    image: '/Me.jpeg',
    role: 'Software Engineer · Agents, Systems & ML · UMBC',
    skills: [
      { category: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'C++', 'SQL'] },
      { category: 'Backend & Web', items: ['FastAPI', 'SQLAlchemy', 'Pydantic', 'React', 'Next.js', 'React Native'] },
      { category: 'AI & Agents', items: ['Tool calling', 'MCP', 'Gemini API', 'PyTorch', 'scikit-learn', 'Knowledge graphs', 'Evaluation'] },
      { category: 'Data & Tools', items: ['PostgreSQL', 'Prisma', 'Docker', 'pytest', 'Git', 'Linux'] },
    ],
  },
  {
    title: 'Orcus',
    tagline: 'Multimodal OS Control Agent',
    description: `A local agent that turns voice, gesture and keyboard input into typed intents and runs them on the desktop, but only after a deny-by-default policy gate approves them. Every decision is audited.

Gesture input started as a separate project, Gest-Action, and is being merged in as Orcus's hand-gesture channel. Its tool and memory layer comes next from Jarvis, my local voice agent: wake word, Whisper speech-to-text and Piper TTS around a streaming tool-calling loop over 22 JSON-schema tools, with an MCP client, semantic memory and voice barge-in.`,
    highlights: [
      'Three decision engines (deterministic rules, the LAYA classifier, Gemini) with graceful fallback between them.',
      'A 5-check policy gate (registry, schema, confidence, platform, confirmation) rejected 58 of 58 adversarial test intents.',
      'Rules run before any model call: they answered 62% of 153 generated test commands at 92.6% precision, in under 30 µs at p95.',
      'Gesture channel: MediaPipe hand landmarks feed a KNN classifier for 9 gestures, at 99.5% 5-fold CV accuracy on 2,121 samples (frame-level split) and 2.93 ms p95 inference. A gesture fires only once held steady.',
      'Covered by 89 automated tests, including a Linux adapter suite.',
    ],
    stack: ['Python', 'Pydantic', 'Gemini', 'LAYA', 'faster-whisper', 'MediaPipe', 'Hyprland'],
    image: '/orcus.webp',
  },
  {
    title: 'RushiGo',
    tagline: 'AI Deadline Tracker',
    description: `A full-stack platform that reads course syllabi with Gemini, turns them into deadlines, syncs them to Google Calendar and sends email reminders.`,
    highlights: [
      '40 REST endpoints across 5 FastAPI routers: auth, deadlines, teams, calendar sync and notifications, on NeonDB PostgreSQL.',
      'Gemini 2.5 Flash prompts extract title, description, course, date and priority as JSON; malformed records are validated and dropped before scheduling.',
      'Integrates Google Calendar and Gmail to sync deadlines and send reminders.',
      'Background notification scheduler runs an asyncio loop on a dedicated daemon thread.',
    ],
    stack: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Gemini', 'Google APIs'],
    image: '/rushigo.webp',
    code: 'https://github.com/tejassst/RushiGo',
  },
  {
    title: 'ZenAir',
    tagline: 'Smart Breathing Device · Provisional Patent Filed',
    description: `A handheld breathing device that helps people manage stress and replace habits like smoking with guided breathing and haptic feedback. I'm a co-founder and co-inventor, and I built its three connected layers: firmware, mobile app and backend.

ZenAir won 3rd place ($1,000) at UMBC's Cangialosi Business Innovation Competition and reached the finals of the TEDCO expo.`,
    highlights: [
      'ESP32 firmware reads a pressure sensor (HX710B) to detect inhales and a MAX30102 for pulse, and streams over a BLE GATT service.',
      'React Native (Expo) app pairs over BLE, with Firebase auth and animated Rive breathing guides.',
      'FastAPI + PostgreSQL backend stores sessions and powers recommendations.',
      'Stress model on the WESAD dataset: 79.0% accuracy and 0.77 macro F1 under leave-one-subject-out evaluation, against a 63.6% majority baseline.',
    ],
    stack: ['ESP32 / C++', 'BLE', 'React Native', 'Expo', 'FastAPI', 'PostgreSQL', 'scikit-learn'],
    image: '/zenair.webp',
  },
  {
    title: 'UMBC Facilities GIS',
    tagline: 'Capstone for UMBC Facilities Management · Team of 4 · In Progress',
    description: `A web GIS platform that replaces a static PDF with an interactive ArcGIS map of 133 stormwater facilities, so inspectors can file inspections straight from the map.`,
    highlights: [
      'Inspection filing prefills a 361-field checklist from the selected facility and draws the answers onto the official form as a flat PDF with pdf-lib.',
      'FastAPI endpoints with SQLAlchemy and PostgreSQL for accounts, login and reports, with Argon2 password hashing.',
      'Authored the system architecture design and co-authored the SRS, tracing 44 requirements to components and verification methods.',
    ],
    stack: ['React', 'TypeScript', 'ArcGIS', 'FastAPI', 'PostgreSQL', 'pdf-lib'],
    code: 'https://github.com/Tyrone21UMBC/447-SWE-GIS-Project',
  },
  {
    title: 'myBucks',
    tagline: 'Personal Finance Platform with Grounded AI Insights',
    description: `A Next.js and PostgreSQL finance app built on Plaid, designed so bank secrets never leave the server and the AI can only explain numbers it was given.`,
    highlights: [
      'Plaid access tokens are sealed with AES-256-GCM envelope encryption; all money math runs in integer cents.',
      '4 Plaid API routes (link token, exchange, sync, webhook) over a 6-model Prisma schema.',
      'Gemini output is constrained by a 7-field Zod schema and a transaction-ID allow-list, so any insight citing an unknown transaction is discarded.',
    ],
    stack: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL', 'Plaid', 'Gemini', 'Zod'],
    code: 'https://github.com/tejassst/my-bucks',
  },
  {
    title: 'CBT Knowledge Infusion',
    tagline: 'Neurosymbolic AI Research · Knowledge Graph + 421M-Parameter Classifier',
    description: `Can a small model that's told what a therapist knows beat a large language model at reading someone's thinking traps? I wrote cognitive behavioral therapy into a hand-built knowledge graph and infused it into LAYA, a 421M-parameter yes/no classifier, to predict a patient's cognitive distortions and core beliefs on CBT-Bench.

CBT-Bench has no training split, so Claude Sonnet labeled 14,543 public posts against the same graph and LAYA learned from those labels. The student ended up outscoring its teacher.`,
    highlights: [
      'A 315-node, 332-link graph: 10 distortions, 3 primary and 19 fine-grained core beliefs, 9 PHQ-9 symptoms and 274 cue phrases. Each label\'s question carries its definition, look-alike labels, cues and retrieved evidence.',
      'Retrieval from 3 signals: exact cue phrases, MiniLM sentence similarity and a 1-hop walk to easily confused labels.',
      'Fine-tuned LAYA beat Sonnet, its own labeler, by 6.8 to 9.2 weighted F1 on fine-grained beliefs (paired bootstrap, p < 0.001), and scored 49.2 on distortions against 45.3 for the best published LLM.',
      'Reported the negative result too: graph text gave no significant gain over fine-tuning alone (all p > 0.05), and the best published LLM on distortions sits inside the confidence interval of answering yes to every label.',
      'Platt scaling cut calibration error (ECE) from 0.30 to 0.02–0.04. Thresholds were tuned on 20 seed items per task, never on test.',
    ],
    stack: ['PyTorch', 'LAYA', 'NetworkX', 'MiniLM', 'Claude Sonnet', 'Slurm'],
    code: 'https://github.com/tejassst/mental-health-laya',
  },
  {
    title: 'KG Embeddings & KGQA',
    tagline: 'Link Prediction and Question Answering · Neurosymbolic AI Coursework',
    description: `Two sides of one question: how well can a model reason over a knowledge graph? I trained three embedding models to predict missing facts in Freebase, then used the best one to answer plain-English questions over Wikidata.

Everything ran on a CPU-only laptop, so the report is as much about training budgets as about models.`,
    highlights: [
      'Trained TransE, RotatE and RESCAL on FB15k-237 (14,505 entities, 237 relations) with PyKEEN. RotatE led with filtered MRR 0.312 and Hits@10 0.502.',
      'Showed the ranking depends on budget: at 15 epochs RotatE reached only 0.152 MRR, far behind TransE, before overtaking it at 40.',
      'Built an RDFLib knowledge graph and a KGQA pipeline (entity linking, a TF-IDF relation classifier, RotatE ranking) over SimpleQuestionsWikidata: 91.3% end-to-end on 5,622 test questions, 79.7% under strict matching.',
      'Traced the errors: given the gold entity and relation, the ranker gets 98.9% right, so nearly all of the gap comes from understanding the question, not from the graph.',
    ],
    stack: ['Python', 'PyKEEN', 'PyTorch', 'RDFLib', 'scikit-learn', 'Wikidata'],
  },
];
