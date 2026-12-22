import { useEffect, useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';

interface OrbIntroProps {
  onRevealChat: () => void;
  onComplete: () => void;
}

export function OrbIntro({ onRevealChat, onComplete }: OrbIntroProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const revealedRef = useRef(false);
  const completedRef = useRef(false);

  const revealChat = () => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    onRevealChat();
  };

  const finish = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    revealChat();
    document.body.style.overflow = '';
    onComplete();
  };

  // Lock interaction & scrolling until the orb settles smoothly into the chat interface
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      finish();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const isDesktop = window.innerWidth >= 1024;
        const finalW = isDesktop
          ? window.innerWidth - 32
          : Math.min(window.innerWidth * 0.92, 420);
        const finalH = isDesktop
          ? window.innerHeight - 92
          : Math.min(window.innerHeight * 0.72, 540);
        const finalTop = isDesktop ? 76 : (window.innerHeight - finalH) / 2;
        const finalLeft = isDesktop ? 16 : (window.innerWidth - finalW) / 2;

        // Exact centered starting orb box (128x128 with radius 64px so borderRadius interpolates smoothly every frame!)
        const orbSize = 128;
        const startTop = (window.innerHeight - orbSize) / 2;
        const startLeft = (window.innerWidth - orbSize) / 2;

        // Continuous slow conic shimmer inside the orb
        gsap.to('[data-orb-ring]', {
          rotation: 360,
          duration: 3.2,
          ease: 'none',
          repeat: -1,
        });

        const tl = gsap.timeline({
          onComplete: finish,
        });

        tl.set('[data-orb-shell]', {
          position: 'fixed',
          top: startTop,
          left: startLeft,
          width: orbSize,
          height: orbSize,
          borderRadius: 64,
          scale: 0.35,
          autoAlpha: 0,
        })
          .set('[data-orb-core]', { autoAlpha: 0, scale: 0.5 })
          .set('[data-orb-ripple]', { autoAlpha: 0, scale: 0.7 })

          // 1. Orb materializes smoothly from blank screen
          .to(
            '[data-orb-shell]',
            {
              autoAlpha: 1,
              scale: 1,
              duration: 0.62,
              ease: 'power3.out',
            },
            0.2
          )
          .to(
            '[data-orb-core]',
            {
              autoAlpha: 1,
              scale: 1,
              duration: 0.52,
              ease: 'power2.out',
            },
            0.26
          )

          // 2. Soft concentric pulse
          .to(
            '[data-orb-ripple]',
            {
              autoAlpha: 0.55,
              scale: 1.55,
              duration: 0.58,
              ease: 'power2.out',
            },
            0.62
          )
          .to(
            '[data-orb-ripple]',
            {
              autoAlpha: 0,
              scale: 2.0,
              duration: 0.38,
              ease: 'power1.out',
            },
            1.02
          )

          // 3. Seamless pixel-accurate morph from Orb (radius 64px) -> Exact Chat Frame (radius 12px)
          .to(
            '[data-orb-shell]',
            {
              top: finalTop,
              left: finalLeft,
              width: finalW,
              height: finalH,
              borderRadius: 12,
              duration: 0.78,
              ease: 'power4.inOut',
            },
            1.04
          )
          .to(
            '[data-orb-core]',
            {
              autoAlpha: 0,
              scale: 1.6,
              duration: 0.5,
              ease: 'power2.inOut',
            },
            1.08
          )
          .to(
            '[data-orb-ring]',
            {
              autoAlpha: 0,
              duration: 0.45,
              ease: 'power2.out',
            },
            1.18
          )

          // 4. Reveal real Digital Interview underneath right as the frame lands, then gently dissolve the veil
          .add(() => {
            revealChat();
          }, 1.52)
          .to(
            '[data-orb-backdrop]',
            {
              autoAlpha: 0,
              duration: 0.42,
              ease: 'power2.out',
            },
            1.58
          )
          .to(
            '[data-orb-shell]',
            {
              autoAlpha: 0,
              borderColor: 'rgba(46,50,62,0)',
              boxShadow: '0 0 0 0 rgba(37,99,235,0)',
              duration: 0.46,
              ease: 'power2.out',
            },
            1.66
          );
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return (
    <div
      ref={rootRef}
      role="presentation"
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none select-none"
    >
      {/* Blank backdrop that dissolves seamlessly once the chat panel sits underneath */}
      <div
        data-orb-backdrop
        className="absolute inset-0 bg-[#090A0D] pointer-events-auto"
      />

      {/* Expanding ripple ring */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          data-orb-ripple
          className="w-32 h-32 rounded-full border border-accent/60"
        />
      </div>

      {/* Pixel-accurate morphing orb shell matching the live Digital Interview frame */}
      <div
        data-orb-shell
        className="overflow-hidden border border-accent-bright/45 bg-[#0E1015] shadow-[0_0_84px_-12px_rgba(37,99,235,0.58),inset_0_0_36px_rgba(59,130,246,0.2)] will-change-[top,left,width,height,border-radius,opacity]"
      >
        <div
          data-orb-ring
          className="absolute -inset-8 opacity-90"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(96,165,250,0.92) 70deg, rgba(37,99,235,0.35) 140deg, transparent 210deg, rgba(191,219,254,0.78) 300deg, transparent 360deg)',
            filter: 'blur(12px)',
          }}
        />
        <div
          data-orb-core
          className="absolute inset-[2px] rounded-full"
          style={{
            background:
              'radial-gradient(circle at 34% 28%, rgba(219,234,254,0.95) 0%, rgba(96,165,250,0.85) 22%, rgba(37,99,235,0.65) 52%, rgba(9,10,13,0.96) 86%)',
            boxShadow: 'inset 0 0 24px rgba(147,197,253,0.45)',
          }}
        />
      </div>
    </div>
  );
}
