'use client';

import { useEffect, useRef, useState } from 'react';
import { Bot, Send, User } from 'lucide-react';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

interface TwinProps {
    title?: string;
    subtitle?: string;
    starterPrompts?: string[];
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
    const segments = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
    return segments.map((segment, index) => {
        if (segment.startsWith('**') && segment.endsWith('**')) {
            return (
                <strong key={`${segment}-${index}`} className="font-semibold text-bone">
                    {segment.slice(2, -2)}
                </strong>
            );
        }
        return <span key={`${segment}-${index}`}>{segment}</span>;
    });
}

function renderMessageContent(content: string): React.ReactNode {
    const lines = content.split('\n');

    return (
        <div className="space-y-3">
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
                            className="font-display text-base font-medium text-bone"
                        >
                            {renderInlineMarkdown(headingText)}
                        </p>
                    );
                }

                if (trimmed.startsWith('- ')) {
                    return (
                        <div key={`bullet-${index}`} className="flex gap-3">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--amber)]" />
                            <p className="min-w-0 text-[13.5px] leading-6 text-inherit">
                                {renderInlineMarkdown(trimmed.slice(2))}
                            </p>
                        </div>
                    );
                }

                return (
                    <p key={`line-${index}`} className="text-[13.5px] leading-6 text-inherit">
                        {renderInlineMarkdown(trimmed)}
                    </p>
                );
            })}
        </div>
    );
}

