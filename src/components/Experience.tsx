import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useScroll, useTransform, useSpring, useInView, type Variants } from 'framer-motion';
import { GraduationCap, Award, Cpu } from 'lucide-react';
import TextEngine from 'spring-text-engine';
import GlitchHeading from './GlitchHeading';

interface ExperienceCardProps {
  index: number;
  stage: string;
  tag: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  subtitleColor?: string;
  items: React.ReactNode[];
  isSectionInView: boolean;
  theme: 'dark' | 'light';
  cardVariants: Variants;
}

const ExperienceCard: React.FC<ExperienceCardProps> = ({
  index,
  stage,
  tag,
  icon,
  title,
  subtitle,
  subtitleColor,
  items,
  isSectionInView,
  theme,
  cardVariants,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const shineRef = useRef<HTMLDivElement | null>(null);
  const rafId = useRef<number>(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -2.2;
    const rotY = ((x - centerX) / centerX) * 2.2;

    if (rafId.current) cancelAnimationFrame(rafId.current);
    rafId.current = requestAnimationFrame(() => {
      if (cardRef.current) {
        cardRef.current.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
      }
      if (shineRef.current) {
        const glow =
          theme === 'light'
            ? 'rgba(217, 119, 6, 0.14)'
            : 'rgba(229, 169, 60, 0.14)';
        shineRef.current.style.background = `radial-gradient(320px circle at ${x}px ${y}px, ${glow}, transparent 62%)`;
        shineRef.current.style.opacity = '1';
      }
    });
  };

  const handleMouseLeave = () => {
    if (rafId.current) cancelAnimationFrame(rafId.current);
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    }
    if (shineRef.current) {
      shineRef.current.style.opacity = '0';
    }
  };

  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate={isSectionInView ? 'visible' : 'hidden'}
      data-cursor-ignore
      className="shrink-0"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)',
          transition: 'transform 0.18s ease-out, border-color 0.25s, box-shadow 0.25s, background 0.25s',
        }}
        className={`group relative overflow-hidden w-[285px] min-[360px]:w-[325px] sm:w-[380px] md:w-[410px] h-full p-4 min-[360px]:p-5 sm:p-6 rounded-2xl ${
          theme === 'light'
            ? 'bg-gradient-to-br from-[#fdf8ee] to-[#f4e9d6] border border-amber-900/20 hover:border-amber-500/50 hover:from-white hover:to-[#f8efe0] shadow-[0_8px_24px_-4px_rgba(180,83,9,0.08)] hover:shadow-[0_18px_40px_-6px_rgba(217,119,6,0.2)]'
            : 'bg-gradient-to-br from-[#12141c]/95 via-[#0d0f15]/95 to-[#090b10]/95 border border-white/12 hover:border-[#e5a93c]/45 shadow-[0_8px_32px_rgba(0,0,0,0.45)] hover:shadow-[0_16px_44px_rgba(229,169,60,0.12),0_12px_32px_rgba(0,0,0,0.65)] backdrop-blur-md'
        } flex flex-col justify-between min-h-[300px] sm:min-h-[350px]`}
      >
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${
            theme === 'light'
              ? 'from-amber-500/30 via-amber-600/80 to-rose-500/60'
              : 'from-[#e5a93c]/25 via-[#e5a93c]/85 to-[#ff087b]/70'
          } opacity-60 group-hover:opacity-100 transition-opacity duration-300`}
          aria-hidden="true"
        />

        <div
          className={`pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl transition-opacity duration-500 ${
            theme === 'light'
              ? 'bg-amber-400/20 opacity-40 group-hover:opacity-80'
              : 'bg-[#e5a93c]/12 opacity-40 group-hover:opacity-90'
          }`}
          aria-hidden="true"
        />

        <div
          ref={shineRef}
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{ opacity: 0 }}
          aria-hidden="true"
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all duration-300 ${
                theme === 'light'
                  ? 'bg-amber-100/90 border-amber-700/20 text-[#b45309] group-hover:bg-amber-500 group-hover:text-white group-hover:border-amber-600'
                  : 'bg-[#e5a93c]/12 border-[#e5a93c]/25 text-[#e5a93c] group-hover:bg-[#e5a93c]/20 group-hover:border-[#e5a93c]/50 group-hover:shadow-[0_0_16px_rgba(229,169,60,0.28)]'
              }`}
            >
              {icon}
            </div>

            <span
              className={`font-mono text-xs font-bold tracking-[0.18em] px-2.5 py-1 rounded-full border ${
                theme === 'light'
                  ? 'bg-amber-900/[0.06] border-amber-900/15 text-[#92400e]'
                  : 'bg-white/[0.04] border-white/10 text-slate-400 group-hover:text-[#e5a93c] group-hover:border-[#e5a93c]/35'
              } transition-colors duration-200`}
            >
              {stage}
            </span>
          </div>

          <div className="pb-3 mb-3 border-b border-white/[0.08] light:border-amber-900/15">
            <h3 className="text-[15px] min-[360px]:text-base sm:text-lg font-bold text-white light:text-stone-900 whitespace-nowrap transition-colors duration-200 group-hover:text-[#e5a93c] light:group-hover:text-[#b45309]">
              {title}
            </h3>

            <div
              className={`text-xs ${
                subtitleColor || 'text-[#e5a93c] light:text-[#b45309]'
              } font-mono mt-0.5 font-medium`}
            >
              {subtitle}
            </div>
          </div>

          <ul className="text-xs sm:text-[13px] text-slate-300 light:text-stone-700 space-y-2.5 font-normal leading-relaxed">
            {items.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 transition-colors duration-150">
                <span
                  className={`mt-[6px] w-1.5 h-1.5 rounded-full shrink-0 transition-transform duration-200 group-hover:scale-125 ${
                    theme === 'light'
                      ? 'bg-[#b45309] shadow-[0_0_6px_rgba(180,83,9,0.45)]'
                      : 'bg-[#e5a93c] shadow-[0_0_8px_rgba(229,169,60,0.65)]'
                  }`}
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 mt-4 pt-2.5 border-t border-white/[0.06] light:border-amber-900/15 flex items-center justify-between gap-3">
          <span
            className={`text-[10px] font-mono uppercase tracking-[0.14em] ${
              theme === 'light' ? 'text-stone-600' : 'text-slate-400'
            }`}
          >
            {tag}
          </span>
          <div className="h-[2px] w-12 rounded-full bg-white/10 light:bg-amber-900/15 overflow-hidden">
            <div
              className={`h-full w-4 group-hover:w-full transition-all duration-500 ease-out rounded-full ${
                theme === 'light'
                  ? 'bg-gradient-to-r from-[#b45309] to-rose-600'
                  : 'bg-gradient-to-r from-[#e5a93c] to-[#ff087b]'
              }`}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const Experience: React.FC<{ theme?: 'dark' | 'light' }> = ({ theme = 'dark' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const isSectionInView = useInView(containerRef, { once: true, amount: 0.12 });

  const cardVariants: Variants = {
    hidden: { opacity: 0, x: 180 },
    visible: (custom: number) => ({
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.82,
        delay: 0.08 + custom * 0.12,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    }),
  };

  const [maxScroll, setMaxScroll] = useState<number>(0);
  const [isOverflowing, setIsOverflowing] = useState<boolean>(true);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const calculateDistance = useCallback(() => {
    if (trackRef.current && wrapperRef.current) {
      const cards = trackRef.current.children;
      const lastCard = cards[cards.length - 1] as HTMLElement | undefined;
      const visibleWidth = wrapperRef.current.clientWidth;

      if (lastCard && visibleWidth > 0) {
        const lastCardEnd = lastCard.offsetLeft + lastCard.offsetWidth;
        const padding = window.innerWidth < 640 ? 12 : 24;
        const distance = Math.max(0, lastCardEnd - visibleWidth + padding);

        if (distance > 20) {
          setIsOverflowing(true);
          setMaxScroll(distance);
        } else {
          setIsOverflowing(false);
          setMaxScroll(0);
        }
        return;
      }

      const totalTrackWidth = trackRef.current.scrollWidth;
      const distance = Math.max(0, totalTrackWidth - visibleWidth);
      if (distance > 20) {
        setIsOverflowing(true);
        setMaxScroll(distance);
      } else {
        setIsOverflowing(false);
        setMaxScroll(0);
      }
    }
  }, []);

  useEffect(() => {
    calculateDistance();
    window.addEventListener('resize', calculateDistance);
    const ro = new ResizeObserver(calculateDistance);
    if (trackRef.current) ro.observe(trackRef.current);
    if (wrapperRef.current) ro.observe(wrapperRef.current);

    return () => {
      window.removeEventListener('resize', calculateDistance);
      ro.disconnect();
    };
  }, [calculateDistance]);

  // Inset bounds so first and last cards pause briefly before unpinning
  const rawX = useTransform(scrollYProgress, [0.03, 0.97], [0, -maxScroll], { clamp: true });
  const smoothX = useSpring(rawX, { damping: 36, stiffness: 280, mass: 0.08, restDelta: 0.001 });

  return (
    <section
      id="experience"
      ref={containerRef}
      className={isOverflowing ? 'relative w-full h-[160vh] sm:h-[280vh]' : 'relative w-full pt-3 sm:pt-5 pb-8 sm:pb-12'}
    >
      <div className={isOverflowing ? 'sticky top-0 h-[520px] min-[360px]:h-[540px] sm:h-[100dvh] w-full flex flex-col justify-start pt-16 sm:pt-20 pb-2 sm:pb-4 overflow-hidden z-10' : 'w-full flex flex-col justify-start pt-3 sm:pt-5 pb-8'}>
        <motion.div
          initial={{ opacity: 0, x: 80 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4 sm:mb-6"
        >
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

          
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 100 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.8, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="relative h-1 w-full bg-white/10 light:bg-slate-200 rounded-full mb-6 overflow-hidden"
        >
          <motion.div
            style={{ scaleX: scrollYProgress }}
            className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-[#e5a93c] via-[#f59e0b] to-[#fde68a] origin-left"
          />
        </motion.div>

        <div ref={wrapperRef} className="w-full overflow-hidden">
          <motion.div
            ref={trackRef}
            style={isOverflowing ? { x: smoothX } : undefined}
            className={`flex gap-4 sm:gap-6 items-stretch pt-1 pb-3 will-change-transform ${
              !isOverflowing ? 'justify-center flex-wrap' : ''
            }`}
          >
            <ExperienceCard
              index={0}
              stage="01"
              tag="Secondary • Academic"
              icon={<Award className="w-4 h-4" />}
              title="Secondary Education"
              subtitle="Jaffna Hindu College"
              isSectionInView={isSectionInView}
              theme={theme}
              cardVariants={cardVariants}
              items={[
                <>Cleared GCE A/L Examination with <strong className="text-white light:text-slate-900 font-semibold">3As</strong> and GCE O/L Examination with <strong className="text-white light:text-slate-900 font-semibold">9As</strong></>,
                <>Member of the <strong className="text-white light:text-slate-900 font-semibold">Board of Prefects</strong>.</>,
                <>President of the <strong className="text-white light:text-slate-900 font-semibold">Cycling Club</strong>.</>,
                <>Leader in the <strong className="text-white light:text-slate-900 font-semibold">Eastern Band</strong> &amp; Secretary of <strong className="text-white light:text-slate-900 font-semibold">Red Cross</strong>.</>,
                <>Active leadership across inter-school academic and cultural societies.</>,
              ]}
            />

            <ExperienceCard
              index={1}
              stage="02"
              tag="Undergraduate • Engineering"
              icon={<GraduationCap className="w-4 h-4" />}
              title="B.Sc. (Hons) in Engineering"
              subtitle="University of Moratuwa - CSE"
              isSectionInView={isSectionInView}
              theme={theme}
              cardVariants={cardVariants}
              items={[
                <><strong className="text-white light:text-slate-900 font-semibold">Department Representative</strong> for CSE Department.</>,
                <>Maintaining <strong className="text-white light:text-slate-900 font-semibold">CGPA 3.54</strong> across core algorithms and engineering.</>,
                <>Member of <strong className="text-white light:text-slate-900 font-semibold">CXP Team in AIESEC</strong> &amp; <strong className="text-white light:text-slate-900 font-semibold">Mora Lenz</strong>.</>,
                <>Coordinated university flagship tech events and freshers&apos; induction programs like <strong className="text-white light:text-slate-900 font-semibold">Wibhawi Prathiba.</strong></>,
                <>Compered <strong className="text-white light:text-slate-900 font-semibold">CSE Drama Fest 2026</strong>.</>,
              ]}
            />

            <ExperienceCard
              index={2}
              stage="03"
              tag="Community • Outreach"
              icon={<Cpu className="w-4 h-4" />}
              title="TRCSL IT Volunteer"
              subtitle="J/Kopay Christian College"
              subtitleColor="text-[#f3ba63] light:text-[#b45309]"
              isSectionInView={isSectionInView}
              theme={theme}
              cardVariants={cardVariants}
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

      </div>
    </section>
  );
};

export default Experience;
