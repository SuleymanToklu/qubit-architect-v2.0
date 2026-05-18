'use client';

import { useExperimentStore } from '@/lib/experiment-store';
import { Check, Upload, SearchX, Shrink, CircuitBoard, Brain, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEP_ICONS = [
  Upload, SearchX, Shrink, CircuitBoard, Brain, BarChart3,
];

interface WizardStepperProps {
  steps: { id: number; label: string }[];
  currentStep: number;
}

export function WizardStepper({ steps, currentStep }: WizardStepperProps) {
  const setStep = useExperimentStore((s) => s?.setStep);
  const experimentId = useExperimentStore((s) => s?.experimentId);

  return (
    <div className="flex items-center justify-between gap-1">
      {steps?.map?.((step: any, index: number) => {
        const StepIcon = STEP_ICONS?.[index] ?? Upload;
        const isActive = step?.id === currentStep;
        const isCompleted = step?.id < currentStep;
        const isClickable = !!experimentId && step?.id <= currentStep;

        return (
          <div key={step?.id ?? index} className="flex items-center flex-1 last:flex-none">
            <button
              onClick={() => isClickable && setStep?.(step?.id)}
              disabled={!isClickable}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-sm font-medium whitespace-nowrap',
                isActive && 'bg-primary/10 text-primary ring-1 ring-primary/20',
                isCompleted && 'text-primary/80 hover:bg-primary/5 cursor-pointer',
                !isActive && !isCompleted && 'text-muted-foreground/50',
                isClickable && !isActive && 'cursor-pointer hover:bg-muted',
              )}
            >
              <div className={cn(
                'h-7 w-7 rounded-full flex items-center justify-center flex-shrink-0 transition-all',
                isActive && 'bg-primary text-primary-foreground',
                isCompleted && 'bg-primary/20 text-primary',
                !isActive && !isCompleted && 'bg-muted text-muted-foreground/50',
              )}>
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <StepIcon className="h-3.5 w-3.5" />
                )}
              </div>
              <span className="hidden lg:inline">{step?.label ?? ''}</span>
            </button>
            {index < (steps?.length ?? 0) - 1 && (
              <div className={cn(
                'flex-1 h-px mx-2',
                isCompleted ? 'bg-primary/30' : 'bg-border',
              )} />
            )}
          </div>
        );
      }) ?? []}
    </div>
  );
}
