import tmLogo from "../assets/images/tmlogo.png";
import pcsbLogo from "../assets/images/pcsb.png";
import pictLogo from "../assets/images/pictLogo.png";

/**
 * Single source of truth for every word and number on the site.
 * Edit here — no copy lives inside components.
 */

export const person = {
  name: "Yash Rajput",
  monogram: "YR",
  role: "AI / Full Stack Engineer",
  location: "Pune, India",
  email: "yashrajputishu@gmail.com",
  phone: "+91-7374094640",
  resume:
    "https://drive.google.com/file/d/1vsXyjQqvtpU114LRHqj8ZrGRFNZO7URh/view",
  resumeDownload:
    "https://drive.google.com/uc?export=download&id=1vsXyjQqvtpU114LRHqj8ZrGRFNZO7URh",
  available: true
};

export const socials = [
  {
    label: "GitHub",
    handle: "the-yash-rajput",
    url: "https://github.com/the-yash-rajput"
  },
  {
    label: "LinkedIn",
    handle: "the-yash-rajput",
    url: "https://www.linkedin.com/in/the-yash-rajput/"
  },
  {
    label: "Medium",
    handle: "@yashrajputishu",
    url: "https://medium.com/@yashrajputishu"
  },
  {label: "Email", handle: person.email, url: `mailto:${person.email}`}
];

export const hero = {
  eyebrow: `${person.role} · ${person.location}`,
  /** The maze agent stands in for the letter in brackets (src/components/AgentErrands.astro). */
  headline: ["I design systems", "that surv[i]ve production."],
  lede: "Senior engineer at Turtlemint. Four years of designing systems that hold — event-driven microservices, a reconciliation engine, browser automation, and now the agent platform other teams build on.",
  status: "Open to AI engineering roles"
};

/** Hero signature: an Agent Crafter run replayed on load.
 *  Mirrors the real product — llm / functional / communication nodes, a python
 *  router node that writes the routing key, and conditional edges off it.
 *  Node coordinates are on a 0–100 grid; the canvas maps them to pixels. */
export const agentGraph = {
  /* The panel is framed as the product it is: platform / agent / state, the
     way a builder names a saved workflow. */
  product: "Agent Crafter",
  agent: "event router agent",
  state: "run trace",
  caption:
    "Agent Crafter — like n8n for AI agents, built in-house at Turtlemint. Any service starts a run over the API; product teams wire up what happens next on a canvas like this one.",
  aria: "An Agent Crafter workflow graph: an inbound event is normalised, classified and extracted, then routed to either retrieval or an API enrichment, then decided on and published.",
  legend: [
    {kind: "llm", label: "llm"},
    {kind: "fn", label: "functional"},
    {kind: "comm", label: "communication"}
  ],
  nodes: [
    {id: "event", label: "normalise", kind: "python", x: 0, y: 50},
    {id: "classify", label: "classify", kind: "llm_agent", x: 17, y: 50},
    {id: "extract", label: "extract", kind: "llm_agent", x: 34, y: 50},
    {id: "router", label: "router", kind: "python", shape: "diamond", x: 51, y: 50},
    {id: "retrieve", label: "retrieve", kind: "rag", x: 68, y: 16},
    {id: "enrich", label: "enrich", kind: "api_call", x: 68, y: 84},
    {id: "decide", label: "decide", kind: "python", x: 85, y: 50},
    {id: "publish", label: "publish", kind: "kafka", x: 100, y: 50}
  ],
  edges: [
    ["event", "classify"],
    ["classify", "extract"],
    ["extract", "router"],
    ["router", "retrieve"],
    ["router", "enrich"],
    ["retrieve", "decide"],
    ["enrich", "decide"],
    ["decide", "publish"]
  ],
  /** The run the canvas replays, in order. */
  trace: [
    {node: "event", log: "inbound event · api · payload accepted"},
    {node: "classify", log: "event type resolved · confidence 0.94"},
    {node: "extract", log: "9 / 9 fields resolved"},
    {node: "router", log: "python_expression → retrieve"},
    {node: "retrieve", log: "top-k 6 · grounded + sources"},
    {node: "decide", log: "state gate passed"},
    {node: "publish", log: "kafka · run complete · 1.8s"}
  ]
};

