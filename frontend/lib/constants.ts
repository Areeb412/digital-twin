export const PERSONAL = {
  name: "Muhammad Rana Areeb Sajid",
  shortName: "Areeb Sajid",
  firstName: "Areeb",
  title: "LLM Engineer · Agentic AI Developer",
  tagline:
    "I architect production RAG pipelines, multi-agent orchestration, and end-to-end AI systems that hold up under real-world traffic, latency budgets, and cost ceilings.",
  location: "Sialkot, Pakistan",
  locationTag: "Open to remote roles globally",
  email: "areeb.sajid1@gmail.com",
  phone: "+92 302 8673727",
  linkedin: "https://linkedin.com/in/muhammad-rana-areeb-sajid",
  github: "https://github.com/Areeb412",
  twinUrl: "https://d1d2o6ormomas3.cloudfront.net/",
  resume: "/resume.pdf",
} as const;

export const ROLE_PILLARS = [
  "Production RAG",
  "Multi-Agent Systems",
  "LangGraph · CrewAI",
  "FastAPI · AWS",
];

export const STATS = [
  { label: "Years applied AI", value: "3+" },
  { label: "Production systems", value: "Live" },
  { label: "AI tracks finished", value: "6" },
];

// === BENTO: Core Strengths ===
export interface BentoPillar {
  id: string;
  title: string;
  caption: string;
  icon: string; // lucide icon name
  span: "wide" | "tall" | "square";
  glyph?: string;
  meta: string;
}

export const BENTO_PILLARS: BentoPillar[] = [
  {
    id: "rag",
    title: "Production RAG",
    caption:
      "Grounded retrieval over Pinecone, Weaviate, Chroma, and FAISS — with hybrid search, reranking, and evaluation loops that actually catch regressions before users do.",
    icon: "Database",
    span: "wide",
    glyph: "01",
    meta: "Retrieval · Reranking · Eval",
  },
  {
    id: "agents",
    title: "Multi-Agent AI",
    caption:
      "Planner / researcher / critic patterns with human-in-the-loop checkpoints and tool-calling that doesn't loop forever.",
    icon: "Workflow",
    span: "square",
    glyph: "02",
    meta: "Plan · Act · Reflect",
  },
  {
    id: "langgraph",
    title: "LangGraph · CrewAI",
    caption:
      "Stateful agent graphs, durable checkpoints, role-based crews. The orchestration layer behind every serious agentic system.",
    icon: "Network",
    span: "square",
    glyph: "03",
    meta: "Graphs · State · Crews",
  },
  {
    id: "fastapi",
    title: "FastAPI Backends",
    caption:
      "Streaming endpoints, Pydantic contracts, tool routers, and Lambda-ready handlers that scale without ceremony.",
    icon: "Server",
    span: "square",
    glyph: "04",
    meta: "Async · Streaming · Type-safe",
  },
  {
    id: "vision",
    title: "Computer Vision",
    caption:
      "YOLOv8 inspection lines, OCR pipelines, and image-aware LLMs shipped into real manufacturing and document workflows.",
    icon: "ScanEye",
    span: "square",
    glyph: "05",
    meta: "YOLO · OCR · VLMs",
  },
  {
    id: "automation",
    title: "AI Automation",
    caption:
      "n8n, Make.com, and custom Python orchestrators that wire LLMs into the systems where real work happens.",
    icon: "Zap",
    span: "wide",
    glyph: "06",
    meta: "n8n · Make · MCP",
  },
];

export type SkillCategory =
  | "AI / LLM"
  | "Agents & Orchestration"
  | "Vector & RAG"
  | "Backend"
  | "Frontend"
  | "DevOps & Cloud"
  | "Automation";

export interface SkillGroup {
  category: SkillCategory;
  icon: string;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "AI / LLM",
    icon: "Brain",
    items: ["Python", "OpenAI API", "Anthropic API", "Ollama", "QLoRA", "PEFT", "Fine-tuning", "PyTorch"],
  },
  {
    category: "Agents & Orchestration",
    icon: "Workflow",
    items: ["LangChain", "LangGraph", "CrewAI", "MCP Servers", "Tool-calling", "Multi-agent"],
  },
  {
    category: "Vector & RAG",
    icon: "Database",
    items: ["Pinecone", "Weaviate", "ChromaDB", "FAISS", "Hybrid Search", "Reranking"],
  },
  {
    category: "Backend",
    icon: "Server",
    items: ["FastAPI", "Pydantic", "REST", "Node.js", "Flask", "Supabase"],
  },
  {
    category: "Frontend",
    icon: "Layers",
    items: ["Next.js", "React", "TypeScript", "Tailwind"],
  },
  {
    category: "DevOps & Cloud",
    icon: "Cloud",
    items: ["Docker", "AWS", "Lambda", "CloudFront", "Terraform", "GitHub Actions"],
  },
  {
    category: "Automation",
    icon: "Zap",
    items: ["n8n", "Make.com", "Voice agents", "Webhooks"],
  },
];

