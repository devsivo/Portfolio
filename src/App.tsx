import React, { useState, useEffect, useLayoutEffect, useCallback, useRef, Suspense, lazy } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Lenis from 'lenis';
import CustomCursor from './components/CustomCursor';
import AsciiStream, { AsciiStreamRef } from './components/AsciiStream';
import Header from './components/Header';
import Hero from './components/Hero';
import { Analytics } from '@vercel/analytics/react';
import LoadingScreen from './components/LoadingScreen';
import BackToTop from './components/BackToTop';
import { Toaster } from 'dynaura';
import 'dynaura/styles.css';

const Projects = lazy<React.ComponentType<any>>(() => import('./components/Projects'));
const SkillsShowcase = lazy<React.ComponentType<any>>(() => import('./components/SkillsShowcase'));
const Experience = lazy<React.ComponentType<any>>(() => import('./components/Experience'));
const Contact = lazy<React.ComponentType<any>>(() => import('./components/Contact'));

const shouldSkipIntro = () => {
  if (typeof window === 'undefined') return true;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === '1' || params.get('loading') === '1') return false;
    if (params.get('noloading') === '1' || params.get('intro') === '0') return true;
    const ua = navigator.userAgent || '';
    if (/lighthouse|headlesschrome|chrome-lighthouse|bot|crawl|spider/i.test(ua)) return true;
    return Boolean(sessionStorage.getItem('sivo_assets_loaded'));
  } catch (_) {
    return false;
  }
};

// Prevent native scroll restoration from conflicting with Lenis and lazy-loaded sections
if (typeof window !== 'undefined' && 'scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

const getThemeQueryParam = (): 'dark' | 'light' | null => {
  if (typeof window === 'undefined') return null;
  const themeParam = new URLSearchParams(window.location.search).get('theme');
  return themeParam === 'light' || themeParam === 'dark' ? themeParam : null;
};

const resolveInitialTheme = (): 'dark' | 'light' => {
  return getThemeQueryParam() ?? 'dark';
};

const SECTION_IDS = ['about', 'projects', 'skills', 'experience', 'contact'];

interface SavedScrollState {
  scrollY: number | null;
  section: string | null;
}

const readSavedScrollState = (): SavedScrollState => {
  let scrollY: number | null = null;
  let section: string | null = null;

  try {
    const rawY = sessionStorage.getItem('sivo_last_scroll_y');
    if (rawY !== null) {
      const parsedY = Number(rawY);
      if (Number.isFinite(parsedY) && parsedY >= 0) {
        scrollY = parsedY;
      }
    }

    const storedSection = sessionStorage.getItem('sivo_last_section');
    if (storedSection && SECTION_IDS.includes(storedSection)) {
      section = storedSection;
    }
  } catch (_) {}

  return { scrollY, section };
};

const INITIAL_SAVED_SCROLL_STATE = readSavedScrollState();

if (
  INITIAL_SAVED_SCROLL_STATE.scrollY !== null &&
  INITIAL_SAVED_SCROLL_STATE.section &&
  window.location.hash === `#${INITIAL_SAVED_SCROLL_STATE.section}`
) {
  window.history.replaceState(
    null,
    '',
    window.location.pathname + window.location.search
  );
}

const scheduleInitialScrollRestore = () => {
  const savedY = INITIAL_SAVED_SCROLL_STATE.scrollY;
  if (savedY === null) return;

  let attempts = 0;
  const restore = () => {
    const maxScrollY = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );

    if (savedY <= maxScrollY || attempts >= 40) {
      window.scrollTo({ top: savedY, behavior: 'auto' });
      (window as any).lenis?.scrollTo(savedY, { immediate: true });

      [100, 500, 1000].forEach((delay) => {
        setTimeout(() => {
          window.scrollTo({ top: savedY, behavior: 'auto' });
          (window as any).lenis?.scrollTo(savedY, { immediate: true });
        }, delay);
      });

      setTimeout(() => {
        document.documentElement.classList.remove('sivo-restoring-scroll');
      }, 1100);
      return;
    }

    attempts += 1;
    setTimeout(restore, 50);
  };

  setTimeout(restore, 200);
};