/* `say` is what the ball says when it lands there (src/components/AgentErrands.astro).
   Without one it keeps quiet. */

/** What I'm building now — the section that answers "can you do AI work?" */
export const focus = {
  eyebrow: "current work",
  title: "What I'm building",
  lede: "What I've spent the last year on, all of it running against real traffic rather than a notebook.",
  say: "Short on time? Read this part.",
  cards: [
    {
      title: "Agent Crafter",
      body: "A platform where product teams compose AI agents through a UI instead of a ticket. Workflow agents as explicit graphs — LLM, Python, API, RAG and queue nodes wired with conditional edges — with extensible adapters, replayable state, and a debug loop that tells you which node lied.",
      stack: ["LangGraph", "LangChain", "Python", "FastAPI"],
      say: "My maze is a toy. This is the real thing."
    },
    {
      title: "Browser agents",
      body: "An in-house browser-automation framework in the lineage of Browser Use and Computer Use: DOM-level interaction, context-aware navigation and real-time action tracing, driving natural-language tasks across multi-session flows — on infrastructure built for concurrent runs per user.",
      stack: ["Playwright", "Vision LLMs", "Java", "Python"],
      say: "It clicks through websites so you don't have to."
    },
    {
      title: "Document & vision extraction",
      body: "Multimodal classification of screenshots and insurance documents, then structured field extraction against a strict schema. Confidence gates decide what a human still has to see.",
      stack: ["Vision LLMs", "OCR", "Pydantic", "Structured output"],
      say: "It reads the papers. People check the doubtful ones."
    },
    {
      title: "Retrieval that stays honest",
      body: "Chunking, embedding and hybrid search over internal corpora, tuned for recall on the questions people actually ask instead of the ones that demo well.",
      stack: ["Vector search", "Elasticsearch", "Redis", "Hybrid rerank"],
      say: "It looks things up before it answers."
    },
    {
      title: "The boring half",
      body: "The part that decides whether an agent ships: queue-backed workers, idempotent retries, token and latency budgets, prompt versioning, and traces you can read at 3am.",
      stack: ["Kafka", "RabbitMQ", "Kubernetes", "Observability"],
      say: "Not pretty, but nothing ships without it."
    }
  ]
};

/** The maze in the Agent Crafter card (src/components/AgentGame.astro). */
export const agentGame = {
  aria: "Maze. Each button is a wall you can switch on or off",
  hint: "This agent starts out knowing nothing about its maze. Tap a cell to add or remove a wall and watch it find a new way.",
  learning: "learning",
  solved: "shortest path found",
  away: "empty",
  added: "Wall added. It has to find that out for itself.",
  removed: "Wall removed. It will get curious about the gap.",
  blocked: "Can't change that one. The agent needs a free cell and a way to the goal."
};

/** What the agent says and does outside its maze (src/components/AgentErrands.astro). */
export const agentErrands = {
  label: "Send the agent on an errand, or pick it up and throw it.",
  // to: the section it runs to. say: what it says when it gets there
  links: [
    {label: "Show me a result", to: "impact", say: "This much, every year."},
    {
      label: "Find the open source work",
      to: "open-source",
      say: "Here. These all got merged."
    },
    {
      label: "How do I reach Yash?",
      to: "contact",
      say: "Press this. I'm not allowed to."
    }
  ],
  lights: {off: "Turn the lights off", on: "Turn the lights on"},
  says: {
    ask: "Drag me onto the game board.",
    alone: "OK, I'll hop on myself.",
    going: "On it.",
    night: "Better for the eyes.",
    day: "Good morning.",
    held: "Hey.",
    thrown: "Wheee",
    ouch: "Ow."
  }
};

