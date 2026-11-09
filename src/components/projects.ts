// Portfolio content. Index i maps to prism Artifact_i in portfolio.glb. The
// camera passes the prisms in the order 0, 1, 3, 2, 4, 6, 5, so entries are
// placed to make that walk read About, Orcus, ZenAir, RushiGo, UMBC GIS,
// myBucks. Prisms 6 and 7 have no entry and stay unclickable.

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
    description: `Hi, I'm Tejas Tyagi, a CS senior at UMBC (AI concentration, minor in Entrepreneurship & Innovation, 3.8 GPA, graduating December 2026).

I build software that has to work on real machines: an OS-control agent with a deny-by-default safety gate, firmware and an app for a breathing device we've filed a patent on, and full-stack web platforms in FastAPI and React.

I co-founded ZenAir Tech, which won 3rd place at UMBC's Cangialosi Business Innovation Competition and reached the TEDCO expo finals. I also TA Calculus I and volunteered in UMBC's Future Sensing and Interaction Lab.

I run Arch Linux and spend too much time tuning it. If you're hiring for software, systems or AI agent work, I'd like to hear from you.`,
    image: '/Me.jpeg',
    role: 'Software Engineer · Agents, Systems & ML · UMBC',
    skills: [
      { category: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'C++', 'SQL'] },
      { category: 'Backend & Web', items: ['FastAPI', 'SQLAlchemy', 'Pydantic', 'React', 'Next.js', 'React Native'] },
      { category: 'AI & Agents', items: ['Tool calling', 'MCP', 'Gemini API', 'scikit-learn', 'Evaluation'] },
      { category: 'Data & Tools', items: ['PostgreSQL', 'Prisma', 'Docker', 'pytest', 'Git', 'Linux'] },
    ],
  },
  {
    title: 'Orcus',
    tagline: 'Multimodal OS Control Agent',
    description: `A local agent that turns voice, gesture and keyboard input into typed intents and runs them on the desktop, but only after a deny-by-default policy gate approves them. Every decision is audited.

Gesture input started as a separate project, Gest-Action, and is being merged in as Orcus's hand-gesture channel.`,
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
];
