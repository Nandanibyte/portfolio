import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ScrollProgressBar, useActiveSection } from './MotionPrimitives';

interface HeaderProps {
  onOpenResume: () => void;
}

const NAV_ITEMS = [
  { href: '#projects', id: 'projects', label: 'Projects' },
  { href: '#skills', id: 'skills', label: 'Skills' },
  { href: '#journey', id: 'journey', label: 'Journey' },
  { href: '#contact', id: 'contact', label: 'Contact' },
];

const SECTION_IDS = ['home', ...NAV_ITEMS.map((item) => item.id)];

export function Header({ onOpenResume }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const activeSection = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#090A0D]/95 backdrop-blur-md border-b border-outline'
          : 'bg-[#090A0D] border-b border-outline/60'
      }`}
    >
      <div className="w-full px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
        <a
          href="#home"
          className="font-title text-[16px] font-semibold text-on-surface tracking-[-0.02em] shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
        >
          Anshul Prajapati
        </a>

        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`py-1 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded ${
                  isActive
                    ? 'text-on-surface'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenResume}
            className="px-3.5 py-1.5 rounded-md bg-on-surface text-surface font-label text-label-md hover:bg-white transition-colors duration-state-change whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Resume
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface-container border border-outline text-on-surface hover:border-outline-strong transition-colors cursor-pointer"
        >
          {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
      </div>

      <ScrollProgressBar />

      {mobileOpen && (
        <div className="md:hidden border-t border-outline bg-surface-elevated px-gutter-md py-gutter-md animate-panel-enter">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-2 font-label text-label-lg transition-colors ${
                    isActive ? 'text-on-surface' : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="pt-3 mt-2 border-t border-outline flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenResume();
                }}
                className="px-3.5 py-1.5 rounded-md bg-on-surface text-surface font-label text-label-md cursor-pointer"
              >
                Resume
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
