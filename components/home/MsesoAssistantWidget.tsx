'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { 
  X, 
  MessageSquare, 
  CornerDownLeft, 
  Loader2,
  RotateCcw,
  Sparkles,
  Copy,
  Check,
  ChevronDown,
  ShieldCheck,
  Send
} from 'lucide-react';
import { ChatMessage } from '@/types/assistant';
import { getAssistantResponse } from '@/services/mock/assistant.mock';

const STARTER_PROMPTS = [
  { label: 'What does Mseso do?', desc: 'Learn about our core safety features' },
  { label: 'How do safe routes work?', desc: 'Understand AI route optimization' },
  { label: 'How can I request a demo?', desc: 'Schedule a 30-min walkthrough' }
];

export default function MsesoAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputQuery, setInputQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showTooltip, setShowTooltip] = useState(true);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      // Auto-focus input when opened
      setTimeout(() => textareaRef.current?.focus(), 150);
    }
  }, [messages, isOpen]);

  // Keyboard shortcut: Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || isLoading) return;

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInputQuery('');
    setIsLoading(true);

    try {
      const responseText = await getAssistantResponse(query);
      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'assistant',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error('Error fetching assistant response:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleOpen = () => {
    setIsOpen((prev) => !prev);
    setShowTooltip(false);
  };

  return (
    <>
      {/* Backdrop overlay for mobile screens when open */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs sm:hidden z-40 transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Floating Action Area */}
      <div className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-50 flex items-center gap-3">
        {/* Proactive Welcome Pill (Dismissible tooltip when closed) */}
        {!isOpen && showTooltip && (
          <div className="hidden md:flex items-center gap-2 bg-slate-900/95 text-white text-xs font-medium px-3.5 py-2 rounded-2xl shadow-xl border border-slate-700/80 animate-in fade-in slide-in-from-right-3 duration-300">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#27EAEA] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#27EAEA]"></span>
            </span>
            <span>Have questions? Chat with AI</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowTooltip(false);
              }}
              className="ml-1 text-slate-400 hover:text-white transition-colors"
              aria-label="Dismiss chat tooltip"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )}

        {/* Trigger Button */}
        <button
          type="button"
          onClick={toggleOpen}
          aria-label={isOpen ? "Close Mseso AI Assistant" : "Open Mseso AI Assistant"}
          aria-expanded={isOpen}
          className="size-14 rounded-full bg-[#27EAEA] hover:bg-[#1fd4d4] text-slate-950 shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer border-2 border-white/60"
        >
          {isOpen ? (
            <X className="size-6 stroke-[2.5]" />
          ) : (
            <div className="relative">
              <MessageSquare className="size-6 stroke-[2.2]" />
              <span className="absolute -top-1 -right-1 size-3 rounded-full bg-[#0C1C45] border-2 border-white" />
            </div>
          )}
        </button>
      </div>

      {/* Assistant Window Container */}
      {isOpen && (
        <div 
          role="dialog"
          aria-label="Mseso AI Assistant"
          aria-modal="true"
          className="fixed bottom-0 inset-x-0 sm:inset-auto sm:bottom-24 sm:right-6 w-full sm:w-[410px] max-w-full sm:max-w-[410px] h-[calc(100vh-3.5rem)] sm:h-[580px] max-h-[calc(100vh-3.5rem)] sm:max-h-[min(580px,calc(100vh-7.5rem))] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border-t sm:border border-slate-200/90 overflow-hidden z-50 flex flex-col animate-in fade-in slide-in-from-bottom-5 duration-200"
        >
          
          {/* Header */}
          <div className="bg-[#0C1C45] text-white px-4 py-3.5 flex items-center justify-between border-b border-white/10 shrink-0 select-none">
            <div className="flex items-center gap-3">
              <div className="relative size-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center p-1.5 shrink-0 overflow-hidden shadow-inner">
                <Image
                  src="/images/home/logo.png"
                  alt="Mseso Logo"
                  width={32}
                  height={32}
                  className="size-full object-contain"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold tracking-tight text-white">Mseso Assistant</h3>
                  <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-300 text-[10px] font-medium px-2 py-0.5 rounded-full border border-emerald-400/30">
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Online
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 flex items-center gap-1 mt-0.5">
                  <ShieldCheck className="size-3 text-[#27EAEA]" />
                  AI Safety Platform Advisor
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  title="Clear chat history"
                  aria-label="Clear chat history"
                  className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="size-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Minimize window"
                aria-label="Close assistant"
                className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                <ChevronDown className="size-5 sm:hidden" />
                <X className="size-4 hidden sm:block" />
              </button>
            </div>
          </div>

          {/* Conversation Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
            {messages.length === 0 ? (
              /* Welcome Hero & Starter Prompts */
              <div className="h-full flex flex-col justify-between py-2">
                <div className="bg-white rounded-2xl p-4 border border-slate-200/70 shadow-xs space-y-3">
                  <div className="flex items-center gap-2 text-[#0C1C45] font-semibold text-xs uppercase tracking-wider">
                    <Sparkles className="size-4 text-[#27EAEA]" />
                    <span>Welcome to Mseso AI</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Ask me anything about our platform, real-time safe route optimization, emergency alerts, or how to get started with a demo.
                  </p>
                </div>

                <div className="space-y-2 my-auto pt-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1 block">
                    Suggested topics
                  </span>
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt.label}
                      type="button"
                      onClick={() => handleSendMessage(prompt.label)}
                      className="w-full text-left bg-white hover:bg-slate-100/80 border border-slate-200 rounded-2xl p-3 text-xs transition-all shadow-2xs group flex items-start justify-between gap-3 cursor-pointer"
                    >
                      <div>
                        <div className="font-medium text-slate-800 group-hover:text-[#0C1C45] transition-colors">
                          {prompt.label}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {prompt.desc}
                        </div>
                      </div>
                      <Send className="size-3.5 text-slate-400 group-hover:text-[#0C1C45] transition-colors shrink-0 mt-0.5" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* Messages List */
              <div className="space-y-3.5">
                {messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} group`}
                    >
                      <div className={`flex items-end gap-2 max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                        {!isUser && (
                          <div className="size-6 rounded-lg bg-[#0C1C45] text-white flex items-center justify-center p-1 shrink-0 shadow-xs mb-1">
                            <Image
                              src="/images/home/logo.png"
                              alt="Mseso"
                              width={16}
                              height={16}
                              className="size-full object-contain"
                            />
                          </div>
                        )}
                        <div
                          className={`relative rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs ${
                            isUser
                              ? 'bg-[#0C1C45] text-white rounded-br-xs'
                              : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                          <div className="flex items-center justify-between gap-3 mt-1.5 pt-1 border-t border-current/10 text-[9px] opacity-70">
                            <span>{msg.timestamp}</span>
                            {!isUser && (
                              <button
                                type="button"
                                onClick={() => handleCopyText(msg.id, msg.text)}
                                title="Copy message"
                                aria-label="Copy message text"
                                className="hover:opacity-100 transition-opacity cursor-pointer flex items-center gap-0.5"
                              >
                                {copiedId === msg.id ? (
                                  <>
                                    <Check className="size-3 text-emerald-600" />
                                    <span className="text-emerald-600 font-medium">Copied</span>
                                  </>
                                ) : (
                                  <Copy className="size-3" />
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {isLoading && (
                  <div className="flex items-end gap-2">
                    <div className="size-6 rounded-lg bg-[#0C1C45] text-white flex items-center justify-center p-1 shrink-0 shadow-xs mb-1">
                      <Image
                        src="/images/home/logo.png"
                        alt="Mseso"
                        width={16}
                        height={16}
                        className="size-full object-contain"
                      />
                    </div>
                    <div className="bg-white border border-slate-200/80 text-slate-600 rounded-2xl rounded-bl-xs px-4 py-3 text-xs flex items-center gap-2 shadow-2xs">
                      <Loader2 className="size-3.5 animate-spin text-[#0C1C45]" />
                      <span className="font-medium text-slate-500">Mseso is thinking...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            )}
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-white border-t border-slate-200/80 shrink-0">
            <div className="border border-slate-200 focus-within:border-[#0C1C45] focus-within:ring-2 focus-within:ring-[#0C1C45]/10 rounded-2xl p-2.5 transition-all bg-white flex flex-col justify-between min-h-[90px]">
              <textarea
                ref={textareaRef}
                rows={2}
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Ask Mseso Assistant..."
                className="w-full text-xs text-slate-800 placeholder-slate-400 focus:outline-none resize-none bg-transparent"
              />

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <span className="text-[10px] text-slate-400">
                  Press <kbd className="font-sans px-1 py-0.5 bg-slate-100 rounded text-slate-500">Enter</kbd> to send
                </span>
                <button
                  type="button"
                  onClick={() => handleSendMessage()}
                  disabled={isLoading || !inputQuery.trim()}
                  aria-label="Send message"
                  className="h-7 px-3 rounded-lg bg-[#0C1C45] hover:bg-[#162a5c] active:scale-95 text-white text-xs font-medium flex items-center gap-1.5 transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                >
                  <span>Send</span>
                  <CornerDownLeft className="size-3.5 text-[#27EAEA]" />
                </button>
              </div>
            </div>
          </div>

        </div>
      )}
    </>
  );
}
