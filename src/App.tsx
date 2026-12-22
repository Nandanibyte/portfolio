import { useRef, useState } from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProjectsSection } from './components/ProjectsSection';
import { WorkspaceSection } from './components/WorkspaceSection';
import { JourneySection } from './components/JourneySection';
import { ResumeModal, SnippetModal } from './components/Modals';
import { InterviewModal } from './components/InterviewModal';
import { OrbIntro } from './components/OrbIntro';
import { PixelGuide } from './components/PixelGuide';
import { BackToTop } from './components/BackToTop';
import { GitHubIcon, LinkedInIcon, getSkillIcon } from './components/BrandIcons';
import { SKILL_GROUPS, SOCIAL_LINKS, SnippetId } from './data/portfolioData';
import { gsap, useGSAP } from './lib/gsap';

export default function App() {
  const mainRef = useRef<HTMLElement | null>(null);
  const [chatReady, setChatReady] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [introDone, setIntroDone] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [resumeOpen, setResumeOpen] = useState(false);
  const [mobileInterviewOpen, setMobileInterviewOpen] = useState(false);
  const [interviewFocusSignal, setInterviewFocusSignal] = useState(0);
  const [snippetOpen, setSnippetOpen] = useState(false);
  const [snippetId, setSnippetId] = useState<SnippetId>('agent_runtime');
  const [hoveredSkill, setHoveredSkill] = useState<{
    name: string;
    usage?: string;
    primary?: boolean;
  } | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Technical Stack: architectural hairline draws + row alignment cascade
        const stackTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#skills',
            start: 'top 80%',
            end: 'center 42%',
            scrub: 0.45,
          },
        });

        stackTl
          .fromTo(
            '[data-skill-rule]',
            { scaleX: 0 },
            { scaleX: 1, stagger: 0.08, ease: 'none' },
            0
          )
          .from(
            '[data-skill-group-title]',
            { autoAlpha: 0, y: 8, stagger: 0.08, ease: 'none' },
            0.05
          );

        gsap.from('[data-skill-row]', {
          autoAlpha: 0,
          x: -12,
          duration: 0.34,
          stagger: 0.03,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '[data-skill-grid]',
            start: 'top 82%',
            once: true,
          },
        });

        // Contact: converging scrubbed reveal (left & right meet in place)
        const contactTl = gsap.timeline({
          scrollTrigger: {
            trigger: '#contact',
            start: 'top 88%',
            end: 'center 62%',
            scrub: 0.5,
          },
        });

        contactTl
          .fromTo(
            '[data-contact-left]',
            { autoAlpha: 0.2, x: -24 },
            { autoAlpha: 1, x: 0, ease: 'none' },
            0
          )
          .fromTo(
            '[data-contact-right]',
            { autoAlpha: 0.2, x: 24 },
            { autoAlpha: 1, x: 0, ease: 'none' },
            0
          );
      });

      return () => mm.revert();
    },
    { scope: mainRef }
  );

  const handleOpenSnippet = (id: SnippetId) => {
    setSnippetId(id);
    setSnippetOpen(true);
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-surface text-on-surface">
      {!introDone && (
        <OrbIntro
          onRevealChat={() => setChatReady(true)}
          onComplete={() => setIntroDone(true)}
        />
      )}

      <Header onOpenResume={() => setResumeOpen(true)} />

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
      <InterviewModal
        introDone={chatReady}
        mobileOpen={mobileInterviewOpen}
        focusSignal={interviewFocusSignal}
        onMobileOpen={() => {
          setMobileInterviewOpen(true);
          setInterviewFocusSignal((n) => n + 1);
        }}
        onMobileClose={() => setMobileInterviewOpen(false)}
      />
      <SnippetModal
        open={snippetOpen}
        initialSnippetId={snippetId}
        onClose={() => setSnippetOpen(false)}
      />
      {introDone && <PixelGuide />}
      {introDone && <BackToTop />}

      {/* Left 2/3 scrollable portfolio column on desktop (full width on mobile/tablet) */}
      <div className="flex-1 flex flex-col lg:pr-[33.333333%]">
      {/* Scroll runway for Digital Interview full-page -> right 1/3 morph on desktop */}
      <div aria-hidden="true" className="hidden lg:block h-[540px] shrink-0" />
      <main ref={mainRef} className="flex-1 overflow-x-clip">
        {/* Hero: masked line wipe + scroll-out parallax depth */}
        <Hero onOpenSnippet={handleOpenSnippet} />

        {/* Selected Projects: shutter wipe + perspective card settle */}
        <ProjectsSection onOpenSnippet={handleOpenSnippet} />

        {/* Technical Stack: horizontal ledger with scroll-drawn hairlines + hover usage readout */}
        <section id="skills" className="py-16 sm:py-20 lg:py-24 border-b border-outline">
          <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-xl">
                <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface mb-2">
                  Technical Stack
                </h2>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Concrete languages, frameworks, and tools — hover any item to see where it is
                  used.
                </p>
              </div>

              {/* Quiet dynamic usage readout */}
              <div className="min-h-[24px] font-mono text-mono-sm text-on-surface-muted md:text-right">
                {hoveredSkill ? (
                  <span>
                    <span className="text-on-surface">{hoveredSkill.name}</span>
                    {hoveredSkill.usage ? ` — ${hoveredSkill.usage}` : ''}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
                      Used in projects
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-outline-strong" aria-hidden="true" />
                      Exploring / planned
                    </span>
                  </span>
                )}
              </div>
            </div>

            <div data-skill-grid className="flex flex-col">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="group/row relative py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start"
                >
                  <div
                    data-skill-rule
                    aria-hidden="true"
                    className="absolute top-0 left-0 right-0 h-[1px] bg-outline-strong origin-left will-change-transform transition-colors duration-200 group-hover/row:bg-accent/50"
                  />

                  <h3
                    data-skill-group-title
                    className="lg:col-span-3 font-mono text-[11px] uppercase tracking-wider text-on-surface-muted pt-1.5"
                  >
                    {group.title}
                  </h3>

                  <ul className="lg:col-span-9 flex flex-wrap gap-2.5">
                    {group.items.map((item) => (
                      <li key={item.name} data-skill-row>
                        <button
                          type="button"
                          onMouseEnter={() => setHoveredSkill(item)}
                          onMouseLeave={() => setHoveredSkill(null)}
                          onFocus={() => setHoveredSkill(item)}
                          onBlur={() => setHoveredSkill(null)}
                          className="group/chip inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-surface-elevated border border-outline hover:border-outline-strong focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent transition-colors duration-150 cursor-default"
                        >
                          <span className="w-4 h-4 flex items-center justify-center text-on-surface-muted group-hover/chip:text-on-surface transition-colors shrink-0">
                            {getSkillIcon(item.name)}
                          </span>
                          <span className="font-body text-body-sm text-on-surface whitespace-nowrap">
                            {item.name}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              item.primary ? 'bg-accent' : 'bg-outline-strong'
                            }`}
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div aria-hidden="true" className="h-[1px] w-full bg-outline" />
            </div>
          </div>
        </section>

        {/* Architecture & Roadmap: scroll-drawn SVG signal path */}
        <WorkspaceSection onOpenSnippet={handleOpenSnippet} />

        {/* Learning Log: scroll-scrubbed progress rail */}
        <JourneySection />

        {/* Contact: converging scroll reveal */}
        <section id="contact" className="py-16 sm:py-20 lg:py-24 overflow-x-clip">
          <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div data-contact-left className="lg:col-span-6">
                <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface mb-3">
                  Get in touch
                </h2>
                <p className="font-body text-body-lg text-on-surface-variant max-w-md text-pretty mb-6">
                  Open to internships, AI engineering collaborations, and technical discussions
                  around local LLMs and agentic workflows.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={SOCIAL_LINKS.email}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-on-surface text-surface font-label text-label-lg hover:bg-white transition-colors duration-state-change"
                  >
                    <Mail size={16} aria-hidden="true" />
                    <span>Send an email</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setResumeOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-outline text-on-surface font-label text-label-lg hover:border-outline-strong transition-colors duration-state-change cursor-pointer"
                  >
                    Request Resume
                  </button>
                </div>
              </div>

              <div data-contact-right className="lg:col-span-6">
                <div className="rounded-lg border border-outline bg-surface-elevated divide-y divide-outline">
                  <a
                    href={SOCIAL_LINKS.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-5 flex items-center justify-between gap-4 hover:bg-surface-container/50 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="text-on-surface-variant shrink-0">
                        <GitHubIcon size={20} />
                      </span>
                      <div className="min-w-0">
                        <p className="font-title text-title-md text-on-surface">GitHub</p>
                        <p className="font-body text-body-sm text-on-surface-muted truncate">
                          github.com/Anshul036
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight size={16} className="text-on-surface-muted shrink-0" aria-hidden="true" />
                  </a>

                  <a
                    href={SOCIAL_LINKS.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-5 flex items-center justify-between gap-4 hover:bg-surface-container/50 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="text-on-surface-variant shrink-0">
                        <LinkedInIcon size={20} />
                      </span>
                      <div className="min-w-0">
                        <p className="font-title text-title-md text-on-surface">LinkedIn</p>
                        <p className="font-body text-body-sm text-on-surface-muted truncate">
                          Anshul Prajapati
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight size={16} className="text-on-surface-muted shrink-0" aria-hidden="true" />
                  </a>

                  <a
                    href={SOCIAL_LINKS.email}
                    className="p-5 flex items-center justify-between gap-4 hover:bg-surface-container/50 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="text-on-surface-variant shrink-0">
                        <Mail size={20} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-title text-title-md text-on-surface">Email</p>
                        <p className="font-body text-body-sm text-on-surface-muted truncate">
                          {SOCIAL_LINKS.emailRaw}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight size={16} className="text-on-surface-muted shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Compact Footer */}
      <footer className="border-t border-outline py-8">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-body text-body-sm text-on-surface-muted">
          <span>© 2026 Anshul Prajapati · B.Tech CSE (3rd Year)</span>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#projects" className="hover:text-on-surface transition-colors">
              Projects
            </a>
            <a href="#skills" className="hover:text-on-surface transition-colors">
              Skills
            </a>
            <a href="#journey" className="hover:text-on-surface transition-colors">
              Journey
            </a>
            <a
              href={SOCIAL_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-on-surface transition-colors"
            >
              GitHub
            </a>
            <a
              href={SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-on-surface transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