/** Impact ledger — value, what it was, where. */
export const impact = {
  eyebrow: "measured outcomes",
  title: "Things that moved a number",
  say: "The short version, in numbers.",
  rows: [
    {
      value: "₹1 Cr",
      unit: "saved / year",
      what: "Migrated RPA automation to Java + Playwright, cutting licensing and infra spend",
      where: "Turtlemint",
      say: "That's ten million rupees, every year."
    },
    {
      value: "66%",
      unit: "storage cut",
      what: "Attachment redaction pipeline for Zendesk — $28K+ saved annually, growing year over year",
      where: "Turtlemint",
      say: "Old support files stopped piling up."
    },
    {
      value: "4×",
      unit: "ICPC regionalist",
      what: "Best rank 82 across Amritapuri, Asia Gwalior-Pune and Kanpur-Mathura",
      where: "ACM-ICPC",
      say: "Getting in once is hard. This was four times."
    },
    {
      value: "2003",
      unit: "peak rating",
      what: "CodeChef 5★ and Codeforces Specialist — the reflex behind everything above",
      where: "Competitive programming",
      say: "This is where the fast thinking comes from."
    }
  ]
};

// A job is one org; a promotion is another entry in its roles, newest first.
const jobs = [
  {
    org: "Turtlemint",
    logo: tmLogo,
    period: "Dec 2022 — Present",
    roles: [
      {
        role: "Senior Software Engineer",
        say: "The current job. Agents like me come from here.",
        period: "Apr 2025 — Present",
        summary:
          "Building the AI layer the rest of the company builds on — an agent platform and an in-house browser-automation framework, both running against production traffic.",
        bullets: [
          "Building Agent Crafter — a platform where product teams compose and deploy AI agents through a UI, powered by LangGraph with extensible adapters.",
          "Led an in-house AI browser-automation framework, inspired by Browser Use and Anthropic's Computer Use: DOM-level interaction, context-aware navigation and real-time action tracing.",
          "Designed its infrastructure for concurrent multi-tasking per user — a Java controller service, a Python agent service orchestrating the browser, and a front-end.",
          "Own the production half: queue-backed workers, idempotent retries, token and latency budgets, prompt versioning, evals and traces you can read at 3am."
        ]
      },
      {
        role: "Software Engineer",
        say: "Old robots out, new ones in.",
        period: "Jul 2023 — Mar 2025",
        summary:
          "Full-stack across backend, frontend and DevOps — 10+ services shipped, plus the staging, Kubernetes manifests and pipelines under them.",
        bullets: [
          "Led the RPA migration to Java + Playwright, cutting infra and UI Path licensing — ₹1 Cr+ saved a year.",
          "Shipped Zendesk attachment redaction, cutting storage from 3TB to under 1TB and $28K+ annually.",
          "Built the Recon Management Service for fast, accurate reconciliation across CSV/XLSX files and database adaptors.",
          "Contributed to TM-contest, Auth Service, API Gateway rules and filters, Sales-CRM backend and payment integrations."
        ]
      },
      {
        role: "Tech Intern",
        say: "The internship that became a job.",
        period: "Dec 2022 — Jul 2023",
        summary:
          "Internal platforms — onboarding, product management and integrations — converted to full-time off the back of it.",
        bullets: [
          "Designed and shipped Onboard-Upgrade: onboarding plus a training framework giving new joiners and managers real-time progress.",
          "Implemented Google authentication in Auth Service for internal teams.",
          "Built frontend and backend features across the product management and Integration platforms."
        ]
      }
    ]
  },
  {
    org: "iMocha",
    logo: null,
    period: "Oct 2021 — Jul 2023 · part-time",
    roles: [
      {
        role: "Problem Curator",
        say: "Was your coding test hard? Sorry.",
        summary: "External contributor writing the algorithmic problems companies screen candidates with.",
        bullets: [
          "Created data-structure and algorithm problems end to end — statement, constraints, reference solution.",
          "Generated test cases and tuned them so brute force fails and the intended complexity passes."
        ]
      }
    ]
  },
  {
    org: "PICT CSI Student Branch",
    logo: pcsbLogo,
    period: "Jul 2021 — Mar 2023",
    roles: [
      {
        role: "Chief Technical Secretary",
        say: "Events and mentoring, before graduating.",
        summary:
          "Ran the technical arm of the student board — events, mentoring, and a team that had to ship on a deadline it didn't set.",
        bullets: [
          "Technical Head for A.Y. 2021-22; organised and moderated Reverse Coding and CodeStrike under Xenia.",
          "Delivered DSA sessions for juniors, with PICT Algorithms Club and ACM Student Chapter.",
          "Led a cross-functional technical team across multiple stakeholders and tight deadlines."
        ]
      }
    ]
  },
  {
    org: "Kode IT Solutions",
    logo: null,
    period: "Aug 2021 — Sep 2021",
    roles: [
      {
        role: "Technical Intern",
        say: "The first job. It started with React.",
        summary: "First engineering job — shipping React components into a live product.",
        bullets: ["Built new components and extended an existing product using ReactJS, TypeScript and REST APIs."]
      }
    ]
  }
];

