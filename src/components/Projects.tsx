import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import TextEngine from 'spring-text-engine';
import GlitchHeading from './GlitchHeading';

interface ProjectData {
  id: string;
  title: string;
  tag: string;
  desc: string;
  highlights: string[];
  tags: string[];
  image: string;
  imageAlt?: string;
  links?: { label: string; href: string }[];
}

const PROJECTS_DATA: ProjectData[] = [
  {
    id: 'floodguard',
    title: 'IoT Flood Early Warning (FloodGuard)',
    tag: 'Special Term Project',
    image: 'assets/images/projects/floodguard.png',
    imageAlt: 'FloodGuard Node & FastAPI ML Live Telemetry Interface',
    desc: 'Multi-node early warning telemetry dashboard engineered by Team Void Warriors to monitor waterways. Ultrasonic sensors on ESP32 & Arduino stream live hydrometric trends and SMS alerts over GSM.',
    highlights: [
      'ESP32 & Arduino ultrasonic water-level sensing nodes',
      'Live hydrometric trend forecasting via FastAPI ML',
      'Automated GSM SIM800L SMS alerts streamed over MQTT',
    ],
    tags: ['ESP32', 'FastAPI ML', 'Arduino', 'GSM SIM800L', 'MQTT', 'C++'],
    links: [
      { label: 'View Source  ↗', href: 'https://github.com/devsivo/Flood-Alert-System' },
      { label: 'Live Demo ↗', href: 'https://github.com/devsivo/Flood-Alert-System' },
    ],
  },
  {
    id: 'kopay-college',
    title: 'J/Kopay Christian College Web Portal',
    tag: 'Web Application',
    image: 'assets/images/projects/kopay_college.jpg',
    imageAlt: 'J/Kopay Christian College Official Website Concept',
    desc: 'Performant modern web portal built with React 19 and Tailwind CSS for J/Kopay Christian College (est. 1852 in Jaffna), featuring academic performance boards, faculty gallery, and event calendar.',
    highlights: [
      'Official digital portal for J/Kopay Christian College (est. 1852)',
      'Academic performance boards, faculty gallery & event calendar',
      'Fast responsive delivery powered by React 19, TypeScript & Vite',
    ],
    tags: ['React 19', 'Tailwind CSS', 'Vite', 'TypeScript'],
    links: [
      { label: 'View Source  ↗', href: 'https://github.com/devsivo/KCC-Project' },
      { label: 'Live Demo ↗', href: 'https://jkcc.edu.lk' },
    ],
  },
  {
    id: 'uom-redesign',
    title: 'UoM Website Redesign',
    tag: 'UI Concept',
    image: 'assets/images/projects/uom_redesign.jpg',
    imageAlt: 'University of Moratuwa Portal Concept Redesign',
    desc: 'Responsive concept redesign for the official University of Moratuwa website, featuring a frosted-glass navigation system, fluid faculty explorer, and seamless responsive scaling.',
    highlights: [
      'Frosted-glass navigation bar with streamlined campus links',
      'Interactive faculty & department explorer hierarchy',
      'Adaptive layout engineered for mobile and desktop viewports',
    ],
    tags: ['HTML5', 'Modern CSS', 'JavaScript', 'UI/UX'],
    links: [
      { label: 'View Source  ↗', href: 'https://github.com/devsivo/UoM-Redesign' },
      { label: 'Live Demo ↗', href: 'https://devsivo.github.io/UoM-Redesign/' },
    ],
  },
  {
    id: 'mora-travels',
    title: 'MORA Travels Expedition Portal',
    tag: 'Excursion Logs',
    image: 'assets/images/projects/mora_travels.jpg',
    imageAlt: 'MORA Travels Tour & Route Planning Platform',
    desc: 'Interactive travel and expedition log interface designed for university student club trips, featuring visual itinerary cards, route checkpoints, and packing lists.',
    highlights: [
      'Visual itinerary cards built for student club expeditions',
      'Structured route checkpoints and trip milestone tracking',
      'Integrated excursion packing checklists with clean CSS3 UI',
    ],
    tags: ['HTML5', 'CSS3', 'JavaScript'],
    links: [
      { label: 'View Source  ↗', href: 'https://github.com/devsivo/MORA-Travels' },
      { label: 'Live Demo ↗', href: 'https://devsivo.github.io/MORA-Travels/' },
    ],
  },
];

interface ProjectCardProps {
  project: ProjectData;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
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
      className="project-item !p-4 !rounded-2xl bg-black/40 hover:bg-black/65 border border-white/10 hover:border-[#e5a93c]/50 backdrop-blur-md transition-all flex flex-col justify-between h-full cursor-pointer focus:outline-none focus:ring-0"
      style={{
        transform: 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)',
        transition: 'transform 0.15s ease-out, border-color 0.2s, background-color 0.2s',
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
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
          <div className="project-image-wrap !mb-2.5 !rounded-lg overflow-hidden border border-white/10 aspect-[16/9]">
            <img
              src={project.image}
              alt={project.imageAlt || project.title}
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div className="project-image-overlay" />
          </div>
        )}

        <div className="mb-1">
          <span className="inline-block text-[10px] font-mono font-semibold uppercase tracking-wider text-[#e5a93c] light:text-[#b45309]">
            {project.tag}
          </span>
        </div>

        <div className="project-header !mb-1.5 flex items-start justify-between gap-2">
          <TextEngine
            tag="h3"
            mode="once"
            letterOut={{ opacity: 0, scale: 0 }}
            letterIn={{ opacity: 1, scale: 1 }}
            letterConfig={{ tension: 426, friction: 17 }}
            letterStagger={27}
            className="text-sm sm:text-[15px] font-bold text-white light:text-slate-900 tracking-tight drop-shadow-sm light:drop-shadow-none leading-snug"
          >
            {project.title}
          </TextEngine>
        </div>

        <p className="project-desc !text-xs !leading-relaxed text-[#cbd5e1] light:text-slate-600 !mb-2.5">
          {project.desc}
        </p>

        <ul className="space-y-1 mb-3 text-[11px] leading-snug text-slate-300/90 light:text-stone-700">
          {project.highlights.map((item, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <span className="mt-[5px] w-1 h-1 rounded-full bg-[#e5a93c] light:bg-[#b45309] shrink-0" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto">
        <div className="project-tech !gap-1 !mb-2 flex flex-wrap items-center">
          {project.tags.map((t, idx) => (
            <span key={idx} className="tech-badge !text-[10px] !px-1.5 !py-0.5 !rounded">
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
  return (
    <section className="section relative w-full min-h-0 flex flex-col justify-start pt-3 sm:pt-5 pb-8 sm:pb-12" id="projects">
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 sm:mb-4">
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
          </div>
        </div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.08,
              },
            },
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 items-stretch"
        >
          {PROJECTS_DATA.map((proj) => (
            <motion.div
              key={proj.id}
              variants={{
                hidden: { opacity: 0, y: 24, scale: 0.98 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
                },
              }}
              className="h-full"
            >
              <ProjectCard project={proj} />
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Projects;
