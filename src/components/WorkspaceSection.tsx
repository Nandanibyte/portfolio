import { useRef, useState } from 'react';
import { SnippetId } from '../data/portfolioData';
import { highlightPythonLine } from './SyntaxCode';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';

type WorkspaceTab = 'arch' | 'roadmap';

interface WorkspaceSectionProps {
  onOpenSnippet: (id: SnippetId) => void;
}

const PIPELINE_SNIPPET = `class InferencePipeline:
    def __init__(self, model_name: str = "llama3"):
        self.model = model_name
        self.metrics = InferenceMetrics()

    async def stream_response(self, context: list[dict]):
        start = time.perf_counter()
        async for chunk in ollama_stream(self.model, context):
            yield chunk
        self.metrics.record_latency(time.perf_counter() - start)`.split('\n');

const ROADMAP_ITEMS = [
  {
    title: 'Local LLM streaming pipeline',
    status: 'Done',
    tone: 'text-[#4ADE80]',
    note: 'Used in Red Thread AI Detective with Ollama.',
  },
  {
    title: 'FastAPI conversation state',
    status: 'In progress',
    tone: 'text-[#FCD34D]',
    note: 'Managing multi-turn context budgets in AI Study Assistant.',
  },
  {
    title: 'MCP tool-calling sandbox',
    status: 'Planned',
    tone: 'text-on-surface-muted',
    note: 'Local Model Context Protocol server experiments for Agentic AI Lab.',
  },
  {
    title: 'Deterministic eval harness',
    status: 'Planned',
    tone: 'text-on-surface-muted',
    note: 'Step-budget and output-schema checks for comparing prompt revisions.',
  },
];

const PIPELINE_STAGES = [
  {
    step: '01',
    title: 'FastAPI gateway',
    desc: 'Validates inputs with Pydantic schemas.',
    tag: 'API',
  },
  {
    step: '02',
    title: 'Context builder',
    desc: 'Assembles system prompt and recent turns within token budget.',
    tag: 'State',
  },
  {
    step: '03',
    title: 'Model runtime',
    desc: 'Streams tokens from local Ollama or cloud API and records latency.',
    tag: 'Stream',
  },
];