export const experience = {
  // ponytail: derived so it can't go stale; bump the date if the first job changes
  eyebrow: `${Math.floor(
    (Date.now() - Date.parse("2022-12-01")) / 3.15576e10
  )}+ yrs · Learned by building, not watching`,
  title: "Where I've worked",
  say: "Newest job first. Follow the road.",
  jobs
};

/** AI first — it's what the reader came for. */
export const stack = {
  eyebrow: "tools I reach for",
  title: "Stack",
  say: "The tools, with the AI ones first.",
  groups: [
    {
      name: "AI & ML",
      say: "My side of the family.",
      items: [
        "LangGraph",
        "LangChain",
        "RAG",
        "Vision LLMs",
        "Prompt engineering",
        "Vector search",
        "Structured output",
        "Evals"
      ]
    },
    {
      name: "Backend",
      say: "The part behind the curtain.",
      items: [
        "Java",
        "Spring Boot",
        "Python",
        "FastAPI",
        "Node.js",
        "TypeScript",
        "GraphQL",
        "C++"
      ]
    },
    {
      name: "Data & messaging",
      say: "Some carry messages, some remember.",
      items: [
        "Kafka",
        "RabbitMQ",
        "Redis",
        "PostgreSQL",
        "MongoDB",
        "Elasticsearch"
      ]
    },
    {
      name: "Platform",
      say: "From a laptop to the real world.",
      items: [
        "AWS",
        "Kubernetes",
        "Docker",
        "Jenkins",
        "GitHub Actions",
        "Kibana",
        "Playwright"
      ]
    }
  ]
};

