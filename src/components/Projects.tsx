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
    title: 'Plate Relay - Community Food Sharing Platform',
    image: 'assets/images/projects/plate_relay.webp',
    imageAlt: 'Plate Relay food-sharing and community meal redistribution platform',
    desc: 'Community food-redistribution platform connecting food donors, volunteers, and community hubs. Supports surplus food sharing, volunteer delivery, hub verification and distribution, nearby meal discovery, and community impact tracking.',
    tags: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Gemini AI', 'Google Maps', 'GSAP'],
    links: [
      { label: 'View Source  ↗', href: 'https://plate-relay.vercel.app/' },
      { label: 'Live Demo ↗', href: 'https://plate-relay.vercel.app/' },
    ],
  },
  {
    id: 'floodguard',
    title: 'IoT Flood Early Warning (FloodGuard)',
    image: 'assets/images/projects/floodguard.webp',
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
    image: 'assets/images/projects/kopay_college.webp',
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
    image: 'assets/images/projects/uom_redesign.webp',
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
    image: 'assets/images/projects/mora_travels.webp',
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
  onInspectImage: (project: ProjectData) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onInspectImage }) => (
  <div className="relative z-10 flex h-full flex-col justify-center">
    
    <TextEngine
      tag="h3"
      mode="once"
      letterOut={{ opacity: 0, y: 12 }}
      letterIn={{ opacity: 1, y: 0 }}
      letterConfig={{ tension: 426, friction: 20 }}
      letterStagger={22}
      className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight tracking-tight text-white light:text-slate-900"
    >
      {project.title}
    </TextEngine>
    <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-slate-300 light:text-slate-600">
      {project.desc}
    </p>
    <div className="mt-5 flex flex-wrap gap-2">
      {project.tags.map((tag) => (
        <span
          key={tag}
          className="rounded-full border border-white/15 light:border-slate-300 px-3 py-1 text-[10px] sm:text-xs text-slate-300 light:text-slate-600"
        >
          {tag}
        </span>
      ))}
    </div>
    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
      {project.links?.map((link, index) => (
        <a
          key={`${project.id}-${link.href}-${index}`}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor-ignore
          className="text-sm font-semibold text-white light:text-slate-900 underline decoration-[#e5a93c] underline-offset-4 transition-colors hover:text-[#e5a93c]"
        >
          {link.label}
        </a>
      ))}
      
    </div>
  </div>
);

const DEPTH_POSES: Record<number, { scale: number; x: number; y: number; rotate: number }> = {
  0: { scale: 1, x: 0, y: 0, rotate: -2.2 },
  1: { scale: 0.955, x: 12, y: -14, rotate: 3.6 },
  2: { scale: 0.91, x: -12, y: -26, rotate: -4.4 },
  3: { scale: 0.865, x: 8, y: -36, rotate: 4.2 },
};

interface IncomingFlight {
  uid: number;
  projectId: string;
  direction: 1 | -1;
  throwDistance: number;
}

interface DeckCardProps {
  project: ProjectData;
  depth: number;
  deckEntered: boolean;
  hasSwiped: boolean;
  incomingFlight: IncomingFlight | null;
  onInspectImage: (project: ProjectData) => void;
  onSwipe: (step: 1 | -1, throwDirection?: 1 | -1, offsetX?: number) => void;
}

