export const PERSONAL = {
  name: "Muhammad Rana Areeb Sajid",
  shortName: "Areeb Sajid",
  title: "LLM Engineer | Agentic AI Developer",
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
  "Production RAG systems",
  "Multi-agent orchestration",
  "LLM cost and latency optimization",
  "Full-stack AI deployment on AWS",
];

export const STATS = [
  { label: "Years in applied AI", value: "3+" },
  { label: "AI courses completed", value: "6+" },
  { label: "Production systems shipped", value: "Live" },
];

export type SkillCategory = "AI/ML" | "Backend" | "Frontend" | "DevOps" | "Automation";

export interface SkillGroup {
  category: SkillCategory;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "AI/ML",
    items: [
      "LangChain",
      "LangGraph",
      "RAG pipelines",
      "Prompt optimization",
      "QLoRA / PEFT",
      "OpenAI and Anthropic APIs",
      "Ollama",
      "PyTorch",
    ],
  },
  {
    category: "Backend",
    items: [
      "Python",
      "FastAPI",
      "REST APIs",
      "Pydantic",
      "Node.js",
      "Docker",
      "AWS Lambda",
      "S3-backed memory",
    ],
  },
  {
    category: "Frontend",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  },
  {
    category: "DevOps",
    items: ["Terraform", "GitHub Actions", "CloudFront", "API Gateway", "OIDC deploys"],
  },
  {
    category: "Automation",
    items: ["n8n", "Make.com", "Voice agents", "Tool-calling workflows"],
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
}