export default function Twin({
    title = 'AI Digital Twin',
    subtitle = 'Grounded in portfolio context and ready for recruiter questions',
    starterPrompts = [],
}: TwinProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [sessionId, setSessionId] = useState<string>('');
    const [hasAvatar, setHasAvatar] = useState(false);

    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const messageIdRef = useRef(0);

    useEffect(() => {
        const container = messagesContainerRef.current;
        if (!container) {
            return;
        }

        container.scrollTo({
            top: container.scrollHeight,
            behavior: 'smooth',
        });
    }, [messages, isLoading]);

    useEffect(() => {
        fetch('/profile.png', { method: 'HEAD' })
            .then((response) => setHasAvatar(response.ok))
            .catch(() => setHasAvatar(false));
    }, []);

    const sendMessage = async (prefilledMessage?: string) => {
        const messageToSend = (prefilledMessage ?? input).trim();
        if (!messageToSend || isLoading) return;

        const nextMessageId = (suffix: string) => {
            messageIdRef.current += 1;
            return `${messageIdRef.current}-${suffix}`;
        };

        const userMessage: Message = {
            id: nextMessageId('user'),
            role: 'user',
            content: messageToSend,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/chat`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        message: userMessage.content,
                        session_id: sessionId || undefined,
                    }),
                },
            );

            if (!response.ok) {
                throw new Error('Failed to send message');
            }

            const data = await response.json();

            if (!sessionId) {
                setSessionId(data.session_id);
            }

            const assistantMessage: Message = {
                id: nextMessageId('assistant'),
                role: 'assistant',
                content: data.response,
                timestamp: new Date(),
            };

            setMessages((prev) => [...prev, assistantMessage]);
        } catch (error) {
            console.error('Error:', error);
            const errorMessage: Message = {
                id: nextMessageId('error'),
                role: 'assistant',
                content: 'Sorry, I hit an error while replying. Please try again in a moment.',
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
            setTimeout(() => {
                inputRef.current?.focus();
            }, 80);
        }
    };

    const handleKeyPress = (event: React.KeyboardEvent) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            void sendMessage();
        }
    };

    return (
        <div className="flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-line-strong bg-[var(--ink-1)] shadow-[0_28px_80px_rgba(0,0,0,0.58)]">
            <div className="rounded-t-[1.6rem] border-b border-line bg-[linear-gradient(135deg,#160b10,#0a0709)] p-5">
                <h2 className="flex items-center gap-2 font-display text-xl font-medium text-bone">
                    <Bot className="h-5 w-5 text-[var(--crimson)]" />
                    {title}
                </h2>
                <p className="mt-1 text-[13px] text-bone-dim">{subtitle}</p>
            </div>

            <div
                ref={messagesContainerRef}
                className="flex-1 space-y-4 overflow-y-auto bg-[radial-gradient(circle_at_top,_rgba(139,31,46,0.16),_transparent_42%),linear-gradient(180deg,#0a0709,#13090b)] p-4"
                data-testid="twin-messages"
            >
                {messages.length === 0 && (
                    <div className="mt-6 text-center">
                        {hasAvatar ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                                src="/profile.png"
                                alt="Digital Twin Avatar"
                                className="mx-auto mb-3 h-20 w-20 rounded-[1.5rem] border border-line-strong object-cover shadow-lg"
                            />
                        ) : (
                            <Bot className="mx-auto mb-3 h-12 w-12 text-[var(--crimson)]/75" />
                        )}

                        <p className="font-display text-base text-bone">
                            Hello. I&apos;m Areeb&apos;s digital twin.
                        </p>
                        <p className="mt-2 text-[13px] text-bone-dim">
                            Ask about projects, production AI, architecture decisions, or role fit.
                        </p>

                        {starterPrompts.length > 0 && (
                            <div className="mx-auto mt-6 flex max-w-xl flex-wrap justify-center gap-2">
                                {starterPrompts.map((prompt) => (
                                    <button
                                        key={prompt}
                                        type="button"
                                        onClick={() => {
                                            void sendMessage(prompt);
                                        }}
                                        disabled={isLoading}
                                        className="rounded-full border border-line-strong bg-[var(--ink-2)] px-3 py-2 text-[12.5px] text-bone-dim transition hover:border-[rgba(217,74,94,0.5)] hover:bg-[rgba(139,31,46,0.18)] hover:text-bone disabled:cursor-not-allowed disabled:opacity-50"
                                        data-testid={`twin-starter-${prompt.slice(0, 16)}`}
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        {message.role === 'assistant' && (
                            <div className="flex-shrink-0">
                                {hasAvatar ? (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                        src="/profile.png"
                                        alt="Digital Twin Avatar"
                                        className="h-8 w-8 rounded-xl border border-line object-cover"
                                    />
                                ) : (
                                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--ink-2)]">
                                        <Bot className="h-5 w-5 text-bone" />
                                    </div>
                                )}
                            </div>
                        )}

                        <div
                            className={`max-w-[76%] rounded-2xl p-3 ${
                                message.role === 'user'
                                    ? 'bg-[linear-gradient(135deg,var(--oxblood),#3a0d16)] text-bone shadow-lg'
                                    : 'border border-line bg-[var(--ink-2)] text-bone-dim'
                            }`}
                        >
                            {renderMessageContent(message.content)}
                            <p
                                className={`mt-1 font-mono text-[10.5px] tracking-wider ${
                                    message.role === 'user' ? 'text-bone/70' : 'text-mute-deep'
                                }`}
                            >
                                {message.timestamp.toLocaleTimeString()}
                            </p>
                        </div>

                        {message.role === 'user' && (
                            <div className="flex-shrink-0">
                                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--ink-3)]">
                                    <User className="h-5 w-5 text-bone" />
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {isLoading && (
                    <div className="flex justify-start gap-3">
                        <div className="flex-shrink-0">
                            {hasAvatar ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                    src="/profile.png"
                                    alt="Digital Twin Avatar"
                                    className="h-8 w-8 rounded-xl border border-line object-cover"
                                />
                            ) : (
                                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--ink-2)]">
                                    <Bot className="h-5 w-5 text-bone" />
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-line bg-[var(--ink-2)] p-3">
                            <div className="flex space-x-2">
                                <div className="h-2 w-2 animate-bounce rounded-full bg-[var(--amber)]/80" />
                                <div className="delay-100 h-2 w-2 animate-bounce rounded-full bg-[var(--amber)]/80" />
                                <div className="delay-200 h-2 w-2 animate-bounce rounded-full bg-[var(--amber)]/80" />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="rounded-b-[1.6rem] border-t border-line bg-[var(--ink-1)] p-4">
                <div className="flex gap-2">
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        onKeyDown={handleKeyPress}
                        placeholder="Ask about projects, RAG systems, or availability..."
                        className="flex-1 rounded-xl border border-line bg-[var(--ink-2)] px-4 py-3 text-[13.5px] text-bone placeholder:text-mute-deep focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[var(--crimson)]"
                        disabled={isLoading}
                        autoFocus
                        data-testid="twin-input"
                    />
                    <button
                        onClick={() => {
                            void sendMessage();
                        }}
                        disabled={!input.trim() || isLoading}
                        className="rounded-xl bg-[linear-gradient(135deg,var(--oxblood),#3a0d16)] px-4 py-2 text-bone transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[var(--crimson)] disabled:cursor-not-allowed disabled:opacity-50"
                        data-testid="twin-send"
                    >
                        <Send className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
