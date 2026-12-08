import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useVelocity,
  useTransform,
} from 'framer-motion';

export interface CustomCursorProps {
  theme?: 'dark' | 'light';
  circleSize?: number;
  dotSize?: number;
  circleColor?: string;
  dotColor?: string;
  circleStiffness?: number;
  circleDamping?: number;
  dotStiffness?: number;
  dotDamping?: number;
  circleBorderWidth?: number;
  className?: string;
  circleClassName?: string;
  dotClassName?: string;
  showOnTouch?: boolean;
  zIndex?: number;
  elastic?: boolean;
  targets?: string[];
  images?: string[];
  imageScale?: number;
  imageAnimationDuration?: number;
  imageClassName?: string;
  targetPadding?: number;
  mixBlendMode?: React.CSSProperties['mixBlendMode'];
  children?: React.ReactNode;
}

/** Dual-layer cursor with a primary tracking dot and a spring-interpolated element-snapping ring. */
export const CustomCursor: React.FC<CustomCursorProps> = ({
  theme = 'dark',
  circleSize = 38,
  dotSize = 5,
  circleColor,
  dotColor,
  circleStiffness = 520,
  circleDamping = 28,
  dotStiffness = 560,
  dotDamping = 28,
  circleBorderWidth = 1.5,
  className = '',
  circleClassName = '',
  dotClassName = '',
  showOnTouch = false,
  zIndex = 9999,
  elastic = false,
  targets = [],
  images = [],
  imageScale = 0.9,
  imageAnimationDuration = 0.6,
  imageClassName = '',
  targetPadding = 6,
  mixBlendMode,
  children,
}) => {
  const effectiveCircleColor = circleColor || (theme === 'light' ? 'rgba(15, 23, 42, 0.45)' : 'rgba(244, 244, 245, 0.5)');
  const effectiveDotColor = dotColor || (theme === 'light' ? '#b45309' : '#e5a93c');
  const morphBorderColor = theme === 'light' ? '#b45309' : '#e5a93c';
  const morphBgColor = theme === 'light' ? 'rgba(180, 83, 9, 0.08)' : 'rgba(229, 169, 60, 0.08)';
  const morphShadow = theme === 'light' ? '0 0 16px rgba(180, 83, 9, 0.25)' : '0 0 20px rgba(229, 169, 60, 0.3), inset 0 0 10px rgba(229, 169, 60, 0.08)';

  const pointerBorderColor = theme === 'light' ? '#b45309' : '#e5a93c';
  const pointerBgColor = theme === 'light' ? 'rgba(180, 83, 9, 0.1)' : 'rgba(229, 169, 60, 0.14)';
  const pointerShadow = theme === 'light' ? '0 0 14px rgba(180, 83, 9, 0.25)' : '0 0 16px rgba(229, 169, 60, 0.35)';

  const [isVisible, setIsVisible] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [isHoveringPointer, setIsHoveringPointer] = useState(false);
  const [activeEl, setActiveEl] = useState<HTMLElement | null>(null);
  const [activeTargetIdx, setActiveTargetIdx] = useState<number | null>(null);

  const rawMouseX = useMotionValue(typeof window !== 'undefined' ? window.innerWidth / 2 : 0);
  const rawMouseY = useMotionValue(typeof window !== 'undefined' ? window.innerHeight / 2 : 0);

  const dotX = useSpring(rawMouseX, { stiffness: dotStiffness, damping: dotDamping, mass: 0.1 });
  const dotY = useSpring(rawMouseY, { stiffness: dotStiffness, damping: dotDamping, mass: 0.1 });

  const ringTargetX = useMotionValue(typeof window !== 'undefined' ? window.innerWidth / 2 : 0);
  const ringTargetY = useMotionValue(typeof window !== 'undefined' ? window.innerHeight / 2 : 0);
  const ringTargetW = useMotionValue(circleSize);
  const ringTargetH = useMotionValue(circleSize);
  const ringTargetRadius = useMotionValue(circleSize / 2);

  const posSpring = { stiffness: circleStiffness, damping: circleDamping, mass: 0.1 };
  const sizeSpring = {
    stiffness: Math.max(circleStiffness, 640),
    damping: Math.max(circleDamping, 30),
    mass: 0.08,
  };
  const smoothX = useSpring(ringTargetX, posSpring);
  const smoothY = useSpring(ringTargetY, posSpring);
  const smoothW = useSpring(ringTargetW, sizeSpring);
  const smoothH = useSpring(ringTargetH, sizeSpring);
  const smoothRadius = useSpring(ringTargetRadius, sizeSpring);

  const ringTranslateX = useTransform([smoothX, smoothW], ([cx, w]: number[]) => cx - w / 2);
  const ringTranslateY = useTransform([smoothY, smoothH], ([cy, h]: number[]) => cy - h / 2);
  const dotTranslateX = useTransform(dotX, (x) => x - dotSize / 2);
  const dotTranslateY = useTransform(dotY, (y) => y - dotSize / 2);

  const velX = useVelocity(rawMouseX);
  const velY = useVelocity(rawMouseY);
  const scaleX = useTransform(velX, [-1200, 0, 1200], [0.85, 1, 1.15]);
  const scaleY = useTransform(velY, [-1200, 0, 1200], [0.85, 1, 1.15]);

  // Retained for scroll/resize bounds recalculation
  const currentElRef = useRef<HTMLElement | null>(null);
  const leaveTimerRef = useRef<number>(0);
  const isVisibleRef = useRef(false);
  const isTouchDeviceRef = useRef(false);
  const targetsRef = useRef(targets);
  targetsRef.current = targets;

  // Cached to avoid per-mousemove getComputedStyle layout thrashing
  const borderCacheRef = useRef(new WeakMap<HTMLElement, boolean>());

  // Skip framing elements without an explicit border (Tailwind preflight sets 0px width)
  const hasBorder = useCallback((el: HTMLElement): boolean => {
    if (!el || typeof window === 'undefined') return false;

    if (borderCacheRef.current.has(el)) {
      return borderCacheRef.current.get(el)!;
    }

    try {
      const style = window.getComputedStyle(el);
      const topW = parseFloat(style.borderTopWidth) || 0;
      const rightW = parseFloat(style.borderRightWidth) || 0;
      const bottomW = parseFloat(style.borderBottomWidth) || 0;
      const leftW = parseFloat(style.borderLeftWidth) || 0;

      const topS = style.borderTopStyle;
      const rightS = style.borderRightStyle;
      const bottomS = style.borderBottomStyle;
      const leftS = style.borderLeftStyle;

      const isVisibleStyle = (w: number, s: string) => w > 0 && s !== 'none' && s !== 'hidden';

      const isTransparent = (color: string) => {
        if (!color || color === 'transparent') return true;
        const match = color.match(/rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*([\d.]+)\s*\)/);
        if (match && parseFloat(match[1]) <= 0.01) return true;
        return false;
      };

      const hasVisible = (
        (isVisibleStyle(topW, topS) && !isTransparent(style.borderTopColor)) ||
        (isVisibleStyle(rightW, rightS) && !isTransparent(style.borderRightColor)) ||
        (isVisibleStyle(bottomW, bottomS) && !isTransparent(style.borderBottomColor)) ||
        (isVisibleStyle(leftW, leftS) && !isTransparent(style.borderLeftColor))
      );

      borderCacheRef.current.set(el, hasVisible);
      return hasVisible;
    } catch {
      borderCacheRef.current.set(el, false);
      return false;
    }
  }, []);

  const getInteractiveTarget = useCallback((target: HTMLElement | null): HTMLElement | null => {
    if (!target) return null;

    // Frame the enclosing card when hovering nested controls
    const enclosingCard = target.closest<HTMLElement>('[data-cursor-card]');
    if (enclosingCard) {
      return enclosingCard;
    }

    if (target.closest('[data-cursor-ignore]')) {
      return null;
    }

    return target.closest<HTMLElement>(
      'a, button, input, textarea, select, [role="button"], .draggable-badge, .theme-toggle-btn, .timeline-node, [data-cursor-target]'
    );
  }, []);

  const updateRingToElement = useCallback((el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    if (rect.width > 600 || rect.height > 600) {
      ringTargetW.set(circleSize);
      ringTargetH.set(circleSize);
      ringTargetRadius.set(circleSize / 2);
      ringTargetX.set(rawMouseX.get());
      ringTargetY.set(rawMouseY.get());
      return;
    }

    const pad = targetPadding;
    const w = rect.width + pad * 2;
    const h = rect.height + pad * 2;
    const computedRadius = parseFloat(window.getComputedStyle(el).borderRadius) || 0;
    const isSquare = Math.abs(rect.width - rect.height) < 4;
    const isCircle = isSquare && computedRadius >= rect.width / 2 - 2;

    const targetRadius = isCircle ? w / 2 : Math.min(computedRadius + pad, h / 2);

    ringTargetW.set(w);
    ringTargetH.set(h);
    ringTargetRadius.set(targetRadius);
    ringTargetX.set(rect.left + rect.width / 2);
    ringTargetY.set(rect.top + rect.height / 2);
  }, [circleSize, targetPadding, rawMouseX, ringTargetW, ringTargetH, ringTargetRadius, ringTargetX, ringTargetY]);

  const resetRingToMouse = useCallback(() => {
    ringTargetW.set(circleSize);
    ringTargetH.set(circleSize);
    ringTargetRadius.set(circleSize / 2);
    ringTargetX.set(rawMouseX.get());
    ringTargetY.set(rawMouseY.get());
  }, [circleSize, rawMouseX, rawMouseY, ringTargetW, ringTargetH, ringTargetRadius, ringTargetX, ringTargetY]);

  const clearActiveTarget = useCallback(() => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = 0;
    }
    currentElRef.current = null;
    setActiveEl(null);
    setActiveTargetIdx(null);
    resetRingToMouse();
  }, [resetRingToMouse]);

  useEffect(() => {
    const checkIsTouch = () => {
      return (
        typeof window !== 'undefined' &&
        (window.innerWidth < 768 ||
          (window.matchMedia &&
            (window.matchMedia('(pointer: coarse)').matches ||
              window.matchMedia('(hover: none)').matches)))
      );
    };

    const isPureTouch = checkIsTouch();
    isTouchDeviceRef.current = isPureTouch;
    setIsTouchDevice(isPureTouch);

    if (isPureTouch && !showOnTouch) return;

    const findCandidateForTarget = (target: HTMLElement | null): { candidate: HTMLElement | null; matchedTargetIdx: number | null } => {
      if (!target) return { candidate: null, matchedTargetIdx: null };
      const currentTargets = targetsRef.current;
      if (currentTargets && currentTargets.length > 0) {
        for (let i = 0; i < currentTargets.length; i++) {
          const match = target.closest(currentTargets[i]) as HTMLElement | null;
          if (match) {
            return { candidate: match, matchedTargetIdx: i };
          }
        }
      }
      return { candidate: getInteractiveTarget(target), matchedTargetIdx: null };
    };

    const handleResize = () => {
      const touch = checkIsTouch();
      isTouchDeviceRef.current = touch;
      setIsTouchDevice(touch);
      handleScrollOrResize();
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (isTouchDeviceRef.current) {
        if (checkIsTouch()) return;
        isTouchDeviceRef.current = false;
        setIsTouchDevice(false);
      }
      rawMouseX.set(e.clientX);
      rawMouseY.set(e.clientY);
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        setIsVisible(true);
      }

      const target = e.target as HTMLElement | null;
      if (!target) {
        clearActiveTarget();
        setIsHoveringPointer(false);
        return;
      }

      let isPointer = false;
      try {
        if (
          target.closest('a, button, input[type="button"], input[type="submit"], [role="button"], select, summary, label, .cursor-pointer, [style*="cursor: pointer"], [style*="cursor:pointer"]') ||
          window.getComputedStyle(target).cursor === 'pointer'
        ) {
          isPointer = true;
        }
      } catch {}
      setIsHoveringPointer(isPointer);

      const { candidate, matchedTargetIdx } = findCandidateForTarget(target);
      const candidateRect = candidate ? candidate.getBoundingClientRect() : null;
      const isMorphValid =
        Boolean(candidate && candidateRect) &&
        candidateRect!.width > 0 &&
        candidateRect!.height > 0 &&
        candidateRect!.width <= 600 &&
        candidateRect!.height <= 600 &&
        hasBorder(candidate!);

      if (isMorphValid && candidate) {
        if (leaveTimerRef.current) {
          clearTimeout(leaveTimerRef.current);
          leaveTimerRef.current = 0;
        }
        if (candidate !== currentElRef.current) {
          currentElRef.current = candidate;
          setActiveEl(candidate);
          setActiveTargetIdx(matchedTargetIdx);
          updateRingToElement(candidate);
        }
      } else {
        if (currentElRef.current) {
          const prevRect = currentElRef.current.getBoundingClientRect();
          const nearPrev =
            e.clientX >= prevRect.left - 36 &&
            e.clientX <= prevRect.right + 36 &&
            e.clientY >= prevRect.top - 36 &&
            e.clientY <= prevRect.bottom + 36;

          if (nearPrev) {
            if (!leaveTimerRef.current) {
              leaveTimerRef.current = window.setTimeout(() => {
                leaveTimerRef.current = 0;
                clearActiveTarget();
              }, 55);
            }
          } else {
            clearActiveTarget();
          }
        } else {
          resetRingToMouse();
        }
      }
    };

    const handleMouseDown = () => setIsClicked(true);
    const handleMouseUp = () => setIsClicked(false);
    const handleMouseEnter = () => {
      isVisibleRef.current = true;
      setIsVisible(true);
    };
    const handleMouseLeave = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
      setIsHoveringPointer(false);
      clearActiveTarget();
    };

    let scrollRafId = 0;
    const handleScrollOrResize = () => {
      if (scrollRafId) return;
      scrollRafId = requestAnimationFrame(() => {
        scrollRafId = 0;
        const active = currentElRef.current;
        if (!active) return;

        if (!active.isConnected) {
          clearActiveTarget();
          return;
        }

        const underPointer = document.elementFromPoint(rawMouseX.get(), rawMouseY.get()) as HTMLElement | null;
        if (!underPointer) {
          clearActiveTarget();
          return;
        }

        const { candidate, matchedTargetIdx } = findCandidateForTarget(underPointer);
        const candidateRect = candidate ? candidate.getBoundingClientRect() : null;
        const isMorphValid =
          Boolean(candidate && candidateRect) &&
          candidateRect!.width > 0 &&
          candidateRect!.height > 0 &&
          candidateRect!.width <= 600 &&
          candidateRect!.height <= 600 &&
          hasBorder(candidate!);

        if (isMorphValid && candidate) {
          if (candidate !== active) {
            currentElRef.current = candidate;
            setActiveEl(candidate);
            setActiveTargetIdx(matchedTargetIdx);
          }
          updateRingToElement(candidate);
        } else {
          clearActiveTarget();
        }
      });
    };

    const handleTouchStart = () => {
      isTouchDeviceRef.current = true;
      isVisibleRef.current = false;
      setIsTouchDevice(true);
      setIsVisible(false);
      clearActiveTarget();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleMouseLeave();
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('blur', handleMouseLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('scroll', handleScrollOrResize, { passive: true, capture: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      if (scrollRafId) cancelAnimationFrame(scrollRafId);
      if (leaveTimerRef.current) {
        clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = 0;
      }
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('blur', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [showOnTouch, rawMouseX, rawMouseY, updateRingToElement, resetRingToMouse, clearActiveTarget, getInteractiveTarget, hasBorder]);

  // Keep cursor ring bounds aligned while active targets animate (e.g. hover scale/lift) or scroll
  useEffect(() => {
    if (!activeEl) return;

    let rafId = 0;
    let lastL = NaN;
    let lastT = NaN;
    let lastW = NaN;
    let lastH = NaN;

    const syncBounds = () => {
      const rect = activeEl.getBoundingClientRect();
      if (
        !activeEl.isConnected ||
        rect.width <= 0 ||
        rect.height <= 0 ||
        rect.width > 600 ||
        rect.height > 600
      ) {
        clearActiveTarget();
        return;
      }
      if (
        Number.isNaN(lastL) ||
        Math.abs(rect.left - lastL) > 0.1 ||
        Math.abs(rect.top - lastT) > 0.1 ||
        Math.abs(rect.width - lastW) > 0.1 ||
        Math.abs(rect.height - lastH) > 0.1
      ) {
        lastL = rect.left;
        lastT = rect.top;
        lastW = rect.width;
        lastH = rect.height;
        updateRingToElement(activeEl);
      }
      rafId = requestAnimationFrame(syncBounds);
    };

    rafId = requestAnimationFrame(syncBounds);
    return () => cancelAnimationFrame(rafId);
  }, [activeEl, updateRingToElement, clearActiveTarget]);

  if (isTouchDevice && !showOnTouch) {
    return null;
  }

  const isMorphed = Boolean(activeEl);
  const isPointerActive = isHoveringPointer && !isMorphed;

  return (
    <div
      className={`pointer-events-none fixed inset-0 overflow-hidden ${className}`}
      style={{ zIndex }}
      aria-hidden="true"
    >
      <motion.div
        className={`absolute flex items-center justify-center ${circleClassName}`}
        animate={{
          scale: isMorphed
            ? 1
            : isPointerActive
            ? isClicked
              ? 0.95
              : 1.38
            : isClicked
            ? 0.82
            : 1,
          borderColor: isMorphed
            ? morphBorderColor
            : isPointerActive
            ? pointerBorderColor
            : effectiveCircleColor,
          backgroundColor: isMorphed
            ? morphBgColor
            : isPointerActive
            ? pointerBgColor
            : 'transparent',
          boxShadow: isMorphed
            ? morphShadow
            : isPointerActive
            ? pointerShadow
            : '0 0 0px transparent',
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        style={{
          width: smoothW,
          height: smoothH,
          borderRadius: smoothRadius,
          left: 0,
          top: 0,
          x: ringTranslateX,
          y: ringTranslateY,
          borderWidth: `${circleBorderWidth}px`,
          borderStyle: 'solid',
          opacity: isVisible ? 1 : 0,
          scaleX: elastic && !isMorphed ? scaleX : 1,
          scaleY: elastic && !isMorphed ? scaleY : 1,
          mixBlendMode,
          willChange: 'transform, width, height, border-radius',
        }}
      >
        {children}
      </motion.div>

      <motion.div
        className={`absolute rounded-full pointer-events-none ${dotClassName}`}
        animate={{
          opacity: isVisible && !isMorphed ? 1 : 0,
          scale: isMorphed
            ? 0
            : isPointerActive
            ? isClicked
              ? 1.6
              : 1.35
            : isClicked
            ? 1.5
            : 1,
        }}
        transition={{ duration: 0.12 }}
        style={{
          width: dotSize,
          height: dotSize,
          left: 0,
          top: 0,
          x: dotTranslateX,
          y: dotTranslateY,
          backgroundColor: effectiveDotColor,
          mixBlendMode,
          boxShadow: `0 0 10px ${effectiveDotColor}`,
          willChange: 'transform, opacity',
        }}
      />

      {targets.map((selector, idx) => {
        const isHovered = activeTargetIdx === idx;
        const imageUrl = images[idx];
        if (!isHovered || !imageUrl || !activeEl) return null;

        const rect = activeEl.getBoundingClientRect();
        const radius = parseFloat(window.getComputedStyle(activeEl).borderRadius) || 0;
        const isCircle = Math.abs(rect.width - rect.height) < 4 && radius >= rect.width / 2 - 2;
        const padWidth = rect.width + 2 * targetPadding;
        const cornerR = isCircle ? padWidth / 2 : radius + targetPadding;
        const innerR = isCircle ? (rect.width / 2) * imageScale : radius * imageScale;

        return (
          <AnimatePresence key={`${selector}-${idx}`}>
            {isHovered && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: imageScale, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: imageAnimationDuration, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  position: 'fixed',
                  left: rect.left + rect.width / 2,
                  top: rect.top + rect.height / 2,
                  width: rect.width,
                  height: rect.height,
                  x: '-50%',
                  y: '-50%',
                  pointerEvents: 'none',
                  willChange: 'transform, opacity',
                  borderRadius: `${cornerR}px`,
                }}
              >
                <div
                  className={`w-full h-full bg-center bg-cover ${imageClassName}`}
                  style={{
                    backgroundImage: `url(${imageUrl})`,
                    borderRadius: `${innerR}px`,
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        );
      })}
    </div>
  );
};

export default CustomCursor;
