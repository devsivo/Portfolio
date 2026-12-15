import React from 'react';
import { motion, Variants } from 'framer-motion';
import SpectralTiles from './SpectralTiles';
import TextEngine from 'spring-text-engine';
import GlitchHeading from './GlitchHeading';

interface SkillItem {
  name: string;
  icon: React.ReactNode;
}

export interface SkillsShowcaseProps {
  theme?: 'dark' | 'light';
}

const skillGridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.12,
    },
  },
};

const skillCardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 28,
    scale: 0.92,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.55,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

export const SkillsShowcase: React.FC<SkillsShowcaseProps> = ({ theme = 'dark' }) => {
  const isLight = theme === 'light';

  const skills: SkillItem[] = [
    {
      name: 'C / C++',
      icon: (
        <svg className="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2.2L3.5 7.1v9.8L12 21.8l8.5-4.9V7.1L12 2.2z"
            fill={isLight ? '#e0f2fe' : '#082f49'}
            stroke={isLight ? '#0284c7' : '#38bdf8'}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M11.1 9.4a2.8 2.8 0 100 5.2 2.8 2.8 0 002.2-1.1"
            stroke={isLight ? '#0369a1' : '#7dd3fc'}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M15.6 10.5v3m-1.5-1.5h3m3-1.5v3m-1.5-1.5h3"
            stroke={isLight ? '#0284c7' : '#38bdf8'}
            strokeWidth="1.45"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
      name: 'ESP32 & IoT',
      icon: (
        <svg className="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 24 24" fill="none">
          <rect
            x="5.5"
            y="5.5"
            width="13"
            height="13"
            rx="2.5"
            fill={isLight ? '#dcfce7' : '#052e16'}
            stroke={isLight ? '#16a34a' : '#4ade80'}
            strokeWidth="1.6"
          />
          <rect
            x="9.2"
            y="9.2"
            width="5.6"
            height="5.6"
            rx="1"
            stroke={isLight ? '#15803d' : '#22c55e'}
            strokeWidth="1.5"
          />
          <path
            d="M2.5 9.5h3m-3 5h3m13-5h3m-3 5h3M9.5 2.5v3m5-3v3m-5 13v3m5-3v3"
            stroke={isLight ? '#16a34a' : '#4ade80'}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
      name: 'Git & GitHub',
      icon: (
        <svg className="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2.2a9.8 9.8 0 00-3.1 19.1c.49.09.67-.21.67-.47v-1.7c-2.72.59-3.3-1.17-3.3-1.17-.45-1.13-1.09-1.43-1.09-1.43-.89-.61.07-.6.07-.6.98.07 1.5 1.01 1.5 1.01.87 1.5 2.29 1.06 2.85.81.09-.63.34-1.06.62-1.31-2.17-.25-4.46-1.09-4.46-4.84 0-1.07.38-1.94 1.01-2.63-.1-.25-.44-1.25.1-2.6 0 0 .82-.26 2.69 1a9.4 9.4 0 014.9 0c1.87-1.26 2.69-1 2.69-1 .54 1.35.2 2.35.1 2.6.63.69 1.01 1.56 1.01 2.63 0 3.76-2.29 4.59-4.47 4.83.35.3.67.9.67 1.82v2.7c0 .26.18.57.68.47A9.8 9.8 0 0012 2.2z"
            fill={isLight ? '#0f172a' : '#f8fafc'}
          />
        </svg>
      ),
    },
    {
      name: 'Java',
      icon: (
        <svg className="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 24 24" fill="none">
          <defs>
            <linearGradient id="skill-java-flame" x1="12" y1="2.4" x2="12" y2="8.8" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
            <linearGradient id="skill-java-cup" x1="6.5" y1="9.2" x2="16.5" y2="15.8" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
          </defs>
          <path
            d="M12.2 2.5c-.2 1.2-1.1 1.9-1.9 2.7-.8.8-1.1 1.7-.5 2.6.4.6 1.1.9 1.8.9 1.5 0 2.7-.9 2.7-2.2 0-1-.6-1.7-1.2-2.3-.4-.4-.7-.9-.9-1.5z"
            fill="url(#skill-java-flame)"
          />
          <path
            d="M14.7 4.4c.4.7.2 1.5-.4 2.1-.5.5-.8 1-.7 1.7.7-.2 1.4-.8 1.6-1.6.2-.8-.1-1.6-.5-2.2z"
            fill="#ef4444"
            opacity="0.85"
          />
          <path
            d="M6.6 9.2h9.8v2.1c0 2.7-2.1 4.6-4.9 4.6s-4.9-1.9-4.9-4.6V9.2z"
            fill="url(#skill-java-cup)"
          />
          <path
            d="M7.5 9.9h8"
            stroke="#fed7aa"
            strokeWidth="0.9"
            strokeLinecap="round"
            opacity="0.75"
          />
          <path
            d="M16.4 10h1.1c1.1 0 1.9.8 1.9 1.8s-.8 1.8-1.9 1.8h-1.1"
            stroke="#f97316"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7.2 15.6c-1.4.8-1.1 1.9 2.8 1.9 3.6 0 6.4-.6 6.8-1.5"
            stroke="#f97316"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
          <path
            d="M5.6 17.5c-1.2.9.4 2 4.9 2 4.2 0 7.4-.7 7.9-1.7"
            stroke="#ef4444"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
          <path
            d="M7.5 21.1h8.8"
            stroke="#ef4444"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
      name: 'JavaScript',
      icon: (
        <svg className="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="5" fill="#F7DF1E" />
          {/* J */}
          <path
            d="M10.8 10v6.2c0 1.4-.8 2.2-2.2 2.2-.9 0-1.6-.4-2-1.1l1.5-.9c.2.4.5.6.8.6.4 0 .7-.2.7-.8V10h1.2z"
            fill="#111827"
          />
          <rect x="9.1" y="10" width="1.8" height="6.2" fill="#111827" />
          {/* S */}
          <path
            d="M17.8 11.6c-.4-.6-1-.9-1.8-.9-.7 0-1.1.3-1.1.7 0 .5.5.7 1.4 1 1.4.5 2.2 1.1 2.2 2.3 0 1.5-1.2 2.4-3 2.4-1.3 0-2.4-.5-3-1.4l1.4-1c.4.6 1 .9 1.7.9.8 0 1.2-.3 1.2-.8 0-.5-.4-.7-1.4-1.1-1.3-.4-2.1-1-2.1-2.2 0-1.4 1.1-2.3 2.7-2.3 1.2 0 2.1.4 2.6 1.2l-1.4 1.2z"
            fill="#111827"
          />
        </svg>
      ),
    },
    {
      name: 'Machine Learning',
      icon: (
        <svg className="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 24 24" fill="none">
          <path
            d="M7.5 6.5h9M7.5 6.5L12 17m4.5-10.5L12 17"
            stroke={isLight ? '#d97706' : '#fbbf24'}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="6.2" cy="6.5" r="2.7" fill={isLight ? '#fef3c7' : '#451a03'} stroke="#f59e0b" strokeWidth="1.6" />
          <circle cx="17.8" cy="6.5" r="2.7" fill={isLight ? '#fef3c7' : '#451a03'} stroke="#f59e0b" strokeWidth="1.6" />
          <circle cx="12" cy="17.8" r="2.7" fill={isLight ? '#fef3c7' : '#451a03'} stroke="#f59e0b" strokeWidth="1.6" />
        </svg>
      ),
    },
    {
      name: 'Python',
      icon: (
        <svg className="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 24 24" fill="none">
          <path
            d="M11.9 2.2c-5 0-4.7 2.1-4.7 2.1l.1 2.2h4.8v.7H5.4S2.2 6.8 2.2 11.8s2.7 4.8 2.7 4.8h1.6v-2.2s-.1-2.7 2.7-2.7h4.5s2.6.1 2.6-2.6V4.8S16.9 2.2 11.9 2.2zm-2.6 1.4a.85.85 0 110 1.7.85.85 0 010-1.7z"
            fill={isLight ? '#0284c7' : '#38bdf8'}
          />
          <path
            d="M12.1 21.8c5 0 4.7-2.1 4.7-2.1l-.1-2.2h-4.8v-.7h6.7s3.2.4 3.2-4.6-2.7-4.8-2.7-4.8h-1.6v2.2s.1 2.7-2.7 2.7H10s-2.6-.1-2.6 2.6v4.4s-.4 2.6 4.7 2.6zm2.6-1.4a.85.85 0 110-1.7.85.85 0 010 1.7z"
            fill={isLight ? '#eab308' : '#facc15'}
          />
        </svg>
      ),
    },
    {
      name: 'React 19',
      icon: (
        <svg
          className="w-8 h-8 sm:w-9 sm:h-9"
          viewBox="0 0 24 24"
          fill="none"
          stroke={isLight ? '#0284c7' : '#38bdf8'}
          strokeWidth="1.55"
        >
          <ellipse cx="12" cy="12" rx="9.8" ry="4" />
          <ellipse cx="12" cy="12" rx="9.8" ry="4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.8" ry="4" transform="rotate(120 12 12)" />
          <circle cx="12" cy="12" r="1.75" fill={isLight ? '#0284c7' : '#38bdf8'} stroke="none" />
        </svg>
      ),
    },
    {
      name: 'Tailwind CSS',
      icon: (
        <svg className="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 6.5c-3 0-4.9 1.5-5.7 4.5 1.1-1.5 2.5-2.1 4-1.7.9.2 1.5.9 2.2 1.5 1.1 1.1 2.4 2.5 5.2 2.5 3 0 4.9-1.5 5.7-4.5-1.1 1.5-2.5 2.1-4 1.7-.9-.2-1.5-.9-2.2-1.5-1.1-1.1-2.4-2.5-5.2-2.5zm-5.7 5.7c-3 0-4.9 1.5-5.7 4.5 1.1-1.5 2.5-2.1 4-1.7.9.2 1.5.9 2.2 1.5 1.1 1.1 2.4 2.5 5.2 2.5 3 0 4.9-1.5 5.7-4.5-1.1 1.5-2.5 2.1-4 1.7-.9-.2-1.5-.9-2.2-1.5-1.1-1.1-2.4-2.5-5.2-2.5z"
            fill={isLight ? '#0284c7' : '#38bdf8'}
          />
        </svg>
      ),
    },
    {
      name: 'TypeScript',
      icon: (
        <svg className="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="5" fill="#3178C6" />
          <path
            d="M5.2 11.2h5.7v2.1H9.1v5.5H7v-5.5H5.2v-2.1zm7.4 4.5c.6.4 1.2.6 1.9.6.7 0 1.1-.3 1.1-.7 0-.5-.4-.7-1.3-1-1.3-.4-2-1-2-2.1 0-1.3 1-2.2 2.6-2.2 1 0 1.7.3 2.3.7l-.6 1.6c-.5-.3-1-.5-1.7-.5-.6 0-1 .3-1 .6 0 .4.4.6 1.2.9 1.3.5 2.1 1.1 2.1 2.2 0 1.4-1.1 2.3-2.9 2.3-1 0-2-.3-2.6-.8l.7-1.7z"
            fill="#ffffff"
          />
        </svg>
      ),
    },
  ];

  return (
    <section className="section relative w-full min-h-0 flex flex-col justify-start pt-12 sm:pt-20 pb-8 sm:pb-12" id="skills">
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="w-full"
      >
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div>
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
                Skills &amp; Technologies
              </TextEngine>
            </GlitchHeading>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-2xl min-h-[460px] sm:min-h-0"
          style={{
            maskImage: 'radial-gradient(ellipse 90% 80% at 50% 50%, black 55%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 90% 80% at 50% 50%, black 55%, transparent 100%)',
          }}
        >
          <SpectralTiles
            intro={false}
            color={isLight ? '#d97706' : '#9A5B2C'}
            glowColor={isLight ? '#fef3c7' : '#ffe5db'}
            tilt={40}
            zoom={1.1}
            lightSize={isLight ? 1.05 : 1.65}
            frost={isLight ? 0.38 : 0.55}
            gap={0.065}
            scatter={0.59}
            fog={isLight ? 0.08 : 0.51}
            edgeGlow={isLight ? 2.2 : 1}
            rim={isLight ? 2.4 : 1}
            lightIntensity={isLight ? 1.45 : 1}
            lift={1.45}
            lean={1.25}
            backgroundColor={isLight ? '#f5eee0' : '#000000'}
            style={{ minHeight: 'clamp(460px, 60vh, 560px)' }}
          >
            <div className="relative z-10 p-3 sm:p-6 flex flex-col justify-center h-full bg-transparent">
              <motion.div
                variants={skillGridVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.18 }}
                className="grid grid-cols-2 min-[460px]:grid-cols-3 sm:grid-cols-3 md:grid-cols-5 gap-2.5 sm:gap-4"
              >
                {skills.map((skill) => (
                  <motion.div
                    key={skill.name}
                    data-cursor-target
                    data-cursor-card
                    role="button"
                    tabIndex={0}
                    variants={skillCardVariants}
                    className="group relative p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-black/45 hover:bg-black/75 light:bg-gradient-to-br light:from-[#fdf8ee] light:to-[#f4e9d6] light:hover:from-white light:hover:to-[#f8efe0] border border-white/10 hover:border-[#e5a93c]/60 light:border-amber-900/20 light:hover:border-amber-500/60 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-150 shadow-[0_4px_16px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(154,91,44,0.45)] light:shadow-[0_6px_20px_-2px_rgba(180,83,9,0.09)] flex flex-col items-center justify-center text-center gap-2 sm:gap-3 cursor-pointer focus:outline-none focus:ring-0"
                  >
                    <div className="w-11 h-11 sm:w-16 sm:h-16 flex items-center justify-center rounded-xl sm:rounded-2xl bg-black/60 light:bg-[#ece0cc] border border-white/10 light:border-amber-300/60 group-hover:border-[#9A5B2C] light:group-hover:border-amber-500 group-hover:scale-110 transition-all flex-shrink-0 shadow-sm">
                      {skill.icon}
                    </div>
                    <span className="text-[11px] sm:text-sm font-bold text-white light:text-stone-900 tracking-tight group-hover:text-[#ffe5db] light:group-hover:text-amber-800 transition-colors drop-shadow-sm light:drop-shadow-none">
                      {skill.name}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </SpectralTiles>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default SkillsShowcase;