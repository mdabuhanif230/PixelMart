"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Bot, MessageCircle, Send, Sparkles, Trash2, User, X } from "lucide-react";
import { api } from "@/lib/api";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface ChatResponse {
  success: boolean;
  reply: string;
  source: "gemini" | "fallback";
  model: string | null;
  catalogSize: number;
}

const WELCOME =
  "Hi! I'm Pixel Assistant 👋\n\nI can help you find digital products, explain checkout and downloads, or point you to the seller tools. Ask me anything!";

const SUGGESTIONS = [
  "What products do you have?",
  "How do I buy a product?",
  "How do downloads work?",
  "I want to sell on PixelMart",
];

/** Render plain text with clickable /product links and **bold** emphasis. */
export function MessageText({ content, onNavigate }: { content: string; onNavigate: () => void }) {
  const tokens = content.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\/products\/[a-zA-Z0-9]+)/g);
  return (
    <>
      {tokens.map((token, i) => {
        if (/^\*\*[^*]+\*\*$/.test(token)) {
          return <strong key={i}>{token.slice(2, -2)}</strong>;
        }
        const mdLink = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
        if (mdLink) {
          const label = mdLink[1];
          const href = mdLink[2];
          if (href.startsWith("/products/")) {
            return (
              <Link key={i} href={href} onClick={onNavigate} className="underline underline-offset-2 hover:text-volt">
                {label}
              </Link>
            );
          }
          return (
            <a key={i} href={href} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-volt">
              {label}
            </a>
          );
        }
        if (/^\/products\/[a-zA-Z0-9]+$/.test(token)) {
          return (
            <Link key={i} href={token} onClick={onNavigate} className="underline underline-offset-2 hover:text-volt">
              {token}
            </Link>
          );
        }
        return <span key={i}>{token}</span>;
      })}
    </>
  );
}

/**
 * Floating AI support chat. Talks only to POST /api/chatbot/chat — the
 * Gemini key never reaches the browser. Appears on every page via RootLayout.
 */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: "welcome", role: "assistant", content: WELCOME }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limited, setLimited] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const lastRequestRef = useRef<{ message: string; history: Array<{ role: "user" | "assistant"; content: string }> } | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading, open]);

  const request = async (content: string, history: Array<{ role: "user" | "assistant"; content: string }>) => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.post<ChatResponse>("/chatbot/chat", { message: content, history }, { anonymous: true });
      if (res.source === "fallback") setLimited(true);
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: "assistant", content: res.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The assistant is unavailable right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;

    // History is the conversation *before* this message; the server appends `message` itself.
    const history = messages
      .filter((m) => m.id !== "welcome")
      .slice(-12)
      .map(({ role, content: c }) => ({ role, content: c }));

    lastRequestRef.current = { message: content, history };
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", content }]);
    setInput("");
    await request(content, history);
  };

  const reset = () => {
    setMessages([{ id: "welcome", role: "assistant", content: WELCOME }]);
    setInput("");
    setError(null);
  };

  return (
    <div className="fixed bottom-3 right-3 z-50 flex flex-col items-end gap-3 sm:bottom-5 sm:right-5">
      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex h-[min(72vh,600px)] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)]"
            role="dialog"
            aria-label="PixelMart AI assistant"
          >
            {/* Header */}
            <div className="relative flex items-center gap-3 overflow-hidden border-b border-line bg-gradient-to-br from-surface-2 via-surface to-surface-2 px-4 py-3.5">
              <span className="pointer-events-none absolute -right-6 -top-10 size-28 rounded-full bg-volt/10 blur-2xl" />
              <span className="pointer-events-none absolute -bottom-12 left-10 size-24 rounded-full bg-iris/10 blur-2xl" />
              <div className="relative grid size-9 shrink-0 place-items-center rounded-xl bg-volt/15 text-volt">
                <Bot size={18} />
              </div>
              <div className="relative min-w-0 flex-1">
                <p className="font-display text-sm font-bold tracking-tight text-ink">Pixel Assistant</p>
                <p className="flex items-center gap-1.5 text-[11px] text-mute">
                  <span className={`size-1.5 rounded-full ${limited ? "bg-warning" : "bg-success animate-pulse-soft"}`} />
                  {limited ? "Limited mode" : "Online · powered by Gemini"}
                </p>
              </div>
              <button
                type="button"
                onClick={reset}
                title="New conversation"
                aria-label="Start a new conversation"
                className="grid size-8 place-items-center rounded-lg text-faint transition-colors hover:bg-line hover:text-ink"
              >
                <Trash2 size={15} />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close chat"
                aria-label="Close chat"
                className="grid size-8 place-items-center rounded-lg text-faint transition-colors hover:bg-line hover:text-ink"
              >
                <X size={17} />
              </button>
            </div>

            {/* Messages */}
            <div ref={listRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`flex gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div
                    className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-md ${
                      m.role === "user" ? "bg-volt text-obsidian" : "bg-iris/20 text-iris"
                    }`}
                  >
                    {m.role === "user" ? <User size={13} /> : <Sparkles size={13} />}
                  </div>
                  <div
                    className={`max-w-[82%] whitespace-pre-wrap rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      m.role === "user"
                        ? "rounded-tr-sm bg-volt text-obsidian"
                        : "rounded-tl-sm border border-line bg-surface-2 text-ink"
                    }`}
                  >
                    <MessageText content={m.content} onNavigate={() => setOpen(false)} />
                  </div>
                </motion.div>
              ))}