export function WorkspaceSection({ onOpenSnippet }: WorkspaceSectionProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('arch');
  const sectionRef = useRef<HTMLElement | null>(null);
  const panelWrapRef = useRef<HTMLDivElement | null>(null);

  // One-time section entrance
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-ws-head]', {
          autoAlpha: 0,
          y: 18,
          duration: 0.48,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  // Tab switch choreography + live SVG signal path draw for Architecture tab
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '[data-ws-panel]',
          { clipPath: 'inset(0% 0% 6% 0%)', autoAlpha: 0, y: 10 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            autoAlpha: 1,
            y: 0,
            duration: 0.34,
            ease: 'power3.out',
            clearProps: 'clipPath,transform',
          }
        );

        if (activeTab === 'arch') {
          const line = panelWrapRef.current?.querySelector<SVGLineElement>(
            '[data-signal-line]'
          );
          if (line) {
            const length = 140;
            gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });

            const signalTl = gsap.timeline({
              scrollTrigger: {
                trigger: panelWrapRef.current,
                start: 'top 82%',
                end: 'center 42%',
                scrub: 0.45,
              },
            });

            signalTl.to(line, { strokeDashoffset: 0, ease: 'none' }, 0);

            const dots = panelWrapRef.current?.querySelectorAll('[data-stage-dot]');
            const stages = panelWrapRef.current?.querySelectorAll('[data-stage-row]');
            if (dots && stages) {
              dots.forEach((dot, i) => {
                signalTl.fromTo(
                  dot,
                  { scale: 0.6, backgroundColor: '#2E323E' },
                  {
                    scale: 1,
                    backgroundColor: '#3B82F6',
                    duration: 0.18,
                    ease: 'none',
                  },
                  i * 0.34
                );
              });
              stages.forEach((stage, i) => {
                signalTl.fromTo(
                  stage,
                  { x: 10, autoAlpha: 0.45 },
                  {
                    x: 0,
                    autoAlpha: 1,
                    duration: 0.24,
                    ease: 'none',
                  },
                  i * 0.34
                );
              });
            }
          }
        } else {
          gsap.fromTo(
            '[data-roadmap-row]',
            { x: -12, autoAlpha: 0 },
            {
              x: 0,
              autoAlpha: 1,
              duration: 0.3,
              stagger: 0.055,
              ease: 'power2.out',
              clearProps: 'transform',
            }
          );
        }
      });

      ScrollTrigger.refresh();
      return () => mm.revert();
    },
    { scope: panelWrapRef, dependencies: [activeTab], revertOnUpdate: true }
  );

  return (
    <section
      ref={sectionRef}
      className="py-16 sm:py-20 lg:py-24 border-b border-outline overflow-x-clip"
    >
      <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg">
        <div
          data-ws-head
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
        >
          <div className="max-w-xl">
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface mb-2">
              Pipeline &amp; Roadmap
            </h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              An illustrative look at how I structure local LLM services, plus what I am actively
              building next.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 rounded-md bg-surface-container border border-outline shrink-0 self-start"
            role="tablist"
            aria-label="Architecture and roadmap views"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'arch'}
              onClick={() => setActiveTab('arch')}
              className={`px-3 py-1.5 rounded font-label text-label-md transition-colors cursor-pointer ${
                activeTab === 'arch'
                  ? 'bg-surface-elevated text-on-surface border border-outline-strong'
                  : 'text-on-surface-muted hover:text-on-surface border border-transparent'
              }`}
            >
              Architecture
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'roadmap'}
              onClick={() => setActiveTab('roadmap')}
              className={`px-3 py-1.5 rounded font-label text-label-md transition-colors cursor-pointer ${
                activeTab === 'roadmap'
                  ? 'bg-surface-elevated text-on-surface border border-outline-strong'
                  : 'text-on-surface-muted hover:text-on-surface border border-transparent'
              }`}
            >
              Roadmap
            </button>
          </div>
        </div>

        <div ref={panelWrapRef}>
          {activeTab === 'arch' ? (
            <div
              data-ws-panel
              className="rounded-lg border border-outline bg-surface-elevated overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-7 bg-[#090A0D] border-b lg:border-b-0 lg:border-r border-outline">
                  <div className="px-4 py-2.5 bg-surface-container border-b border-outline flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-on-surface-variant">
                      orchestrator/pipeline.py
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenSnippet('ollama_pipeline')}
                      className="font-mono text-mono-sm text-accent-bright hover:text-on-surface transition-colors cursor-pointer"
                    >
                      View all snippets
                    </button>
                  </div>
                  <div className="code-scroll p-4 sm:p-5 font-mono text-mono-sm leading-relaxed overflow-x-auto">
                    <pre>
                      <code>
                        {PIPELINE_SNIPPET.map((line, idx) => (
                          <div key={idx} className="flex">
                            <span className="inline-block w-6 shrink-0 select-none text-on-surface-muted/50 text-right pr-3 tabular-nums">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="whitespace-pre">
                              {highlightPythonLine(line, `ws-${idx}`)}
                            </span>
                          </div>
                        ))}
                      </code>
                    </pre>
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-6">
                  <div>
                    <p className="font-label text-label-md text-on-surface mb-5">
                      Request flow (illustrative)
                    </p>

                    <div className="relative pl-7">
                      {/* Scroll-drawn vertical SVG signal path */}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 2 140"
                        preserveAspectRatio="none"
                        className="absolute left-[5px] top-2 bottom-4 w-[2px] h-[calc(100%-24px)]"
                      >
                        <line
                          x1="1"
                          y1="0"
                          x2="1"
                          y2="140"
                          stroke="#21242D"
                          strokeWidth="2"
                        />
                        <line
                          data-signal-line
                          x1="1"
                          y1="0"
                          x2="1"
                          y2="140"
                          stroke="#3B82F6"
                          strokeWidth="2"
                        />
                      </svg>

                      <ol className="flex flex-col gap-5">
                        {PIPELINE_STAGES.map((stage) => (
                          <li
                            key={stage.step}
                            className="relative flex items-start justify-between gap-3"
                          >
                            <span
                              data-stage-dot
                              aria-hidden="true"
                              className="absolute -left-[26px] top-1.5 w-2.5 h-2.5 rounded-full bg-outline-strong ring-4 ring-surface-elevated"
                            />
                            <div data-stage-row>
                              <p className="font-title text-body-md text-on-surface">
                                <span className="font-mono text-mono-sm text-on-surface-muted mr-2">
                                  {stage.step}
                                </span>
                                {stage.title}
                              </p>
                              <p className="font-body text-body-sm text-on-surface-muted mt-0.5">
                                {stage.desc}
                              </p>
                            </div>
                            <span className="font-mono text-[11px] text-on-surface-muted shrink-0">
                              {stage.tag}
                            </span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div
              data-ws-panel
              className="rounded-lg border border-outline bg-surface-elevated divide-y divide-outline"
            >
              {ROADMAP_ITEMS.map((item) => (
                <div
                  key={item.title}
                  data-roadmap-row
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6"
                >
                  <div>
                    <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                    <p className="font-body text-body-sm text-on-surface-muted">{item.note}</p>
                  </div>
                  <span className={`font-mono text-mono-sm shrink-0 ${item.tone}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
