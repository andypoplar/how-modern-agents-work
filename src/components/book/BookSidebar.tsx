import { useEffect, useState, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, X } from 'lucide-react';
import { BOOK_PARTS, PILLARS } from '@/data/pillars';
import { prefetchTheaterBySlug } from '@/theaters/registry';
import type { BookSectionAnchor } from '@/types/theater';

interface BookSidebarProps {
  currentSlug: string;
  activeSections?: BookSectionAnchor[];
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

function SidebarContent({
  currentSlug,
  activeSections,
  activeSectionId,
  onNavigate,
}: {
  currentSlug: string;
  activeSections?: BookSectionAnchor[];
  activeSectionId: string | null;
  onNavigate?: () => void;
}) {
  const handleJumpSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    onNavigate?.();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Top Return Button Only (No Redundant Logo) */}
      <div className="shrink-0 px-4 pb-3 pt-4">
        <Link
          to="/"
          onClick={onNavigate}
          className="group inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--color-bg-nested)]"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          <ArrowLeft
            size={14}
            className="transition-transform group-hover:-translate-x-0.5"
          />
          <span>返回</span>
        </Link>
      </div>

      {/* Scrollable Chapter & Animated Sub-Section Navigation */}
      <nav aria-label="全书章节目录" className="clean-scrollbar min-h-0 flex-1 space-y-6 overflow-y-auto px-4 py-2">
        {BOOK_PARTS.map((part) => (
          <div key={part.part}>
            <div
              className="mb-1.5 px-2.5 text-[11px] font-semibold"
              style={{ color: 'var(--color-text-muted)' }}
            >
              {part.shortTitle}
            </div>
            <ul className="space-y-0.5">
              {part.pillars.map((pillar) => {
                const isActive = pillar.slug === currentSlug;
                const sections = isActive ? activeSections ?? pillar.sections : undefined;

                return (
                  <li key={pillar.id}>
                    <Link
                      to={`/pillar/${pillar.slug}`}
                      onClick={onNavigate}
                      onMouseEnter={() => prefetchTheaterBySlug(pillar.slug)}
                      onFocus={() => prefetchTheaterBySlug(pillar.slug)}
                      aria-current={isActive ? 'page' : undefined}
                      className="relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs transition-colors duration-200 hover:bg-[var(--color-bg-nested)]/60"
                      style={{
                        backgroundColor: isActive ? 'var(--color-bg-nested)' : undefined,
                        color: isActive
                          ? 'var(--color-text-primary)'
                          : 'var(--color-text-secondary)',
                        fontWeight: isActive ? 700 : 500,
                      }}
                    >
                      <span
                        className="font-mono-num shrink-0 text-[11px] font-bold transition-colors duration-200"
                        style={{
                          color: isActive
                            ? 'var(--color-accent)'
                            : 'var(--color-text-muted)',
                        }}
                      >
                        {pillar.code}
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {pillar.title.split('：')[0]}
                      </span>
                    </Link>

                    {/* Smooth Accordion Sub-Section Anchors */}
                    <AnimatePresence initial={false}>
                      {isActive && sections && sections.length > 0 && (
                        <motion.ul
                          key={`sub-${pillar.slug}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.26, ease: EASE_SMOOTH }}
                          className="overflow-hidden pl-6 pr-1"
                        >
                          <div className="mb-2 mt-1 space-y-0.5">
                            {sections.map((sec, idx) => {
                              const isSecActive = activeSectionId === sec.id;
                              return (
                                <motion.li
                                  key={sec.id}
                                  initial={{ opacity: 0, x: -4 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{
                                    duration: 0.2,
                                    delay: Math.min(idx * 0.02, 0.14),
                                    ease: EASE_SMOOTH,
                                  }}
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleJumpSection(sec.id)}
                                    className="w-full truncate rounded-lg bg-transparent px-2 py-1 text-left text-[11px] transition-colors duration-150"
                                    style={{
                                      color: isSecActive
                                        ? 'var(--color-accent)'
                                        : 'var(--color-text-muted)',
                                      fontWeight: isSecActive ? 600 : 400,
                                    }}
                                  >
                                    {sec.label}
                                  </button>
                                </motion.li>
                              );
                            })}
                          </div>
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Quiet Footer */}
      <div className="shrink-0 px-6 py-4 text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
        交互式技术图册 · 共 {PILLARS.length} 章
      </div>
    </div>
  );
}

export function BookSidebar({
  currentSlug,
  activeSections,
  scrollContainerRef,
  mobileOpen,
  onCloseMobile,
}: BookSidebarProps) {
  const [activeSectionId, setActiveSectionId] = useState<string | null>(
    activeSections?.[0]?.id ?? null,
  );

  useEffect(() => {
    setActiveSectionId(activeSections?.[0]?.id ?? null);
    if (!activeSections || activeSections.length === 0) return;

    const elements = activeSections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const scrollEl = scrollContainerRef?.current ?? null;
    const isDesktopScroll =
      scrollEl !== null && window.matchMedia('(min-width: 1024px)').matches;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      {
        root: isDesktopScroll ? scrollEl : null,
        rootMargin: '-12% 0px -68% 0px',
        threshold: 0,
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [currentSlug, activeSections, scrollContainerRef]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop Always-Visible Extended Sidebar */}
      <aside
        aria-label="全书目录侧边栏"
        className="hidden h-full w-64 shrink-0 lg:block"
        style={{ backgroundColor: 'var(--color-bg-sidebar)' }}
      >
        <SidebarContent
          currentSlug={currentSlug}
          activeSections={activeSections}
          activeSectionId={activeSectionId}
        />
      </aside>

      {/* Mobile & Tablet Animated Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="全书目录"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0"
              style={{ backgroundColor: 'rgba(21, 20, 19, 0.45)' }}
              onClick={onCloseMobile}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.26, ease: EASE_SMOOTH }}
              className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col"
              style={{ backgroundColor: 'var(--color-bg-sidebar)' }}
            >
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="关闭目录"
                className="absolute right-3 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--color-bg-nested)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <X size={14} />
              </button>
              <SidebarContent
                currentSlug={currentSlug}
                activeSections={activeSections}
                activeSectionId={activeSectionId}
                onNavigate={onCloseMobile}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
