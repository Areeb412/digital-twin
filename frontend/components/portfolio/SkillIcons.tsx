import type { SimpleIcon } from 'simple-icons';
import {
  siDocker,
  siDotnet,
  siFastapi,
  siLangchain,
  siLanggraph,
  siModelcontextprotocol,
  siN8n,
  siNextdotjs,
  siOllama,
  siPostgresql,
  siPython,
  siPytorch,
  siReact,
  siSupabase,
  siYolo,
} from 'simple-icons';

const SIMPLE_ICON_MAP: Record<string, SimpleIcon> = {
  Python: siPython,
  LangGraph: siLanggraph,
  LangChain: siLangchain,
  FastAPI: siFastapi,
  '.NET': siDotnet,
  'Next.js': siNextdotjs,
  React: siReact,
  PyTorch: siPytorch,
  YOLOv8: siYolo,
  PostgreSQL: siPostgresql,
  Supabase: siSupabase,
  Docker: siDocker,
  Ollama: siOllama,
  MCP: siModelcontextprotocol,
  n8n: siN8n,
};

export function SkillIcon({ name }: { name: string }) {
  const si = SIMPLE_ICON_MAP[name];
  if (si) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="orbit-chip-icon"
      >
        <path d={si.path} />
      </svg>
    );
  }

  if (name === 'AWS' || name === 'AWS Bedrock') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="orbit-chip-icon"
      >
        {/* Monochrome cloud + AWS smile arrow mark */}
        <path d="M6.8 11.7H5.5l-.4 1.2H3.9l1.8-5.1h1.3l1.8 5.1H7.6l-.4-1.2Zm-.2-.9-.5-1.7-.5 1.7h1Zm4.1 2.1L9.5 7.8h1.1l.7 3.4.8-3.4h1l.8 3.4.7-3.4h1.1l-1.2 5.1h-1.1l-.8-3.3-.8 3.3h-1.1Zm6.4.1c-.9 0-1.6-.3-2-.7l.5-.9c.4.4 1 .6 1.6.6.6 0 .9-.2.9-.5s-.3-.5-1-.6c-1.1-.2-1.7-.6-1.7-1.4 0-.9.7-1.5 1.8-1.5.7 0 1.4.2 1.8.6l-.5.8c-.4-.3-.9-.5-1.3-.5-.5 0-.8.2-.8.5s.3.4 1 .6c1.1.2 1.7.6 1.7 1.4 0 1-.8 1.6-2 1.6Z" />
        <path d="M19.8 16.5c-2.2 1.6-5.4 2.5-8.1 2.5-3.9 0-7.4-1.4-10-3.8-.2-.2 0-.5.2-.3 2.9 1.7 6.4 2.7 10.1 2.7 2.5 0 5.2-.5 7.7-1.6.4-.1.7.3.1.5Zm.9-1c-.3-.4-1.9-.2-2.6-.1-.2 0-.3-.2-.1-.3 1.3-.9 3.4-.6 3.6-.3.3.3-.1 2.4-1.3 3.4-.2.2-.4.1-.3-.1.3-.7.9-2.2.7-2.6Z" />
      </svg>
    );
  }

  if (name === 'Pinecone') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="orbit-chip-icon"
      >
        {/* Geometric faceted pinecone vector mark */}
        <path d="M12 2 8.8 5.2 12 8.4l3.2-3.2L12 2ZM7.6 6.4 4.5 9.6l3.4 3.4 3.1-3.1-3.4-3.5Zm8.8 0-3.4 3.5 3.1 3.1 3.4-3.4-3.1-3.2ZM12 9.8l-3.4 3.4L12 16.6l3.4-3.4L12 9.8Zm-5.1 4.6-2.4 2.4 3.8 3.6 2.5-2.5-3.9-3.5Zm10.2 0-3.9 3.5 2.5 2.5 3.8-3.6-2.4-2.4ZM12 18.1 9.6 20.5 12 22.9l2.4-2.4L12 18.1Z" />
      </svg>
    );
  }

  // Fallback glyph (RAG / generic vector node)
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="orbit-chip-icon"
    >
      <circle cx="12" cy="5" r="2.2" />
      <circle cx="5.5" cy="17.5" r="2.2" />
      <circle cx="18.5" cy="17.5" r="2.2" />
      <path d="M10.8 7 6.8 15.3M13.2 7l4 8.3M7.7 17.5h8.6" />
    </svg>
  );
}