export const PROJECTS: Project[] = [
  {
    id: "digital-twin",
    name: "AI Digital Twin",
    tagline: "A recruiter-facing twin running serverlessly on AWS",
    description:
      "Next.js on CloudFront and FastAPI on Lambda, backed by Terraform and GitHub Actions. Built to represent Areeb with grounded portfolio knowledge and persistent chat memory.",
    stack: ["Next.js", "FastAPI", "AWS Lambda", "CloudFront", "S3", "Terraform", "OpenRouter"],
    href: "https://d1d2o6ormomas3.cloudfront.net/",
    featured: true,
    category: "Agentic AI",
    outcome: "Live production system with recruiter-facing chat, tools, and persistent memory.",
  },
  {
    id: "fastapi-ollama",
    name: "FastAPI-Ollama Lab",
    tagline: "Open-source model serving without vendor lock-in",
    description:
      "A production-oriented stack for serving Llama 3, Mistral, and DeepSeek through FastAPI with streaming support, error handling, and Dockerized local development.",
    stack: ["FastAPI", "Ollama", "Llama 3", "Mistral", "Docker"],
    href: "https://github.com/Areeb412/FastAPI-Ollama-Lab",
    featured: true,
    category: "LLM Infrastructure",
    outcome: "Portable local inference stack for experimentation and deployment patterns.",
  },
  {
    id: "ocr-pipeline",
    name: "Handwriting OCR-NLP Pipeline",
    tagline: "Two-stage document digitization for messy real-world inputs",
    description:
      "EasyOCR plus GPT-4o-based verification and routing, designed to turn handwritten material into structured output with production-minded safeguards.",
    stack: ["Python", "EasyOCR", "GPT-4o", "FastAPI"],
    href: "https://github.com/Areeb412/handwriting-ocr-nlp-pipeline",
    featured: true,
    category: "Document AI",
    outcome: "Robust handling for noisy handwritten inputs with multi-step validation.",
  },
  {
    id: "medical-rag",
    name: "Medical Chatbot on AWS",
    tagline: "RAG with safety controls and evaluation",
    description:
      "A medical Q&A system using LangChain and Pinecone, deployed on AWS with retrieval grounding, response controls, and evaluation for safer output.",
    stack: ["LangChain", "Pinecone", "AWS", "Flask", "Python"],
    href: "https://github.com/Areeb412/Medical-Chatbot-Langchain",
    category: "RAG",
    outcome: "Medical-domain retrieval assistant with safety-aware response flow.",
  },
  {
    id: "mental-health-llm",
    name: "Mental Health Chatbot",
    tagline: "Fine-tuned LLM for empathetic response generation",
    description:
      "Built with Hugging Face Transformers and the EmpatheticDialogues dataset to explore tone-aware response generation and responsible conversational AI.",
    stack: ["Python", "Transformers", "Hugging Face", "Fine-tuning"],
    href: "https://github.com/Areeb412/mental-health-chatbot-finetuned-llm",
    category: "Fine-tuning",
    outcome: "Focused on empathetic dialogue quality and domain-adapted language behavior.",
  },
  {
    id: "health-query-chatbot",
    name: "Health Query Chatbot",
    tagline: "Prompt-engineered LLM assistant for safer health Q&A",
    description:
      "A conversational health assistant with safety filtering, controlled prompting, and a practical emphasis on reducing risky free-form output.",
    stack: ["Python", "Prompt Engineering", "LLMs", "Safety"],
    href: "https://github.com/Areeb412/health-query-chatbot-llm",
    category: "Conversational AI",
    outcome: "Structured health Q&A flow with stronger safeguards than a naive chatbot.",
  },
  {
    id: "house-price-prediction",
    name: "House Price Prediction ML",
    tagline: "End-to-end regression workflow with feature-driven pricing",
    description:
      "A full machine learning pipeline for house-price prediction covering preprocessing, feature handling, regression modeling, and evaluation.",
    stack: ["Python", "Scikit-learn", "Pandas", "Regression"],
    href: "https://github.com/Areeb412/house-price-prediction-ml",
    category: "Machine Learning",
    outcome: "Shows clean end-to-end ML workflow design beyond just model fitting.",
  },
  {
    id: "heart-disease-prediction",
    name: "Heart Disease Prediction",
    tagline: "Classical ML evaluation across multiple classification approaches",
    description:
      "Model comparison workflow using logistic regression, decision trees, ROC-AUC, confusion matrices, and exploratory preprocessing on a medical dataset.",
    stack: ["Python", "Classification", "EDA", "Scikit-learn"],
    href: "https://github.com/Areeb412/heart-disease-prediction-ml",
    category: "Machine Learning",
    outcome: "Emphasizes evaluation discipline and interpretable clinical-style ML workflows.",
  },
  {
    id: "stock-price-prediction",
    name: "Stock Price Prediction",
    tagline: "Short-term forecasting with feature engineering and model comparison",
    description:
      "A stock-price ML project using Yahoo Finance data, feature engineering, and baseline model comparisons for short-range forecasting experiments.",
    stack: ["Python", "Time Series", "Pandas", "Scikit-learn"],
    href: "https://github.com/Areeb412/stock-price-prediction-ml",
    category: "Forecasting",
    outcome: "Good example of practical data preparation and baseline-driven modeling.",
  },
  {
    id: "iris-eda",
    name: "Iris Data Analysis Visualization",
    tagline: "Foundational EDA and visualization work with strong presentation clarity",
    description:
      "Exploratory analysis of the Iris dataset using Pandas, Matplotlib, and Seaborn to show data intuition, class separability, and visual storytelling.",
    stack: ["Python", "Pandas", "Matplotlib", "Seaborn"],
    href: "https://github.com/Areeb412/iris-data-analysis-visualization",
    category: "EDA",
    outcome: "Clean demonstration of early-stage analysis and visual communication.",
  },
  {
    id: "rastify-ops",
    name: "Rastify Operations Portal",
    tagline: "Internal systems thinking applied to a real manufacturing business",
    description:
      "An operations-focused platform direction for order flow, supplier coordination, and production visibility at Rastify. The implementation details stay internal, but the systems design directly informs Areeb's AI architecture work.",
    stack: ["Operations Systems", "Automation", "Workflows", "Business Logic"],
    category: "Systems Design",
    outcome: "Connects founder-level process design with practical engineering judgment.",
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
    period: "Oct 2025 - Present",
    location: "Remote, Pakistan",
    current: true,
    bullets: [
      "Architected production RAG pipelines with LangChain, Pinecone, and OpenAI APIs.",
      "Built multi-step agents and workflow automation that reduced manual processing time.",
      "Improved retrieval quality and reduced model spend through prompt compression and hybrid retrieval.",
    ],
  },
  {
    company: "Rastify Ltd",
    role: "Co-Founder",
    period: "Feb 2023 - Present",
    location: "Sialkot, Pakistan",
    current: true,
    bullets: [
      "Runs a global apparel manufacturing operation serving the US, UK, EU, Canada, and Australia.",
      "Designed data-driven systems for order management, production tracking, and supplier coordination.",
    ],
  },
  {
    company: "Forward Sport Ltd",
    role: "Digitalization Executive",
    period: "Sep 2022 - Jan 2024",
    location: "Sialkot, Pakistan",
    bullets: [
      "Deployed YOLOv8 and classification models in manufacturing workflows for quality control.",
      "Led Industry 4.0 initiatives that improved defect detection accuracy in production settings.",
    ],
  },
];

export const CERTIFICATIONS = [
  "AI Engineer Core Track: LLM Engineering, RAG, QLoRA, Agents",
  "AI Engineer Production Track: Deploy LLMs and Agents at Scale",
  "AI Engineer Agentic Track: Complete Agent and MCP Course",
  "AI Coder: Vibe Coder to Agentic Engineer in 3 Weeks",
  "AI Builder: Agents, Voice Agents, and Automations in n8n",
  "Full-Stack AI with Ollama: Llama, DeepSeek, Mistral, QwQ",
];

export const TWIN_QUESTION_CHIPS = [
  "What kind of RAG systems have you built?",
  "Tell me about your AI Digital Twin project.",
  "What makes you strong for production AI roles?",
  "Which tools and frameworks do you use most?",
  "Are you open to remote opportunities?",
];

export const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Twin", href: "#twin" },
  { label: "Contact", href: "#contact" },
];
