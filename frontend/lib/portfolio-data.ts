export interface ManifestoToken {
  text: string;
  highlight?: boolean;
}

export interface StatItem {
  value: number;
  suffix: string;
  decimals: number;
  label: string;
  sub: string;
}

export interface ProjectItem {
  num: string;
  category: string;
  name: string;
  description: string;
  chips: [string, string, string, string];
  href: string;
  visual: 'gauge' | 'heatmap' | 'chat';
  visualMetric?: string;
  visualSub?: string;
  visualCaption?: string;
  visualLines?: [string, string, string];
}

export interface JourneyItem {
  year: string;
  title: string;
  org: string;
}

export interface CounterItem {
  value: string;
  suffix: '+' | '★';
  label: string;
  sub: string;
}

export interface CertItem {
  title: string;
  issuer: string;
  date: string;
  href: string;
}

export const DATA = {
  identity: {
    fullName: 'Muhammad Rana Areeb Sajid',
    firstName: 'AREEB',
    logoName: 'AREEB',
    roleLines: ['AI / ML', 'ENGINEER.'] as const,
    tagline:
      'I build Python applications that use LLMs to retrieve evidence, answer questions with citations, and automate workflows through tool calling—across LangGraph, FastAPI, Docker, and computer vision.',
  },
  about: {
    label: 'About me',
    manifesto: [
      { text: 'Mechatronics' },
      { text: 'Gold Medalist', highlight: true },
      { text: 'turned' },
      { text: 'AI engineer—building' },
      { text: 'grounded' },
      { text: 'RAG pipelines,', highlight: true },
      { text: 'multi-step' },
      { text: 'LangGraph agents,', highlight: true },
      { text: 'and' },
      { text: 'containerized' },
      { text: 'FastAPI services', highlight: true },
      { text: 'built for' },
      { text: 'real production.', highlight: true },
    ] as ManifestoToken[],
    stats: [
      {
        value: 3,
        suffix: '+',
        decimals: 0,
        label: 'Years Applied AI',
        sub: 'CV to Agentic LLMs',
      },
      {
        value: 15,
        suffix: '+',
        decimals: 0,
        label: 'Shipped Systems',
        sub: 'Production · AI · SaaS',
      },
      {
        value: 1,
        suffix: 'st',
        decimals: 0,
        label: 'Gold Medalist',
        sub: 'Univ. of Wah · 2018',
      },
    ] as StatItem[],
  },
  work: {
    label: 'Work',
    projects: [
      {
        num: '01',
        category: 'Enterprise · .NET 10 LTS',
        name: 'STZ ADMIN PORTAL',
        description:
          'Production-verified Sialkot Tannery Zone platform: .NET 10 modular monolith (7 modules), EF Core + PostgreSQL 17, and 15-module React SPA—verified by 1,308 backend & 57 E2E tests.',
        chips: ['.NET 10', 'PostgreSQL 17', 'React · TS', 'Docker · Nginx'],
        href: 'https://github.com/Areeb412',
        visual: 'gauge',
        visualMetric: '1,308',
        visualSub: 'TESTS PASS · E2E 57/57',
      },
      {
        num: '02',
        category: 'Commercial EdTech · VR SaaS',
        name: 'OMNIZOÉ VR LMS',
        description:
          'Bilingual FR/EN EdTech SaaS & 360° A-Frame WebXR VR platform with 25 FastAPI routers, 26 SQLAlchemy models on Supabase Postgres, JWKS 3-role RBAC, Stripe webhooks, and ReportLab certificates.',
        chips: ['FastAPI', 'React 19', 'Supabase · S3', 'Stripe · WebXR'],
        href: 'https://github.com/Areeb412/omnizoe',
        visual: 'chat',
        visualLines: [
          'FR / EN · 360° WebXR VR',
          'Supabase JWKS · 3-Role RBAC',
          'Stripe Webhooks · S3 Media',
        ],
      },
      {
        num: '03',
        category: 'Hospitality OS · Voice AI',
        name: 'RESTAURANT AI POS',
        description:
          'Full-stack Restaurant OS on FastAPI, React 19, and PostgreSQL—featuring an AI table voice ordering agent, AI sales insights, recipe BOM auto-stock deduction, Kitchen Display (KDS), waiter tablet, 6-role PIN/JWT RBAC, and 15 operational reports.',
        chips: ['FastAPI', 'React 19', 'PostgreSQL', 'Voice AI · KDS'],
        href: 'https://github.com/Areeb412/Resturant-POS',
        visual: 'heatmap',
        visualCaption: 'VOICE AGENT · BOM STOCK · KDS',
      },
      {
        num: '04',
        category: 'Apparel Production · Multimodal AI',
        name: 'RASTIFY AI',
        description:
          'Full-stack apparel manufacturing platform for fashion brands and factory teams—FastAPI, React 19, MongoDB, Redis, and R2/S3 powering AI mockups, automated tech packs, Virtual Try-On, RFQs, consultant chat, and voice calls.',
        chips: ['FastAPI', 'React 19', 'MongoDB · Redis', 'AI VTO · R2'],
        href: 'https://github.com/rareebsajid-bot/Rastify',
        visual: 'gauge',
        visualMetric: 'VTO',
        visualSub: 'TECH PACKS · RFQS',
      },
      {
        num: '05',
        category: 'Enterprise RAG · AWS Bedrock',
        name: 'ATLAS ENTERPRISE AI',
        description:
          'Citation-grounded enterprise RAG assistant over S3 presigned uploads using LangGraph, AWS Bedrock (Nova Lite & Titan Embeddings V2), Pinecone, PostgreSQL memory, guardrails, HITL queue, and ECR/EC2 CI/CD.',
        chips: ['FastAPI', 'LangGraph', 'AWS Bedrock', 'Pinecone · ECR'],
        href: 'https://github.com/Areeb412',
        visual: 'heatmap',
        visualCaption: 'BEDROCK · PINECONE · HITL · ECR',
      },
      {
        num: '06',
        category: 'Agentic RAG · Corrective Routing',
        name: 'HR POLICY COPILOT',
        description:
          'Corrective Self-RAG policy copilot using LangGraph + FastAPI + Pinecone to grade private policy evidence, rewrite weak queries with bounded retries, trigger Tavily web fallback only when needed, and log audit trails.',
        chips: ['LangGraph', 'FastAPI', 'Pinecone', 'Tavily · Docker'],
        href: 'https://github.com/Areeb412',
        visual: 'chat',
        visualLines: [
          'Private Pinecone HR KB',
          'Grade Evidence -> Rewrite',
          'Tavily Fallback · SQLite Audit',
        ],
      },
    ] as ProjectItem[],
  },
  journey: {
    label: 'Journey',
    titleLines: ['LEARNING', 'OUT LOUD.'] as const,
    yearStart: 2018,
    yearEnd: 2026,
    items: [
      {
        year: '2025 — NOW',
        title: 'LLM / AI ENGINEER',
        org: 'Rasovate · Remote',
      },
      {
        year: '2023 — NOW',
        title: 'CO-FOUNDER & SYSTEMS LEAD',
        org: 'Rastify Ltd · Sialkot',
      },
      {
        year: '2022 — 2024',
        title: 'DIGITALIZATION EXECUTIVE',
        org: 'Forward Sport Ltd · YOLOv8 QC',
      },
    ] as JourneyItem[],
  },
  skills: {
    label: 'Toolkit',
    titleLines: ['EVERYTHING', 'IN ORBIT.'] as const,
    items: [
      'Python',
      'LangGraph',
      'LangChain',
      'FastAPI',
      '.NET',
      'Next.js',
      'React',
      'PyTorch',
      'YOLOv8',
      'PostgreSQL',
      'Supabase',
      'Pinecone',
      'Docker',
      'AWS',
      'Ollama',
      'MCP',
      'n8n',
    ],
  },
  awards: {
    label: 'Awards & Certifications',
    counters: [
      {
        value: '200',
        suffix: '+',
        label: 'Training Hours',
        sub: 'FDE · AWS · Agentic AI',
      },
      {
        value: '12',
        suffix: '+',
        label: 'Verified Certs',
        sub: 'Ed Donner · AWS · WQU',
      },
      {
        value: '15',
        suffix: '+',
        label: 'Production Builds',
        sub: 'Enterprise · AI · SaaS',
      },
      {
        value: '1',
        suffix: '★',
        label: 'Gold Medalist',
        sub: 'B.E. Mechatronics',
      },
    ] as CounterItem[],
    certifications: [
      {
        title: 'AI FDE & Agentic Architect',
        issuer: 'Ed Donner · Udemy',
        date: 'Nov 2026 · 21.5h',
        href: 'https://ude.my/UC-9d050951-0934-42cd-a2d5-303c6cc7f03f',
      },
      {
        title: 'AWS Developer DVA-C02',
        issuer: 'Stephane Maarek · Udemy',
        date: 'Jun 2026 · 31.5h',
        href: 'https://ude.my/UC-146dca9f-ceeb-4ccc-9863-9f8e9e97d9d3',
      },
      {
        title: 'AWS AI Practitioner Challenge',
        issuer: 'Udacity',
        date: 'Jun 2026',
        href: 'https://www.udacity.com/certificate/e/9c9b4f24-37f7-11f1-b822-63b02aafb08e',
      },
      {
        title: 'Agentic AI: FastAPI & MCP',
        issuer: 'KGP Talkie · Udemy',
        date: 'May 2026 · 26.5h',
        href: 'https://ude.my/UC-41c928f1-593d-4736-bc3d-8554da92922c',
      },
      {
        title: 'Full-Stack AI w/ Ollama',
        issuer: 'School of AI · Udemy',
        date: 'May 2026',
        href: 'https://ude.my/UC-f50af20f-c697-4a1b-bc30-5d2540108fb0',
      },
      {
        title: 'AI Leader: GenAI & Agents',
        issuer: 'Udemy',
        date: 'May 2026',
        href: 'https://ude.my/UC-5b2c5908-1267-40f5-84aa-436e038fec90',
      },
      {
        title: 'AI Builder: Voice & n8n',
        issuer: 'Udemy',
        date: 'May 2026',
        href: 'https://ude.my/UC-5b12f383-072c-4ad8-8c1b-4c56845ea7ab',
      },
      {
        title: 'AI Coder to Agentic Eng.',
        issuer: 'Udemy',
        date: 'Apr 2026',
        href: 'https://ude.my/UC-532e1754-e789-4aeb-96f5-292b0ffd20f0',
      },
      {
        title: 'AI Engineer Production',
        issuer: 'Udemy · Deploy at Scale',
        date: 'Apr 2026',
        href: 'https://ude.my/UC-5f34ec5f-160a-4749-a6d0-2e9cd215f9bb',
      },
      {
        title: 'AI Engineer Core Track',
        issuer: 'Udemy · LLM · RAG · QLoRA',
        date: 'Mar 2026',
        href: 'https://ude.my/UC-9318958a-6174-4b71-9a24-b0c0bcfe8445',
      },
      {
        title: 'AI Engineer Agentic & MCP',
        issuer: 'Udemy · Agents & MCP',
        date: 'Feb 2026',
        href: 'https://ude.my/UC-222c7bdc-f63f-4a60-ac3a-971012eb4759',
      },
      {
        title: 'Applied Data Science Lab',
        issuer: 'WorldQuant University',
        date: 'Oct 2025 · Credly',
        href: 'https://www.credly.com/badges/b1c8cf8b-a93a-4af3-9ab8-5d1ca84b86b9/linked_in_profile',
      },
    ] as CertItem[],
  },
  contact: {
    label: 'Contact',
    headline: ["LET'S", 'TALK'] as const,
    emailUser: 'areeb.sajid1',
    emailDomain: '@gmail.com',
    email: 'areeb.sajid1@gmail.com',
    links: [
      { label: 'GitHub', href: 'https://github.com/Areeb412', cursor: 'Open' },
      {
        label: 'LinkedIn',
        href: 'https://linkedin.com/in/muhammad-rana-areeb-sajid',
        cursor: 'Open',
      },
      {
        label: 'Book a Call',
        href: 'https://api.leadconnectorhq.com/widget/bookings/areeb-sajid-ai-discovery',
        cursor: 'Call',
      },
      { label: 'Résumé', href: '/resume.pdf', cursor: 'PDF', download: true },
    ],
    year: 2026,
  },
} as const;
