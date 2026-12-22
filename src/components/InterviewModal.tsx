import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {
  getApiBaseUrl,
  InterviewMessage,
  InterviewMode,
  sendInterviewMessage,
  STARTER_PROMPTS,
} from '../data/interviewMock';
import { gsap, useGSAP } from '../lib/gsap';

interface InterviewModalProps {
  introDone: boolean;
  mobileOpen: boolean;
  focusSignal: number;
  onMobileOpen: () => void;
  onMobileClose: () => void;
}

const MODE_OPTIONS: Array<{ id: InterviewMode; label: string }> = [
  { id: 'recruiter', label: 'Recruiter Q&A' },
  { id: 'technical', label: 'Technical Mock' },
];

const RAG_STAGES = [
  { key: 'query', label: 'Query' },
  { key: 'retrieve', label: 'Retrieve' },
  { key: 'context', label: 'Context' },
  { key: 'answer', label: 'Answer' },
] as const;

function createWelcomeMessage(mode: InterviewMode): InterviewMessage {
  return {
    id: `welcome-${mode}-${Date.now()}`,
    role: 'assistant',
    mode,
    createdAt: Date.now(),
    content:
      mode === 'recruiter'
        ? "Welcome to Anshul's Digital Interview. Ask about his projects, role, tech stack, or AI engineering journey."
        : "Technical Mock active. Challenge me on the Red Thread streaming pipeline, context budgets, agent guardrails, or CLIF's PostgreSQL schema.",
    source: 'portfolioData.ts · Preview mode',
  };
}