const DeckCard: React.FC<DeckCardProps> = ({
  project,
  depth,
  deckEntered,
  hasSwiped,
  incomingFlight,
  onInspectImage,
  onSwipe,
}) => {
  const isTop = depth === 0;
  const pose = DEPTH_POSES[depth] ?? DEPTH_POSES[3];
  const isHiddenBack = depth >= 3;

  const dragX = useMotionValue(0);
  const dragRotate = useTransform(dragX, [-400, 0, 400], [-16, 0, 16], { clamp: true });
  const prevDepthRef = useRef(depth);
  const lastHandledFlightUid = useRef<number | null>(null);
  const draggedDistanceRef = useRef(0);
  const [revealCount, setRevealCount] = useState(0);
  const isIncoming = depth === 0 && incomingFlight?.projectId === project.id;

  React.useLayoutEffect(() => {
    const becameTopCard = prevDepthRef.current !== depth && depth === 0;
    if (becameTopCard && !isIncoming) {
      setRevealCount((count) => count + 1);
    }

    if (
      isIncoming &&
      incomingFlight &&
      lastHandledFlightUid.current !== incomingFlight.uid
    ) {
      lastHandledFlightUid.current = incomingFlight.uid;
      dragX.set(incomingFlight.direction * incomingFlight.throwDistance);
      animate(dragX, 0, {
        duration: 0.48,
        ease: [0.16, 1, 0.3, 1],
      });
    } else if (prevDepthRef.current !== depth) {
      dragX.set(0);
    }
    prevDepthRef.current = depth;
  }, [depth, dragX, incomingFlight, isIncoming]);

  const entranceDelay = hasSwiped
    ? 0
    : depth === 2
      ? 0
      : depth === 1
        ? 0.18
        : depth === 0
          ? 0.36
          : 0;

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: { offset: { x: number }; velocity: { x: number } }
  ) => {
    const distance = info.offset.x;
    const velocity = info.velocity.x;
    draggedDistanceRef.current = Math.abs(distance);

    const isFlick =
      Math.abs(velocity) > 500 &&
      Math.abs(distance) > 35 &&
      Math.sign(velocity) === Math.sign(distance);

    if (Math.abs(distance) > 100 || isFlick) {
      const throwDir: 1 | -1 = distance > 0 ? 1 : -1;
      onSwipe(1, throwDir, dragX.get());
    } else {
      animate(dragX, 0, { type: 'spring', stiffness: 450, damping: 32 });
    }
  };

  return (
    <motion.div
      initial={false}
      animate={
        deckEntered
          ? {
              scale: pose.scale,
              x: pose.x,
              y: pose.y,
              rotate: pose.rotate,
            }
          : {
              scale: pose.scale - 0.075,
              x: pose.x,
              y: 64 + pose.y,
              rotate: depth === 1 ? -6 : depth === 2 ? 6 : -5,
            }
      }
      transition={
        isIncoming
          ? { duration: 0 }
          : {
              type: 'spring',
              stiffness: 290,
              damping: 26,
              delay: entranceDelay,
            }
      }
      style={{
        zIndex: 20 - depth,
        opacity: isHiddenBack ? 0 : 1,
        willChange: 'transform',
      }}
      className="pointer-events-none absolute inset-0"
    >
      <motion.div
        style={{
          x: dragX,
          rotate: dragRotate,
          willChange: 'transform',
        }}
        drag={isTop ? 'x' : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.22}
        dragMomentum={false}
        onDragStart={() => {
          draggedDistanceRef.current = 0;
        }}
        onTap={
          isTop
            ? () => {
                if (draggedDistanceRef.current < 8) {
                  onSwipe(1, -1, 0);
                }
              }
            : undefined
        }
        onDragEnd={isTop ? handleDragEnd : undefined}
        className={`relative flex h-full w-full flex-col overflow-hidden rounded-2xl border-[5px] border-white light:border-slate-200 bg-slate-950 shadow-2xl ${
          isTop ? 'pointer-events-auto cursor-grab active:cursor-grabbing' : 'pointer-events-none'
        }`}
      >
        <div className="flex h-6 shrink-0 items-center justify-between border-b border-white/10 bg-slate-900/95 px-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400/80" />
            <span className="h-2 w-2 rounded-full bg-amber-300/80" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
          </div>
         
        </div>

        <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-slate-950">
          <img
            src={project.image}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 select-none object-cover opacity-25 blur-xl"
          />
          <img
            src={project.image}
            alt={project.imageAlt || project.title}
            loading="eager"
            decoding="async"
            draggable={false}
            className="relative z-10 h-full w-full select-none object-contain p-1.5"
          />
        </div>

        {isTop && revealCount > 0 && (
          <motion.div
            key={revealCount}
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: [0, 0.7, 0], scale: [0.94, 1, 1.04] }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(ellipse_at_center,rgba(229,169,60,0.34),transparent_68%)]"
          />
        )}
        {isTop && (
          <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/25 via-transparent to-white/5" />
        )}
      </motion.div>
    </motion.div>
  );
};

interface ThrownCard {
  uid: number;
  project: ProjectData;
  direction: 1 | -1;
  startX: number;
}