if (document.readyState === 'complete') {
  scheduleInitialScrollRestore();
} else {
  window.addEventListener('load', scheduleInitialScrollRestore, { once: true });
}

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>(resolveInitialTheme);
  const hasManualThemeOverrideRef = useRef<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(() => !shouldSkipIntro());
  const [isIntroDone, setIsIntroDone] = useState<boolean>(() => shouldSkipIntro());
  const asciiStreamRef = useRef<AsciiStreamRef>(null);
  const lastSectionRef = useRef<string>('about');
  const isIntroDoneRef = useRef<boolean>(isIntroDone);
  const suppressSectionPulseUntilRef = useRef<number>(0);
  const lastPulseAtRef = useRef<number>(0);

  useEffect(() => {
    isIntroDoneRef.current = isIntroDone;
  }, [isIntroDone]);

  useEffect(() => {
    if (isIntroDone) {
      asciiStreamRef.current?.triggerIntro?.();
      asciiStreamRef.current?.burst?.(1.1);
    }
  }, [isIntroDone]);

  const handleLoadingComplete = useCallback(() => {
    setIsLoading(false);
    try {
      sessionStorage.setItem('sivo_assets_loaded', 'true');
    } catch (_) {}
    setTimeout(() => {
      setIsIntroDone(true);
    }, 180);
  }, []);

  useLayoutEffect(() => {
    if (!isLoading) {
      document.getElementById('initial-page-loader')?.remove();
    }
  }, [isLoading]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!isLoading) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleLoadingComplete();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLoading, handleLoadingComplete]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.0,
      syncTouch: true,
      infinite: false,
    });

    (window as any).lenis = lenis;

    const handleAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#' || href === '#!') return;
      const targetElement = document.querySelector(href);
      if (targetElement) {
        e.preventDefault();
        const isMobile = window.innerWidth <= 640;
        const isAbout = href === '#about';
        const isExp = href === '#experience';
        const isProjects = href === '#projects';
        const isSkills = href === '#skills';

        let targetY: number | HTMLElement = targetElement as HTMLElement;
        let navOffset = isMobile ? -56 : -60;

        if (isProjects) {
          const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? (isMobile ? 54 : 64);
          const heading = targetElement.querySelector<HTMLElement>('h2');
          targetY = heading ?? (targetElement as HTMLElement);
          navOffset = -Math.ceil(headerBottom + 20);
        }

        if (isSkills) {
          const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? (isMobile ? 54 : 64);
          const heading = targetElement.querySelector<HTMLElement>('h2');
          if (heading) {
            targetY = heading.getBoundingClientRect().top + window.scrollY - Math.ceil(headerBottom + 20);
          } else {
            targetY = targetElement as HTMLElement;
          }
          navOffset = 0;
        }

        if (isAbout) {
          targetY = 0;
          navOffset = 0;
        } else if (isExp) {
          navOffset = 0;
        }

        if (lenis) {
          lenis.scrollTo(targetY, {
            offset: navOffset,
            duration: 1.0,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          });
        } else {
          const top = typeof targetY === 'number'
            ? targetY
            : (targetY as HTMLElement).getBoundingClientRect().top + window.pageYOffset + navOffset;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      lenis.destroy();
      delete (window as any).lenis;
    };
  }, []);

  useEffect(() => {
    const lenis = (window as any).lenis;
    if (!lenis) return;
    if (isLoading) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isLoading]);

  // Persist active section and scroll offset for post-refresh restoration
  useEffect(() => {
    let ticking = false;

    const trackSection = (shouldPulse = true) => {
      const scrollY = window.scrollY;
      const scrollPos = scrollY + window.innerHeight * 0.35;

      for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
        const id = SECTION_IDS[i];
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          if (lastSectionRef.current !== id) {
            lastSectionRef.current = id;
            const now = performance.now();
            if (
              shouldPulse &&
              isIntroDoneRef.current &&
              now >= suppressSectionPulseUntilRef.current &&
              now - lastPulseAtRef.current >= 150
            ) {
              lastPulseAtRef.current = now;
              asciiStreamRef.current?.pulseLines?.(1.15);
            }
          }

          try {
            sessionStorage.setItem('sivo_last_section', id);
            sessionStorage.setItem('sivo_last_scroll_y', String(scrollY));
          } catch (_) {}

          const currentHash = window.location.hash.replace('#', '');
          if (id === 'about') {
            if (currentHash) {
              window.history.replaceState(null, '', window.location.pathname + window.location.search);
            }
          } else if (currentHash !== id) {
            window.history.replaceState(null, '', `#${id}`);
          }
          break;
        }
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => trackSection(true));
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Restore previous section and scroll position after lazy-loaded sections settle
  useEffect(() => {
    if (isLoading) return;

    const hash = window.location.hash.replace('#', '');
    const { scrollY: savedY, section: savedSection } = INITIAL_SAVED_SCROLL_STATE;

    const hasExplicitHash = SECTION_IDS.includes(hash);
    const targetSection = hasExplicitHash && hash !== savedSection
      ? hash
      : savedSection ?? (hasExplicitHash ? hash : null);
    const shouldUseSavedPosition = savedY !== null && (!hasExplicitHash || hash === savedSection);

    if (!targetSection) {
      return;
    }

    let restored = false;
    let attempts = 0;

    const doRestore = () => {
      if (restored) return;
      const el = document.getElementById(targetSection!);
      const lenis = (window as any).lenis;
      const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const canRestoreSavedPosition = shouldUseSavedPosition && savedY! <= maxScrollY;

      if (el && el.offsetHeight > 50 && (!shouldUseSavedPosition || canRestoreSavedPosition || attempts >= 40)) {
        suppressSectionPulseUntilRef.current = performance.now() + 250;
        lastSectionRef.current = targetSection!;
        if (canRestoreSavedPosition) {
          window.scrollTo({ top: savedY!, behavior: 'auto' });
          if (lenis) {
            lenis.scrollTo(savedY!, { immediate: true });
          }
        } else {
          const isMobile = window.innerWidth <= 640;
          const navOffset = isMobile ? -56 : -60;
          if (lenis) {
            lenis.scrollTo(el, { offset: navOffset, immediate: true });
          } else {
            const top = el.getBoundingClientRect().top + window.pageYOffset + navOffset;
            window.scrollTo({ top, behavior: 'auto' });
          }
        }

        restored = true;
        return;
      }

      if (attempts++ < 40) {
        setTimeout(doRestore, 40);
      }
    };

    const timer = setTimeout(doRestore, 200);
    return () => {
      clearTimeout(timer);
      restored = true;
    };
  }, [isLoading]);

  const toggleTheme = (e?: React.MouseEvent) => {
    hasManualThemeOverrideRef.current = true;
    const next = theme === 'dark' ? 'light' : 'dark';
    const isToLight = next === 'light';

    const button =
      (e?.currentTarget as HTMLElement) ||
      (document.querySelector('[data-theme-toggle]') as HTMLElement | null);
    const rect = button?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : (e?.clientX ?? window.innerWidth - 60);
    const y = rect ? rect.top + rect.height / 2 : (e?.clientY ?? 30);
    const vw = Math.max(window.innerWidth, document.documentElement.clientWidth);
    const vh = Math.max(window.innerHeight, document.documentElement.clientHeight);
    const endRadius = Math.ceil(Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y))) + 12;

    const doc = typeof document !== 'undefined' ? (document as any) : null;

    // View Transitions API radial clip-path theme reveal (Chromium 111+, Safari 18+)
    if (doc && typeof doc.startViewTransition === 'function') {
      document.documentElement.dataset.themeTransition = isToLight ? 'to-light' : 'to-dark';

      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          setTheme(next);
          document.documentElement.setAttribute('data-theme', next);
        });
      });

      transition.ready
        .then(() => {
          if (isToLight) {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 620,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'forwards',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          } else {
            // Pin clip-path at 0px until unmount to prevent post-transition flicker
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                  `circle(0px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 580,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'forwards',
                pseudoElement: '::view-transition-old(root)',
              }
            );
          }
        })
        .catch(() => {});

      transition.finished.finally(() => {
        delete document.documentElement.dataset.themeTransition;
      });

      return;
    }

    // Clip-path fallback for browsers without document.startViewTransition
    const ripple = document.createElement('div');
    ripple.className = 'theme-fallback-ripple';
    ripple.style.position = 'fixed';
    ripple.style.inset = '0';
    ripple.style.zIndex = '999999';
    ripple.style.pointerEvents = 'none';
    ripple.style.backgroundColor = '#f5eee0';
    document.body.appendChild(ripple);

    if (isToLight) {
      const anim = ripple.animate(
        [
          { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 1 },
          { clipPath: `circle(${endRadius}px at ${x}px ${y}px)`, opacity: 1 },
        ],
        {
          duration: 560,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        }
      );

      setTimeout(() => {
        setTheme(next);
        document.documentElement.setAttribute('data-theme', next);
      }, 260);

      anim.onfinish = () => {
        const fadeOut = ripple.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 220,
          easing: 'ease-out',
          fill: 'forwards',
        });
        fadeOut.onfinish = () => ripple.remove();
      };
    } else {
      setTheme(next);
      document.documentElement.setAttribute('data-theme', next);

      const anim = ripple.animate(
        [
          { clipPath: `circle(${endRadius}px at ${x}px ${y}px)` },
          { clipPath: `circle(0px at ${x}px ${y}px)` },
        ],
        {
          duration: 540,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        }
      );

      anim.onfinish = () => ripple.remove();
    }
  };

  return (
    <>
      <AnimatePresence>
        {isLoading && (
          <LoadingScreen onComplete={handleLoadingComplete} />
        )}
      </AnimatePresence>

      <CustomCursor theme={theme} />

      <motion.div
        className="ascii-stream-fullscreen"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 1.03 }}
        animate={isIntroDone ? { opacity: theme === 'light' ? 0.88 : 0.92, scale: 1 } : { opacity: 0, scale: 1.03 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      >
        <AsciiStream
          ref={asciiStreamRef}
          colors={theme === 'light' ? ["#b45309", "#e11d48"] : ["#e5a93c", "#ff087b"]}
          text={"dev sivodayan @cse"}
          pulse={0.9}
          flare={theme === 'light' ? 0.35 : 0.45}
          glow={theme === 'light' ? 0.2 : 0.35}
          intensity={theme === 'light' ? 1.1 : 1.15}
          grain={0}
          quality={0.75}
          size={14}
          fontFamily="'JetBrains Mono', monospace"
          burst={0.4}
          speed={1.6}
          interactive={true}
          ignite={1.2}
          intro={true}
          paused={!isIntroDone}
          backgroundColor={theme === 'light' ? "#f5eee0" : "#07080b"}
          className="w-full h-full"
        />
      </motion.div>

      <Header theme={theme} onToggleTheme={toggleTheme} />

      <div className="page-container">
        <main>
          <Hero isIntroDone={isIntroDone} />
          <Suspense
            fallback={
              <div className="w-full py-20 flex items-center justify-center min-h-[350px]">
                <div className="w-8 h-8 rounded-full border-2 border-[#e5a93c] border-t-transparent animate-spin" />
              </div>
            }
          >
            <Projects />
            <SkillsShowcase theme={theme} />
            <Experience theme={theme} />
            <Contact theme={theme} />
          </Suspense>
        </main>
      </div>

      <BackToTop />

      <Toaster position="top-center" theme={theme === 'light' ? 'light' : 'dark'} />

      <Analytics />
    </>
  );
};

export default App;