export interface Project {
  id: string;
  name: string;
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
    id: "langgraph-multi-agent",
    name: "LangGraph Multi-Agent Research System",
    tagline: "Stateful planner · researcher · summarizer · critic loop",
    description:
      "Designed a stateful multi-agent AI system with planner, researcher, summarizer, and critic agents. Implemented human-in-the-loop checkpoints and autonomous research workflows using LangGraph orchestration.",
    stack: ["LangGraph", "CrewAI", "OpenAI", "MCP"],
    href: "https://github.com/Areeb412",
    featured: true,
    category: "Agentic AI",
    outcome: "Autonomous research with HITL gates — agents that stay on-rails under real tasks.",
    accent: "crimson",
  },
  {
    id: "medical-rag",
    name: "Medical Chatbot with RAG",
    tagline: "Safety-filtered medical Q&A grounded in retrieval",
    description:
      "Built a production-ready medical chatbot using Retrieval-Augmented Generation (RAG), vector search, safety filtering, and medical knowledge retrieval for accurate healthcare question answering.",
    stack: ["LangChain", "Pinecone", "AWS", "Flask"],
    href: "https://github.com/Areeb412/Medical-Chatbot-Langchain",
    featured: true,
    category: "RAG",
    outcome: "Production deployment on AWS with safety-aware retrieval pipeline.",
    accent: "amber",
  },
  {
    id: "fastapi-ollama",
    name: "FastAPI · Ollama Production Lab",
    tagline: "Multi-model serving without vendor lock-in",
    description:
      "Created a scalable AI backend capable of serving multiple open-source LLMs through FastAPI APIs with streaming responses, model management, and production deployment support.",
    stack: ["FastAPI", "Ollama", "Docker", "Llama", "Mistral", "DeepSeek"],
    href: "https://github.com/Areeb412/FastAPI-Ollama-Lab",
    featured: true,
    category: "LLM Infrastructure",
    outcome: "Portable inference stack — swap Llama / Mistral / DeepSeek behind one API.",
    accent: "sage",
  },
  {
    id: "ocr-pipeline",
    name: "Handwriting OCR + NLP Pipeline",
    tagline: "End-to-end document AI with LLM routing",
    description:
      "Developed an end-to-end intelligent document processing pipeline that converts handwritten text into structured information using OCR, LLM routing, and classification agents.",
    stack: ["EasyOCR", "GPT-4o", "FastAPI"],
    href: "https://github.com/Areeb412/handwriting-ocr-nlp-pipeline",
    featured: true,
    category: "Document AI",
    outcome: "Messy handwriting → structured JSON, with multi-stage validation.",
    accent: "amber",
  },
  {
    id: "nutrition-coach",
    name: "AI Nutrition Coach",
    tagline: "Conversational coaching with meal vision + memory",
    description:
      "Building an AI-powered nutrition platform featuring conversational coaching, meal analysis, image understanding, user memory, and personalized health recommendations.",
    stack: ["FastAPI", "React", "Supabase", "RAG", "AI Agents"],
    featured: true,
    category: "Current Build",
    outcome: "Vision + memory + retrieval merged into a daily-use health coach.",
    accent: "sage",
  },
  {
    id: "digital-twin",
    name: "Digital Twin AI Assistant",
    tagline: "Recruiter-facing twin running serverlessly on AWS",
    description:
      "Developed a personal AI Digital Twin capable of answering questions about professional experience, projects, skills, and technical expertise through conversational interaction.",
    stack: ["LLMs", "RAG", "Next.js", "FastAPI"],
    href: "https://d1d2o6ormomas3.cloudfront.net/",
    featured: true,
    category: "This Site",
    outcome: "The chat you're about to open — live production, grounded in real context.",
    accent: "crimson",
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
      "Architected production RAG pipelines with LangChain, Pinecone, and OpenAI / Anthropic APIs.",
      "Built multi-step agentic workflows that compressed manual processing time meaningfully.",
      "Improved retrieval quality and cut model spend through prompt compression and hybrid retrieval.",
    ],
  },
  {
    company: "Rastify Ltd",
    role: "Co-Founder",
    period: "Feb 2023 — Present",
    location: "Sialkot, PK",
    current: true,
    bullets: [
      "Runs a global apparel manufacturing operation serving the US, UK, EU, Canada, and Australia.",
      "Designed data-driven systems for order management, production tracking, and supplier coordination.",
    ],
  },
  {
    company: "Forward Sport Ltd",
    role: "Digitalization Executive",
    period: "Sep 2022 — Jan 2024",
    location: "Sialkot, PK",
    bullets: [
      "Deployed YOLOv8 and classification models in manufacturing workflows for quality control.",
      "Led Industry 4.0 initiatives that improved defect detection accuracy on the line.",
    ],
  },
];

export const CERTIFICATIONS = [
  "AI Engineer Core Track — LLM Engineering, RAG, QLoRA, Agents",
  "AI Engineer Production Track — Deploy LLMs and Agents at Scale",
  "AI Engineer Agentic Track — Complete Agent and MCP Course",
  "AI Coder — Vibe Coder to Agentic Engineer",
  "AI Builder — Agents, Voice, and n8n Automations",
  "Full-Stack AI with Ollama — Llama, DeepSeek, Mistral, QwQ",
];

export const TWIN_QUESTION_CHIPS = [
  "What kind of RAG systems have you built?",
  "Tell me about your multi-agent work.",
  "What makes you strong for production AI roles?",
  "Which tools and frameworks do you use most?",
  "Are you open to remote opportunities?",
];

export const NAV_LINKS = [
  { label: "Strengths", href: "#strengths" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Skills", href: "#skills" },
  { label: "Twin", href: "#twin" },
  { label: "Contact", href: "#contact" },
];

export const ORBIT_CHIPS = [
  "LangGraph",
  "RAG",
  "FastAPI",
  "Pinecone",
  "CrewAI",
  "MCP",
  "OpenAI",
  "Ollama",
];
