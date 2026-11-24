'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  RotateCcw,
  Send,
  User,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { PERSONAL } from '@/lib/constants';

interface SourceCitation {
  title?: string;
  section?: string;
  source_path?: string;
  category?: string;
  score?: number;
}

interface UiAction {
  type: 'download_cv' | 'booking_link' | 'contact_form' | string;
  label: string;
  url?: string;
  fallback_url?: string;
  filename?: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  model?: string;
  sources?: SourceCitation[];
  actions?: UiAction[];
}

interface TwinProps {
  title?: string;
  subtitle?: string;
  starterPrompts?: string[];
  initialPrompt?: string | null;
  onInitialPromptConsumed?: () => void;
  onClose?: () => void;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const SESSION_STORAGE_KEY = 'twin_2_session_id';

function renderInlineMarkdown(text: string, isUserBubble: boolean): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const segments = text.split(tokenRegex).filter(Boolean);

  return segments.map((segment, index) => {
    if (segment.startsWith('**') && segment.endsWith('**')) {
      return (
        <strong
          key={`${index}-b`}
          className={isUserBubble ? 'font-semibold text-white' : 'font-semibold text-[#0d0d0d]'}
        >
          {segment.slice(2, -2)}
        </strong>
      );
    }
    if (segment.startsWith('`') && segment.endsWith('`')) {
      return (
        <code
          key={`${index}-c`}
          className={
            isUserBubble
              ? 'rounded bg-black/20 px-1.5 py-0.5 font-mono text-[11.5px] text-white'
              : 'rounded bg-[#ff1f1f]/8 px-1.5 py-0.5 font-mono text-[11.5px] text-[#ff1f1f]'
          }
        >
          {segment.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = segment.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+|\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={`${index}-l`}
          href={linkMatch[2]}
          target={linkMatch[2].startsWith('http') ? '_blank' : undefined}
          rel="noreferrer"
          className={
            isUserBubble
              ? 'underline decoration-white/70 underline-offset-4 hover:text-white/90'
              : 'font-medium text-[#ff1f1f] underline decoration-[#ff1f1f]/40 underline-offset-4 hover:decoration-[#ff1f1f]'
          }
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <span key={`${index}-t`}>{segment}</span>;
  });
}

function renderMessageContent(content: string, isUserBubble: boolean): React.ReactNode {
  const lines = content.split('\n');

  return (
    <div className="space-y-2">
      {lines.map((line, index) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={`space-${index}`} className="h-1" />;
        }

        if (/^#{1,3}\s+/.test(trimmed)) {
          const headingText = trimmed.replace(/^#{1,3}\s+/, '');
          return (
            <p
              key={`heading-${index}`}
              className={
                isUserBubble
                  ? 'font-semibold text-[14.5px] text-white'
                  : 'font-semibold text-[14.5px] text-[#0d0d0d]'
              }
            >
              {renderInlineMarkdown(headingText, isUserBubble)}
            </p>
          );
        }

        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={`bullet-${index}`} className="flex gap-2.5">
              <span
                className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${
                  isUserBubble ? 'bg-white' : 'bg-[#ff1f1f]'
                }`}
              />
              <p className="min-w-0 text-[14px] leading-[1.65] text-inherit">
                {renderInlineMarkdown(trimmed.slice(2), isUserBubble)}
              </p>
            </div>
          );
        }

        return (
          <p key={`line-${index}`} className="text-[14px] leading-[1.65] text-inherit">
            {renderInlineMarkdown(trimmed, isUserBubble)}
          </p>
        );
      })}
    </div>
  );
}

export default function Twin({
  title = "AREEB'S DIGITAL TWIN",
  subtitle = 'Agentic RAG · Verified Citations',
  starterPrompts = [],
  initialPrompt = null,
  onInitialPromptConsumed,
  onClose,
}: TwinProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const [backendHealth, setBackendHealth] = useState<{
    online: boolean;
    label: string;
  }>({ online: false, label: 'Connecting...' });

  const [showContactForm, setShowContactForm] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactCompany, setContactCompany] = useState('');
  const [contactPurpose, setContactPurpose] = useState('');
  const [contactConsent, setContactConsent] = useState(false);
  const [contactStatus, setContactStatus] = useState<string>('');
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messageIdRef = useRef(0);
  const consumedInitialRef = useRef<string | null>(null);

  const nextMessageId = (suffix: string) => {
    messageIdRef.current += 1;
    return `${messageIdRef.current}-${suffix}`;
  };

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    if (messages.length === 0 && !isLoading && !showContactForm) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, isLoading, showContactForm]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/health`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Health check failed'))))
      .then((data) => {
        if (!active) return;
        const provider = String(data?.llm?.active_provider || '').toLowerCase();
        const anyReady = Boolean(data?.llm?.any_llm_ready);

        let label = 'AI Online · Retrieval Mode';
        if (provider === 'openrouter') {
          label = 'OpenRouter · Free AI';
        } else if (provider === 'groq') {
          label = 'Groq · Free AI';
        } else if (anyReady) {
          label = 'AI Assistant · Online';
        }

        setBackendHealth({
          online: true,
          label,
        });
      })
      .catch(() => {
        if (!active) return;
        setBackendHealth({
          online: false,
          label: 'Static Mode · Links Active',
        });
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const storedSessionId = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!storedSessionId) return;

    fetch(`${API_BASE}/conversation/${encodeURIComponent(storedSessionId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setSessionId(storedSessionId);
        if (!data || !Array.isArray(data.messages) || data.messages.length === 0) {
          return;
        }
        const restored: Message[] = data.messages.map(
          (m: {
            id?: number;
            role: 'user' | 'assistant';
            content: string;
            timestamp?: string;
            model?: string;
            sources?: SourceCitation[];
          }) => ({
            id: `restored-${m.id ?? nextMessageId(m.role)}`,
            role: m.role,
            content: m.content,
            timestamp: m.timestamp ? new Date(m.timestamp) : new Date(),
            model: m.model,
            sources: m.sources,
          }),
        );
        setMessages(restored);
      })
      .catch(() => {
        // Offline
      });
  }, []);

  const sendMessage = useCallback(
    async (prefilledMessage?: string) => {
      const messageToSend = (prefilledMessage ?? input).trim();
      if (!messageToSend || isLoading) return;

      const userMessage: Message = {
        id: nextMessageId('user'),
        role: 'user',
        content: messageToSend,
        timestamp: new Date(),
      };

      const assistantId = nextMessageId('assistant');
      setMessages((prev) => [...prev, userMessage]);
      if (!prefilledMessage) {
        setInput('');
      }
      setIsLoading(true);

      try {
        const streamRes = await fetch(`${API_BASE}/chat/stream`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: messageToSend,
            session_id: sessionId || undefined,
          }),
        });

        if (streamRes.ok && streamRes.body) {
          const reader = streamRes.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let streamedText = '';
          let resolvedSources: SourceCitation[] = [];
          let resolvedActions: UiAction[] = [];
          let resolvedModel = '';
          let createdBubble = false;

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            const events = buffer.split('\n\n');
            buffer = events.pop() || '';

            for (const rawEvent of events) {
              const dataLine = rawEvent
                .split('\n')
                .find((l) => l.startsWith('data: '));
              if (!dataLine) continue;

              let payload: Record<string, unknown>;
              try {
                payload = JSON.parse(dataLine.slice(6));
              } catch {
                continue;
              }

              if (payload.event === 'meta') {
                const sid = String(payload.session_id || '');
                if (sid) {
                  setSessionId(sid);
                  window.localStorage.setItem(SESSION_STORAGE_KEY, sid);
                }
                resolvedSources = (payload.sources as SourceCitation[]) || [];
                resolvedActions = (payload.actions as UiAction[]) || [];
                if (resolvedActions.some((a) => a.type === 'contact_form')) {
                  setShowContactForm(true);
                }
              } else if (payload.event === 'token') {
                streamedText += String(payload.delta || '');
                if (!createdBubble) {
                  createdBubble = true;
                  setMessages((prev) => [
                    ...prev,
                    {
                      id: assistantId,
                      role: 'assistant',
                      content: streamedText,
                      timestamp: new Date(),
                      sources: resolvedSources,
                      actions: resolvedActions,
                    },
                  ]);
                } else {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantId ? { ...m, content: streamedText } : m,
                    ),
                  );
                }
              } else if (payload.event === 'done') {
                resolvedModel = String(payload.model || '');
                const finalText = String(payload.response || streamedText);
                resolvedSources = (payload.sources as SourceCitation[]) || resolvedSources;
                resolvedActions = (payload.actions as UiAction[]) || resolvedActions;
                if (!createdBubble) {
                  createdBubble = true;
                  setMessages((prev) => [
                    ...prev,
                    {
                      id: assistantId,
                      role: 'assistant',
                      content: finalText,
                      timestamp: new Date(),
                      model: resolvedModel,
                      sources: resolvedSources,
                      actions: resolvedActions,
                    },
                  ]);
                } else {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantId
                        ? {
                            ...m,
                            content: finalText,
                            model: resolvedModel,
                            sources: resolvedSources,
                            actions: resolvedActions,
                          }
                        : m,
                    ),
                  );
                }
              } else if (payload.event === 'error') {
                throw new Error(String(payload.detail || 'Stream error'));
              }
            }
          }

          if (!createdBubble) {
            throw new Error('No response tokens received');
          }
          return;
        }

        const response = await fetch(`${API_BASE}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: messageToSend,
            session_id: sessionId || undefined,
          }),
        });
        if (!response.ok) {
          throw new Error('Failed to reach Twin API');
        }
        const data = await response.json();
        if (data.session_id) {
          setSessionId(data.session_id);
          window.localStorage.setItem(SESSION_STORAGE_KEY, data.session_id);
        }
        const actions: UiAction[] = data.actions || [];
        if (actions.some((a) => a.type === 'contact_form')) {
          setShowContactForm(true);
        }
        setMessages((prev) => [
          ...prev,
          {
            id: assistantId,
            role: 'assistant',
            content: data.response,
            timestamp: new Date(),
            model: data.model,
            sources: data.sources || [],
            actions,
          },
        ]);
      } catch (error) {
        console.error('Twin chat error:', error);
        setMessages((prev) => [
          ...prev,
          {
            id: nextMessageId('error'),
            role: 'assistant',
            content:
              'The AI backend is temporarily unreachable. You can still download my updated CV directly, book an AI Discovery Call, or reach out via email.',
            timestamp: new Date(),
            actions: [
              {
                type: 'download_cv',
                label: 'Download Updated CV (PDF)',
                url: PERSONAL.resume,
                filename: 'Muhammad_Rana_Areeb_Sajid_CV.pdf',
              },
              {
                type: 'booking_link',
                label: 'Book AI Discovery Call',
                url: PERSONAL.bookingLink,
              },
            ],
          },
        ]);
      } finally {
        setIsLoading(false);
        setTimeout(() => inputRef.current?.focus(), 80);
      }
    },
    [input, isLoading, sessionId],
  );

  useEffect(() => {
    if (initialPrompt && consumedInitialRef.current !== initialPrompt && !isLoading) {
      consumedInitialRef.current = initialPrompt;
      void sendMessage(initialPrompt);
      onInitialPromptConsumed?.();
    }
  }, [initialPrompt, isLoading, onInitialPromptConsumed, sendMessage]);

  const handleResetChat = () => {
    if (sessionId) {
      fetch(`${API_BASE}/conversation/${encodeURIComponent(sessionId)}`, {
        method: 'DELETE',
      }).catch(() => {});
    }
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    setSessionId('');
    setMessages([]);
    setShowContactForm(false);
    setContactStatus('');
  };

  const handleActionClick = (action: UiAction) => {
    if (action.type === 'download_cv') {
      const target = action.url?.startsWith('http')
        ? action.url
        : `${API_BASE}${action.url || '/api/cv/download'}`;
      const link = document.createElement('a');
      link.href = backendHealth.online ? target : action.fallback_url || PERSONAL.resume;
      link.download = action.filename || 'Muhammad_Rana_Areeb_Sajid_CV.pdf';
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      link.remove();
      return;
    }
    if (action.type === 'booking_link' && action.url) {
      window.open(action.url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (action.type === 'contact_form') {
      setShowContactForm(true);
    }
  };

  const handleSubmitContact = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!contactConsent) {
      setContactStatus('Please check the consent box before submitting.');
      return;
    }
    setIsSubmittingContact(true);
    setContactStatus('');
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          company: contactCompany,
          purpose: contactPurpose,
          consent: contactConsent,
          session_id: sessionId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Could not save contact request.');
      }
      setContactStatus(data.message || 'Contact details saved for Areeb.');
      setContactName('');
      setContactEmail('');
      setContactCompany('');
      setContactPurpose('');
      setContactConsent(false);
    } catch (err) {
      setContactStatus(
        err instanceof Error ? err.message : 'Unable to save contact right now.',
      );
    } finally {
      setIsSubmittingContact(false);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white">
      {/* Pinned non-scrolling Twin Identity Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-black/8 bg-white px-3.5 py-2.5 sm:gap-3 sm:px-6 sm:py-3.5">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
          <div className="relative shrink-0" data-testid="twin-pinned-avatar">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/avatar-circle.png"
              alt="Muhammad Rana Areeb Sajid"
              className="h-11 w-11 rounded-full object-cover ring-2 ring-[#ff1f1f]/20 shadow-[0_12px_28px_-10px_rgba(255,31,31,0.45)] sm:h-16 sm:w-16"
            />
            <span
              className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-white bg-[#ff1f1f] sm:right-0.5 sm:bottom-0.5 sm:h-3.5 sm:w-3.5"
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">
            <p className="truncate font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#5e5e5e] sm:text-[10px]">
              <span className="font-semibold text-[#ff1f1f]">(AI)</span> — {subtitle}
            </p>
            <h3 className="twin-anton truncate text-[18px] leading-none tracking-[0.01em] text-[#0d0d0d] uppercase sm:text-[26px]">
              {title === "AREEB'S DIGITAL TWIN" ? (
                <>
                  AREEB&apos;S <span className="text-[#ff1f1f]">DIGITAL TWIN</span>
                </>
              ) : (
                title
              )}
            </h3>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#f6f6f6] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#0d0d0d]"
            data-testid="twin-status-badge"
          >
            {backendHealth.online ? (
              <Wifi className="h-3 w-3 text-[#ff1f1f]" />
            ) : (
              <WifiOff className="h-3 w-3 text-[#5e5e5e]" />
            )}
            <span className="hidden sm:inline">{backendHealth.label}</span>
          </span>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleResetChat}
              title="Start new conversation"
              className="inline-flex items-center gap-1 rounded-full border border-black/12 bg-white px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#5e5e5e] transition hover:border-[#ff1f1f] hover:text-[#ff1f1f]"
              data-testid="twin-new-chat"
            >
              <RotateCcw className="h-3 w-3" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/12 bg-[#f8f8f9] text-[#0d0d0d] transition-colors hover:border-[#ff1f1f] hover:bg-[#ff1f1f] hover:text-white"
              data-testid="twin-close"
              aria-label="Close AI Digital Twin"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Spacious independently scrollable conversation stage */}
      <div
        ref={messagesContainerRef}
        data-lenis-prevent
        className="flex-1 min-h-0 space-y-5 overflow-y-auto overscroll-contain bg-[radial-gradient(circle_at_85%_10%,rgba(255,31,31,0.05),transparent_48%),linear-gradient(180deg,#ffffff,#f7f7f8)] px-5 py-6 sm:px-7 sm:py-6"
        data-testid="twin-messages"
      >
        {messages.length === 0 && (
          <div className="mx-auto max-w-xl py-4 text-center sm:py-8">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#ff1f1f]">
              (AI) — Ask Me Anything
            </p>
            <h4 className="twin-anton mt-1.5 text-[28px] leading-none tracking-[-0.01em] text-[#0d0d0d] uppercase sm:text-[34px]">
              HELLO. I&apos;M AREEB&apos;S <span className="text-[#ff1f1f]">DIGITAL TWIN.</span>
            </h4>
            <p className="mx-auto mt-3 max-w-lg text-[14px] leading-[1.65] text-[#5e5e5e]">
              Ask about STZ Admin Portal, OmniZoé VR LMS, Restaurant AI POS, Rastify AI, Atlas
              Enterprise AI, HR Policy Copilot, or book an AI Discovery Call and download my CV.
            </p>

            {starterPrompts.length > 0 && (
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      void sendMessage(prompt);
                    }}
                    disabled={isLoading}
                    className="rounded-full border border-black/12 bg-white px-4 py-2 text-[12.5px] font-medium text-[#0d0d0d] shadow-[0_4px_14px_-6px_rgba(13,13,13,0.12)] transition hover:border-[#ff1f1f] hover:bg-[#ff1f1f] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    data-testid={`twin-starter-${prompt.slice(0, 16)}`}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {messages.map((message) => {
          const isUser = message.role === 'user';
          return (
            <div
              key={message.id}
              className={`flex items-end gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/avatar-circle.png"
                  alt="Areeb Digital Twin"
                  className="h-8 w-8 shrink-0 rounded-full object-cover shadow-sm"
                />
              )}

              <div
                className={`max-w-[84%] rounded-[20px] px-4.5 py-3.5 sm:max-w-[78%] ${
                  isUser
                    ? 'bg-[#ff1f1f] text-white shadow-[0_12px_28px_-10px_rgba(255,31,31,0.55)]'
                    : 'border border-black/10 bg-white text-[#222222] shadow-[0_10px_28px_-14px_rgba(13,13,13,0.14)]'
                }`}
              >
                {renderMessageContent(message.content, isUser)}

                {message.actions && message.actions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {message.actions.map((action, idx) => (
                      <button
                        key={`${action.type}-${idx}`}
                        type="button"
                        onClick={() => handleActionClick(action)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#ff1f1f]/30 bg-[#ff1f1f]/6 px-3 py-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.05em] text-[#ff1f1f] transition hover:bg-[#ff1f1f] hover:text-white"
                        data-testid={`twin-action-${action.type}`}
                      >
                        {action.type === 'download_cv' && <Download className="h-3.5 w-3.5" />}
                        {action.type === 'booking_link' && <Calendar className="h-3.5 w-3.5" />}
                        {action.label}
                      </button>
                    ))}
                  </div>
                )}

                {message.sources && message.sources.length > 0 && (
                  <details className="mt-3 border-t border-black/8 pt-2">
                    <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.08em] text-[#5e5e5e] hover:text-[#ff1f1f]">
                      Verified Sources ({message.sources.length})
                    </summary>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {message.sources.map((src, idx) => (
                        <span
                          key={`${src.source_path}-${idx}`}
                          className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-[#f6f6f7] px-2.5 py-0.5 font-mono text-[10px] text-[#5e5e5e]"
                        >
                          <FileText className="h-3 w-3 text-[#ff1f1f]" />
                          {src.section || src.title || src.source_path}
                        </span>
                      ))}
                    </div>
                  </details>
                )}

                <div className="mt-1.5 flex items-center justify-between gap-3">
                  <p
                    className={`font-mono text-[10px] ${
                      isUser ? 'text-white/75' : 'text-[#888888]'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                  {message.model && !isUser && (
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.04em] text-[#888888]">
                      {message.model}
                    </span>
                  )}
                </div>
              </div>

              {isUser && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0d0d0d] text-white">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-end justify-start gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/avatar-circle.png"
              alt="Areeb Digital Twin"
              className="h-8 w-8 shrink-0 rounded-full object-cover shadow-sm"
            />
            <div className="rounded-[20px] border border-black/10 bg-white px-4 py-3 shadow-sm">
              <div className="flex space-x-1.5">
                <div className="h-2 w-2 animate-bounce rounded-full bg-[#ff1f1f]" />
                <div className="delay-100 h-2 w-2 animate-bounce rounded-full bg-[#ff1f1f]/75" />
                <div className="delay-200 h-2 w-2 animate-bounce rounded-full bg-[#ff1f1f]/50" />
              </div>
            </div>
          </div>
        )}

        {showContactForm && (
          <form
            onSubmit={handleSubmitContact}
            className="space-y-3 rounded-[20px] border border-[#ff1f1f]/20 bg-white p-4 shadow-[0_14px_34px_-16px_rgba(255,31,31,0.2)]"
            data-testid="twin-contact-form"
          >
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#ff1f1f]">
                Consent-Based Contact Request
              </p>
              <button
                type="button"
                onClick={() => setShowContactForm(false)}
                className="font-mono text-[10.5px] uppercase text-[#5e5e5e] hover:text-[#0d0d0d]"
              >
                Hide
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Your name"
                className="rounded-xl border border-black/12 bg-[#fafafa] px-3 py-2 text-[13px] text-[#0d0d0d] placeholder:text-[#8a8a8a] outline-none focus:border-[#ff1f1f] focus:bg-white"
              />
              <input
                required
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="Email address"
                className="rounded-xl border border-black/12 bg-[#fafafa] px-3 py-2 text-[13px] text-[#0d0d0d] placeholder:text-[#8a8a8a] outline-none focus:border-[#ff1f1f] focus:bg-white"
              />
            </div>
            <input
              value={contactCompany}
              onChange={(e) => setContactCompany(e.target.value)}
              placeholder="Company (optional)"
              className="w-full rounded-xl border border-black/12 bg-[#fafafa] px-3 py-2 text-[13px] text-[#0d0d0d] placeholder:text-[#8a8a8a] outline-none focus:border-[#ff1f1f] focus:bg-white"
            />
            <input
              required
              value={contactPurpose}
              onChange={(e) => setContactPurpose(e.target.value)}
              placeholder="What would you like to discuss?"
              className="w-full rounded-xl border border-black/12 bg-[#fafafa] px-3 py-2 text-[13px] text-[#0d0d0d] placeholder:text-[#8a8a8a] outline-none focus:border-[#ff1f1f] focus:bg-white"
            />
            <label className="flex items-start gap-2 text-[12px] text-[#5e5e5e]">
              <input
                type="checkbox"
                checked={contactConsent}
                onChange={(e) => setContactConsent(e.target.checked)}
                className="mt-0.5 accent-[#ff1f1f]"
              />
              <span>
                I consent to storing my contact details so Areeb can follow up with me.
              </span>
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={isSubmittingContact}
                className="rounded-full bg-[#ff1f1f] px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-white transition hover:bg-[#0d0d0d] disabled:opacity-50"
              >
                {isSubmittingContact ? 'Saving...' : 'Save Contact Request'}
              </button>
              {contactStatus && (
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0d0d0d]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#ff1f1f]" />
                  {contactStatus}
                </span>
              )}
            </div>
          </form>
        )}
      </div>

      {/* Bottom quick-action bar & composer */}
      <div className="shrink-0 border-t border-black/8 bg-white px-4 py-3.5 sm:px-6 sm:py-4">
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              handleActionClick({
                type: 'download_cv',
                label: 'Download CV',
                url: '/api/cv/download',
                fallback_url: PERSONAL.resume,
                filename: 'Muhammad_Rana_Areeb_Sajid_CV.pdf',
              })
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-[#f8f8f9] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.05em] text-[#0d0d0d] transition hover:border-[#ff1f1f] hover:text-[#ff1f1f]"
          >
            <Download className="h-3 w-3 text-[#ff1f1f]" />
            CV PDF
          </button>
          <button
            type="button"
            onClick={() =>
              handleActionClick({
                type: 'booking_link',
                label: 'Book AI Discovery Call',
                url: PERSONAL.bookingLink,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-[#f8f8f9] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.05em] text-[#0d0d0d] transition hover:border-[#ff1f1f] hover:text-[#ff1f1f]"
          >
            <Calendar className="h-3 w-3 text-[#ff1f1f]" />
            Book Call
          </button>
          <button
            type="button"
            onClick={() => setShowContactForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-[#f8f8f9] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.05em] text-[#0d0d0d] transition hover:border-[#ff1f1f] hover:text-[#ff1f1f]"
          >
            Share Contact
          </button>
        </div>

        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Ask about STZ, Restaurant AI POS, Rastify, OmniZoé, or role fit..."
            className="flex-1 rounded-full border border-black/14 bg-[#f7f7f8] px-4 py-2.5 text-[13.5px] text-[#0d0d0d] placeholder:text-[#7a7a7a] focus:border-[#ff1f1f] focus:bg-white focus:outline-none"
            disabled={isLoading}
            autoFocus
            data-testid="twin-input"
          />
          <button
            onClick={() => {
              void sendMessage();
            }}
            disabled={!input.trim() || isLoading}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ff1f1f] text-white shadow-[0_10px_24px_-8px_rgba(255,31,31,0.65)] transition hover:bg-[#0d0d0d] disabled:cursor-not-allowed disabled:opacity-45"
            data-testid="twin-send"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
