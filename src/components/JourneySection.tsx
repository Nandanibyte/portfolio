import { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { JOURNEY_TOPICS, JourneyStatus } from '../data/portfolioData';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';

type FilterValue = 'ALL' | JourneyStatus;

const FILTERS: Array<{ value: FilterValue; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'IMPLEMENTED', label: 'Implemented' },
  { value: 'LEARNED', label: 'Learned' },
  { value: 'IN PROGRESS', label: 'In Progress' },
  { value: 'PLANNED', label: 'Planned' },
];

function dotColorForStatus(status: JourneyStatus): string {
  if (status === 'IMPLEMENTED') return 'bg-[#22C55E]';
  if (status === 'LEARNED') return 'bg-[#3B82F6]';
  if (status === 'IN PROGRESS') return 'bg-[#F59E0B]';
  return 'bg-[#6C7280]';
}

export function JourneySection() {
  const [filter, setFilter] = useState<FilterValue>('ALL');
  const [openTitle, setOpenTitle] = useState<string | null>(JOURNEY_TOPICS[0].title);
  const sectionRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const refreshTimerRef = useRef<number | null>(null);

  const scheduleRefresh = () => {
    if (refreshTimerRef.current) {
      window.clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 260);
  };

  // Scroll-scrubbed progress rail along left edge of list
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-journey-head]', {
          autoAlpha: 0,
          y: 16,
          duration: 0.45,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        });

        gsap.fromTo(
          '[data-journey-rail]',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: listRef.current,
              start: 'top 78%',
              end: 'bottom 45%',
              scrub: 0.35,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  // Filter transition stagger
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '[data-journey-row]',
          { autoAlpha: 0, x: -10 },
          {
            autoAlpha: 1,
            x: 0,
            duration: 0.28,
            stagger: 0.028,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility',
          }
        );
      });

      scheduleRefresh();
      return () => {
        mm.revert();
        if (refreshTimerRef.current) {
          window.clearTimeout(refreshTimerRef.current);
        }
      };
    },
    { scope: listRef, dependencies: [filter], revertOnUpdate: true }
  );

  const filteredTopics =
    filter === 'ALL'
      ? JOURNEY_TOPICS
      : JOURNEY_TOPICS.filter((topic) => topic.status === filter);

  const handleFilterChange = (nextFilter: FilterValue) => {
    setFilter(nextFilter);
    if (nextFilter === 'ALL') {
      setOpenTitle(JOURNEY_TOPICS[0].title);
    } else {
      const firstMatch = JOURNEY_TOPICS.find((t) => t.status === nextFilter);
      setOpenTitle(firstMatch ? firstMatch.title : null);
    }
  };

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="py-16 sm:py-20 lg:py-24 border-b border-outline overflow-x-clip"
    >
      <div className="max-w-4xl mx-auto px-gutter-md sm:px-gutter-lg">
        <div data-journey-head className="mb-8">
          <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface mb-2">
            AI Engineering Learning Log
          </h2>
          <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-2xl">
            Topics I have implemented in code, studied conceptually, am currently practicing, or
            plan to cover next.
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-2 mb-6"
          role="group"
          aria-label="Filter learning topics by status"
        >
          {FILTERS.map((item) => {
            const isActive = filter === item.value;
            const count =
              item.value === 'ALL'
                ? JOURNEY_TOPICS.length
                : JOURNEY_TOPICS.filter((t) => t.status === item.value).length;

            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleFilterChange(item.value)}
                className={`px-3 py-1.5 rounded-md font-label text-label-md whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-on-surface text-surface'
                    : 'bg-surface-container border border-outline text-on-surface-variant hover:text-on-surface hover:border-outline-strong'
                }`}
              >
                {item.label} ({count})
              </button>
            );
          })}
        </div>

        <div ref={listRef} className="relative rounded-lg border border-outline bg-surface-elevated overflow-hidden">
          {/* Scroll-linked left progress rail */}
          <div
            data-journey-rail
            aria-hidden="true"
            className="absolute left-0 top-0 bottom-0 w-[2px] bg-accent origin-top will-change-transform z-10 pointer-events-none"
            style={{ transform: 'scaleY(0)' }}
          />

          <div className="divide-y divide-outline">
            {filteredTopics.map((item) => {
              const isOpen = openTitle === item.title;
              return (
                <div key={item.title} data-journey-row>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => {
                      setOpenTitle(isOpen ? null : item.title);
                      scheduleRefresh();
                    }}
                    className="w-full text-left flex items-center justify-between gap-4 px-5 py-4 hover:bg-surface-container/50 transition-colors duration-state-change cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-title text-title-md text-on-surface">{item.title}</span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-on-surface-muted">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${dotColorForStatus(item.status)}`}
                          aria-hidden="true"
                        />
                        {item.status}
                      </span>
                    </div>
                    <Plus
                      size={16}
                      aria-hidden="true"
                      className={`shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-45 text-on-surface' : 'text-on-surface-muted'
                      }`}
                    />
                  </button>

                  <div className="accordion-body" data-open={isOpen ? 'true' : 'false'}>
                    <div className="accordion-inner">
                      <div className="px-5 pb-5 pt-3 border-t border-outline/60 grid grid-cols-1 md:grid-cols-2 gap-4 font-body text-body-sm text-on-surface-variant bg-[#090A0D]/50">
                        <div className="flex flex-col gap-2">
                          <p>
                            <strong className="text-on-surface font-medium">Concept:</strong>{' '}
                            {item.concept}
                          </p>
                          <p>
                            <strong className="text-on-surface font-medium">Technologies:</strong>{' '}
                            <span className="font-mono text-mono-sm text-on-surface">
                              {item.tech}
                            </span>
                          </p>
                          <p>
                            <strong className="text-on-surface font-medium">What I learned:</strong>{' '}
                            {item.learned}
                          </p>
                        </div>
                        <div className="flex flex-col gap-2">
                          <p>
                            <strong className="text-on-surface font-medium">Implemented:</strong>{' '}
                            {item.implemented}
                          </p>
                          <p>
                            <strong className="text-on-surface font-medium">Related project:</strong>{' '}
                            {item.project}
                          </p>
                          <p>
                            <strong className="text-on-surface font-medium">Next step:</strong>{' '}
                            {item.future}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
