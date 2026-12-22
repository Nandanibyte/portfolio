import { useEffect, useRef, useState } from 'react';
import { Copy, Check, Play, X } from 'lucide-react';
import {
  SNIPPET_DATA,
  SNIPPET_ORDER,
  SOCIAL_LINKS,
  SnippetId,
} from '../data/portfolioData';
import { highlightPythonLine } from './SyntaxCode';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-[#050608]/80 animate-backdrop-enter"
    >
      <div className="surface-modal rounded-lg max-w-md w-full p-gutter-lg flex flex-col gap-gutter-md animate-modal-enter">
        <div className="flex items-center justify-between gap-2">
          <h2 id="resume-modal-title" className="font-title text-title-lg text-on-surface">
            Resume &amp; Academic Profile
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-8 h-8 rounded-md text-on-surface-variant hover:text-on-surface hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="font-body text-body-md text-on-surface-variant text-pretty">
          Anshul Prajapati is a 3rd Year B.Tech CSE student focused on AI Engineering and Agentic
          Systems. Request the latest PDF resume directly via email or connect on LinkedIn.
        </p>

        <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
          <a
            href={SOCIAL_LINKS.resumeMailto}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors duration-state-change"
          >
            Email for Resume
          </a>
          <a
            href={SOCIAL_LINKS.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-md bg-white/[0.04] border border-white/[0.10] text-on-surface font-label text-label-md hover:border-white/25 hover:bg-white/[0.08] transition-colors duration-state-change"
          >
            View LinkedIn
          </a>
        </div>
      </div>
    </div>
  );
}

interface SnippetModalProps {
  open: boolean;
  initialSnippetId: SnippetId;
  onClose: () => void;
}

export function SnippetModal({ open, initialSnippetId, onClose }: SnippetModalProps) {
  const [activeId, setActiveId] = useState<SnippetId>(initialSnippetId);
  const [copied, setCopied] = useState(false);
  const [traceLines, setTraceLines] = useState<string[]>([]);
  const [traceStatus, setTraceStatus] = useState<'Ready' | 'Running...' | 'Completed'>('Ready');
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    if (open) {
      clearTimers();
      setActiveId(initialSnippetId);
      setCopied(false);
      setTraceLines([]);
      setTraceStatus('Ready');
    } else {
      clearTimers();
    }
    return clearTimers;
  }, [open, initialSnippetId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearTimers();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const current = SNIPPET_DATA[activeId];
  const codeLines = current.raw.split('\n');

  const handleTabSelect = (id: SnippetId) => {
    clearTimers();
    setActiveId(id);
    setCopied(false);
    setTraceLines([]);
    setTraceStatus('Ready');
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(current.raw);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const handleRunTrace = () => {
    clearTimers();
    setTraceLines([]);
    setTraceStatus('Running...');
    current.trace.forEach((line, idx) => {
      const tid = window.setTimeout(() => {
        setTraceLines((prev) => [...prev, line]);
        if (idx === current.trace.length - 1) {
          setTraceStatus('Completed');
        }
      }, idx * 260);
      timersRef.current.push(tid);
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="snippet-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          clearTimers();
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-[#050608]/80 animate-backdrop-enter"
    >
      <div className="surface-modal rounded-lg max-w-4xl w-full overflow-hidden flex flex-col max-h-[90vh] animate-modal-enter">
        {/* Modal Header */}
        <div className="px-gutter-md py-3 bg-[#12141A] border-b border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-2 min-w-0">
            <span
              id="snippet-modal-title"
              className="font-mono text-mono-sm text-on-surface truncate"
            >
              Code Snippets
            </span>
            <span className="font-label text-label-sm text-on-surface-muted">
              · Sample walkthrough
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRunTrace}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-primary text-on-primary font-mono text-mono-sm hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
            >
              <Play size={13} aria-hidden="true" />
              <span>Preview Trace</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.04] border border-white/[0.10] font-mono text-mono-sm text-on-surface-variant hover:text-on-surface hover:border-white/25 transition-colors duration-state-change cursor-pointer"
            >
              {copied ? (
                <Check size={13} className="text-success" aria-hidden="true" />
              ) : (
                <Copy size={13} aria-hidden="true" />
              )}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                clearTimers();
                onClose();
              }}
              aria-label="Close code editor modal"
              className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-white/[0.04] border border-white/[0.10] text-on-surface-variant hover:text-on-surface hover:border-white/25 transition-colors duration-state-change cursor-pointer"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* File Tabs */}
        <div
          className="px-gutter-md py-2 bg-[#090A0D] border-b border-white/[0.08] flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Agent script snippets"
        >
          {SNIPPET_ORDER.map((id) => {
            const selected = id === activeId;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleTabSelect(id)}
                className={`px-3 py-1 rounded-md font-mono text-mono-sm border transition-colors duration-state-change cursor-pointer ${
                  selected
                    ? 'bg-primary-container/90 text-on-primary-container border-accent/70'
                    : 'bg-white/[0.03] text-on-surface-variant border-white/[0.07] hover:text-on-surface hover:bg-white/[0.06]'
                }`}
              >
                {SNIPPET_DATA[id].fileName}
              </button>
            );
          })}
        </div>

        {/* Code Editor Body */}
        <div className="bg-[#08090C] p-gutter-md sm:p-gutter-lg font-mono text-mono-sm leading-relaxed overflow-auto flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-white/[0.07] text-on-surface-variant">
            <span className="font-body text-body-sm text-on-surface-variant">
              {current.description}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.10] text-on-primary-container whitespace-nowrap">
              {current.tag}
            </span>
          </div>
          <pre className="overflow-x-auto">
            <code>
              {codeLines.map((line, idx) => (
                <div key={`${activeId}-${idx}`} className="flex hover:bg-surface-container/60 rounded px-1 -mx-1 transition-colors">
                  <span className="inline-block w-8 shrink-0 select-none text-on-surface-muted/75 text-right pr-3 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="whitespace-pre">
                    {highlightPythonLine(line, `${activeId}-${idx}`)}
                  </span>
                </div>
              ))}
            </code>
          </pre>
        </div>

        {/* Illustrative Trace Walkthrough */}
        <div className="bg-[#090A0D] border-t border-outline px-gutter-md py-3 font-mono text-mono-sm">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-on-surface-variant">Sample trace (illustrative, not live execution)</span>
            <span
              className={
                traceStatus === 'Completed' ? 'text-[#4ADE80]' : 'text-on-surface-muted'
              }
            >
              {traceStatus}
            </span>
          </div>
          <div className="flex flex-col gap-1 text-on-surface-variant min-h-[24px]">
            {traceLines.length === 0 ? (
              <div>&gt; Click &quot;Preview Trace&quot; to step through a sample walkthrough.</div>
            ) : (
              traceLines.map((line, idx) => (
                <div
                  key={`${activeId}-trace-${idx}`}
                  className={
                    idx === current.trace.length - 1 ? 'text-[#4ADE80]' : 'text-on-surface-variant'
                  }
                >
                  {line}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
