import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import TextEngine from 'spring-text-engine';
import GlitchHeading from './GlitchHeading';

interface ProjectData {
  id: string;
  title: string;
  desc: string;
  tags: string[];
  image?: string;
  imageAlt?: string;
  links?: { label: string; href: string }[];
}

const PROJECTS_DATA: ProjectData[] = [
  {
    id: 'plate-relay',
    title: 'Plate Relay — Community Food Sharing Platform',
    image: 'assets/images/projects/plate_relay.png',
    imageAlt: 'Plate Relay food-sharing and community meal redistribution platform',
    desc: 'Community food-redistribution platform connecting food donors, volunteers, and community hubs. Supports surplus food sharing, volunteer delivery, hub verification and distribution, nearby meal discovery, and community impact tracking.',
    tags: ['Food Redistribution', 'Volunteer Coordination', 'Community Hubs', 'Meal Discovery'],
    links: [
      { label: 'Live Demo ↗', href: 'https://plate-relay.vercel.app/' },
    ],
  },
  {
    id: 'floodguard',
    title: 'IoT Flood Early Warning (FloodGuard)',
    image: 'assets/images/projects/floodguard.png',
    imageAlt: 'FloodGuard Node & FastAPI ML Live Telemetry Interface',
    desc: 'Multi-node early warning telemetry dashboard engineered by Team Void Warriors to monitor waterways. Ultrasonic sensors on ESP32 & Arduino stream live hydrometric trends and SMS alerts over GSM.',
    tags: ['ESP32', 'FastAPI ML', 'Arduino', 'GSM SIM800L', 'MQTT', 'C++'],
    links: [
      { label: 'View Source  ↗', href: 'https://github.com/devsivo/Flood-Alert-System' },
      { label: 'Live Demo ↗', href: 'https://devsivo.github.io/Flood-Alert-System/' },
    ],
  },
  {
    id: 'kopay-college',
    title: 'J/Kopay Christian College Web Portal',
    image: 'assets/images/projects/kopay_college.jpg',
    imageAlt: 'J/Kopay Christian College Official Website Concept',
    desc: 'Performant modern web portal built with React 19 and Tailwind CSS for J/Kopay Christian College (est. 1852 in Jaffna), featuring academic performance boards, faculty gallery, and event calendar.',
    tags: ['React 19', 'Tailwind CSS', 'Vite', 'TypeScript'],
    links: [
      { label: 'View Source  ↗', href: 'https://github.com/devsivo/KCC-Project' },
      { label: 'Live Demo ↗', href: 'https://jkcc.edu.lk' },
    ],
  },
  {
    id: 'uom-redesign',
    title: 'UoM Website Redesign',
    image: 'assets/images/projects/uom_redesign.jpg',
    imageAlt: 'University of Moratuwa Portal Concept Redesign',
    desc: 'Responsive concept redesign for the official University of Moratuwa website, featuring a frosted-glass navigation system, campus quick-links, fluid faculty explorer, and cross-device scaling.',
    tags: ['HTML5', 'Modern CSS', 'JavaScript', 'UI/UX'],
    links: [
      { label: 'View Source  ↗', href: 'https://github.com/devsivo/UoM-Redesign' },
      { label: 'Live Demo ↗', href: 'https://devsivo.github.io/UoM-Redesign/' },
    ],
  },
  {
    id: 'mora-travels',
    title: 'MORA Travels Expedition Portal',
    image: 'assets/images/projects/mora_travels.jpg',
    imageAlt: 'MORA Travels Tour & Route Planning Platform',
    desc: 'Interactive travel and expedition log interface designed for university student club trips, featuring visual itinerary cards, route checkpoints, milestone logs, and excursion packing lists.',
    tags: ['HTML5', 'CSS3', 'JavaScript'],
    links: [
      { label: 'View Source  ↗', href: 'https://github.com/devsivo/MORA-Travels' },
      { label: 'Live Demo ↗', href: 'https://devsivo.github.io/MORA-Travels/' },
    ],
  },
];

