import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import CircuitFlash, { CircuitFlashHandle } from './CircuitFlash';

export interface LoadingScreenProps {
  onComplete: () => void;
}

const getInitialStartTime = () => {
  if (typeof window !== 'undefined' && typeof (window as any).__sivoLoaderStart === 'number') {
    return (window as any).__sivoLoaderStart as number;
  }
  return Date.now();
};

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const completedRef = useRef(false);
  const circuitRef = useRef<CircuitFlashHandle>(null);

  const [progress, setProgress] = useState(() => {
    const elapsed = Math.max(0, Date.now() - getInitialStartTime());
    const estimatedDuration = typeof document !== 'undefined' && document.readyState === 'complete' ? 2100 : 2500;
    return Math.min(92, Math.floor((elapsed / estimatedDuration) * 100));
  });

  useLayoutEffect(() => {
    const initialLoader = document.getElementById('initial-page-loader');
    if (initialLoader) {
      initialLoader.remove();
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const startTime = getInitialStartTime();
    // Allow enough presentation time so the CircuitFlash globe/radar background is clearly visible
    let targetDuration = document.readyState === 'complete' ? 2100 : 2500;

    // Fire an initial pulse radiating out from behind the center readout
    const flashTimer = setTimeout(() => {
      if (isMounted) {
        circuitRef.current?.flash(0.5, 0.5);
      }
    }, 80);

    const triggerComplete = () => {
      if (!isMounted || completedRef.current) return;
      completedRef.current = true;
      onCompleteRef.current();
    };

    const handleWindowLoad = () => {
      targetDuration = Math.min(targetDuration, Math.max(1800, Date.now() - startTime + 600));
    };

    if (document.readyState !== 'complete') {
      window.addEventListener('load', handleWindowLoad, { once: true });
    }

    const interval = setInterval(() => {
      if (!isMounted) return;
      const elapsed = Date.now() - startTime;
      const current = Math.min(100, Math.floor((elapsed / targetDuration) * 100));
      setProgress((prev) => Math.max(prev, current));

      if (current >= 100) {
        clearInterval(interval);
        setTimeout(triggerComplete, 140);
      }
    }, 25);

    return () => {
      isMounted = false;
      clearTimeout(flashTimer);
      clearInterval(interval);
      window.removeEventListener('load', handleWindowLoad);
    };
  }, []);

  const handleSkip = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  };

  return (
    <motion.div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-[#07080b] overflow-hidden select-none"
      initial={false}
      exit={{ opacity: 0, transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] } }}
    >
      <div className="absolute inset-0 w-full h-full pointer-events-auto">
        <CircuitFlash
          ref={circuitRef}
          colors={["#e5a93c", "#ff087b"]}
          backgroundColor="#07080b"
          intro={false}
          brightness={1.35}
          glow={1.3}
          grid={1.35}
          twinkle={1.4}
          signals={1.5}
          points={28}
        />
      </div>

      <div
        className="relative z-20 flex flex-col items-center w-72 max-w-[calc(100vw-2rem)] px-6 py-5 mx-4 rounded-xl bg-[#090b10]/85 border border-[#e5a93c]/30 shadow-[0_0_50px_rgba(229,169,60,0.18)] backdrop-blur-md"
      >
        <div className="text-center mb-3.5">
          <div className="font-anton text-base tracking-wider text-white">
            Sivodayan Sujeevakumar
          </div>
        </div>

        {/* Cyber Digit Readout */}
        <div className="relative w-full px-4 py-3.5 rounded-lg bg-black/55 border border-[#e5a93c]/25 flex flex-col items-center justify-center overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
            }}
          />
          <span className="absolute top-1 left-1 w-[7px] h-[7px] border-t-[1.5px] border-l-[1.5px] border-[#e5a93c]" />
          <span className="absolute top-1 right-1 w-[7px] h-[7px] border-t-[1.5px] border-r-[1.5px] border-[#ff087b]" />
          <span className="absolute bottom-1 left-1 w-[7px] h-[7px] border-b-[1.5px] border-l-[1.5px] border-[#ff087b]" />
          <span className="absolute bottom-1 right-1 w-[7px] h-[7px] border-b-[1.5px] border-r-[1.5px] border-[#e5a93c]" />

          <div className="relative flex items-baseline justify-center gap-1 leading-none">
            <span className="font-mono text-6xl leading-none font-bold tracking-[0.1em] tabular-nums bg-gradient-to-r from-[#fde68a] via-[#e5a93c] to-[#ff087b] bg-clip-text text-transparent drop-shadow-[0_0_14px_rgba(229,169,60,0.5)]">
              {String(progress).padStart(3, '0')}
            </span>
            <span className="font-mono text-lg leading-7 font-bold text-[#ff087b] tracking-wider">
              %
            </span>
          </div>

          <div className="relative mt-1 font-mono text-[9px] tracking-[0.24em] uppercase text-[#e5a93c]/75">
            {progress >= 100 ? '[ READY ]' : '[ SYS.INIT ]'}
          </div>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="mt-4 px-3.5 py-1.5 min-h-[36px] text-xs font-mono text-[#a1a1aa] hover:text-white border border-white/10 hover:border-[#e5a93c]/40 rounded-lg transition-colors touch-manipulation cursor-pointer flex items-center justify-center"
        >
          Skip Intro
        </button>
      </div>
    </motion.div>
  );
};

export default LoadingScreen;
