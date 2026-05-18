'use client';

import { useExperimentStore } from '@/lib/experiment-store';
import { WizardStepper } from './wizard-stepper';
import { StepDataUpload } from './steps/step-data-upload';
import { StepMissingData } from './steps/step-missing-data';
import { StepDimensionality } from './steps/step-dimensionality';
import { StepCircuitDesign } from './steps/step-circuit-design';
import { StepTraining } from './steps/step-training';
import { StepResults } from './steps/step-results';
import { Atom, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function WizardApp() {
  const currentStep = useExperimentStore((s) => s?.currentStep ?? 1);

  const steps = [
    { id: 1, label: 'Veri Yükleme', component: <StepDataUpload /> },
    { id: 2, label: 'Eksik Veri', component: <StepMissingData /> },
    { id: 3, label: 'Boyut İndirgeme', component: <StepDimensionality /> },
    { id: 4, label: 'Kuantum Devre', component: <StepCircuitDesign /> },
    { id: 5, label: 'Model Eğitimi', component: <StepTraining /> },
    { id: 6, label: 'Sonuçlar', component: <StepResults /> },
  ];

  const activeStep = steps?.find?.((s: any) => s?.id === currentStep) ?? steps?.[0];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto max-w-[1200px] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center">
                <Atom className="h-5 w-5 text-white" />
              </div>
              <div className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-cyan-400 animate-pulse" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight">
                QuBit Architect <span className="text-primary">V2.0</span>
              </h1>
              <p className="text-xs text-muted-foreground">Kuantum Makine Öğrenimi Platformu</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
              <Zap className="h-3 w-3" />
              <span>Simülatör Modu</span>
            </div>
          </div>
        </div>
      </header>

      {/* Stepper */}
      <div className="mx-auto max-w-[1200px] px-4 pt-6">
        <WizardStepper steps={steps} currentStep={currentStep} />
      </div>

      {/* Content */}
      <main className="mx-auto max-w-[1200px] px-4 py-6 pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
          >
            {activeStep?.component}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
