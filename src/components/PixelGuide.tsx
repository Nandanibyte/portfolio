import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';

interface GuideStop {
  id: string;
  label: string;
  tip: string;
}

const GUIDE_STOPS: GuideStop[] = [
  {
    id: 'intro',
    label: 'Digital Interview',
    tip: 'Ask anything on the right — or scroll to explore the portfolio.',
  },
  {
    id: 'home',
    label: 'Hero',
    tip: 'Watch agent_runtime.py type out an async tool-calling loop.',
  },
  {
    id: 'projects',
    label: 'Projects',
    tip: 'Red Thread AI Detective runs local Ollama inference & streaming.',
  },
  {
    id: 'skills',
    label: 'Technical Stack',
    tip: 'Concrete tools only. Hover any chip to see where it is used.',
  },
  {
    id: 'journey',
    label: 'Learning Log',
    tip: '12 AI engineering topics tracked from Implemented to Planned.',
  },
  {
    id: 'contact',
    label: 'Contact',
    tip: 'Open to internships and collaborations via Email, GitHub, or LinkedIn.',
  },
];

function describeElement(el: HTMLElement): { title: string; text: string } {
  if (el.closest('[data-hero-code]')) {
    return {
      title: 'agent_runtime.py',
      text: 'Illustrative async Python loop: assemble context, call a tool, and append the observation.',
    };
  }
  if (el.closest('#home')) {
    return {
      title: 'Hero Intro',
      text: 'Who Anshul is and what he builds: local LLM backends and reliable agentic workflows in Python.',
    };
  }
  if (el.closest('[data-featured-card]')) {
    return {
      title: 'Red Thread AI Detective',
      text: 'Anshul led LLM integration: local Ollama inference, streaming responses, and metrics.',
    };
  }
  if (el.closest('[data-proj-card]')) {
    const title =
      el.closest('[data-proj-card]')?.querySelector('h3')?.textContent?.trim() ??
      'Project Card';
    return {
      title,
      text: 'Active build or experiment. Click "Inspect snippet" inside the card for sample code.',
    };
  }
  if (el.closest('#projects')) {
    return {
      title: 'Selected Projects',
      text: 'Real implementations with honest status, roles, and engineering challenges.',
    };
  }
  if (el.closest('#skills')) {
    return {
      title: 'Technical Stack',
      text: 'Concrete languages, frameworks, and tools. Cobalt dots mean used in projects.',
    };
  }
  if (el.closest('[data-ws-panel]')) {
    return {
      title: 'Pipeline & Roadmap',
      text: 'Shows how requests flow from FastAPI → Context builder → Model runtime.',
    };
  }
  if (el.closest('#journey')) {
    return {
      title: 'Learning Log',
      text: '12 AI engineering topics tracked across Implemented, Learned, In Progress, and Planned.',
    };
  }
  if (el.closest('#contact')) {
    return {
      title: 'Contact',
      text: 'Direct links to GitHub, LinkedIn, and Email for internships and collaborations.',
    };
  }
  return {
    title: 'Portfolio Guide',
    text: 'Click any card, heading, or code block to inspect what it means in the portfolio.',
  };
}

