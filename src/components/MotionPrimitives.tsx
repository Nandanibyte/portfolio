import { ReactNode, useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

export function Reveal({ children, className = '', delayMs = 0 }: RevealProps) {
  return (
    <div
      data-reveal
      data-reveal-delay={delayMs > 0 ? String(delayMs / 1000) : undefined}
      className={className}
    >
      {children}
    </div>
  );
}

export function ScrollProgressBar() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const bar = barRef.current;
      if (!bar) return;

      gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });
      gsap.to(bar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });
    },
    { scope: trackRef }
  );

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className="h-[1px] w-full bg-transparent overflow-hidden pointer-events-none"
    >
      <div
        ref={barRef}
        className="h-full bg-accent origin-left will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}

export function useActiveSection(sectionIds: string[]): string {
  const [activeId, setActiveId] = useState(sectionIds[0] ?? 'home');

  useGSAP(
    () => {
      const triggers: ScrollTrigger[] = [];

      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;

        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: 'top 40%',
            end: 'bottom 40%',
            onToggle: (self) => {
              if (self.isActive) {
                setActiveId(id);
              }
            },
          })
        );
      });

      return () => {
        triggers.forEach((t) => t.kill());
      };
    },
    { dependencies: [sectionIds.join(',')] }
  );

  return activeId;
}
