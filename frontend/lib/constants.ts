export const PERSONAL = {
  name: "Muhammad Rana Areeb Sajid",
  shortName: "Areeb Sajid",
  firstName: "Areeb",
  title: "AI/ML Engineer · Generative & Agentic AI",
  tagline:
    "I build Python applications that use LLMs to retrieve evidence, answer questions with citations, and automate workflows through validated tool calling.",
  location: "Sialkot, Pakistan",
  locationTag: "Open to remote roles globally",
  email: "areeb.sajid1@gmail.com",
  phone: "+92 302 8673727",
  linkedin: "https://linkedin.com/in/muhammad-rana-areeb-sajid",
  github: "https://github.com/Areeb412",
  bookingLink: "https://api.leadconnectorhq.com/widget/bookings/areeb-sajid-ai-discovery",
  resume: "/resume.pdf",
} as const;

export const ROLE_PILLARS = [
  "Agentic RAG",
  "LangGraph · Tool Calling",
  "FastAPI · Docker",
  "Local & Cloud AI",
];

export const STATS = [
  { label: "Years applied AI", value: "3+" },
  { label: "Selected systems", value: "15+" },
  { label: "Degree honor", value: "Gold Medal" },
];

// === BENTO: Core Strengths ===
export interface BentoPillar {
  id: string;
  title: string;
  caption: string;
  icon: string;
  span: "wide" | "tall" | "square";
  glyph?: string;
  meta: string;
}

export const BENTO_PILLARS: BentoPillar[] = [
  {
    id: "rag",
    title: "Evidence-Grounded RAG",
    caption:
      "Hybrid semantic + keyword retrieval over Pinecone, pgvector, FAISS, and ChromaDB — with query rewriting, evidence checks, and source citations.",
    icon: "Database",
    span: "wide",
    glyph: "01",
    meta: "Hybrid Search · RRF · Citations",
  },
  {
    id: "agents",
    title: "Tool-Calling Agents",
    caption:
      "Multi-step LangGraph agents with input/output guardrails, code-enforced routing, and human review queues for sensitive requests.",
    icon: "Workflow",
    span: "square",
    glyph: "02",
    meta: "Plan · Validate · Act",
  },
  {
    id: "langgraph",
    title: "LangGraph · MCP",
    caption:
      "Stateful agent workflows, corrective retrieval loops, and bounded tool execution integrated with internal APIs and SaaS platforms.",
    icon: "Network",
    span: "square",
    glyph: "03",
    meta: "Graphs · State · Guardrails",
  },
  {
    id: "fastapi",
    title: "FastAPI & Persistence",
    caption:
      "Containerized FastAPI services with SSE streaming, Pydantic schemas, JWT/RBAC auth, PostgreSQL memory, and GitHub Actions CI/CD.",
    icon: "Server",
    span: "square",
    glyph: "04",
    meta: "FastAPI · Docker · PostgreSQL",
  },
  {
    id: "vision",
    title: "Computer Vision & OCR",
    caption:
      "YOLOv8 object detection and CNN classifiers for real-time manufacturing QC, plus EasyOCR + LLM pipelines for noisy handwritten docs.",
    icon: "ScanEye",
    span: "square",
    glyph: "05",
    meta: "YOLOv8 · CNNs · EasyOCR",
  },
  {
    id: "local-ai",
    title: "Local & Cloud Deployment",
    caption:
      "Portable inference across local Ollama models and AWS (Bedrock, S3, ECR, EC2), plus n8n workflow automation.",
    icon: "Zap",
    span: "wide",
    glyph: "06",
    meta: "Ollama · Docker · AWS · n8n",
  },
];

export type SkillCategory =
  | "Generative AI"
  | "Agents & Orchestration"
  | "Retrieval & Data"
  | "Machine Learning"
  | "APIs & Deployment"
  | "Application Integration";