export function PixelGuide() {
  const [dismissed, setDismissed] = useState(false);
  const [stopIdx, setStopIdx] = useState(0);
  const [customHud, setCustomHud] = useState<{ title: string; text: string } | null>(null);
  const [blink, setBlink] = useState(false);
  const [pose, setPose] = useState<'idle' | 'jump' | 'happy'>('idle');
  const [facing, setFacing] = useState<1 | -1>(1);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const spriteRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const prevStopRef = useRef<number>(0);

  const hop = (big = false) => {
    const sprite = spriteRef.current;
    const shadow = shadowRef.current;
    if (!sprite || !shadow) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.killTweensOf([sprite, shadow]);
    setPose('jump');

    const tl = gsap.timeline({
      onComplete: () => setPose('idle'),
    });

    tl.to(sprite, {
      scaleX: 1.18,
      scaleY: 0.82,
      transformOrigin: '50% 100%',
      duration: 0.07,
      ease: 'power2.out',
    })
      .to(
        sprite,
        {
          y: big ? -32 : -22,
          scaleX: 0.9,
          scaleY: 1.12,
          duration: 0.18,
          ease: 'power2.out',
        },
        '>'
      )
      .to(
        shadow,
        {
          scaleX: 0.5,
          opacity: 0.2,
          duration: 0.18,
          ease: 'power2.out',
        },
        '<'
      )
      .to(sprite, {
        y: 0,
        scaleX: 1.14,
        scaleY: 0.86,
        duration: 0.17,
        ease: 'power2.in',
      })
      .to(
        shadow,
        {
          scaleX: 1.15,
          opacity: 0.6,
          duration: 0.17,
          ease: 'power2.in',
        },
        '<'
      )
      .to(sprite, {
        scaleX: 1,
        scaleY: 1,
        duration: 0.14,
        ease: 'back.out(2)',
      })
      .to(
        shadow,
        {
          scaleX: 1,
          opacity: 0.45,
          duration: 0.14,
          ease: 'power2.out',
        },
        '<'
      );
  };

  // Gentle periodic blink
  useEffect(() => {
    if (dismissed) return;
    const id = window.setInterval(() => {
      setBlink(true);
      window.setTimeout(() => setBlink(false), 140);
    }, 3400);
    return () => window.clearInterval(id);
  }, [dismissed]);

  // Native-speed ScrollTrigger tracking (NO wheel hijacking, ZERO lag!)
  useGSAP(
    () => {
      if (dismissed) return;
      const triggers: ScrollTrigger[] = [];

      const activate = (nextIdx: number) => {
        if (nextIdx === prevStopRef.current) return;
        setFacing(nextIdx > prevStopRef.current ? 1 : -1);
        prevStopRef.current = nextIdx;
        setStopIdx(nextIdx);
        setCustomHud(null);
        hop(false);
      };

      triggers.push(
        ScrollTrigger.create({
          start: 0,
          end: 420,
          onToggle: (self) => {
            if (self.isActive) activate(0);
          },
        })
      );

      ['home', 'projects', 'skills', 'journey', 'contact'].forEach((id, i) => {
        const el = document.getElementById(id);
        if (!el) return;
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: 'top 52%',
            end: 'bottom 52%',
            onToggle: (self) => {
              if (self.isActive) activate(i + 1);
            },
          })
        );
      });

      return () => {
        triggers.forEach((t) => t.kill());
      };
    },
    { scope: rootRef, dependencies: [dismissed] }
  );

  // Click any non-interactive element → mascot hops & explains it in the docked bar
  useEffect(() => {
    if (dismissed) return;

    const onDocumentClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (
        target.closest(
          'a, button, input, textarea, select, [role="button"], [role="tab"], [role="dialog"], #digital-interview-panel, [data-pixel-guide]'
        )
      ) {
        return;
      }

      const info = describeElement(target);
      setCustomHud(info);
      setPose('happy');
      hop(true);
      window.setTimeout(() => setPose('idle'), 850);
    };

    document.addEventListener('click', onDocumentClick);
    return () => document.removeEventListener('click', onDocumentClick);
  }, [dismissed]);

  if (dismissed) return null;

  const current = GUIDE_STOPS[stopIdx] ?? GUIDE_STOPS[0];
  const hudTitle = customHud?.title ?? current.label;
  const hudText = customHud?.text ?? current.tip;

  const handleMascotClick = () => {
    const nextIdx = (stopIdx + 1) % GUIDE_STOPS.length;
    const nextStop = GUIDE_STOPS[nextIdx];
    setPose('happy');
    setFacing(1);
    hop(true);
    setCustomHud(null);
    if (nextStop.id === 'intro') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(nextStop.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => setPose('idle'), 850);
  };

  return (
    /* Compact companion docked cleanly bottom-right of the left 2/3 column (beside BackToTop) — never overlaps footer text! */
    <div
      ref={rootRef}
      data-pixel-guide
      className="hidden sm:flex fixed bottom-5 right-20 lg:right-[calc(33.333333%+4.25rem)] z-30 flex-row-reverse items-end gap-2.5 select-none max-w-[330px]"
    >
      {/* Interactive 16x16 Pixel-Art Character */}
      <button
        type="button"
        onClick={handleMascotClick}
        aria-label="Interactive pixel guide — click to jump to next section"
        className="relative flex flex-col items-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded p-0.5"
      >
        {/* Separate facing wrapper so squash/stretch never flips upside down */}
        <div style={{ transform: `scaleX(${facing})` }}>
          <div ref={spriteRef} className="relative z-10 will-change-transform">
            <svg
              width="44"
              height="44"
              viewBox="0 0 16 16"
              shapeRendering="crispEdges"
              role="img"
              aria-hidden="true"
              className="block"
            >
              {/* Antenna */}
              <rect x="7" y="1" width="2" height="2" fill="#3B82F6" />
              <rect x="7" y="0" width="2" height="1" fill="#93C5FD" />
              <rect x="7" y="3" width="2" height="1" fill="#6C7280" />

              {/* Side hinges */}
              <rect x="1" y="6" width="1" height="3" fill="#2E323E" />
              <rect x="14" y="6" width="1" height="3" fill="#2E323E" />

              {/* Head */}
              <rect x="2" y="4" width="12" height="7" fill="#1F2430" />
              <rect x="2" y="4" width="12" height="1" fill="#4B5565" />
              <rect x="2" y="10" width="12" height="1" fill="#12151D" />

              {/* Visor */}
              <rect x="3" y="5" width="10" height="4" fill="#090A0D" />

              {/* Eyes */}
              {blink ? (
                <>
                  <rect x="5" y="7" width="2" height="1" fill="#60A5FA" />
                  <rect x="9" y="7" width="2" height="1" fill="#60A5FA" />
                </>
              ) : pose === 'happy' ? (
                <>
                  <rect x="5" y="6" width="2" height="1" fill="#93C5FD" />
                  <rect x="4" y="7" width="1" height="1" fill="#60A5FA" />
                  <rect x="7" y="7" width="1" height="1" fill="#60A5FA" />
                  <rect x="9" y="6" width="2" height="1" fill="#93C5FD" />
                  <rect x="8" y="7" width="1" height="1" fill="#60A5FA" />
                  <rect x="11" y="7" width="1" height="1" fill="#60A5FA" />
                </>
              ) : (
                <>
                  <rect x="5" y="6" width="2" height="2" fill="#60A5FA" />
                  <rect x="5" y="6" width="1" height="1" fill="#DBEAFE" />
                  <rect x="9" y="6" width="2" height="2" fill="#60A5FA" />
                  <rect x="9" y="6" width="1" height="1" fill="#DBEAFE" />
                </>
              )}

              {/* Torso */}
              <rect x="4" y="11" width="8" height="3" fill="#2563EB" />
              <rect x="4" y="11" width="8" height="1" fill="#3B82F6" />
              <rect x="7" y="12" width="2" height="1" fill="#DBEAFE" />

              {/* Arms */}
              <rect
                x="2"
                y={pose === 'happy' || pose === 'jump' ? '9' : '11'}
                width="2"
                height="2"
                fill="#4B5565"
              />
              <rect
                x="12"
                y={pose === 'happy' || pose === 'jump' ? '9' : '11'}
                width="2"
                height="2"
                fill="#4B5565"
              />

              {/* Feet */}
              <rect x="4" y={pose === 'jump' ? '13' : '14'} width="3" height="2" fill="#6C7280" />
              <rect x="9" y="14" width="3" height="2" fill="#6C7280" />
            </svg>
          </div>
        </div>
        <div
          ref={shadowRef}
          aria-hidden="true"
          className="w-7 h-1.5 rounded-full bg-black/75 -mt-1 opacity-45 will-change-transform"
        />
      </button>

      {/* Guide Card with Mini Section Progress Dots */}
      <div className="mb-1 flex-1 min-w-0 rounded-lg bg-surface-elevated/95 backdrop-blur-sm border border-outline-strong px-3 py-2 shadow-xl">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-accent-bright truncate">
            {hudTitle}
          </span>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Hide guide mascot"
            className="text-on-surface-muted hover:text-on-surface transition-colors cursor-pointer shrink-0"
          >
            <X size={12} aria-hidden="true" />
          </button>
        </div>
        <p className="font-body text-[12px] leading-snug text-on-surface-variant">
          {hudText}
        </p>
        <div className="mt-2 flex items-center gap-1" aria-hidden="true">
          {GUIDE_STOPS.map((stop, idx) => (
            <span
              key={stop.id}
              className={`h-1 rounded-full transition-all duration-200 ${
                idx === stopIdx ? 'w-4 bg-accent' : 'w-1.5 bg-outline-strong'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
