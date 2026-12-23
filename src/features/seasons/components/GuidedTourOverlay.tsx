import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSeasonsStore } from '../store/useSeasonsStore';
import { GUIDED_TOUR_STEPS } from '../data/guidedTour';
import { Button } from '@/components/ui/Button';

export function GuidedTourOverlay() {
  const isTourActive = useSeasonsStore((s) => s.isTourActive);
  const tourStepIndex = useSeasonsStore((s) => s.tourStepIndex);
  const learningMode = useSeasonsStore((s) => s.learningMode);
  const nextTourStep = useSeasonsStore((s) => s.nextTourStep);
  const prevTourStep = useSeasonsStore((s) => s.prevTourStep);
  const endTour = useSeasonsStore((s) => s.endTour);

  const step = GUIDED_TOUR_STEPS[tourStepIndex];
  const isFirst = tourStepIndex === 0;
  const isLast = tourStepIndex === GUIDED_TOUR_STEPS.length - 1;

  return (
    <AnimatePresence>
      {isTourActive && step && (
        <motion.aside
          key={step.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.22 }}
          role="dialog"
          aria-label={`Guided tour step ${step.stepNumber} of ${GUIDED_TOUR_STEPS.length}: ${step.title}`}
          className="absolute bottom-[98px] lg:bottom-3 left-3 right-3 sm:right-auto sm:w-[390px] z-30 rounded-xl border border-[#55B9F5]/45 bg-[#0B1220]/94 backdrop-blur-md p-4 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#A3D9FF]">
                Step {step.stepNumber} of {GUIDED_TOUR_STEPS.length} · Guided Tour
              </div>
              <h3 className="text-sm font-semibold text-[#F4F7FC] mt-0.5">{step.title}</h3>
            </div>
            <button
              type="button"
              onClick={() => endTour(false)}
              aria-label="Exit guided tour"
              className="p-1 rounded-md text-[#6F7F96] hover:text-[#F4F7FC] hover:bg-[#111C2D] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Step progress bar */}
          <div className="h-1 w-full rounded-full bg-[#111C2D] overflow-hidden mb-3">
            <div
              className="h-full bg-[#55B9F5] transition-all duration-300"
              style={{
                width: `${((tourStepIndex + 1) / GUIDED_TOUR_STEPS.length) * 100}%`,
              }}
            />
          </div>

          <p className="text-xs text-[#F4F7FC]/90 leading-relaxed">
            {learningMode === 'beginner' ? step.bodyBeginner : step.bodyDeep}
          </p>
          <p className="text-[11px] text-[#FFD992]/90 mt-2 leading-snug">{step.actionHint}</p>

          <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-[#A3D9FF]/12">
            <Button
              variant="ghost"
              size="sm"
              disabled={isFirst}
              onClick={prevTourStep}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </Button>

            <Button variant="primary" size="sm" onClick={nextTourStep}>
              {isLast ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Finish Tour
                </>
              ) : (
                <>
                  Next Step
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </Button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
