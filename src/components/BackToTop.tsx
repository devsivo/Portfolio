import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

export interface BackToTopProps {
  threshold?: number;
}

/** Floating scroll-to-top button with a live scroll percentage ring and hover arrow reveal. */
export const BackToTop: React.FC<BackToTopProps> = ({ threshold = 350 }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [percent, setPercent] = useState(0);
  const [isProjectsVisible, setIsProjectsVisible] = useState(false);

  const { scrollY, scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    damping: 28,
    stiffness: 220,
    mass: 0.08,
    restDelta: 0.001,
  });

  useEffect(() => {
    const updatePercent = (latest: number) => {
      const next = Math.min(100, Math.max(0, Math.round(latest * 100)));
      setPercent((prev) => (prev !== next ? next : prev));
    };

    setIsVisible(scrollY.get() > threshold);
    updatePercent(scrollYProgress.get());

    const unsubscribeScroll = scrollY.on('change', (latest) => {
      setIsVisible(latest > threshold);
    });
    const unsubscribeProgress = scrollYProgress.on('change', updatePercent);

    return () => {
      unsubscribeScroll();
      unsubscribeProgress();
    };
  }, [scrollY, scrollYProgress, threshold]);

  useEffect(() => {
    const projectsSection = document.getElementById('projects');
    if (!projectsSection || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsProjectsVisible(entry.isIntersecting),
      { rootMargin: '-10% 0px -10% 0px', threshold: 0 }
    );
    observer.observe(projectsSection);
    return () => observer.disconnect();
  }, []);

  const scrollToTop = () => {
    try {
      sessionStorage.setItem('sivo_last_section', 'about');
      sessionStorage.setItem('sivo_last_scroll_y', '0');
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch (_) {}

    if ((window as any).lenis) {
      (window as any).lenis.scrollTo(0, {
        duration: 1.35,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    } else {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
  };

  return (
    <AnimatePresence>
      {isVisible && !isProjectsVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 20 }}
          transition={{ type: 'spring', stiffness: 380, damping: 26 }}
          className="fixed bottom-5 right-4 sm:bottom-8 sm:right-8 z-40 select-none flex items-center"
        >
          <motion.button
            type="button"
            onClick={scrollToTop}
            whileTap={{ scale: 0.92 }}
            aria-label={`Back to top (${percent}% scrolled)`}
            className="group relative flex items-center justify-center w-12 h-12 min-w-[48px] min-h-[48px] touch-manipulation rounded-full bg-[#0e1118]/90 hover:bg-[#141822] light:bg-white/95 light:hover:bg-white text-slate-200 light:text-stone-800 border border-white/10 hover:border-[#e5a93c]/40 light:border-amber-900/15 light:hover:border-[#b45309]/50 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.45)] hover:shadow-[0_0_24px_rgba(229,169,60,0.28)] transition-colors duration-200 cursor-pointer focus:outline-none"
          >
            <svg
              className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r="20.5"
                className="stroke-white/10 light:stroke-stone-200 fill-none"
                strokeWidth="3"
              />
              <motion.circle
                cx="24"
                cy="24"
                r="20.5"
                className="stroke-[#e5a93c] light:stroke-[#b45309] fill-none"
                strokeWidth="3"
                strokeLinecap="round"
                style={{
                  pathLength: smoothProgress,
                }}
              />
            </svg>

            <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
              <span className="font-mono text-[11px] font-bold tracking-tight tabular-nums text-slate-200 light:text-stone-800 group-hover:-translate-y-4 group-hover:opacity-0 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]">
                {percent}%
              </span>
              <ArrowUp className="absolute w-4 h-4 text-[#e5a93c] light:text-[#b45309] translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]" />
            </div>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BackToTop;
