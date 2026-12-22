import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  PROJECTS,
  SNIPPET_DATA,
  SOCIAL_LINKS,
  SnippetId,
} from '../data/portfolioData';
import { highlightPythonLine } from './SyntaxCode';
import { gsap, useGSAP } from '../lib/gsap';

interface ProjectsSectionProps {
  onOpenSnippet: (id: SnippetId) => void;
}

function statusBadgeClass(variant: 'primary' | 'warning' | 'neutral'): string {
  if (variant === 'primary') return 'badge-implemented';
  if (variant === 'warning') return 'badge-progress';
  return 'badge-planned';
}

export function ProjectsSection({ onOpenSnippet }: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [featured, ...rest] = PROJECTS;
  const featuredCodeLines = SNIPPET_DATA.ollama_pipeline.raw
    .split('\n')
    .slice(0, 12);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Heading entrance
        gsap.from('[data-proj-head]', {
          autoAlpha: 0,
          y: 18,
          duration: 0.5,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '[data-proj-head]',
            start: 'top 86%',
            once: true,
          },
        });

        // Featured spotlight: scrubbed editorial shutter wipe
        gsap.fromTo(
          '[data-featured-card]',
          {
            clipPath: 'inset(8% 0% 0% 0% round 8px)',
            y: 28,
            scale: 0.985,
          },
          {
            clipPath: 'inset(0% 0% 0% 0% round 8px)',
            y: 0,
            scale: 1,
            ease: 'power2.out',
            clearProps: 'clipPath,transform',
            scrollTrigger: {
              trigger: '[data-featured-card]',
              start: 'top 92%',
              end: 'top 42%',
              scrub: 0.45,
            },
          }
        );

        // Stagger code lines inside featured card once visible
        gsap.from('[data-feat-code-line]', {
          autoAlpha: 0,
          x: -10,
          duration: 0.28,
          stagger: 0.03,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '[data-featured-card]',
            start: 'top 72%',
            once: true,
          },
        });

        // Secondary 3 project cards: subtle architectural 3D perspective settle
        gsap.from('[data-proj-card]', {
          autoAlpha: 0,
          y: 32,
          rotateX: 6,
          transformPerspective: 1000,
          transformOrigin: 'top center',
          duration: 0.58,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '[data-proj-grid]',
            start: 'top 84%',
            once: true,
          },
        });

        // Boundary accent rule draws across as you leave Projects
        gsap.fromTo(
          '[data-proj-rule]',
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'bottom 88%',
              end: 'bottom 35%',
              scrub: 0.4,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative py-16 sm:py-20 lg:py-24 border-b border-outline overflow-x-clip"
    >
      <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg">
        <div data-proj-head className="max-w-2xl mb-10">
          <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface mb-2">
            Selected Projects
          </h2>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            LLM integrations, backend prototypes, and ongoing agentic experiments. Source code
            and profile updates are on{' '}
            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-on-surface underline underline-offset-4 decoration-outline-strong hover:decoration-accent transition-colors"
            >
              GitHub (@Anshul036)
            </a>
            .
          </p>
        </div>

        {/* Featured Spotlight: Red Thread AI Detective */}
        <article
          data-featured-card
          className="surface-card rounded-lg overflow-hidden mb-6 will-change-transform"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-[11px] whitespace-nowrap ${statusBadgeClass(featured.statusVariant)}`}
                  >
                    {featured.status}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-muted">
                    Featured project
                  </span>
                </div>

                <div>
                  <h3 className="font-headline text-[24px] leading-[30px] text-on-surface mb-2">
                    {featured.title}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {featured.summary}
                  </p>
                </div>

                <dl className="flex flex-col gap-2.5 pt-2 border-t border-outline/80 font-body text-body-sm">
                  {featured.details.leadLabel && featured.details.leadValue && (
                    <div>
                      <dt className="text-on-surface-muted inline">{featured.details.leadLabel} </dt>
                      <dd className="text-on-surface font-medium inline">
                        {featured.details.leadValue}
                      </dd>
                    </div>
                  )}
                  {featured.details.rows.map((row) => (
                    <div key={row.label}>
                      <dt className="text-on-surface-muted inline">{row.label} </dt>
                      <dd className="text-on-surface-variant inline">
                        {row.text}
                        {row.mutedNote && (
                          <span className="text-on-surface-muted"> {row.mutedNote}</span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  {featured.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded bg-surface-container border border-outline font-mono text-[11px] text-on-surface-variant"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  {featured.terminal.snippetId && (
                    <button
                      type="button"
                      onClick={() => onOpenSnippet(featured.terminal.snippetId!)}
                      className="font-label text-label-md text-accent-bright hover:text-on-surface transition-colors cursor-pointer"
                    >
                      Inspect code snippet →
                    </button>
                  )}
                  <a
                    href={SOCIAL_LINKS.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors"
                  >
                    <span>GitHub profile</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 bg-[#090A0D] border-t lg:border-t-0 lg:border-l border-outline flex flex-col">
              <div className="px-4 py-2.5 bg-surface-container border-b border-outline flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-on-surface-variant truncate">
                  ollama_pipeline.py
                </span>
                <span className="font-body text-[11px] text-on-surface-muted">
                  Illustrative excerpt
                </span>
              </div>
              <div className="code-scroll p-4 sm:p-5 font-mono text-mono-sm leading-relaxed overflow-x-auto flex-1">
                <pre>
                  <code>
                    {featuredCodeLines.map((line, idx) => (
                      <div key={idx} data-feat-code-line className="flex">
                        <span className="inline-block w-6 shrink-0 select-none text-on-surface-muted/50 text-right pr-3 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="whitespace-pre">
                          {highlightPythonLine(line, `feat-${idx}`)}
                        </span>
                      </div>
                    ))}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        </article>

        {/* Secondary Projects */}
        <div
          data-proj-grid
          className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch"
        >
          {rest.map((project) => (
            <article
              key={project.id}
              data-proj-card
              className="surface-card h-full rounded-lg p-6 flex flex-col justify-between gap-6"
            >
              <div className="flex flex-col gap-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-[11px] whitespace-nowrap ${statusBadgeClass(project.statusVariant)}`}
                  >
                    {project.status}
                  </span>
                </div>

                <div>
                  <h3 className="font-headline text-headline-md text-on-surface mb-1.5">
                    {project.title}
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                    {project.summary}
                  </p>
                </div>

                <div className="flex flex-col gap-2 pt-2 border-t border-outline/70 font-body text-body-sm text-on-surface-muted">
                  {project.details.rows.slice(0, 2).map((row) => (
                    <p key={row.label}>
                      <span className="text-on-surface-variant">{row.label}</span> {row.text}
                    </p>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3.5 pt-2">
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded bg-surface-container border border-outline font-mono text-[11px] text-on-surface-variant"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline/70">
                  {project.terminal.snippetId ? (
                    <button
                      type="button"
                      onClick={() => onOpenSnippet(project.terminal.snippetId!)}
                      className="font-label text-label-md text-accent-bright hover:text-on-surface transition-colors cursor-pointer"
                    >
                      Inspect snippet →
                    </button>
                  ) : (
                    <span className="font-body text-body-sm text-on-surface-muted">
                      {project.terminal.footerRight}
                    </span>
                  )}
                  <span className="font-mono text-[11px] text-on-surface-muted truncate">
                    {project.terminal.file}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Scrubbed boundary hairline drawn as you leave Projects */}
      <div
        data-proj-rule
        aria-hidden="true"
        className="absolute bottom-[-1px] left-0 right-0 h-[1px] bg-accent/60 origin-right will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </section>
  );
}
