import React, { useEffect, useState, useRef } from 'react';
import { useTour } from '../contexts/TourContext';
import { X, ChevronRight, ChevronLeft, Check } from './Icons';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getNextTourInSequence } from '../constants/tourSteps';

export const ProductTour: React.FC = () => {
  const { isActive, currentStepIndex, steps, nextStep, prevStep, endTour, startTour } = useTour();
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const observerRef = useRef<ResizeObserver | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const nextTour = getNextTourInSequence(location.pathname);

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!isActive || steps.length === 0) {
      setTargetRect(null);
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
      return;
    }

    const currentStep = steps[currentStepIndex];
    
    // Find the element
    const updateRect = () => {
      const element = document.querySelector(currentStep.target);
      if (element) {
        const rect = element.getBoundingClientRect();
        setTargetRect(rect);
        // Scroll into view if out of viewport
        if (rect.top < 0 || rect.bottom > window.innerHeight) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        
        // Attach resize observer if not already attached to this element
        if (!observerRef.current) {
           observerRef.current = new ResizeObserver(() => {
              const rect = element.getBoundingClientRect();
              setTargetRect(rect);
           });
           observerRef.current.observe(element);
        }
      } else {
        setTargetRect(null);
      }
    };

    updateRect();
    
    // Attempt tracking a bit due to page loads or transitions
    const interval = setInterval(updateRect, 500);

    return () => {
      clearInterval(interval);
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    };
  }, [isActive, currentStepIndex, steps, windowSize]);

  if (!isActive || steps.length === 0) return null;

  const currentStep = steps[currentStepIndex];
  const isLast = currentStepIndex === steps.length - 1;
  const isFirst = currentStepIndex === 0;

    let tooltipStyle: React.CSSProperties = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
    const PADDING = 12;
    const TOOLTIP_WIDTH = 440;
    const TOOLTIP_HEIGHT = 200; // Expected approximate max height

    if (targetRect) {
      const placement = currentStep.placement || 'bottom';
      
      let top = 0;
      let left = 0;
      let transform = '';

      switch (placement) {
        case 'bottom':
          top = targetRect.bottom + PADDING;
          left = targetRect.left + targetRect.width / 2 - TOOLTIP_WIDTH / 2;
          break;
        case 'top':
          top = targetRect.top - PADDING - TOOLTIP_HEIGHT; // approximate height
          left = targetRect.left + targetRect.width / 2 - TOOLTIP_WIDTH / 2;
          break;
        case 'right':
          top = targetRect.top + targetRect.height / 2 - TOOLTIP_HEIGHT / 2;
          left = targetRect.right + PADDING;
          break;
        case 'left':
          top = targetRect.top + targetRect.height / 2 - TOOLTIP_HEIGHT / 2;
          left = targetRect.left - PADDING - TOOLTIP_WIDTH;
          break;
      }

      // Clamp to screen bounds
      const screenWidth = window.innerWidth;
      const screenHeight = window.innerHeight;

      // Add safety padding of 16px from edges
      const SAFE_PADDING = 16;
      
      if (left < SAFE_PADDING) {
        left = SAFE_PADDING;
      } else if (left + TOOLTIP_WIDTH > screenWidth - SAFE_PADDING) {
        left = screenWidth - TOOLTIP_WIDTH - SAFE_PADDING;
      }

      if (top < SAFE_PADDING) {
        top = SAFE_PADDING;
      } else if (top + TOOLTIP_HEIGHT > screenHeight - SAFE_PADDING) {
        top = screenHeight - TOOLTIP_HEIGHT - SAFE_PADDING;
      }
      
      tooltipStyle = { top, left };
    }

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
      {/* Dimmed Overlay (Click Capture) */}
      <div className="absolute inset-0 transition-opacity duration-300 pointer-events-auto" onClick={endTour} />

      {/* Spotlight that creates a hole using box-shadow */}
      {targetRect && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, x: targetRect.left - 4, y: targetRect.top - 4, width: targetRect.width + 8, height: targetRect.height + 8 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          style={{
            position: 'absolute',
            borderRadius: '8px',
            boxShadow: '0 0 0 2px rgba(113, 124, 38, 1), 0 0 25px 5px rgba(113, 124, 38, 0.4), 0 0 0 9999px rgba(0,0,0,0.85)', // Outer ring first, then glow, then dimmer overlay underneath
            border: 'none', 
            pointerEvents: 'none'
          }}
        />
      )}

      {/* Tooltip Content */}
      <AnimatePresence mode="wait">
         <motion.div
            key={currentStepIndex}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="absolute bg-white dark:bg-[#262626] border border-gray-200 dark:border-[#404040] shadow-2xl rounded-xl w-[440px] pointer-events-auto flex flex-col"
            style={tooltipStyle}
         >
            {/* Header */}
            <div className="flex justify-between items-center px-5 py-4 border-b border-gray-100 dark:border-[#3A3A3A]">
              <h3 className="text-sm font-bold text-[#161616] dark:text-white flex items-center gap-2">
                 <div className="w-6 h-6 rounded-md bg-brand-light dark:bg-brand-medium/20 text-brand-medium flex items-center justify-center text-[10px]">
                    {currentStepIndex + 1}
                 </div>
                 {currentStep.title}
              </h3>
              <button 
                onClick={endTour}
                className="text-gray-400 hover:text-[#161616] dark:hover:text-white transition-colors p-1"
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-4 text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
              {currentStep.content}
            </div>

            {/* Footer Controls */}
            <div className="px-5 py-4 bg-gray-50 dark:bg-[#1E1E1E] rounded-b-xl border-t border-gray-100 dark:border-[#3A3A3A] flex items-center justify-between gap-4">
              <span className="text-xs font-bold text-gray-400 whitespace-nowrap shrink-0">
                {currentStepIndex + 1} / {steps.length}
              </span>
              <div className="flex items-center gap-2">
                {!isFirst && (
                  <button 
                    onClick={prevStep}
                    className="p-1.5 text-gray-500 hover:text-[#161616] dark:hover:text-white hover:bg-gray-200 dark:hover:bg-[#333] rounded-md transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>
                )}
                {isLast ? (
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={endTour}
                      className="px-3 py-1.5 text-gray-500 dark:text-gray-400 hover:text-brand-dark dark:hover:text-white transition-colors text-xs font-bold"
                    >
                      Skip
                    </button>
                    {nextTour ? (
                      <button 
                        onClick={() => {
                          if (currentStep.clickTargetOnNext) {
                            const el = document.querySelector(currentStep.target) as HTMLElement;
                            if (el) el.click();
                          }
                          endTour();
                          setTimeout(() => {
                            navigate(nextTour!.path);
                            // Give time for navigation and render before starting next tour (pages have 1200ms load sim)
                            setTimeout(() => startTour(nextTour!.steps), 1500);
                          }, 100);
                        }}
                        className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-brand-medium hover:bg-brand-dark text-white rounded-md text-xs font-bold transition-all shadow-sm whitespace-nowrap"
                      >
                        Continue: {nextTour.title} <ChevronRight size={14} />
                      </button>
                    ) : (
                      <button 
                        onClick={() => {
                          if (currentStep.clickTargetOnNext) {
                            const el = document.querySelector(currentStep.target) as HTMLElement;
                            if (el) el.click();
                          }
                          endTour();
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-medium hover:bg-brand-dark text-white rounded-md text-xs font-bold transition-all shadow-sm whitespace-nowrap"
                      >
                        <Check size={14} /> Finish
                      </button>
                    )}
                  </div>
                ) : (
                  <button 
                    onClick={() => {
                      if (currentStep.clickTargetOnNext) {
                        const el = document.querySelector(currentStep.target) as HTMLElement;
                        if (el) el.click();
                      }
                      nextStep();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#161616] dark:bg-white text-white dark:text-[#161616] hover:bg-black dark:hover:bg-gray-200 rounded-md text-xs font-bold transition-all shadow-sm"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                )}
              </div>
            </div>
         </motion.div>
      </AnimatePresence>
    </div>
  );
};