export function InterviewModal({
  introDone,
  mobileOpen,
  focusSignal,
  onMobileOpen,
  onMobileClose,
}: InterviewModalProps) {
  const [mode, setMode] = useState<InterviewMode>('recruiter');
  const [messages, setMessages] = useState<InterviewMessage[]>([
    createWelcomeMessage('recruiter'),
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [ragStage, setRagStage] = useState<number>(-1);

  const panelRef = useRef<HTMLElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const stageTimersRef = useRef<number[]>([]);
  const isCompactRef = useRef(false);
  const isTransitioningRef = useRef(false);
  const transitionFnRef = useRef<((toCompact: boolean, instant?: boolean) => void) | null>(null);
  const hasLiveBackend = Boolean(getApiBaseUrl());

  const clearStageTimers = () => {
    stageTimersRef.current.forEach((id) => window.clearTimeout(id));
    stageTimersRef.current = [];
  };

  useEffect(() => clearStageTimers, []);

  useEffect(() => {
    if (focusSignal === 0) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focusSignal]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') onMobileClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onMobileClose]);

  useEffect(() => {
    if (messages.length <= 1) return;
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  // Desktop: staggered reveal after Orb + one-scroll complete morph (no stuck in-between states)
  useGSAP(
    () => {
      const panel = panelRef.current;
      if (!panel) return;
      const mm = gsap.matchMedia();

      const getExpandedWidth = () => Math.max(360, window.innerWidth - 32);
      const getCompactWidth = () => Math.max(340, window.innerWidth / 3 - 24);
      const HERO_SNAP_Y = 540;

      const transitionState = (toCompact: boolean, instant = false) => {
        if (isCompactRef.current === toCompact && !instant) return;
        isCompactRef.current = toCompact;

        const targetWidth = toCompact ? getCompactWidth() : getExpandedWidth();
        const targetScrollY = toCompact ? HERO_SNAP_Y : 0;
        const hintEls = panel.querySelectorAll('[data-di-scroll-hint]');

        if (instant) {
          gsap.set(panel, { width: targetWidth });
          gsap.set(hintEls, { autoAlpha: toCompact ? 0 : 1 });
          if (toCompact && window.scrollY < HERO_SNAP_Y) {
            window.scrollTo({ top: HERO_SNAP_Y, behavior: 'instant' as ScrollBehavior });
          }
          return;
        }

        isTransitioningRef.current = true;
        gsap.killTweensOf(panel);
        gsap.killTweensOf(hintEls);

        const scrollProxy = { y: window.scrollY };

        const tl = gsap.timeline({
          onComplete: () => {
            window.scrollTo({ top: targetScrollY, behavior: 'instant' as ScrollBehavior });
            gsap.set(panel, { width: targetWidth });
            isTransitioningRef.current = false;
          },
        });

        // Animate BOTH width AND scrollY on the exact same timeline (zero race, zero CSS scroll-smooth conflict!)
        tl.to(
          panel,
          {
            width: targetWidth,
            duration: 0.56,
            ease: 'power3.inOut',
          },
          0
        )
          .to(
            scrollProxy,
            {
              y: targetScrollY,
              duration: 0.56,
              ease: 'power3.inOut',
              onUpdate: () => {
                window.scrollTo({ top: scrollProxy.y, behavior: 'instant' as ScrollBehavior });
              },
            },
            0
          )
          .to(
            hintEls,
            {
              autoAlpha: toCompact ? 0 : 1,
              y: toCompact ? 6 : 0,
              duration: 0.24,
              ease: 'power2.out',
            },
            toCompact ? 0 : 0.28
          );
      };

      transitionFnRef.current = transitionState;

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        if (!introDone) {
          gsap.set('[data-di-part], [data-di-chip]', { autoAlpha: 0, y: 10 });
          gsap.set(panel, { width: getExpandedWidth() });
          isCompactRef.current = false;
          isTransitioningRef.current = false;
          return;
        }

        // Initial placement matching current scrollY
        const startCompact = window.scrollY >= 120;
        transitionState(startCompact, true);

        // Staggered internal reveal right as the orb hands off
        const intro = gsap.timeline({
          defaults: { ease: 'power3.out' },
        });

        intro
          .to('[data-di-part]', {
            autoAlpha: 1,
            y: 0,
            duration: 0.34,
            stagger: 0.05,
            clearProps: 'transform,opacity,visibility',
          })
          .to(
            '[data-di-chip]',
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.28,
              stagger: 0.04,
              clearProps: 'transform,opacity,visibility',
            },
            '-=0.18'
          );

        // Ignore scroll events while our timeline is driving scrollY (fixes the bounce-back bug!)
        const onScroll = () => {
          if (isTransitioningRef.current) return;
          const y = window.scrollY;
          if (!isCompactRef.current && y > 30) {
            transitionState(true);
          } else if (isCompactRef.current && y < 380) {
            transitionState(false);
          }
        };

        // Single wheel tick at top or right at the Hero top snaps cleanly either direction
        const onWheel = (e: WheelEvent) => {
          const target = e.target as HTMLElement | null;
          if (target?.closest('#digital-interview-panel, [role="dialog"]')) return;
          if (e.ctrlKey || e.metaKey) return;

          if (isTransitioningRef.current) {
            e.preventDefault();
            return;
          }

          if (!isCompactRef.current && e.deltaY > 4) {
            e.preventDefault();
            transitionState(true);
          } else if (
            isCompactRef.current &&
            window.scrollY <= HERO_SNAP_Y + 40 &&
            e.deltaY < -4
          ) {
            e.preventDefault();
            transitionState(false);
          }
        };

        const onResize = () => {
          if (isTransitioningRef.current) return;
          gsap.set(panel, {
            width: isCompactRef.current ? getCompactWidth() : getExpandedWidth(),
          });
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('resize', onResize, { passive: true });

        return () => {
          window.removeEventListener('scroll', onScroll);
          window.removeEventListener('wheel', onWheel);
          window.removeEventListener('resize', onResize);
          transitionFnRef.current = null;
          isTransitioningRef.current = false;
        };
      });

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: reduce)', () => {
        gsap.set(panel, {
          autoAlpha: 1,
          width: getCompactWidth(),
        });
        gsap.set('[data-di-part], [data-di-chip]', { autoAlpha: 1, y: 0 });
        gsap.set('[data-di-scroll-hint]', { autoAlpha: 0 });
      });

      return () => mm.revert();
    },
    { scope: panelRef, dependencies: [introDone], revertOnUpdate: true }
  );

  const handleModeSwitch = (nextMode: InterviewMode) => {
    if (nextMode === mode) return;
    clearStageTimers();
    setMode(nextMode);
    setInput('');
    setLoading(false);
    setRagStage(-1);
    setMessages([createWelcomeMessage(nextMode)]);
  };

  const handleReset = () => {
    clearStageTimers();
    setInput('');
    setLoading(false);
    setRagStage(-1);
    setMessages([createWelcomeMessage(mode)]);
    inputRef.current?.focus();
  };

  const handleExplorePortfolio = () => {
    if (transitionFnRef.current) {
      transitionFnRef.current(true);
    } else {
      window.scrollTo({ top: 540, behavior: 'smooth' });
    }
  };

  const submitQuery = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    clearStageTimers();
    const userMessage: InterviewMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      mode,
      createdAt: Date.now(),
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    setRagStage(0);

    stageTimersRef.current.push(
      window.setTimeout(() => setRagStage(1), 160),
      window.setTimeout(() => setRagStage(2), 340)
    );

    try {
      const reply = await sendInterviewMessage(trimmed, mode, nextHistory);
      clearStageTimers();
      setRagStage(3);
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: reply.content,
          source: reply.source,
          mode,
          createdAt: Date.now(),
        },
      ]);
    } catch {
      clearStageTimers();
      setRagStage(-1);
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content:
            'Something went wrong fetching the response. Please try asking again.',
          source: 'Error fallback',
          mode,
          createdAt: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuery(input);
  };

  const handleTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitQuery(input);
    }
  };

  const starters = STARTER_PROMPTS[mode];

  return (
    <>
      {/* Mobile / tablet floating launcher (hidden on lg+) */}
      {!mobileOpen && (
        <button
          type="button"
          onClick={onMobileOpen}
          aria-label="Open Digital Interview chat"
          className="lg:hidden fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 pl-3.5 pr-4 py-2.5 rounded-full bg-primary text-on-primary border border-accent-bright/30 shadow-[0_12px_32px_-8px_rgba(37,99,235,0.65)] hover:bg-primary-hover transition-colors cursor-pointer"
        >
          <MessageSquare size={16} aria-hidden="true" />
          <span className="font-label text-label-md whitespace-nowrap">Digital Interview</span>
        </button>
      )}

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={onMobileClose}
          className="lg:hidden fixed inset-0 z-40 bg-[#050608]/75 animate-backdrop-enter"
        />
      )}

      {/* Desktop: Starts full-page below header, smoothly compacts into right 1/3 floating panel on scroll */}
      <aside
        ref={panelRef}
        id="digital-interview-panel"
        aria-label="Digital Interview RAG Chat"
        className={`fixed z-50 flex flex-col bg-surface-elevated border border-outline-strong shadow-[0_24px_72px_-16px_rgba(0,0,0,0.85)] overflow-hidden will-change-[width,transform] transition-transform duration-250 lg:transition-none lg:translate-y-0 lg:pointer-events-auto lg:opacity-100 ${mobileOpen
          ? 'bottom-3 right-3 left-3 h-[min(82vh,640px)] rounded-xl translate-y-0 opacity-100 pointer-events-auto'
          : 'bottom-3 right-3 left-3 h-[min(82vh,640px)] rounded-xl translate-y-8 opacity-0 pointer-events-none'
          } lg:left-auto lg:top-[76px] lg:right-4 lg:bottom-4 lg:h-auto lg:w-[calc(100vw-2rem)] lg:rounded-xl`}
      >
        {/* Header */}
        <div
          data-di-part
          className="px-4 py-3 bg-surface-container border-b border-outline flex items-center justify-between gap-2 shrink-0"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-title text-[14px] font-semibold text-on-surface leading-tight whitespace-nowrap">
                Digital Interview
              </h2>
              <span className="badge-learned px-1.5 py-0.5 rounded-full font-mono text-[10px] whitespace-nowrap shrink-0">
                {hasLiveBackend ? 'Live' : 'Preview'}
              </span>
            </div>
            <p className="font-body text-[11px] text-on-surface-muted truncate mt-0.5">
              {hasLiveBackend
                ? 'Live retrieval backend'
                : 'portfolioData.ts preview'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleExplorePortfolio}
              data-di-scroll-hint
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-elevated border border-outline font-mono text-[11px] text-on-surface-variant hover:text-on-surface hover:border-outline-strong transition-colors cursor-pointer"
            >
              <span>Scroll to explore portfolio</span>
              <ArrowDown size={12} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset conversation"
              title="Reset"
              className="inline-flex items-center justify-center w-7 h-7 rounded bg-surface-elevated border border-outline text-on-surface-muted hover:text-on-surface hover:border-outline-strong transition-colors cursor-pointer"
            >
              <RotateCcw size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onMobileClose}
              aria-label="Close Digital Interview"
              className="lg:hidden inline-flex items-center justify-center w-7 h-7 rounded bg-surface-elevated border border-outline text-on-surface-muted hover:text-on-surface hover:border-outline-strong transition-colors cursor-pointer"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* RAG Pipeline Trace Strip */}
        <div
          data-di-part
          className="px-4 py-2 bg-[#090A0D] border-b border-outline flex items-center justify-between gap-2 shrink-0 overflow-x-auto"
        >
          <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-muted shrink-0">
            RAG Pipeline
          </span>
          <ol className="flex items-center gap-1.5" aria-label="RAG pipeline stages">
            {RAG_STAGES.map((stage, idx) => {
              const isActive = ragStage === idx;
              const isDone = ragStage > idx;
              return (
                <li key={stage.key} className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 font-mono text-[10px] transition-colors duration-150 ${isActive
                      ? 'text-accent-bright'
                      : isDone
                        ? 'text-[#4ADE80]'
                        : 'text-on-surface-muted'
                      }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full transition-colors duration-150 ${isActive
                        ? 'bg-accent'
                        : isDone
                          ? 'bg-[#22C55E]'
                          : 'bg-outline-strong'
                        }`}
                      aria-hidden="true"
                    />
                    {stage.label}
                  </span>
                  {idx < RAG_STAGES.length - 1 && (
                    <span aria-hidden="true" className="text-outline-strong text-[10px]">
                      →
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {/* Mode Selector */}
        <div
          data-di-part
          className="px-4 py-2 bg-surface-elevated border-b border-outline flex items-center justify-center sm:justify-start gap-1.5 shrink-0"
          role="tablist"
          aria-label="Interview mode"
        >
          <div className="w-full max-w-3xl mx-auto flex items-center gap-1.5">
            {MODE_OPTIONS.map((option) => {
              const selected = option.id === mode;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleModeSwitch(option.id)}
                  className={`px-2.5 py-1 rounded font-label text-[12px] border transition-colors cursor-pointer whitespace-nowrap ${selected
                    ? 'bg-primary-container text-on-primary-container border-accent/60'
                    : 'bg-transparent text-on-surface-muted border-transparent hover:text-on-surface hover:bg-surface-container'
                    }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Chat History (centered readable column when expanded) */}
        <div className="flex-1 overflow-y-auto bg-[#090A0D] p-4 sm:p-6">
          <div className="w-full max-w-3xl mx-auto flex flex-col gap-3.5">
            {messages.map((message) => {
              const isUser = message.role === 'user';
              return (
                <div
                  key={message.id}
                  data-di-part
                  className={`flex flex-col gap-1 animate-panel-enter ${isUser ? 'items-end' : 'items-start'
                    }`}
                >
                  <div
                    className={`max-w-[90%] rounded-lg px-3.5 py-2.5 font-body text-body-sm leading-relaxed whitespace-pre-line ${isUser
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container text-on-surface border border-outline'
                      }`}
                  >
                    {message.content}
                  </div>

                  {!isUser && message.source && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-elevated border border-outline font-mono text-[10px] text-on-surface-muted">
                      <Sparkles size={9} className="text-accent-bright" aria-hidden="true" />
                      {message.source}
                    </span>
                  )}
                </div>
              );
            })}

            {loading && (
              <div
                className="flex items-start animate-panel-enter"
                role="status"
                aria-label="Generating answer"
              >
                <div className="bg-surface-container border border-outline rounded-lg px-3.5 py-2 font-mono text-[11px] text-on-surface-muted">
                  {RAG_STAGES[Math.max(0, Math.min(2, ragStage))]?.label ?? 'Working'}...
                </div>
              </div>
            )}

            {/* Starter Prompt Chips */}
            {messages.length <= 1 && !loading && (
              <div className="pt-2 flex flex-col gap-2">
                <span className="font-mono text-[10px] text-on-surface-muted uppercase tracking-wider">
                  Try asking
                </span>
                <div className="flex flex-wrap gap-2">
                  {starters.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      data-di-chip
                      onClick={() => void submitQuery(prompt)}
                      className="px-3 py-1.5 rounded-md bg-surface-container border border-outline font-body text-[12px] text-on-surface-variant hover:text-on-surface hover:border-outline-strong transition-colors cursor-pointer text-left"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>
        </div>

        {/* Input Composer (centered readable column when expanded) */}
        <form
          data-di-part
          onSubmit={handleFormSubmit}
          className="bg-surface-container border-t border-outline p-3 sm:px-6 shrink-0"
        >
          <div className="w-full max-w-3xl mx-auto flex flex-col gap-1.5">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleTextareaKeyDown}
                disabled={loading}
                placeholder={
                  mode === 'recruiter'
                    ? 'Ask about Anshul’s projects, stack...'
                    : 'Ask a technical follow-up...'
                }
                aria-label="Digital Interview question input"
                className="flex-1 resize-none max-h-24 rounded-md bg-surface-elevated border border-outline px-3 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-accent/70 transition-colors disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-primary text-on-primary hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
              >
                <Send size={15} aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-on-surface-muted">
              <span>Enter to send · Shift+Enter for newline</span>
              <span data-di-scroll-hint className="hidden lg:inline">
                Scroll down to compact into side panel ↓
              </span>
            </div>
          </div>
        </form>
      </aside>
    </>
  );
}
