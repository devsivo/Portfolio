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
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const updateHoverCapability = () => setCanHover(hoverQuery.matches);
    updateHoverCapability();
    hoverQuery.addEventListener('change', updateHoverCapability);
    return () => hoverQuery.removeEventListener('change', updateHoverCapability);
  }, []);

  return (
    <motion.div
      data-cursor-ignore
      initial={reduceMotion ? false : { opacity: 0, y: 64, rotateY: -9, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, rotateY: 0, scale: 1 }}
      whileHover={!reduceMotion && canHover ? {
        y: -5,
        transition: { duration: 0.2, ease: 'easeOut' },
      } : undefined}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        opacity: { duration: 0.55, delay: index === '01' ? 0.04 : index === '02' ? 0.18 : 0.32 },
        y: { duration: 0.8, delay: index === '01' ? 0.04 : index === '02' ? 0.18 : 0.32, ease: [0.16, 1, 0.3, 1] },
        rotateY: { duration: 0.9, delay: index === '01' ? 0.04 : index === '02' ? 0.18 : 0.32, ease: [0.16, 1, 0.3, 1] },
        scale: { duration: 0.8, delay: index === '01' ? 0.04 : index === '02' ? 0.18 : 0.32, ease: [0.16, 1, 0.3, 1] },
      }}
      style={{ transformPerspective: 1200, transformOrigin: 'center center', backfaceVisibility: 'hidden' }}
      className={`group relative isolate w-[80vw] max-w-[310px] sm:max-w-none sm:w-[390px] md:w-[440px] lg:w-[490px] xl:w-[520px] shrink-0 overflow-hidden rounded-[1.5rem] p-4 min-[360px]:p-5 sm:p-6 flex flex-col h-[390px] min-[360px]:h-[400px] sm:h-[370px] lg:h-[380px] sm:transition-all sm:duration-500 ${theme === 'light'
        ? 'bg-[#fffaf1] border border-amber-900/15 shadow-[0_14px_45px_-18px_rgba(146,64,14,0.2)]'
        : 'bg-[#0c1018] border border-white/[0.12] shadow-[0_18px_55px_-22px_rgba(0,0,0,0.9)]'
        }`}
    >
      <div aria-hidden="true" className={`absolute -right-12 -top-16 -z-10 h-56 w-56 rounded-full bg-[#e5a93c]/[0.09] blur-3xl ${canHover ? 'transition-opacity duration-500 group-hover:opacity-150' : ''}`} />
      <div aria-hidden="true" className="absolute right-5 top-2 -z-10 select-none font-mono text-[7rem] font-black leading-none tracking-tighter text-white/[0.035] light:text-amber-900/[0.055]">
        {index}
      </div>
     
      <div className="relative">
        <h3 className={`max-w-[90%] text-xl min-[360px]:text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-white light:text-stone-900 ${canHover ? 'transition-colors duration-300 group-hover:text-[#f0bd5c] light:group-hover:text-[#a45b12]' : ''}`}>
          {title}
        </h3>
        <div className={`mt-2.5 text-xs sm:text-sm ${subtitleColor || 'text-[#e5a93c] light:text-[#9a5b12]'} font-mono font-medium tracking-wide`}>
          {subtitle}
        </div>
      </div>
      <ul className="mt-5 sm:mt-6 space-y-2.5 sm:space-y-3 text-[13px] sm:text-[14px] text-slate-300 light:text-stone-700 font-normal leading-[1.55] min-w-0">
        {items.map((item, idx) => (
          <li key={idx} className="flex min-w-0 items-start gap-3">
            <span aria-hidden="true" className="mt-[0.62rem] h-1.5 w-1.5 shrink-0 rotate-45 rounded-[1px] bg-[#e5a93c] shadow-[0_0_8px_rgba(229,169,60,.28)]" />
            <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">{item}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-3">
        <div className="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500 light:text-stone-400">
         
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
  const rawProgressPct = useTransform(scrollYProgress, [0.05, 0.95], [0, 100], { clamp: true });
  const smoothProgressPct = useSpring(rawProgressPct, { damping: 34, stiffness: 280, mass: 0.08, restDelta: 0.001 });
  const smoothProgressWidth = useTransform(smoothProgressPct, (v) => `${v}%`);
  const milestoneOne = useTransform(smoothProgressPct, (v) => v >= 1 ? 1 : 0);
  const milestoneTwo = useTransform(smoothProgressPct, (v) => v >= 50 ? 1 : 0);
  const milestoneThree = useTransform(smoothProgressPct, (v) => v >= 99.5 ? 1 : 0);
  const milestoneScales = [
    useTransform(milestoneOne, (v) => 0.72 + v * 0.48),
    useTransform(milestoneTwo, (v) => 0.72 + v * 0.48),
    useTransform(milestoneThree, (v) => 0.72 + v * 0.48),
  ];
  const milestoneOpacities = [
    useTransform(milestoneOne, (v) => 0.38 + v * 0.62),
    useTransform(milestoneTwo, (v) => 0.38 + v * 0.62),
    useTransform(milestoneThree, (v) => 0.38 + v * 0.62),
  ];
  const milestoneColors = [milestoneOne, milestoneTwo, milestoneThree].map((progress) =>
    useTransform(progress, (v) => v ? '#f2c66d' : '#64748b')
  );
  const milestoneGlows = [milestoneOne, milestoneTwo, milestoneThree].map((progress) =>
    useTransform(progress, (v) => v
      ? '0 0 0 4px rgba(229,169,60,.14), 0 0 15px rgba(229,169,60,.8)'
      : '0 0 0 0 rgba(229,169,60,0)')
  );

  // Leave a little extra vertical runway after the horizontal track finishes,
  // so scrolling out of Experience feels deliberate instead of abrupt.
  const scrollRunway = Math.max(
    Math.round(maxScroll * 1.45),
    Math.round(viewportSize.height * 0.95)
  ) + Math.round(viewportSize.height * 0.45);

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

          {/* Minimal milestone progress rail */}
          <div className="relative mb-8 sm:mb-10 pt-2">
            <div className="relative h-[3px] w-full rounded-full bg-white/[0.10] light:bg-amber-950/[0.10]">
              <motion.div
                style={isHorizontalPinned ? { width: smoothProgressWidth } : { width: '0%' }}
                className="relative h-full rounded-full bg-gradient-to-r from-[#d99a32] via-[#f2c66d] to-[#e5a93c] shadow-[0_0_12px_rgba(229,169,60,.32)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 translate-x-1/2 rounded-full border-2 border-[#f4d18a] bg-[#e5a93c] shadow-[0_0_0_4px_rgba(229,169,60,.12),0_0_14px_rgba(229,169,60,.65)]"
                />
              </motion.div>
              {['0%', '50%', '100%'].map((position, idx) => (
                <motion.span
                  key={position}
                  aria-hidden="true"
                  style={{
                    left: position,
                    top: '50%',
                    x: '-50%',
                    y: '-50%',
                    scale: milestoneScales[idx],
                    opacity: milestoneOpacities[idx],
                    backgroundColor: milestoneColors[idx],
                    boxShadow: milestoneGlows[idx],
                  }}
                  className="absolute z-10 h-2.5 w-2.5 rounded-full border border-[#f4d18a]/80"
                  transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                />
              ))}
            </div>
            <div className="mt-3 flex justify-between font-mono text-[8px] sm:text-[9px] uppercase tracking-[0.14em] text-slate-500 light:text-stone-500">
              <span>01 <span className="text-slate-400 light:text-stone-400">/ Foundations</span></span>
              <span>02 <span className="text-slate-400 light:text-stone-400">/ University</span></span>
              <span>03 <span className="text-slate-400 light:text-stone-400">/ Impact</span></span>
            </div>
          </div>

          <div ref={wrapperRef} className="w-full overflow-hidden">
            <motion.div
              ref={trackRef}
              style={isHorizontalPinned ? { x: smoothX } : undefined}
              className={`flex gap-4 sm:gap-5 lg:gap-6 items-stretch pt-3 pb-5 sm:pt-5 sm:pb-8 will-change-transform ${isHorizontalPinned ? 'flex-nowrap' : 'flex-wrap lg:flex-nowrap justify-between'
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