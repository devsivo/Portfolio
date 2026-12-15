import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion';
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

interface ProjectCardProps { project: ProjectData; }

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => (
  <div className="relative z-10 flex h-full flex-col justify-center">
    <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.28em] text-[#e5a93c]">Featured project</p>
    <TextEngine tag="h3" mode="once" letterOut={{ opacity: 0, y: 12 }} letterIn={{ opacity: 1, y: 0 }} letterConfig={{ tension: 426, friction: 20 }} letterStagger={22} className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight tracking-tight text-white light:text-slate-900">{project.title}</TextEngine>
    <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-slate-300 light:text-slate-600">{project.desc}</p>
    <div className="mt-5 flex flex-wrap gap-2">{project.tags.map((tag) => <span key={tag} className="rounded-full border border-white/15 light:border-slate-300 px-3 py-1 text-[10px] sm:text-xs text-slate-300 light:text-slate-600">{tag}</span>)}</div>
    <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">{project.links?.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" data-cursor-ignore className="text-sm font-semibold text-white light:text-slate-900 underline decoration-[#e5a93c] underline-offset-4 transition-colors hover:text-[#e5a93c]">{link.label}</a>)}</div>
  </div>
);

export const Projects: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [deckEntered, setDeckEntered] = useState(false);
  const activeProject = PROJECTS_DATA[activeIndex];
  useEffect(() => {
    PROJECTS_DATA.forEach((project) => {
      if (!project.image) return;
      const image = new Image();
      image.src = project.image;
      image.decode?.().catch(() => undefined);
    });
  }, []);
  const cardX = useMotionValue(0);
  const cardRotate = useTransform(cardX, [-520, 0, 520], [-14, 0, 14]);
  const animationLock = useRef(false);

  const moveCard = (direction: 1 | -1) => {
    if (animationLock.current) return;
    animationLock.current = true;
    animate(cardX, direction * 520, {
      duration: 0.5,
      ease: [0.42, 0, 1, 1],
      onComplete: () => {
        setActiveIndex((current) => (current + direction + PROJECTS_DATA.length) % PROJECTS_DATA.length);
        cardX.set(0);
        animationLock.current = false;
      },
    });
  };
  const showPrevious = () => moveCard(-1);
  const showNext = () => moveCard(1);
  const handleCardTap = () => moveCard(1);
  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: { offset: { x: number }; velocity: { x: number } }) => {
    const distance = info.offset.x;
    const velocity = info.velocity.x;
    const isFlick = Math.abs(velocity) > 600 && Math.abs(distance) > 40 && Math.sign(velocity) === Math.sign(distance);
    if (Math.abs(distance) > 120 || isFlick) moveCard(distance > 0 ? 1 : -1);
    else animate(cardX, 0, { type: 'spring', stiffness: 420, damping: 32 });
  };

  return (
    <section className="section relative w-full min-h-0 flex flex-col justify-center pt-3 sm:pt-5 pb-5 sm:pb-8" id="projects">
      <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="relative z-10 w-full px-3 sm:px-6 lg:px-8">
        <div className="mb-7 sm:mb-10">
          <GlitchHeading className="whitespace-nowrap"><TextEngine tag="h2" mode="once" letterOut={{ opacity: 0, scale: 0 }} letterIn={{ opacity: 1, scale: 1 }} letterConfig={{ tension: 426, friction: 17 }} letterStagger={27} style={{ whiteSpace: 'nowrap' }} wrapWordClassName="whitespace-nowrap" className="section-heading !mb-0 !border-none !pb-0 text-xl min-[360px]:text-2xl sm:text-3xl font-normal tracking-wide text-white light:text-slate-900 font-carter">Selected Projects</TextEngine></GlitchHeading>
          
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_0.9fr] items-center gap-8 md:gap-10 lg:gap-16">
          <div className="order-2 md:order-1 min-w-0">
            <AnimatePresence mode="wait"><motion.div key={activeProject.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} className="min-h-[270px] sm:min-h-[300px]"><ProjectCard project={activeProject} /></motion.div></AnimatePresence>
            <div className="mt-7 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2" aria-label="Choose a project">{PROJECTS_DATA.map((project, index) => <button key={project.id} type="button" onClick={() => setActiveIndex(index)} aria-label={`Show project ${index + 1}: ${project.title}`} aria-current={index === activeIndex ? 'true' : undefined} className={`h-1.5 rounded-full transition-all duration-300 ${index === activeIndex ? 'w-8 bg-[#e5a93c]' : 'w-1.5 bg-white/25 hover:bg-white/50 light:bg-slate-300'}`} />)}</div>
              <div className="flex items-center gap-3"><span className="text-xs font-semibold tracking-widest tabular-nums text-slate-400 light:text-slate-500">{String(activeIndex + 1).padStart(2, '0')} <span className="text-slate-600">/</span> {String(PROJECTS_DATA.length).padStart(2, '0')}</span><button type="button" onClick={showPrevious} aria-label="Previous project" className="grid h-10 w-10 place-items-center rounded-full border border-white/20 light:border-slate-300 text-white light:text-slate-800 transition-colors hover:bg-white/10 light:hover:bg-slate-100">←</button><button type="button" onClick={showNext} aria-label="Next project" className="grid h-10 w-10 place-items-center rounded-full bg-[#e5a93c] text-black transition-colors hover:bg-[#f0bd5c]">→</button></div>
            </div>
          </div>
          <motion.div onViewportEnter={() => setDeckEntered(true)} viewport={{ once: true, amount: 0.25 }} className="order-1 md:order-2 relative mx-auto w-full max-w-[520px] sm:max-w-[600px] aspect-[5/4]">
            { [3, 2, 1].map((depth) => { const item = PROJECTS_DATA[(activeIndex + depth) % PROJECTS_DATA.length]; return <motion.div key={`${activeProject.id}-stack-${depth}-${item.id}`} className="absolute inset-0 overflow-hidden rounded-2xl border-[5px] border-white light:border-slate-200 bg-slate-900 shadow-2xl" initial={deckEntered ? { scale: 1 - depth * 0.045 - 0.055, y: 30 - depth * 18, rotate: depth === 1 ? -2 : depth === 2 ? 3 : -3, opacity: depth > 2 ? 0 : 0.65 } : false} animate={deckEntered ? { scale: 1 - depth * 0.045, y: -depth * 18, rotate: depth === 1 ? 2.5 : depth === 2 ? -3 : 2, opacity: depth > 2 ? 0 : 1 } : { scale: 1 - depth * 0.045 - 0.075, y: 64 - depth * 18, rotate: depth === 1 ? -5 : depth === 2 ? 5 : -4, opacity: 0 }} transition={{ duration: 0.62, delay: depth === 1 ? 0.08 : depth === 2 ? 0.16 : 0.24, ease: [0.22, 1, 0.36, 1] }} style={{ zIndex: 4 - depth }}><img src={item.image} alt={item.imageAlt || item.title} loading="eager" decoding="async" fetchPriority="high" draggable={false} className="h-full w-full select-none object-cover" /></motion.div>; }) }
            <motion.div key={activeProject.id} initial={deckEntered ? { scale: 0.94, y: 28 } : false} animate={deckEntered ? { scale: 1, y: 0 } : { scale: 0.9, y: 64 }} transition={{ duration: 0.62, delay: deckEntered ? 0.24 : 0.6, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0 z-10 cursor-grab overflow-hidden rounded-2xl border-[5px] border-white light:border-slate-200 bg-slate-900 shadow-2xl" style={{ x: cardX, rotate: cardRotate, zIndex: 10, willChange: "transform" }} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.18} dragMomentum={false} onTap={handleCardTap} onDragEnd={handleDragEnd}><img src={activeProject.image} alt={activeProject.imageAlt || activeProject.title} loading="lazy" draggable={false} className="h-full w-full select-none object-cover" /><div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-white/5" /></motion.div>
            <p className="absolute -bottom-8 left-0 right-0 text-center text-[10px] font-medium uppercase tracking-[0.22em] text-slate-500">Drag the card to explore</p>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};
export default Projects;