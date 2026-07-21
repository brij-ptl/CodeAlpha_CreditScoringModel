'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Trash2, Sparkles, Building2 } from 'lucide-react';
import api from '@/lib/api';
import type { ChatMessage } from '@/types';

const QUICK_PROMPTS = [
  'How can I improve my credit score?',
  'Can I afford a ₹10,00,000 car loan?',
  'Why did my score decrease?',
  'Is my EMI ratio healthy?',
  'Should I close a credit card?',
  'How to reduce my debt faster?',
];

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load chat history
  useEffect(() => {
    (async () => {
      try {
        const res = await api.assistant.history();
        setMessages(res.messages);
      } catch {
        // No history
      } finally {
        setLoadingHistory(false);
      }
    })();
  }, []);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || sending) return;

    const userMsg: ChatMessage = { role: 'user', message: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await api.assistant.chat(text);
      setMessages((prev) => [...prev, { role: 'assistant', message: res.message }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', message: 'Sorry, I could not process your request. Please make sure your financial profile is set up.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  const clearHistory = async () => {
    try {
      await api.assistant.clearHistory();
      setMessages([]);
    } catch {
      // Ignore
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col font-sans">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--color-deep-navy)]">Private Banking Concierge</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Personalized institutional financial advice</p>
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearHistory}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
          >
            <Trash2 size={14} />
            Clear Session
          </button>
        )}
      </div>

      {/* Messages area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-6 pr-4 pb-4"
      >
        {loadingHistory ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-8 h-8 border-2 border-[var(--color-gold)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <motion.div
            className="flex flex-col items-center justify-center h-full text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="w-20 h-20 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mb-6 shadow-inner">
              <Building2 size={36} className="text-[var(--color-deep-navy)]" />
            </div>
            <h3 className="text-xl font-bold text-[var(--color-deep-navy)] mb-2">Welcome to your Financial Concierge</h3>
            <p className="text-sm text-slate-500 max-w-md mb-8 leading-relaxed">
              Ask me anything about your institutional portfolio, credit scoring, or general financial planning. I am ready to assist.
            </p>

            {/* Quick prompts */}
            <div className="grid grid-cols-2 gap-3 max-w-2xl w-full">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="text-left px-5 py-4 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-600 shadow-sm hover:border-[rgba(200,169,107,0.4)] hover:shadow-md transition-all"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role !== 'user' && (
                  <div className="w-8 h-8 rounded-full bg-[var(--color-deep-navy)] flex items-center justify-center shadow-sm mr-3 mt-1 flex-shrink-0">
                    <Sparkles size={14} className="text-[var(--color-gold)]" />
                  </div>
                )}
                
                <div
                  className={`max-w-[75%] px-6 py-4 shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-[var(--color-deep-navy)] text-white rounded-2xl rounded-tr-sm'
                      : 'bg-white border border-slate-200 text-slate-700 rounded-2xl rounded-tl-sm'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">
                      {/* Simple markdown rendering */}
                      {msg.message.split('\n').map((line, j) => {
                        if (line.startsWith('## ')) {
                          return <p key={j} className="text-[var(--color-deep-navy)] font-bold text-base mb-2 mt-4 first:mt-0">{line.replace('## ', '')}</p>;
                        }
                        if (line.startsWith('**') && line.endsWith('**')) {
                          return <p key={j} className="text-[var(--color-deep-navy)] font-bold mt-2">{line.replace(/\*\*/g, '')}</p>;
                        }
                        if (line.includes('**')) {
                          const parts = line.split(/(\*\*.*?\*\*)/g);
                          return (
                            <p key={j} className="mb-1">
                              {parts.map((part, k) =>
                                part.startsWith('**') ? (
                                  <strong key={k} className="text-[var(--color-deep-navy)] font-bold">{part.replace(/\*\*/g, '')}</strong>
                                ) : (
                                  <span key={k}>{part}</span>
                                )
                              )}
                            </p>
                          );
                        }
                        if (line.trim() === '') return <div key={j} className="h-2" />;
                        return <p key={j} className="mb-1">{line}</p>;
                      })}
                    </div>
                  ) : (
                    <p className="text-sm font-medium">{msg.message}</p>
                  )}
                </div>
              </motion.div>
            ))}

            {/* Typing indicator */}
            {sending && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="w-8 h-8 rounded-full bg-[var(--color-deep-navy)] flex items-center justify-center shadow-sm mr-3 mt-1 flex-shrink-0">
                  <Sparkles size={14} className="text-[var(--color-gold)]" />
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-6 py-5 shadow-sm">
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="w-2 h-2 bg-[var(--color-gold)] rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Quick chips (visible when messages exist) */}
      {messages.length > 0 && (
        <div className="flex gap-2 mb-3 overflow-x-auto pb-2 pt-2 scrollbar-none">
          {QUICK_PROMPTS.slice(0, 4).map((prompt) => (
            <button
              key={prompt}
              onClick={() => sendMessage(prompt)}
              disabled={sending}
              className="flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-[rgba(200,169,107,0.4)] hover:text-[var(--color-deep-navy)] transition-all shadow-sm disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="bg-white border border-slate-200 rounded-2xl p-2 flex items-center gap-2 shadow-sm">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message your concierge..."
          disabled={sending}
          className="flex-1 px-4 py-3 bg-transparent text-sm text-[var(--color-deep-navy)] font-medium placeholder:text-slate-400 focus:outline-none disabled:opacity-50"
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || sending}
          className="w-12 h-12 flex items-center justify-center rounded-xl bg-[var(--color-gold)] text-white disabled:opacity-40 hover:bg-[#B8955A] hover:shadow-md transition-all flex-shrink-0"
        >
          <Send size={18} className="ml-1" />
        </button>
      </div>
    </div>
  );
}