export const Projects: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [deckEntered, setDeckEntered] = useState(false);
  const [hasSwiped, setHasSwiped] = useState(false);
  const [thrownCards, setThrownCards] = useState<ThrownCard[]>([]);
  const [incomingFlight, setIncomingFlight] = useState<IncomingFlight | null>(null);
  const [inspectedProject, setInspectedProject] = useState<ProjectData | null>(null);

  const activeProject = PROJECTS_DATA[activeIndex];
  const lockRef = useRef(false);
  const uidRef = useRef(0);

  useEffect(() => {
    PROJECTS_DATA.forEach((project) => {
      if (!project.image) return;
      const image = new Image();
      image.src = project.image;
      image.decode?.().catch(() => undefined);
    });
  }, []);

  useEffect(() => {
    if (!inspectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedProject]);

  const throwDistance =
    typeof window !== 'undefined' ? window.innerWidth + 350 : 1500;

  const advanceDeck = (step: 1 | -1, throwDirection: 1 | -1 = -1, startX = 0) => {
    if (lockRef.current) return;
    lockRef.current = true;
    setHasSwiped(true);

    const nextIndex = (activeIndex + step + PROJECTS_DATA.length) % PROJECTS_DATA.length;
    const uid = ++uidRef.current;

    if (step === 1) {
      setIncomingFlight(null);
      const swipedProject = PROJECTS_DATA[activeIndex];
      setThrownCards((prev) => [
        ...prev,
        { uid, project: swipedProject, direction: throwDirection, startX },
      ]);
    } else {
      const returningProject = PROJECTS_DATA[nextIndex];
      setThrownCards((prev) =>
        prev.filter((thrown) => thrown.project.id !== returningProject.id)
      );
      setIncomingFlight({
        uid,
        projectId: returningProject.id,
        direction: -1,
        throwDistance,
      });
    }

    setActiveIndex(nextIndex);

    setTimeout(() => {
      lockRef.current = false;
    }, 320);
  };

  const selectIndex = (index: number) => {
    if (index === activeIndex || lockRef.current) return;
    lockRef.current = true;
    setHasSwiped(true);
    setIncomingFlight(null);

    const swipedProject = PROJECTS_DATA[activeIndex];
    const uid = ++uidRef.current;

    setThrownCards((prev) => [...prev, { uid, project: swipedProject, direction: -1, startX: 0 }]);
    setActiveIndex(index);

    setTimeout(() => {
      lockRef.current = false;
    }, 320);
  };

  return (
    <section
      className="section !overflow-visible relative w-full min-h-0 flex flex-col justify-center pt-3 sm:pt-5 pb-5 sm:pb-8"
      id="projects"
    >
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full px-3 sm:px-6 lg:px-8"
      >
        <div className="mb-7 sm:mb-10">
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
              className="section-heading !mb-0 !border-none !pb-0 text-xl min-[360px]:text-2xl sm:text-3xl font-normal tracking-wide text-white light:text-slate-900 font-carter"
            >
              Selected Projects
            </TextEngine>
          </GlitchHeading>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_0.9fr] items-center gap-3 md:gap-10 lg:gap-16">
          <div className="order-2 md:order-1 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="min-h-[360px] sm:h-[360px]"
              >
                <ProjectCard project={activeProject} onInspectImage={setInspectedProject} />
              </motion.div>
            </AnimatePresence>

            <div className="mt-7 hidden md:flex items-center justify-between gap-4">
              <div className="flex items-center gap-2" aria-label="Choose a project">
                {PROJECTS_DATA.map((project, index) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => selectIndex(index)}
                    aria-label={`Show project ${index + 1}: ${project.title}`}
                    aria-current={index === activeIndex ? 'true' : undefined}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      index === activeIndex
                        ? 'w-8 bg-[#e5a93c]'
                        : 'w-1.5 bg-white/25 hover:bg-white/50 light:bg-slate-300'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold tracking-widest tabular-nums text-slate-400 light:text-slate-500">
                  {String(activeIndex + 1).padStart(2, '0')}{' '}
                  <span className="text-slate-600">/</span>{' '}
                  {String(PROJECTS_DATA.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => advanceDeck(-1, -1)}
                  aria-label="Previous project"
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/20 light:border-slate-300 text-white light:text-slate-800 transition-colors hover:bg-white/10 light:hover:bg-slate-100"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></svg>
                </button>
                <button
                  type="button"
                  onClick={() => advanceDeck(1, -1)}
                  aria-label="Next project"
                  className="grid h-10 w-10 place-items-center rounded-full bg-[#e5a93c] text-black transition-colors hover:bg-[#f0bd5c]"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                </button>
              </div>
            </div>
          </div>

          <motion.div
            onViewportEnter={() => setDeckEntered(true)}
            viewport={{ once: true, amount: 0.25 }}
            className="order-1 md:order-2 relative mx-auto mt-4 mb-28 md:mt-0 md:mb-0 w-full max-w-[520px] sm:max-w-[600px] aspect-[5/4] !overflow-visible"
          >
            {PROJECTS_DATA.map((project, index) => {
              const depth = (index - activeIndex + PROJECTS_DATA.length) % PROJECTS_DATA.length;
              return (
                <DeckCard
                  key={project.id}
                  project={project}
                  depth={depth}
                  deckEntered={deckEntered}
                  hasSwiped={hasSwiped}
                  incomingFlight={incomingFlight}
                  onInspectImage={setInspectedProject}
                  onSwipe={advanceDeck}
                />
              );
            })}

            {thrownCards.map((thrown) => (
              <motion.div
                key={thrown.uid}
                initial={{
                  x: thrown.startX,
                  y: 0,
                  rotate: DEPTH_POSES[0].rotate + (thrown.startX / 400) * 16,
                  scale: 1,
                  opacity: 1,
                }}
                animate={{
                  x: thrown.direction * throwDistance,
                  y: 65,
                  rotate: thrown.direction * 30,
                  scale: 0.96,
                  opacity: 0,
                }}
                transition={{
                  duration: 1.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                onAnimationComplete={() => {
                  setThrownCards((prev) => prev.filter((item) => item.uid !== thrown.uid));
                }}
                style={{ zIndex: 40, willChange: 'transform, opacity' }}
                className="pointer-events-none absolute inset-0 flex flex-col overflow-hidden rounded-2xl border-[5px] border-white light:border-slate-200 bg-slate-950 shadow-2xl"
              >
                <div className="flex h-6 shrink-0 items-center border-b border-white/10 bg-slate-900/95 px-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-rose-400/80" />
                    <span className="h-2 w-2 rounded-full bg-amber-300/80" />
                    <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
                  </div>
                </div>
                <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-slate-950">
                  <img
                    src={thrown.project.image}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 select-none object-cover opacity-25 blur-xl"
                  />
                  <img
                    src={thrown.project.image}
                    alt={thrown.project.imageAlt || thrown.project.title}
                    draggable={false}
                    className="relative z-10 h-full w-full select-none object-contain p-1.5"
                  />
                </div>
              </motion.div>
            ))}

            <p className="absolute -bottom-8 left-0 right-0 text-center text-[10px] font-medium uppercase tracking-[0.22em] text-slate-300 light:text-slate-500">
              Drag the card to explore 
            </p>
            <div className="absolute -bottom-20 left-0 right-0 z-30 flex pointer-events-auto items-center justify-between gap-3 md:hidden">
              <div className="flex items-center gap-2" aria-label="Choose a project">
                {PROJECTS_DATA.map((project, index) => (
                  <button
                    key={`mobile-${project.id}`}
                    type="button"
                    onClick={() => selectIndex(index)}
                    aria-label={`Show project ${index + 1}: ${project.title}`}
                    aria-current={index === activeIndex ? 'true' : undefined}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      index === activeIndex ? 'w-8 bg-[#e5a93c]' : 'w-1.5 bg-white/25 hover:bg-white/50 light:bg-slate-300'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold tracking-widest tabular-nums text-slate-400 light:text-slate-500">
                  {String(activeIndex + 1).padStart(2, '0')} <span className="text-slate-600">/</span> {String(PROJECTS_DATA.length).padStart(2, '0')}
                </span>
                <button type="button" onClick={() => advanceDeck(-1, -1)} aria-label="Previous project" className="grid h-9 w-9 place-items-center rounded-full border border-white/20 light:border-slate-300 text-white light:text-slate-800"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></svg></button>
                <button type="button" onClick={() => advanceDeck(1, -1)} aria-label="Next project" className="grid h-9 w-9 place-items-center rounded-full bg-[#e5a93c] text-black"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></button>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <AnimatePresence>
        {inspectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInspectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-8 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-5xl overflow-auto rounded-2xl border border-white/15 bg-slate-950 p-3 sm:p-5 shadow-2xl"
            >
              <div className="mb-3 flex items-center justify-between gap-4">
                <h4 className="text-sm sm:text-base font-semibold text-white">
                  {inspectedProject.title}
                </h4>
               
              </div>
              <img
                src={inspectedProject.image}
                alt={inspectedProject.imageAlt || inspectedProject.title}
                className="h-auto w-full rounded-xl object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;