export const openSource = {
  eyebrow: "browser-use insider",
  title: "Open source",
  say: "Found a bug, fixed it, sent it back.",
  says: {
    "TheAlgorithms/Java": "Yash added the maths for colliding balls. Ouch.",
    "unclecode/crawl4ai": "Yash fixed how it cleans up after itself.",
    "arjavdongaonkar/easy-containers": "Docker, without the long commands.",
    repo: "Yash's code is in this one now.", // any other
    npm: "One command and it's installed."
  },
  lede: "Most of my open-source work starts in an issue tracker: a bug someone hit, a feature that was missing, a gap in the docs. I reproduce it, fix it upstream, and stay with the PR until it merges. My work on browser-use got me invited in as an insider.",
  // Not shown: a whole repo ("owner/name") or one PR (its URL).
  hide: [
    "variantlabs-io/intern-bootcamp", // internship assignments, not open source
    "https://github.com/unclecode/crawl4ai/pull/2641", // superseded by #2644
    "https://github.com/unclecode/crawl4ai/issues/2642" // duplicate of #2643
  ],
  // Live status and new PRs come from GitHub at build (src/data/prs.js). Entries
  // here set the wording, add linked issues, and are the fallback when offline.
  prs: [
    {
      title: "Drain pending recycle cleanup when a session is killed",
      repo: "unclecode/crawl4ai",
      number: "2644",
      url: "https://github.com/unclecode/crawl4ai/pull/2644",
      status: "merged",
      issues: [{number: "2643", url: "https://github.com/unclecode/crawl4ai/issues/2643"}]
    },
    {
      title: "Close expired sessions before get_page() reuses them",
      repo: "unclecode/crawl4ai",
      number: "2662",
      url: "https://github.com/unclecode/crawl4ai/pull/2662",
      status: "merged",
      issues: [{number: "2661", url: "https://github.com/unclecode/crawl4ai/issues/2661"}]
    },
    {
      title: "Enforce tenant/database scope for collection access",
      repo: "chroma-core/chroma",
      number: "8055",
      url: "https://github.com/chroma-core/chroma/pull/8055",
      status: "open",
      issues: [
        {number: "7588", url: "https://github.com/chroma-core/chroma/issues/7588"},
        {number: "7909", url: "https://github.com/chroma-core/chroma/issues/7909"},
        {number: "7966", url: "https://github.com/chroma-core/chroma/issues/7966"}
      ]
    },
    {
      title: "Keep the prompt's interpolation type when push() gets none",
      repo: "confident-ai/deepeval",
      number: "4035",
      url: "https://github.com/confident-ai/deepeval/pull/4035",
      status: "open",
      issues: [{number: "4034", url: "https://github.com/confident-ai/deepeval/issues/4034"}]
    },
    {
      title: "mac-approve: report a slow sheet search as timeout, not accessibility-required",
      repo: "browser-use/browser-harness",
      number: "1106",
      url: "https://github.com/browser-use/browser-harness/pull/1106",
      status: "open",
      issues: [{number: "1098", url: "https://github.com/browser-use/browser-harness/issues/1098#issuecomment-7479562545"}]
    },
    {
      title: "Document NVIDIA NIM setup via ChatOpenAI(base_url=...)",
      repo: "browser-use/browser-use",
      number: "6640",
      url: "https://github.com/browser-use/browser-use/pull/6640",
      status: "open",
      issues: [{number: "6607", url: "https://github.com/browser-use/browser-use/issues/6607#issuecomment-7479385603"}]
    },
    {
      title: "Sign requests with Web Bot Auth so sites can verify the crawler",
      repo: "unclecode/crawl4ai",
      number: "2616",
      url: "https://github.com/unclecode/crawl4ai/issues/2616",
      status: "discussion"
    },
    {
      title: "Enhance Easy Containers CLI functionality",
      repo: "arjavdongaonkar/easy-containers",
      number: "7",
      url: "https://github.com/arjavdongaonkar/easy-containers/pull/7",
      status: "open"
    },
    {
      title: "Add PiApproximation algorithm",
      repo: "TheAlgorithms/Java",
      number: "6602",
      url: "https://github.com/TheAlgorithms/Java/pull/6602",
      status: "merged"
    },
    {
      title: "Add CountBitsFlip algorithm",
      repo: "TheAlgorithms/Java",
      number: "6603",
      url: "https://github.com/TheAlgorithms/Java/pull/6603",
      status: "merged"
    },
    {
      title: "Add ground-to-ground projectile motion",
      repo: "TheAlgorithms/Java",
      number: "6714",
      url: "https://github.com/TheAlgorithms/Java/pull/6714",
      status: "merged"
    },
    {
      title: "Add SimplePendulumRK4 algorithm",
      repo: "TheAlgorithms/Java",
      number: "6800",
      url: "https://github.com/TheAlgorithms/Java/pull/6800",
      status: "merged"
    },
    {
      title: "Add DampedOscillator",
      repo: "TheAlgorithms/Java",
      number: "6801",
      url: "https://github.com/TheAlgorithms/Java/pull/6801",
      status: "merged"
    },
    {
      title: "Add ElasticCollision2D",
      repo: "TheAlgorithms/Java",
      number: "6802",
      url: "https://github.com/TheAlgorithms/Java/pull/6802",
      status: "merged"
    },
    {
      title: "Topological sort with DAG validation and cycle detection",
      repo: "TheAlgorithms/Java",
      number: "6568",
      url: "https://github.com/TheAlgorithms/Java/pull/6568",
      status: "closed"
    }
  ]
};

