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
                <strong key={`${segment}-${index}`} className="font-semibold text-white">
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
                        <p key={`heading-${index}`} className="text-base font-semibold text-white">
                            {renderInlineMarkdown(headingText)}
                        </p>
                    );
                }

                if (trimmed.startsWith('- ')) {
                    return (
                        <div key={`bullet-${index}`} className="flex gap-3">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-red-300" />
                            <p className="min-w-0 text-sm leading-6 text-inherit">
                                {renderInlineMarkdown(trimmed.slice(2))}
                            </p>
                        </div>
                    );
                }

                return (
                    <p key={`line-${index}`} className="text-sm leading-6 text-inherit">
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
        fetch('/avatar.png', { method: 'HEAD' })
            .then((response) => setHasAvatar(response.ok))
            .catch(() => setHasAvatar(false));
    }, []);

    const sendMessage = async (prefilledMessage?: string) => {
        const messageToSend = (prefilledMessage ?? input).trim();
        if (!messageToSend || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: messageToSend,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: userMessage.content,
                    session_id: sessionId || undefined,
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to send message');
            }

            const data = await response.json();

            if (!sessionId) {
                setSessionId(data.session_id);
            }

            const assistantMessage: Message = {
                id: `${Date.now()}-assistant`,
                role: 'assistant',
                content: data.response,
                timestamp: new Date(),
            };

            setMessages((prev) => [...prev, assistantMessage]);
        } catch (error) {
            console.error('Error:', error);
            const errorMessage: Message = {
                id: `${Date.now()}-error`,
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
        <div className="flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-red-950/60 bg-[#090506] shadow-[0_28px_80px_rgba(0,0,0,0.58)]">
            <div className="rounded-t-[1.6rem] border-b border-red-950/70 bg-[linear-gradient(135deg,#250608,#120607)] p-5 text-white">
                <h2 className="flex items-center gap-2 text-xl font-semibold">
                    <Bot className="h-6 w-6 text-red-300" />
                    {title}
                </h2>
                <p className="mt-1 text-sm text-red-100/70">{subtitle}</p>
            </div>

            <div
                ref={messagesContainerRef}
                className="flex-1 space-y-4 overflow-y-auto bg-[radial-gradient(circle_at_top,_rgba(127,29,29,0.16),_transparent_38%),linear-gradient(180deg,#0a0607,#13090b)] p-4"
            >
                {messages.length === 0 && (
                    <div className="mt-8 text-center text-red-50/72">
                        {hasAvatar ? (
                            <img
                                src="/avatar.png"
                                alt="Digital Twin Avatar"
                                className="mx-auto mb-3 h-20 w-20 rounded-[1.5rem] border-2 border-red-950/70 object-cover shadow-lg"
                            />
                        ) : (
                            <Bot className="mx-auto mb-3 h-12 w-12 text-red-300/75" />
                        )}

                        <p className="text-base text-red-50">Hello. I&apos;m Areeb&apos;s digital twin.</p>
                        <p className="mt-2 text-sm text-red-100/65">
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
                                        className="rounded-full border border-red-900/70 bg-red-950/35 px-3 py-2 text-sm text-red-50 transition hover:border-red-500 hover:bg-red-900/45 disabled:cursor-not-allowed disabled:opacity-50"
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
                                    <img
                                        src="/avatar.png"
                                        alt="Digital Twin Avatar"
                                        className="h-8 w-8 rounded-xl border border-red-950/70 object-cover"
                                    />
                                ) : (
                                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-950/80">
                                        <Bot className="h-5 w-5 text-red-100" />
                                    </div>
                                )}
                            </div>
                        )}

                        <div
                            className={`max-w-[76%] rounded-2xl p-3 ${
                                message.role === 'user'
                                    ? 'bg-[linear-gradient(135deg,#7f1d1d,#450a0a)] text-white'
                                    : 'border border-red-950/70 bg-[#16090b] text-red-50'
                            }`}
                        >
                            {renderMessageContent(message.content)}
                            <p
                                className={`mt-1 text-xs ${
                                    message.role === 'user' ? 'text-red-100/70' : 'text-red-100/45'
                                }`}
                            >
                                {message.timestamp.toLocaleTimeString()}
                            </p>
                        </div>

                        {message.role === 'user' && (
                            <div className="flex-shrink-0">
                                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-800">
                                    <User className="h-5 w-5 text-white" />
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {isLoading && (
                    <div className="flex justify-start gap-3">
                        <div className="flex-shrink-0">
                            {hasAvatar ? (
                                <img
                                    src="/avatar.png"
                                    alt="Digital Twin Avatar"
                                    className="h-8 w-8 rounded-xl border border-red-950/70 object-cover"
                                />
                            ) : (
                                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-950/80">
                                    <Bot className="h-5 w-5 text-red-100" />
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-red-950/70 bg-[#16090b] p-3">
                            <div className="flex space-x-2">
                                <div className="h-2 w-2 animate-bounce rounded-full bg-red-300/70" />
                                <div className="delay-100 h-2 w-2 animate-bounce rounded-full bg-red-300/70" />
                                <div className="delay-200 h-2 w-2 animate-bounce rounded-full bg-red-300/70" />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="rounded-b-[1.6rem] border-t border-red-950/70 bg-[#0d0607] p-4">
                <div className="flex gap-2">
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        onKeyDown={handleKeyPress}
                        placeholder="Ask about projects, RAG systems, or availability..."
                        className="flex-1 rounded-xl border border-red-900/65 bg-[#14090b] px-4 py-3 text-sm text-red-50 placeholder:text-red-100/35 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-red-600"
                        disabled={isLoading}
                        autoFocus
                    />
                    <button
                        onClick={() => {
                            void sendMessage();
                        }}
                        disabled={!input.trim() || isLoading}
                        className="rounded-xl bg-[linear-gradient(135deg,#b91c1c,#7f1d1d)] px-4 py-2 text-white transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Send className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
