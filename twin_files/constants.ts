// lib/constants.ts
// Personal data for Muhammad Rana Areeb Sajid's 3D Portfolio

export const PERSONAL = {
  name: "Muhammad Rana Areeb Sajid",
  shortName: "Areeb Sajid",
  title: "LLM Engineer | Agentic AI Developer",
  location: "Sialkot, Pakistan",
  locationTag: "Open to Remote Globally",
  email: "areeb.sajid1@gmail.com",
  phone: "+92 302 8673727",
  linkedin: "https://linkedin.com/in/muhammad-rana-areeb-sajid",
  github: "https://github.com/Areeb412",
  twinUrl: "https://d1d2o6ormomas3.cloudfront.net/",
  photo: "/photo.jpg",
  photoDepth: "/photo-depth.jpg",
  resume: "/resume.pdf",
} as const;

export const TYPEWRITER_ROLES = [
  "LLM Engineer",
  "Agentic AI Developer",
  "RAG Systems Builder",
  "AI Automation Engineer",
  "Production ML Engineer",
];

export const STATS = [
  { label: "Live AI Agent", value: "1", icon: "🤖" },
  { label: "AI Certs Completed", value: "6+", icon: "📜" },
  { label: "Years AI Experience", value: "3+", icon: "⚡" },
];

export type SkillCategory = "AI/ML" | "Backend" | "Frontend" | "DevOps" | "Automation";

export interface Skill {
  name: string;
  category: SkillCategory;
  importance: 1 | 2 | 3; // 3 = largest on orb
}

export const SKILLS: Skill[] = [
  // AI/ML — cyan
  { name: "LangChain", category: "AI/ML", importance: 3 },
  { name: "LangGraph", category: "AI/ML", importance: 3 },
  { name: "RAG Pipelines", category: "AI/ML", importance: 3 },
  { name: "OpenAI API", category: "AI/ML", importance: 3 },
  { name: "Anthropic API", category: "AI/ML", importance: 2 },
  { name: "PyTorch", category: "AI/ML", importance: 2 },
  { name: "Hugging Face", category: "AI/ML", importance: 2 },
  { name: "CrewAI", category: "AI/ML", importance: 2 },
  { name: "Pinecone", category: "AI/ML", importance: 2 },
  { name: "QLoRA / Fine-tuning", category: "AI/ML", importance: 2 },
  { name: "Prompt Engineering", category: "AI/ML", importance: 2 },
  { name: "MCP Servers", category: "AI/ML", importance: 1 },
  { name: "Ollama", category: "AI/ML", importance: 1 },
  { name: "OpenCV / YOLOv8", category: "AI/ML", importance: 1 },

  // Backend — purple
  { name: "Python", category: "Backend", importance: 3 },
  { name: "FastAPI", category: "Backend", importance: 3 },
  { name: "AWS Lambda", category: "Backend", importance: 2 },
  { name: "Node.js", category: "Backend", importance: 2 },
  { name: "Docker", category: "Backend", importance: 2 },
  { name: "REST APIs", category: "Backend", importance: 1 },

  // Frontend — pink
  { name: "Next.js", category: "Frontend", importance: 3 },
  { name: "React", category: "Frontend", importance: 2 },
  { name: "TypeScript", category: "Frontend", importance: 2 },
  { name: "Tailwind CSS", category: "Frontend", importance: 1 },

  // DevOps — green
  { name: "Terraform", category: "DevOps", importance: 2 },
  { name: "GitHub Actions", category: "DevOps", importance: 2 },
  { name: "AWS S3 / CloudFront", category: "DevOps", importance: 2 },

  // Automation — orange
  { name: "n8n", category: "Automation", importance: 2 },
  { name: "Make.com", category: "Automation", importance: 1 },
  { name: "Voice Agents", category: "Automation", importance: 1 },
];

export const SKILL_COLORS: Record<SkillCategory, string> = {
  "AI/ML": "#22d3ee",      // cyan
  Backend: "#a855f7",      // purple
  Frontend: "#ec4899",     // pink
  DevOps: "#22c55e",       // green
  Automation: "#f97316",   // orange
};

export interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  url?: string;
  github?: string;
  liveInProduction?: boolean;
  featured?: boolean;
}

