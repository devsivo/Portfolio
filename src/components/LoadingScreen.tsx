import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import CircuitFlash from './CircuitFlash';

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

  const [progress, setProgress] = useState(() => {
    const elapsed = Math.max(0, Date.now() - getInitialStartTime());
    const estimatedDuration = typeof document !== 'undefined' && document.readyState === 'complete' ? 950 : 1500;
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
    // Smooth duration continuing from initial HTML paint, dynamically tracking window load
    let targetDuration = document.readyState === 'complete' ? 950 : 1500;

    const triggerComplete = () => {
      if (!isMounted || completedRef.current) return;
      completedRef.current = true;
      onCompleteRef.current();
    };

    const handleWindowLoad = () => {
      targetDuration = Math.min(targetDuration, Math.max(700, Date.now() - startTime + 250));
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
        setTimeout(triggerComplete, 120);
      }
    }, 25);

    return () => {
      isMounted = false;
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
      <motion.div
        className="absolute inset-0 w-full h-full pointer-events-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      >
        <CircuitFlash
          colors={["#e5a93c", "#ff087b"]}
        />
      </motion.div>

      <div
        className="relative z-20 flex flex-col items-center max-w-sm px-6 py-5 mx-4 rounded-xl bg-[#090b10]/85 border border-[#e5a93c]/30 shadow-[0_0_50px_rgba(229,169,60,0.18)] backdrop-blur-md"
      >
        <div className="text-center mb-3">
          <div className="font-anton text-base tracking-wider text-white">
            Sivodayan Sujeevakumar
          </div>
        </div>

        <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden mb-2">
          <div
            className="h-full bg-gradient-to-r from-[#e5a93c] to-[#ff087b] transition-[width] duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between w-48 text-[10px] font-mono text-[#71717a]">
          <span>{progress}%</span>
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