export interface SkillGroup {
  category: SkillCategory;
  icon: string;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "Generative AI",
    icon: "Brain",
    items: [
      "Python",
      "LangChain",
      "LangGraph",
      "RAG",
      "Prompt Engineering",
      "Function Calling",
      "MCP",
      "OpenAI",
      "Ollama",
    ],
  },
  {
    category: "Agents & Orchestration",
    icon: "Workflow",
    items: [
      "LangGraph",
      "CrewAI",
      "Multi-Agent Systems",
      "HITL Review Queues",
      "Input/Output Guardrails",
      "n8n",
    ],
  },
  {
    category: "Retrieval & Data",
    icon: "Database",
    items: [
      "Pinecone",
      "FAISS",
      "ChromaDB",
      "PostgreSQL",
      "pgvector",
      "Supabase",
      "Weaviate",
      "Hybrid Search",
    ],
  },
  {
    category: "Machine Learning",
    icon: "ScanEye",
    items: [
      "PyTorch",
      "TensorFlow",
      "Hugging Face Transformers",
      "QLoRA",
      "YOLOv8",
      "OpenCV",
      "Scikit-learn",
    ],
  },
  {
    category: "APIs & Deployment",
    icon: "Server",
    items: [
      "FastAPI",
      ".NET 10",
      "EF Core 10",
      "Flask",
      "REST APIs",
      "Docker",
      "Nginx",
      "Playwright",
      "Git",
      "GitHub Actions",
      "AWS (Bedrock, S3, ECR, EC2)",
    ],
  },
  {
    category: "Application Integration",
    icon: "Layers",
    items: [
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Tailwind CSS",
      "JWT Verification",
      "RBAC",
    ],
  },
];

export type ProjectStatus = "completed" | "ongoing" | "experimental";

export interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  tagline: string;
  description: string;
  stack: string[];
  href?: string;
  featured?: boolean;
  category?: string;
  outcome?: string;
  accent?: "crimson" | "amber" | "sage";
}

