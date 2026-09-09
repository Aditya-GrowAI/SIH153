import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { demoScenario } from '../mock-data/demo-scenario';
import type { DemoStep } from '../types';

interface DemoContextType {
  currentStep: number;
  totalSteps: number;
  demoState: DemoStep;
  isPlaying: boolean;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (step: number) => void;
  togglePlay: () => void;
}

const DemoContext = createContext<DemoContextType | undefined>(undefined);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);

  const totalSteps = demoScenario.length;
  const demoState = demoScenario.find(s => s.step === currentStep) || demoScenario[0];

  useEffect(() => {
    let interval: number;
    if (isPlaying) {
      interval = window.setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= totalSteps) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 5000); // 5 seconds per step
    }
    return () => clearInterval(interval);
  }, [isPlaying, totalSteps]);

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, totalSteps));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));
  const goToStep = (step: number) => setCurrentStep(Math.max(1, Math.min(step, totalSteps)));
  const togglePlay = () => setIsPlaying(prev => !prev);

  return (
    <DemoContext.Provider value={{
      currentStep,
      totalSteps,
      demoState,
      isPlaying,
      nextStep,
      prevStep,
      goToStep,
      togglePlay
    }}>
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (context === undefined) {
    throw new Error('useDemo must be used within a DemoProvider');
  }
  return context;
}