export const PROJECTS: Project[] = [
  {
    id: "digital-twin",
    name: "AI Digital Twin",
    tagline: "An AI version of me — live on AWS 24/7",
    description:
      "Fully serverless AI agent representing me to recruiters around the clock. " +
      "Features real-time push notifications, Calendly meeting booking, CV email delivery, " +
      "cross-session visitor memory, and conversation analytics. " +
      "Next.js on CloudFront, FastAPI on Lambda, Terraform IaC, GitHub Actions CI/CD.",
    stack: ["Next.js", "FastAPI", "AWS Lambda", "S3", "CloudFront", "Terraform", "GitHub Actions", "OpenRouter"],
    url: "https://d1d2o6ormomas3.cloudfront.net/",
    liveInProduction: true,
    featured: true,
  },
  {
    id: "fastapi-ollama",
    name: "FastAPI-Ollama Lab",
    tagline: "Production LLM serving with open-source models",
    description:
      "Production-ready AI application stack serving Llama 3, Mistral, and Deepseek " +
      "via FastAPI endpoints. Streaming support, error handling, Docker-containerized. " +
      "Demonstrates full open-source LLM stack without vendor lock-in.",
    stack: ["FastAPI", "Ollama", "Llama 3", "Mistral", "Deepseek", "Docker", "JavaScript"],
    github: "https://github.com/Areeb412/FastAPI-Ollama-Lab",
    featured: true,
  },
  {
    id: "handwriting-ocr",
    name: "Handwriting OCR-NLP Pipeline",
    tagline: "End-to-end two-agent document digitization",
    description:
      "Production pipeline for digitizing handwritten documents. " +
      "EasyOCR extracts text → dual GPT-4o agents classify and verify with code-enforced routing " +
      "→ structured output. Handles noisy real-world handwriting robustly.",
    stack: ["Python", "EasyOCR", "GPT-4o", "FastAPI", "Pydantic"],
    github: "https://github.com/Areeb412/handwriting-ocr-nlp-pipeline",
    featured: true,
  },
  {
    id: "medical-chatbot",
    name: "Medical Chatbot — RAG on AWS",
    tagline: "LangChain + Pinecone + Flask deployed on AWS",
    description:
      "Medical Q&A chatbot using RAG over a curated medical knowledge base. " +
      "Deployed on AWS with safety filtering, controlled response generation, " +
      "and ROC-AUC evaluation for responsible AI output validation.",
    stack: ["LangChain", "Pinecone", "Flask", "AWS", "Python"],
    github: "https://github.com/Areeb412/Medical-Chatbot-Langchain",
    featured: false,
  },
  {
    id: "langgraph-agent",
    name: "LangGraph Multi-Agent System",
    tagline: "Stateful multi-agent research orchestration",
    description:
      "Stateful multi-agent system using LangGraph: planner, web-search executor, " +
      "summarizer, and critic agents with human-in-the-loop checkpointing. " +
      "Demonstrates production-grade agentic orchestration patterns from the Agentic Track certification.",
    stack: ["LangGraph", "CrewAI", "MCP", "OpenAI", "Python"],
    github: "https://github.com/Areeb412",
    featured: false,
  },
  {
    id: "mental-health-llm",
    name: "Mental Health Chatbot — Fine-tuned LLM",
    tagline: "Empathetic response generation via fine-tuning",
    description:
      "Fine-tuned LLM chatbot for mental health support using the EmpatheticDialogues dataset. " +
      "Hugging Face Transformers with emotional tone modeling and empathetic response generation.",
    stack: ["Python", "Hugging Face", "Transformers", "EmpatheticDialogues"],
    github: "https://github.com/Areeb412/mental-health-chatbot-finetuned-llm",
    featured: false,
  },
];

export interface Experience {
  company: string;
  role: string;
  period: string;
  location: string;
  bullets: string[];
  current?: boolean;
}

export const EXPERIENCE: Experience[] = [
  {
    company: "Rasovate",
    role: "LLM Engineer / AI Engineer",
    period: "Oct 2025 – Present",
    location: "Remote, Pakistan",
    current: true,
    bullets: [
      "Architected production RAG pipelines (LangChain + Pinecone + OpenAI) — 40%+ retrieval accuracy improvement",
      "Built LangGraph multi-agent systems with tool-calling, reducing manual workflow time by 60%",
      "Optimized LLM inference costs by 35% via prompt compression, caching, and hybrid retrieval",
      "Integrated LLM systems with internal APIs and SaaS platforms via FastAPI microservices",
    ],
  },
  {
    company: "Rastify Ltd",
    role: "Co-Founder",
    period: "Feb 2023 – Present",
    location: "Sialkot, Pakistan",
    current: true,
    bullets: [
      "Global apparel manufacturing serving USA, UK, EU, Canada, and Australia markets",
      "Designed automated data pipelines for order management and production tracking",
      "Applied systems-thinking to failure-tolerant workflows — directly informs AI architecture decisions",
    ],
  },
  {
    company: "Forward Sport Ltd",
    role: "Digitalization Executive",
    period: "Sep 2022 – Jan 2024",
    location: "Sialkot, Pakistan",
    bullets: [
      "Deployed YOLOv8 and classification CNNs in production manufacturing for real-time quality control",
      "Led Industry 4.0 initiatives improving defect detection accuracy by 25%",
      "Bridged manufacturing processes and applied AI — first exposure to production AI deployment",
    ],
  },
];

export const EDUCATION = {
  degree: "Bachelor of Engineering, Mechatronics",
  university: "University of Wah",
  period: "2018 – 2022",
  honors: "Gold Medalist — 2018 Batch | Best Final Year Project",
};

export const CERTIFICATIONS = [
  { name: "AI Engineer Core Track: LLM Engineering, RAG, QLoRA, Agents", hours: 33.5, date: "Mar 2026" },
  { name: "AI Engineer Production Track: Deploy LLMs & Agents at Scale", hours: 18.5, date: "Apr 2026" },
  { name: "AI Engineer Agentic Track: Complete Agent & MCP Course", hours: 17, date: "Feb 2026" },
  { name: "AI Coder: Vibe Coder to Agentic Engineer in 3 Weeks", hours: 16, date: "Apr 2026" },
  { name: "AI Builder: Agents, Voice Agents & Automations in n8n", hours: 14.5, date: "May 2026" },
  { name: "Full-Stack AI with Ollama: Llama, Deepseek, Mistral, QwQ", hours: 4, date: "May 2026" },
];

export const TWIN_QUESTION_CHIPS = [
  "What is your RAG experience?",
  "Tell me about your AI projects",
  "Can you book a call for me?",
  "Email me your CV",
  "What makes you different?",
  "Are you open to new roles?",
  "What's your AWS experience?",
  "Show me your tech stack",
];

export const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "AI Twin", href: "#twin" },
  { label: "Contact", href: "#contact" },
];