export const PROJECTS: Project[] = [
  {
    id: "stz-admin-portal",
    name: "STZ Admin Portal",
    status: "completed",
    tagline: "Production .NET 10 modular monolith + 15-module React SPA on PostgreSQL 17",
    description:
      "Production-verified enterprise portal for Sialkot Tannery Zone: .NET 10 LTS modular monolith across 7 business modules, EF Core 10 + PostgreSQL 17 with JSONB + generated FK constraints, and a 15-module React/TypeScript SPA behind Nginx & Docker—verified by 1,308 backend tests and 57/57 Playwright E2E tests.",
    stack: [".NET 10", "EF Core 10", "PostgreSQL 17", "React", "TypeScript", "Nginx", "Docker", "Playwright"],
    featured: true,
    category: "Enterprise Platform",
    outcome: "Complete and verified for production with 1,308 backend tests and 57/57 browser E2E checks passing.",
    accent: "crimson",
  },
  {
    id: "omnizoe-lms",
    name: "OmniZoé VR LMS",
    status: "completed",
    tagline: "Bilingual FR/EN EdTech SaaS & 360° WebXR VR platform on FastAPI + Supabase",
    description:
      "Full-stack bilingual French/English EdTech SaaS and 360° A-Frame/WebXR VR learning platform featuring 25 FastAPI routers, 26 async SQLAlchemy models on Supabase Postgres, JWKS JWT 3-role RBAC (student, instructor, super_admin), Stripe checkout webhooks, ReportLab PDF certificates, and AWS S3/CloudFront media delivery.",
    stack: ["FastAPI", "React 19", "Supabase Postgres", "AWS S3", "Stripe", "A-Frame VR"],
    href: "https://github.com/Areeb412/omnizoe",
    featured: true,
    category: "Commercial EdTech SaaS",
    outcome: "Production multi-role bilingual LMS + VR classroom with webhook-verified commerce and signed certificates.",
    accent: "sage",
  },
  {
    id: "restaurant-ai-pos",
    name: "Restaurant AI POS",
    status: "completed",
    tagline: "Full-stack Restaurant OS with Voice Ordering Agent, AI Insights, KDS & BOM Stock",
    description:
      "Operations-heavy Restaurant OS on FastAPI, React 19, and PostgreSQL—featuring an AI table voice ordering agent (/api/ai/voice/*), AI sales insights, automatic recipe BOM inventory deduction, Kitchen Display System (KDS), waiter tablet, 6-role PIN/JWT RBAC, caller ID, and 15 operational reports with CSV export.",
    stack: ["FastAPI", "React 19", "PostgreSQL", "Voice AI", "KDS", "RBAC"],
    href: "https://github.com/Areeb412/Resturant-POS",
    featured: true,
    category: "Hospitality OS · Voice AI",
    outcome: "Local-first PostgreSQL POS keeping manual billing/KDS resilient while powering table voice AI ordering.",
    accent: "amber",
  },
  {
    id: "rastify-ai",
    name: "Rastify AI",
    status: "completed",
    tagline: "Apparel manufacturing platform with AI Mockups, Tech Packs, Virtual Try-On & RFQs",
    description:
      "Full-stack apparel production workflow app for fashion brands and factory teams engineered with FastAPI (native auth), React 19, MongoDB + background jobs, Redis rate limiting/realtime fan-out, and R2/S3 storage powering AI mockups, automated tech packs, Virtual Try-On, consultant chat, voice calls, and RFQs.",
    stack: ["FastAPI", "React 19", "MongoDB", "Redis", "Cloudflare R2", "AI Virtual Try-On"],
    href: "https://github.com/rareebsajid-bot/Rastify",
    featured: true,
    category: "Apparel Production · Multimodal AI",
    outcome: "Unified factory workflow combining AI apparel design, tech packs, VTO, RFQs, and real-time consultant communication.",
    accent: "crimson",
  },
  {
    id: "atlas-enterprise-ai",
    name: "Atlas Enterprise AI",
    status: "completed",
    tagline: "Citation-grounded enterprise RAG over S3 with Bedrock, Pinecone, HITL & ECR/EC2",
    description:
      "Enterprise RAG assistant answering natural-language queries over S3 presigned document uploads using LangGraph, AWS Bedrock (Nova Lite + Titan Embeddings V2), Pinecone, PostgreSQL conversation memory, deterministic input/output guardrails, a human review queue, and GitHub Actions CI/CD to Amazon ECR and EC2.",
    stack: ["FastAPI", "LangGraph", "AWS Bedrock", "Pinecone", "PostgreSQL", "Docker", "ECR/EC2"],
    featured: true,
    category: "Enterprise RAG · FDE",
    outcome: "Citation-grounded enterprise RAG with sensitive-request human review and automated ECR/EC2 CI/CD.",
    accent: "crimson",
  },
  {
    id: "hr-policy-copilot",
    name: "HR Policy Copilot",
    status: "completed",
    tagline: "Corrective Self-RAG copilot with evidence grading, query rewriting & Tavily fallback",
    description:
      "Forward Deployed Engineer Agentic RAG copilot built with LangGraph, FastAPI, OpenAI, Pinecone, and SQLite auditing—grades private HR policy evidence, rewrites weak queries with bounded retries, and invokes Tavily web search only when internal policy documents fall short.",
    stack: ["FastAPI", "LangGraph", "Pinecone", "OpenAI", "Tavily", "SQLite"],
    featured: true,
    category: "Agentic RAG · FDE",
    outcome: "Prevents unsupported policy answers by grading private retrieval sufficiency before falling back to web search.",
    accent: "amber",
  },
  {
    id: "handwriting-ocr-nlp",
    name: "Handwriting OCR–NLP Pipeline",
    status: "completed",
    tagline: "EasyOCR + two-agent sentence classifier with code-enforced routing",
    description:
      "Combined EasyOCR extraction with a two-agent GPT-4o sentence classifier and deterministic Python routing rules in FastAPI to process noisy handwritten documents reliably.",
    stack: ["Python", "EasyOCR", "GPT-4o", "FastAPI"],
    href: "https://github.com/Areeb412/handwriting-ocr-nlp-pipeline",
    featured: false,
    category: "Document AI",
    outcome: "Turns noisy handwritten inputs into validated structured data via deterministic routing.",
    accent: "amber",
  },
  {
    id: "twin-2-0",
    name: "TWIN 2.0 — Agentic AI Portfolio",
    status: "completed",
    tagline: "3D scroll portfolio + Agentic RAG Twin on Next.js, FastAPI, pgvector & free LLMs",
    description:
      "Personal AI Digital Twin combining a 240-frame 3D scroll-driven Next.js portfolio with a FastAPI orchestrator, PostgreSQL + pgvector hybrid semantic/FTS retrieval (RRF), bounded agent tools, OpenRouter ↔ Groq failover + local Ollama fallback, and free ntfy/Telegram/Discord notifications.",
    stack: ["Next.js", "FastAPI", "PostgreSQL", "pgvector", "Ollama", "Hybrid RAG"],
    href: "https://github.com/Areeb412",
    featured: false,
    category: "This Site · Agentic RAG",
    outcome: "Source-grounded Q&A, CV download, GoHighLevel booking handoff, and consent-based lead notifications.",
    accent: "crimson",
  },
  {
    id: "fastapi-ollama-lab",
    name: "FastAPI · Ollama Production Lab",
    status: "completed",
    tagline: "Multi-model local LLM serving behind one streaming FastAPI contract",
    description:
      "Created an AI backend capable of serving multiple open-source LLMs (Llama, Mistral, DeepSeek) through FastAPI APIs with streaming responses and Dockerized deployment.",
    stack: ["FastAPI", "Ollama", "Docker", "Llama", "Mistral", "DeepSeek"],
    href: "https://github.com/Areeb412/FastAPI-Ollama-Lab",
    featured: false,
    category: "LLM Infrastructure",
    outcome: "Portable local inference stack across open-weight models without vendor lock-in.",
    accent: "sage",
  },
];

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  location: string;
  bullets: string[];
  current?: boolean;
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    company: "Rasovate",
    role: "LLM Engineer / AI Engineer",
    period: "Oct 2025 — Present",
    location: "Remote",
    current: true,
    bullets: [
      "Developed RAG pipelines with LangChain, Pinecone, and OpenAI, using hybrid retrieval and prompt tuning to improve answer grounding.",
      "Built multi-step LangGraph agents that call tools and integrate with internal APIs, databases, and external SaaS applications through containerized FastAPI services.",
      "Optimized LLM inference through prompt compression, response caching, and retrieval improvements.",
    ],
  },
  {
    company: "Rastify Ltd",
    role: "Co-Founder & Systems Lead",
    period: "Feb 2023 — Present",
    location: "Sialkot, PK",
    current: true,
    bullets: [
      "Automated order management, supplier coordination, and production tracking for an apparel manufacturer serving international clients.",
      "Applied systems-thinking and failure-tolerant workflow design to real-world production operations.",
    ],
  },
  {
    company: "Forward Sport Ltd",
    role: "Digitalization Executive",
    period: "Sep 2022 — Jan 2024",
    location: "Sialkot, PK",
    bullets: [
      "Deployed YOLOv8 object detection and CNN classifiers for real-time inspection and manufacturing quality control.",
      "Integrated computer vision pipelines into production manufacturing workflows as part of Industry 4.0 initiatives.",
    ],
  },
];