interface ProjectCardProps {
  project: ProjectData;
  onNext: () => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onNext }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const shineRef = useRef<HTMLDivElement | null>(null);
  const rafId = useRef<number>(0);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -3;
    const rotY = ((x - centerX) / centerX) * 3;

    if (rafId.current) cancelAnimationFrame(rafId.current);
    rafId.current = requestAnimationFrame(() => {
      if (cardRef.current) {
        cardRef.current.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-2px)`;
      }
      if (shineRef.current) {
        shineRef.current.style.background = `radial-gradient(280px circle at ${x}px ${y}px, rgba(255, 255, 255, 0.08), transparent 60%)`;
        shineRef.current.style.opacity = '1';
      }
    });
  };

  const handleMouseLeave = () => {
    if (rafId.current) cancelAnimationFrame(rafId.current);
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    }
    if (shineRef.current) {
      shineRef.current.style.opacity = '0';
    }
  };

  return (
    <article
      ref={cardRef}
      data-cursor-target
      data-cursor-card
      className="project-item !p-3 sm:!p-3 !rounded-xl bg-black/40 hover:bg-black/65 border border-white/10 hover:border-[#e5a93c]/50 backdrop-blur-md transition-all !flex flex-col justify-between h-full cursor-pointer focus:outline-none focus:ring-0"
      style={{
        transform: 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)',
        transition: 'transform 0.15s ease-out, border-color 0.2s, background-color 0.2s',
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onNext}
      onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onNext(); } }}
      role="button"
      tabIndex={0}
      aria-label={`Next project. Current project: ${project.title}`}
    >
      <div
        ref={shineRef}
        className="project-shine"
        style={{
          background: 'radial-gradient(280px circle at -999px -999px, rgba(255, 255, 255, 0.08), transparent 60%)',
          opacity: 0,
        }}
        aria-hidden="true"
      />

      <div className="flex flex-col">
        {project.image && (
          <div className="project-image-wrap !mb-2 !rounded-lg overflow-hidden border border-white/10 aspect-[16/9] max-h-36 sm:max-h-40">
            <img
              src={project.image}
              alt={project.imageAlt || project.title}
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div className="project-image-overlay" />
          </div>
        )}

        <div className="project-header !mb-1.5 flex items-start justify-between gap-2 sm:min-h-[2.5rem]">
          <TextEngine
            tag="h3"
            mode="once"
            letterOut={{ opacity: 0, scale: 0 }}
            letterIn={{ opacity: 1, scale: 1 }}
            letterConfig={{ tension: 426, friction: 17 }}
            letterStagger={27}
            className="text-xs sm:text-sm font-bold text-white light:text-slate-900 tracking-tight drop-shadow-sm light:drop-shadow-none leading-snug"
          >
            {project.title}
          </TextEngine>
        </div>

        <p className="project-desc !text-[11px] sm:!text-xs !leading-snug text-[#cbd5e1] light:text-slate-600 !mb-2">
          {project.desc}
        </p>
      </div>

      <div className="mt-auto">
        <div className="project-tech !gap-1 !mb-2 flex flex-wrap items-center">
          {project.tags.map((t, idx) => (
            <span key={idx} className="tech-badge !text-[9px] !px-1.5 !py-0.5 !rounded">
              {t}
            </span>
          ))}
        </div>

        {project.links && project.links.length > 0 && (
          <div className="project-links !mt-1 !text-xs flex flex-wrap items-center gap-2 border-t border-white/10 light:border-slate-200 pt-2">
            {project.links.map((link, idx) => (
              <React.Fragment key={idx}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-ignore
                  className="hover:text-[#e5a93c] light:hover:text-[#b45309] font-semibold text-white light:text-slate-900 transition-colors focus:outline-none"
                >
                  <span>{link.label}</span>
                </a>
                {idx < project.links!.length - 1 && (
                  <span className="text-white/30 light:text-slate-400">•</span>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </article>
  );
};

export const Projects: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeProject = PROJECTS_DATA[activeIndex];

  const showPrevious = () => {
    setActiveIndex((current) => (current - 1 + PROJECTS_DATA.length) % PROJECTS_DATA.length);
  };

  const showNext = () => {
    setActiveIndex((current) => (current + 1) % PROJECTS_DATA.length);
  };

  return (
    <section className="section relative w-full min-h-0 flex flex-col justify-start pt-2 sm:pt-3 pb-3 sm:pb-4" id="projects">
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-3 sm:mb-4">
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
                Selected Projects
              </TextEngine>
            </GlitchHeading>
            <p className="mt-2 text-xs sm:text-sm text-slate-400 light:text-slate-600">
              A collection of things I’ve designed and built.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-semibold tracking-widest text-slate-400 light:text-slate-500 tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} <span className="text-slate-600">/</span> {String(PROJECTS_DATA.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Previous project"
              className="h-9 w-9 rounded-full border border-white/15 light:border-slate-300 text-white light:text-slate-800 hover:bg-white/10 light:hover:bg-slate-100 transition-colors grid place-items-center"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Next project"
              className="h-9 w-9 rounded-full bg-[#e5a93c] text-black hover:bg-[#f0bd5c] transition-colors grid place-items-center"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-3xl px-1 sm:px-4 pb-2">
          <div className="absolute inset-x-7 sm:inset-x-12 top-3 bottom-0 rounded-3xl border border-white/10 light:border-slate-200 bg-white/[0.035] light:bg-slate-100/80 rotate-[2deg] scale-[0.97]" aria-hidden="true" />
          <div className="absolute inset-x-4 sm:inset-x-7 top-1.5 bottom-2 rounded-3xl border border-white/10 light:border-slate-200 bg-white/[0.05] light:bg-slate-50 rotate-[-1deg] scale-[0.985]" aria-hidden="true" />

          <div className="relative min-h-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.id}
                initial={{ opacity: 0, x: 36, rotate: 1.5, scale: 0.985 }}
                animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, x: -28, rotate: -1, scale: 0.985 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full min-h-0"
                aria-live="polite"
              >
                <ProjectCard project={activeProject} onNext={showNext} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="relative z-10 flex justify-center gap-2 pt-2" aria-label="Choose a project">
            {PROJECTS_DATA.map((project, index) => (
              <button
                key={project.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show project ${index + 1}: ${project.title}`}
                aria-current={index === activeIndex ? 'true' : undefined}
                className={`h-1.5 rounded-full transition-all duration-300 ${index === activeIndex ? 'w-8 bg-[#e5a93c]' : 'w-1.5 bg-white/25 hover:bg-white/50 light:bg-slate-300'}`}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
};
export default Projects;