export const writing = {
  eyebrow: "medium",
  title: "Writing",
  say: "Things Yash had to understand properly.",
  // by title. Any other post says how long a read it is
  says: {
    "You Don’t Write Machine Code. Soon You Won’t Write Code.": "Good news: it says engineers stay.",
    "How NPCI Uses AI & FRM Systems to Catch Fraudsters in Under 30 Seconds": "The 30 second chase behind every UPI payment.",
    "Automate the Web: Browser Use": "How to hand your browser to an AI.",
    "Media.net Interview Experience": "Every round, question by question."
  },
  lede: "Notes on systems I've had to understand properly.",
  feedUrl: "/blogs.json",
  profileUrl: "https://medium.com/@yashrajputishu"
};

export const achievements = {
  eyebrow: "competitive programming",
  title: "Awards",
  say: "Mostly puzzles, against the clock.",
  cards: [
    {
      title: "4× ACM-ICPC Regionalist",
      say: "Three people, one keyboard, no internet.",
      datum: "82",
      unit: "best rank",
      body: "Across the Amritapuri, Asia Gwalior-Pune and Kanpur-Mathura regionals.",
      link: {
        label: "ICPC profile",
        url: "https://icpc.global/ICPCID/9FSU20XQS6JS"
      }
    },
    {
      title: "CodeChef 5★",
      say: "Five stars start at 2000 there.",
      datum: "2003",
      unit: "peak rating",
      body: "Five stars, held across years of contests.",
      link: {
        label: "CodeChef profile",
        url: "https://www.codechef.com/users/far_from_noob"
      }
    },
    {
      title: "Codeforces Specialist",
      say: "Specialist starts at 1400 there.",
      datum: "1438",
      unit: "peak rating",
      body: "Specialist, built over years of consistent contests.",
      link: {
        label: "Codeforces profile",
        url: "https://codeforces.com/profile/Try_Fail_Learn_Repeat"
      }
    },
    {
      title: "Google Kick Start 2022",
      say: "Google's coding contest, open worldwide.",
      datum: "349",
      unit: "global rank",
      body: "Round D, out of a global field.",
      link: null
    },
    {
      title: "Turtlemint Hackathon 3.0",
      say: "Two days to build it. First place.",
      datum: "1st",
      unit: "place",
      body: "Built and demoed in 48 hours.",
      link: null
    },
    {
      title: "JEE — top 2%",
      say: "Ahead of 98 in every 100 people who took it.",
      datum: "98.95",
      unit: "percentile",
      body: "Among 900,000+ candidates.",
      link: null
    }
  ]
};

export const education = {
  eyebrow: "2019 — 2023",
  title: "Education",
  say: "Four years of computer science.",
  schools: [
    {
      name: "SCTR's Pune Institute of Computer Technology",
      logo: pictLogo,
      degree: "B.E. Computer Science",
      period: "Aug 2019 — May 2023"
    }
  ]
};

export const contact = {
  eyebrow: "inbox is open",
  title: "Let's build something that runs.",
  lede: "Hiring for an AI engineering team, or want to argue about agent architecture? Either works.",
  say: "Say hello. I would, but I have no hands.",
  bye: "That's everything. Thanks for coming along." // at the footer
};

/** Floating button (src/components/ResumeChat.astro). `prompt` gets the live /llms.txt URL. */
export const resumeChat = {
  label: "Chat with my resume",
  hint: "Opens a new chat that already knows where to find my profile.",
  assistants: [
    {name: "ChatGPT", url: "https://chatgpt.com/?hints=search&q="},
    {name: "Claude", url: "https://claude.ai/new?q="}
  ],
  prompt: url =>
    `Read ${url}, the profile of ${person.name} (${person.role}). Give me a short summary, then answer my questions about their work using only what is there. Link sources where you can, and say so if something isn't covered.`
};

/** Nav — id must match a rendered <Section id>. */
export const navItems = [
  {id: "focus", label: "Work"},
  {id: "impact", label: "Impact"},
  {id: "experience", label: "Experience"},
  {id: "stack", label: "Stack"},
  {id: "open-source", label: "Open source"},
  {id: "writing", label: "Writing"},
  {id: "awards", label: "Awards"},
  {id: "contact", label: "Contact"}
];
