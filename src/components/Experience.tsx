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
  index: string;
  category: string;
  reduceMotion: boolean;
}

const ExperienceCard: React.FC<ExperienceCardProps> = ({
  title,
  subtitle,
  subtitleColor,
  items,
  theme,
  index,
  category,
  reduceMotion,
}) => {
  return (
    <motion.div
      data-cursor-ignore
      initial={reduceMotion ? false : { opacity: 0, y: 64, rotateY: -9, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, rotateY: 0, scale: 1 }}
      whileHover={reduceMotion ? undefined : { y: -9, scale: 1.012, rotateZ: -0.35 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        opacity: { duration: 0.55, delay: index === '01' ? 0.04 : index === '02' ? 0.18 : 0.32 },
        y: { duration: 0.8, delay: index === '01' ? 0.04 : index === '02' ? 0.18 : 0.32, ease: [0.16, 1, 0.3, 1] },
        rotateY: { duration: 0.9, delay: index === '01' ? 0.04 : index === '02' ? 0.18 : 0.32, ease: [0.16, 1, 0.3, 1] },
        scale: { duration: 0.8, delay: index === '01' ? 0.04 : index === '02' ? 0.18 : 0.32, ease: [0.16, 1, 0.3, 1] },
      }}
      style={{ transformPerspective: 1200, transformOrigin: 'center center', backfaceVisibility: 'hidden' }}
      className={`group relative isolate w-[84vw] max-w-[330px] sm:max-w-none sm:w-[420px] md:w-[480px] lg:w-[540px] xl:w-[580px] shrink-0 overflow-hidden rounded-[1.6rem] p-5 min-[360px]:p-6 sm:p-7 flex flex-col min-h-[330px] sm:min-h-[375px] lg:min-h-[390px] transition-all duration-500 ${theme === 'light'
        ? 'bg-[#fffaf1] border border-amber-900/15 shadow-[0_14px_45px_-18px_rgba(146,64,14,0.2)] hover:shadow-[0_24px_65px_-18px_rgba(146,64,14,0.3)]'
        : 'bg-[#0c1018] border border-white/[0.12] shadow-[0_18px_55px_-22px_rgba(0,0,0,0.9)] hover:border-[#e5a93c]/50 hover:shadow-[0_26px_75px_-22px_rgba(229,169,60,0.16)]'
        }`}
    >
      <div aria-hidden="true" className="absolute -right-12 -top-16 -z-10 h-56 w-56 rounded-full bg-[#e5a93c]/[0.09] blur-3xl transition-opacity duration-500 group-hover:opacity-150" />
      <div aria-hidden="true" className="absolute right-5 top-2 -z-10 select-none font-mono text-[7rem] font-black leading-none tracking-tighter text-white/[0.035] light:text-amber-900/[0.055]">
        {index}
      </div>
      <div className="mb-7 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#e5a93c]/25 bg-[#e5a93c]/[0.08] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-[#e5a93c] light:text-[#9a5b12]">
          <span className="h-1.5 w-1.5 rounded-full bg-current shadow-[0_0_10px_currentColor]" />
          {category}
        </span>
        <span className="font-mono text-[10px] tracking-[0.18em] text-slate-500 light:text-stone-400">{index} / 03</span>
      </div>
      <div className="relative">
        <div className="mb-2 h-px w-12 bg-gradient-to-r from-[#e5a93c] to-transparent transition-all duration-500 group-hover:w-24" />
        <h3 className="max-w-[90%] text-xl min-[360px]:text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-white light:text-stone-900 transition-colors duration-300 group-hover:text-[#f0bd5c] light:group-hover:text-[#a45b12]">
          {title}
        </h3>
        <div className={`mt-2.5 text-xs sm:text-sm ${subtitleColor || 'text-[#e5a93c] light:text-[#9a5b12]'} font-mono font-medium tracking-wide`}>
          {subtitle}
        </div>
      </div>
      <ul className="mt-7 space-y-3.5 text-xs sm:text-[13px] text-slate-300 light:text-stone-700 font-normal leading-relaxed">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-[0.48rem] h-1.5 w-1.5 shrink-0 rotate-45 border border-[#e5a93c] bg-[#e5a93c]/20" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-6">
        <div className="h-px w-full bg-gradient-to-r from-[#e5a93c]/35 via-white/10 to-transparent light:via-amber-900/10" />
        <div className="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500 light:text-stone-400">
          <span>Milestone unlocked</span>
          <span className="text-[#e5a93c] light:text-[#9a5b12]">✳</span>
        </div>
      </div>
    </motion.div>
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

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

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
          initial={prefersReducedMotion ? false : { opacity: 0, y: 34 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="w-full will-change-transform"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 sm:mb-7">
            <div className="min-w-0">
              <p className="mb-2 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.32em] text-[#e5a93c] light:text-[#9a5b12]">The journey so far · 01—03</p>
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
              <p className="mt-2 max-w-xl text-xs sm:text-sm text-slate-400 light:text-stone-600">From foundations to building what comes next.</p>
            </div>
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/10 light:border-amber-900/15 bg-white/[0.03] light:bg-white/60 px-4 py-2 font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400 light:text-stone-500">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,.8)]" />
              Always in progress
            </div>
          </div>

          {/* Cinematic milestone progress rail */}
          <div className="relative mb-8 sm:mb-10 pt-1">
            <div className="relative h-[5px] w-full overflow-visible rounded-full bg-white/[0.09] light:bg-amber-900/[0.10] shadow-inner">
              <motion.div
                style={isHorizontalPinned ? { width: smoothProgressWidth } : { width: '100%' }}
                className="relative h-full overflow-visible rounded-full bg-gradient-to-r from-[#e5a93c] via-[#f5d477] to-[#5eead4] light:from-[#b45309] light:via-[#eab308] light:to-[#0d9488] shadow-[0_0_16px_rgba(94,234,212,.25)]"
              >
                <motion.span
                  aria-hidden="true"
                  className="absolute right-0 top-1/2 h-7 w-7 -translate-y-1/2 translate-x-1/2 rounded-full border border-[#99f6e4]/80 bg-[#071116] light:bg-white shadow-[0_0_10px_rgba(94,234,212,.85),0_0_28px_rgba(45,212,191,.5)] flex items-center justify-center"
                  animate={prefersReducedMotion ? undefined : { scale: [1, 1.22, 1], boxShadow: ['0 0 10px rgba(94,234,212,.65)', '0 0 24px rgba(94,234,212,.95)', '0 0 10px rgba(94,234,212,.65)'] }}
                  transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <span className="h-2 w-2 rounded-full bg-[#99f6e4] shadow-[0_0_9px_rgba(153,246,228,1)]" />
                </motion.span>
              </motion.div>
              {[33.33, 66.66, 100].map((point, idx) => (
                <span key={point} aria-hidden="true" className="absolute top-1/2 z-[1] flex h-3 w-3 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#111820] light:border-amber-900/20 light:bg-[#fffaf1]" style={{ left: `${point}%` }}>
                  <span className="h-1 w-1 rounded-full bg-[#e5a93c] light:bg-[#b45309]" />
                </span>
              ))}
            </div>
            <div className="mt-3 flex justify-between font-mono text-[8px] sm:text-[9px] uppercase tracking-[0.16em] text-slate-500 light:text-stone-500">
              <span>01 · Foundations</span>
              <span>02 · University</span>
              <span>03 · Impact</span>
            </div>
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
                index="01"
                category="Academic foundation"
                subtitle="Jaffna Hindu College"
                theme={theme}
                reduceMotion={!!prefersReducedMotion}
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
                index="02"
                category="University chapter"
                subtitle="University of Moratuwa - CSE"
                theme={theme}
                reduceMotion={!!prefersReducedMotion}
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
                index="03"
                category="Community impact"
                subtitle="J/Kopay Christian College"
                subtitleColor="text-[#f3ba63] light:text-[#b45309]"
                theme={theme}
                reduceMotion={!!prefersReducedMotion}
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