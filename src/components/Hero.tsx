import { useRef, useState } from 'react';
import { ArrowRight, ExternalLink, RotateCcw } from 'lucide-react';
import { SNIPPET_DATA, SOCIAL_LINKS, SnippetId } from '../data/portfolioData';
import { highlightPythonLine } from './SyntaxCode';
import { gsap, useGSAP } from '../lib/gsap';

interface HeroProps {
  onOpenSnippet: (id: SnippetId) => void;
}

const FULL_CODE = SNIPPET_DATA.agent_runtime.raw;
const FULL_CODE_LINES = FULL_CODE.split('\n');

export function Hero({ onOpenSnippet }: HeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [typedCount, setTypedCount] = useState(FULL_CODE.length);
  const [isTyping, setIsTyping] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Mount choreography: masked headline wipe + code card shutter
        const intro = gsap.timeline({
          defaults: { ease: 'power3.out' },
        });

        intro
          .from('[data-hero-kicker]', {
            autoAlpha: 0,
            y: 10,
            duration: 0.4,
            clearProps: 'transform',
          })
          .from(
            '[data-hero-line]',
            {
              yPercent: 110,
              duration: 0.65,
              stagger: 0.08,
              clearProps: 'transform',
            },
            '-=0.22'
          )
          .from(
            '[data-hero-item]',
            {
              autoAlpha: 0,
              y: 14,
              duration: 0.48,
              stagger: 0.06,
              clearProps: 'transform',
            },
            '-=0.35'
          )
          .from(
            '[data-hero-code]',
            {
              clipPath: 'inset(0% 0% 100% 0%)',
              y: 18,
              duration: 0.6,
              ease: 'power3.inOut',
              clearProps: 'clipPath,transform',
            },
            0.12
          );

        // 2. Scroll-out transition into Projects: counter-parallax depth + hairline wipe
        const exitTl = gsap.timeline({
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        });

        exitTl
          .to(
            '[data-hero-left]',
            {
              y: -52,
              scale: 0.965,
              autoAlpha: 0.22,
              ease: 'none',
            },
            0
          )
          .to(
            '[data-hero-code]',
            {
              y: 44,
              scale: 0.98,
              autoAlpha: 0.55,
              ease: 'none',
            },
            0
          )
          .fromTo(
            '[data-hero-rule]',
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
            },
            0
          );
      });

      return () => mm.revert();
    },
    { scope: heroRef }
  );

  // GSAP-driven syntax-highlighted typewriter animation
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: reduce)', () => {
        setTypedCount(FULL_CODE.length);
        setIsTyping(false);
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const proxy = { count: 0 };
        setTypedCount(0);
        setIsTyping(true);

        gsap.to(proxy, {
          count: FULL_CODE.length,
          duration: 5.2,
          delay: replayKey === 0 ? 0.55 : 0.08,
          ease: 'none',
          onUpdate: () => {
            const next = Math.floor(proxy.count);
            setTypedCount((prev) => (prev === next ? prev : next));
          },
          onComplete: () => {
            setTypedCount(FULL_CODE.length);
            setIsTyping(false);
          },
        });
      });

      return () => mm.revert();
    },
    { scope: heroRef, dependencies: [replayKey], revertOnUpdate: true }
  );

  const visibleCode = FULL_CODE.slice(0, typedCount);
  const visibleLines = visibleCode.split('\n');
  const activeLineIndex = visibleLines.length - 1;

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative border-b border-outline overflow-x-clip"
    >
      <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Hero Left: Direct, specific intro */}
          <div data-hero-left className="lg:col-span-6 flex flex-col items-start gap-6 origin-left">
            <p data-hero-kicker className="font-mono text-mono-sm text-on-surface-muted">
              B.Tech CSE · 3rd Year · AI Engineering
            </p>

            <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
              <span className="block overflow-hidden pb-1 -mb-1">
                <span data-hero-line className="block">
                  I build local LLM
                </span>
              </span>
              <span className="block overflow-hidden pb-1 -mb-1">
                <span data-hero-line className="block">
                  backends and agentic
                </span>
              </span>
              <span className="block overflow-hidden pb-1 -mb-1">
                <span data-hero-line className="block">
                  workflows in Python.
                </span>
              </span>
            </h1>

            <p
              data-hero-item
              className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty"
            >
              I&apos;m Anshul Prajapati. I focus on connecting language models to real APIs,
              managing context windows, and keeping multi-step tool execution reliable with
              FastAPI, Ollama, and LangGraph.
            </p>

            <div data-hero-item className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#projects"
                className="group inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change whitespace-nowrap"
              >
                <span>View Projects</span>
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </a>
              <a
                href={SOCIAL_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md border border-outline text-on-surface font-label text-label-lg hover:border-outline-strong transition-colors duration-state-change whitespace-nowrap"
              >
                <span>GitHub</span>
                <ExternalLink size={14} aria-hidden="true" className="text-on-surface-muted" />
              </a>
            </div>

            <div
              data-hero-item
              className="pt-4 border-t border-outline/70 w-full flex flex-wrap items-center gap-x-6 gap-y-2 font-body text-body-sm text-on-surface-muted"
            >
              <span>4 projects &amp; experiments</span>
              <span>12 tracked learning topics</span>
              <a
                href={SOCIAL_LINKS.email}
                className="text-on-surface-variant hover:text-on-surface transition-colors"
              >
                {SOCIAL_LINKS.emailRaw}
              </a>
            </div>
          </div>

          {/* Hero Right: Syntax-highlighted typewriter code panel (reserved height, zero layout shift) */}
          <div data-hero-code className="lg:col-span-6 origin-top">
            <div className="rounded-lg bg-surface-elevated border border-outline overflow-hidden">
              <div className="px-4 py-2.5 bg-surface-container border-b border-outline flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-on-surface-variant truncate">
                  agent_runtime.py
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  {!isTyping && (
                    <button
                      type="button"
                      onClick={() => setReplayKey((k) => k + 1)}
                      aria-label="Replay code typing animation"
                      title="Replay"
                      className="inline-flex items-center gap-1 font-mono text-mono-sm text-on-surface-muted hover:text-on-surface transition-colors cursor-pointer"
                    >
                      <RotateCcw size={12} aria-hidden="true" />
                      <span>Replay</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenSnippet('agent_runtime')}
                    className="font-mono text-mono-sm text-accent-bright hover:text-on-surface transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Open snippets
                  </button>
                </div>
              </div>

              <div className="code-scroll p-4 font-mono text-[11.5px] leading-[1.6] overflow-x-auto overflow-y-hidden">
                <div className="relative inline-block min-w-full">
                  {/* Invisible full code reserves exact height & width to prevent layout shift and duplicate scrollbars */}
                  <pre aria-hidden="true" className="invisible select-none pointer-events-none">
                    <code>
                      {FULL_CODE_LINES.map((line, idx) => (
                        <div key={idx} className="flex">
                          <span className="inline-block w-6 shrink-0 text-right pr-2.5 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="whitespace-pre">{line || ' '}</span>
                        </div>
                      ))}
                    </code>
                  </pre>

                  {/* Live syntax-highlighted typed overlay */}
                  <pre
                    className="absolute top-0 left-0 right-0 pointer-events-auto"
                    aria-label={FULL_CODE}
                  >
                    <code>
                      {visibleLines.map((line, idx) => {
                        const isActive = idx === activeLineIndex;
                        return (
                          <div key={idx} className="flex">
                            <span className="inline-block w-6 shrink-0 select-none text-on-surface-muted/50 text-right pr-2.5 tabular-nums">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="whitespace-pre">
                              {highlightPythonLine(line, `hero-${idx}`)}
                              {isActive && (
                                <span
                                  aria-hidden="true"
                                  className="inline-block w-[6px] h-[13px] ml-[1px] bg-accent align-middle -translate-y-[1px] animate-caret-blink"
                                />
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </code>
                  </pre>
                </div>
              </div>

              <div className="px-4 py-2.5 bg-surface-container/60 border-t border-outline flex items-center justify-between gap-2 font-body text-body-sm text-on-surface-muted">
                <span>Illustrative async tool-calling loop</span>
                <span className="font-mono text-mono-sm">Python · Asyncio</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scrubbed boundary hairline drawn as you scroll out of Hero */}
      <div
        data-hero-rule
        aria-hidden="true"
        className="absolute bottom-[-1px] left-0 right-0 h-[1px] bg-accent/70 origin-left will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </section>
  );
}