export const EDUCATION = {
  degree: "Bachelor of Engineering in Mechatronics",
  institution: "University of Wah",
  period: "2018 — 2022",
  honors: "Gold Medalist (2018 intake)",
};

export const CERTIFICATIONS = [
  "AI FDE: The Forward Deployed Engineer & Agentic AI Architect — Ed Donner / Udemy (Nov 2026)",
  "Ultimate AWS Certified Developer Associate 2026 (DVA-C02) — Stephane Maarek / Udemy (Jun 2026)",
  "AWS AI Practitioner Challenge — Udacity (Jun 2026)",
  "Agentic AI Projects: FastAPI, MCP, AWS Deploy & Gemini 3 — KGP Talkie / Udemy (May 2026)",
  "Full-Stack AI with Ollama: Llama, DeepSeek, Mistral, QwQ — School of AI / Udemy (May 2026)",
  "AI Leader: Generative AI & Agentic AI for Leaders & Founders — Udemy (May 2026)",
  "AI Builder: Create Agents, Voice Agents & Automations in n8n — Udemy (May 2026)",
  "AI Coder: Vibe Coder to Agentic Engineer in 3 Weeks — Udemy (Apr 2026)",
  "AI Engineer Production Track: Deploy LLMs & Agents at Scale — Udemy (Apr 2026)",
  "AI Engineer Core Track: LLM Engineering, RAG, QLoRA, Agents — Udemy (Mar 2026)",
  "AI Engineer Agentic Track: The Complete Agent & MCP Course — Udemy (Feb 2026)",
  "Applied Data Science Lab — WorldQuant University (Oct 2025)",
];

export const TWIN_QUESTION_CHIPS = [
  "Walk me through STZ Admin Portal's architecture.",
  "Tell me about Restaurant AI POS and Rastify AI.",
  "How does Atlas Enterprise AI handle guardrails and ECR/EC2?",
  "What manufacturing CV work did you ship at Forward Sport?",
  "Can I download your updated CV or book a call?",
];

export const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Work", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Twin", href: "#twin" },
  { label: "Contact", href: "#contact" },
];

export const ORBIT_CHIPS = [
  "LangGraph",
  "Agentic RAG",
  "FastAPI",
  "pgvector",
  "Ollama",
  "Pinecone",
  "Docker",
  "YOLOv8",
];
