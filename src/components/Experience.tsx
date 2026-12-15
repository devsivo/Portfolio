import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion';
import TextEngine from 'spring-text-engine';
import GlitchHeading from './GlitchHeading';

interface ExperienceCardProps {
  title: string;
  subtitle: string;
  subtitleColor?: string;
  items: React.ReactNode[];
  theme: 'dark' | 'light';
}

const ExperienceCard: React.FC<ExperienceCardProps> = ({
  title,
  subtitle,
  subtitleColor,
  items,
  theme,
}) => {
  return (
    <div
      data-cursor-ignore
      className={`group relative w-[84vw] max-w-[330px] sm:max-w-none sm:w-[420px] md:w-[480px] lg:w-[540px] xl:w-[580px] shrink-0 p-4 min-[360px]:p-5 sm:p-6 rounded-2xl ${theme === 'light'
        ? 'bg-gradient-to-br from-[#fdf8ee] to-[#f4e9d6] border border-amber-900/20 hover:border-amber-500/50 hover:from-white hover:to-[#f8efe0] shadow-[0_8px_24px_-4px_rgba(180,83,9,0.08)] hover:shadow-[0_16px_36px_-6px_rgba(217,119,6,0.18)]'
        : 'bg-[#0e1015] border border-white/10 hover:border-white/20 hover:bg-[#12151c] shadow-[0_4px_24px_rgba(0,0,0,0.4)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.6)]'
        } hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col justify-between min-h-[300px] sm:min-h-[355px] lg:min-h-[370px]`}
    >
      <div>
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-[15px] min-[360px]:text-base sm:text-lg font-bold text-white light:text-stone-900 whitespace-nowrap transition-colors duration-200 group-hover:text-[#e5a93c] light:group-hover:text-[#b45309]">
            {title}
          </h3>
        </div>

        <div
          className={`text-xs ${subtitleColor || 'text-[#e5a93c] light:text-[#b45309]'
            } font-mono mb-3.5 font-medium`}
        >
          {subtitle}
        </div>

        <ul className="text-xs sm:text-[13.5px] text-slate-300 light:text-stone-700 space-y-2 list-disc pl-4 font-normal leading-relaxed">
          {items.map((item, idx) => (
            <li key={idx} className="transition-colors duration-150">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export const Experience: React.FC<{ theme?: 'dark' | 'light' }> = ({ theme = 'dark' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [maxScroll, setMaxScroll] = useState<number>(600);
  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  const calculateDistance = useCallback(() => {
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    setViewportSize({ width: vw, height: vh });

    if (!trackRef.current || !wrapperRef.current) return;
    const visibleWidth = wrapperRef.current.clientWidth;
    if (visibleWidth <= 0) return;

    const totalTrackWidth = trackRef.current.scrollWidth;
    const endPadding = vw < 640 ? 12 : 24;
    const distance = Math.max(0, totalTrackWidth - visibleWidth + endPadding);
    setMaxScroll(distance);
  }, []);

  useEffect(() => {
    calculateDistance();
    window.addEventListener('resize', calculateDistance);
    const ro = new ResizeObserver(calculateDistance);
    if (trackRef.current) ro.observe(trackRef.current);
    if (wrapperRef.current) ro.observe(wrapperRef.current);
    document.fonts?.ready?.then(calculateDistance);

    return () => {
      window.removeEventListener('resize', calculateDistance);
      ro.disconnect();
    };
  }, [calculateDistance]);

  const { scrollYProgress: enterProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'start start'],
  });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const enterOffset = Math.min(viewportSize.width * 0.65, 760);
  const rawEnterX = useTransform(enterProgress, [0.18, 0.96], [enterOffset, 0], { clamp: true });
  const smoothEnterX = useSpring(rawEnterX, { damping: 32, stiffness: 260, mass: 0.08, restDelta: 0.001 });
  const enterOpacity = useTransform(enterProgress, [0.14, 0.65], [0, 1], { clamp: true });

  const isHorizontalPinned = !prefersReducedMotion && maxScroll > 8;
  const rawX = useTransform(scrollYProgress, [0.05, 0.95], [0, -maxScroll], { clamp: true });
  const smoothX = useSpring(rawX, { damping: 34, stiffness: 280, mass: 0.08, restDelta: 0.001 });

  // Use percentage width so the leading dotted pointer stays perfectly round without stretching
  const rawProgressPct = useTransform(scrollYProgress, [0.05, 0.95], [6, 100], { clamp: true });
  const smoothProgressPct = useSpring(rawProgressPct, { damping: 34, stiffness: 280, mass: 0.08, restDelta: 0.001 });
  const smoothProgressWidth = useTransform(smoothProgressPct, (v) => `${v}%`);

  const scrollRunway = Math.max(Math.round(maxScroll * 1.45), Math.round(viewportSize.height * 0.95));

  return (
    <section
      id="experience"
      ref={containerRef}
      style={isHorizontalPinned ? { height: `${viewportSize.height + scrollRunway}px` } : undefined}
      className={isHorizontalPinned ? 'relative w-full' : 'relative w-full pt-3 sm:pt-5 pb-8 sm:pb-12'}
    >
      <div
        className={
          isHorizontalPinned
            ? 'sticky top-0 h-[100dvh] w-full flex flex-col justify-start pt-[clamp(4.75rem,13vh,8rem)] pb-6 overflow-hidden z-10'
            : 'w-full flex flex-col justify-start pt-3 sm:pt-5 pb-8'
        }
      >
        <motion.div
          style={
            isHorizontalPinned
              ? { x: smoothEnterX, opacity: enterOpacity }
              : undefined
          }
          className="w-full will-change-transform"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4 sm:mb-6">
            <div className="min-w-0">
              <GlitchHeading className="whitespace-nowrap">
                <TextEngine
                  tag="h2"
                  mode="once"
                  letterOut={{ opacity: 0, scale: 0 }}
                  letterIn={{ opacity: 1, scale: 1 }}
                  letterConfig={{ tension: 426, friction: 17 }}
                  letterStagger={27}
                  style={{ whiteSpace: 'nowrap' }}
                  wrapWordClassName="whitespace-nowrap"
                  className="section-heading !mb-0 !border-none !pb-0 text-xl min-[360px]:text-2xl sm:text-3xl font-normal tracking-wide text-white light:text-slate-900 drop-shadow-sm light:drop-shadow-none whitespace-nowrap font-carter"
                >
                  Education &amp; Experience
                </TextEngine>
              </GlitchHeading>
            </div>
          </div>

          {/* Progress track + distinct cyan/teal fill + dotted pointer at the head */}
          <div className="relative h-1 w-full bg-white/10 light:bg-slate-200 rounded-full mb-6 sm:mb-8">
            <motion.div
              style={isHorizontalPinned ? { width: smoothProgressWidth } : { width: '100%' }}
              className="relative h-full rounded-full bg-gradient-to-r from-[#0ea5e9] via-[#2dd4bf] to-[#99f6e4] light:from-[#0284c7] light:via-[#0d9488] light:to-[#14b8a6]"
            >
              {/* Dotted pointer at the head of the loading bar */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 flex items-center justify-center h-4 w-4 rounded-full border border-dashed border-[#5eead4] light:border-[#0d9488] bg-[#0e1015]/80 light:bg-white/90 shadow-[0_0_10px_rgba(45,212,191,0.65)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#99f6e4] light:bg-[#0f766e]" />
              </span>
            </motion.div>
          </div>

          <div ref={wrapperRef} className="w-full overflow-hidden">
            <motion.div
              ref={trackRef}
              style={isHorizontalPinned ? { x: smoothX } : undefined}
              className={`flex gap-4 sm:gap-5 lg:gap-6 items-stretch pt-2 pb-8 will-change-transform ${isHorizontalPinned ? 'flex-nowrap' : 'flex-wrap lg:flex-nowrap justify-between'
                }`}
            >
              <ExperienceCard
                title="Secondary Education"
                subtitle="Jaffna Hindu College"
                theme={theme}
                items={[
                  <>Cleared GCE A/L Examination with <strong className="text-white light:text-slate-900 font-semibold">3As</strong> and GCE O/L Examination with <strong className="text-white light:text-slate-900 font-semibold">9As</strong></>,
                  <>Member of the <strong className="text-white light:text-slate-900 font-semibold">Board of Prefects</strong>.</>,
                  <>President of the <strong className="text-white light:text-slate-900 font-semibold">Cycling Club</strong>.</>,
                  <>Leader in the <strong className="text-white light:text-slate-900 font-semibold">Eastern Band</strong> &amp; Secretary of <strong className="text-white light:text-slate-900 font-semibold">Red Cross</strong>.</>,
                  <>Active leadership across inter-school academic and cultural societies.</>,
                ]}
              />

              <ExperienceCard
                title="B.Sc. (Hons) in Engineering"
                subtitle="University of Moratuwa - CSE"
                theme={theme}
                items={[
                  <><strong className="text-white light:text-slate-900 font-semibold">Department Representative</strong> for CSE Department.</>,
                  <>Maintaining <strong className="text-white light:text-slate-900 font-semibold">CGPA 3.54</strong> across core algorithms and engineering.</>,
                  <>Member of <strong className="text-white light:text-slate-900 font-semibold">CXP Team in AIESEC</strong> &amp; <strong className="text-white light:text-slate-900 font-semibold">Mora Lenz</strong>.</>,
                  <>Coordinated university flagship tech events and freshers&apos; induction programs like <strong className="text-white light:text-slate-900 font-semibold">Wibhawi Prathiba.</strong></>,
                  <>Compered <strong className="text-white light:text-slate-900 font-semibold">CSE Drama Fest 2026</strong>.</>,
                ]}
              />

              <ExperienceCard
                title="TRCSL IT Volunteer"
                subtitle="J/Kopay Christian College"
                subtitleColor="text-[#f3ba63] light:text-[#b45309]"
                theme={theme}
                items={[
                  <>Conducted workshops on <strong className="text-white light:text-slate-900 font-semibold">AI and Digital Security</strong> for students and teachers.</>,
                  <>Contributed to the <strong className="text-white light:text-slate-900 font-semibold">TRCSL</strong> school computer lab and IT development program.</>,
                  <>Assisted in workstation maintenance, local networking, and operating systems setup.</>,
                  <>Mentored students in <strong className="text-white light:text-slate-900 font-semibold">ICT literacy</strong> and fundamental digital skills.</>,
                  <>Supported digital infrastructure complementing the official college web portal.</>,
                ]}
              />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Experience;