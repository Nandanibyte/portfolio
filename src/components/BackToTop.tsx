import { useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';

export function BackToTop() {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const circleRef = useRef<SVGCircleElement | null>(null);

  const radius = 19;
  const circumference = 2 * Math.PI * radius;

  useGSAP(
    () => {
      const btn = btnRef.current;
      const circle = circleRef.current;
      if (!btn || !circle) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const reduceMotion = Boolean(context.conditions?.reduceMotion);

          // Initial hidden state (compositor-only, non-interactive)
          gsap.set(btn, { autoAlpha: 0, y: reduceMotion ? 0 : 12 });
          gsap.set(circle, {
            strokeDasharray: circumference,
            strokeDashoffset: circumference,
          });

          // Scrubbed progress ring driven directly by scroll — zero React re-renders
          gsap.to(circle, {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
            },
          });

          // Visibility toggle past 360px
          ScrollTrigger.create({
            start: 360,
            end: 'max',
            onEnter: () => {
              gsap.to(btn, {
                autoAlpha: 1,
                y: 0,
                duration: reduceMotion ? 0 : 0.22,
                ease: 'power2.out',
                overwrite: 'auto',
              });
            },
            onLeaveBack: () => {
              gsap.to(btn, {
                autoAlpha: 0,
                y: reduceMotion ? 0 : 12,
                duration: reduceMotion ? 0 : 0.18,
                ease: 'power2.in',
                overwrite: 'auto',
              });
            },
          });
        }
      );

      return () => mm.revert();
    },
    { scope: btnRef }
  );

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll back to top"
      className="fixed bottom-20 right-5 lg:bottom-5 lg:right-[calc(33.333333%+1rem)] z-30 w-10 h-10 rounded-full bg-surface-elevated border border-outline flex items-center justify-center text-on-surface transition-colors duration-150 cursor-pointer hover:border-outline-strong invisible"
    >
      <svg
        width="44"
        height="44"
        viewBox="0 0 44 44"
        className="absolute inset-0 m-auto -rotate-90 pointer-events-none"
        aria-hidden="true"
      >
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke="rgba(59, 130, 246, 0.18)"
          strokeWidth="2"
        />
        <circle
          ref={circleRef}
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke="#3B82F6"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <ArrowUp size={17} aria-hidden="true" className="relative" />
    </button>
  );
}
