import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, SkipForward, Info } from 'lucide-react';

function DemoMode({ onDataChange }) {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const demoScenarios = [
    {
      name: 'Normal Senaryo',
      duration: 5000,
      data: {
        avgLevel: 45,
        dailyConsumption: 85000,
        leakageRate: 28,
        flowRate: 1200
      }
    },
    {
      name: 'Kuraklık Senaryosu',
      duration: 6000,
      data: {
        avgLevel: 18,
        dailyConsumption: 95000,
        leakageRate: 32,
        flowRate: 800
      }
    },
    {
      name: 'İyileşme Senaryosu',
      duration: 5000,
      data: {
        avgLevel: 35,
        dailyConsumption: 75000,
        leakageRate: 22,
        flowRate: 1400
      }
    },
    {
      name: 'Hedef Senaryo',
      duration: 5000,
      data: {
        avgLevel: 55,
        dailyConsumption: 70000,
        leakageRate: 18,
        flowRate: 1500
      }
    }
  ];

  useEffect(() => {
    if (isActive && !isPaused) {
      const timer = setTimeout(() => {
        if (currentStep < demoScenarios.length - 1) {
          setCurrentStep(currentStep + 1);
        } else {
          setIsActive(false);
          setCurrentStep(0);
        }
      }, demoScenarios[currentStep].duration);

      // Veriyi güncelle
      if (onDataChange) {
        onDataChange(demoScenarios[currentStep].data);
      }

      return () => clearTimeout(timer);
    }
  }, [isActive, currentStep, isPaused]);

  const startDemo = () => {
    setIsActive(true);
    setIsPaused(false);
    setCurrentStep(0);
  };

  const stopDemo = () => {
    setIsActive(false);
    setCurrentStep(0);
    setIsPaused(false);
  };

  const nextStep = () => {
    if (currentStep < demoScenarios.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  if (!isActive && currentStep === 0) {
    return (
      <div className="fixed top-20 left-4 z-50 bg-white dark:bg-gray-800 rounded-lg shadow-xl border-2 border-blue-500 p-3">
        <div className="flex items-center gap-2 mb-2">
          <Info className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-bold text-gray-800 dark:text-gray-200">Jüri Sunumu</span>
        </div>
        <button
          onClick={startDemo}
          className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all flex items-center justify-center gap-2"
        >
          <Play className="w-4 h-4" />
          <span>Demo Başlat</span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed top-20 left-4 z-50 bg-white dark:bg-gray-800 rounded-lg shadow-xl border-2 border-blue-500 p-3 min-w-[200px]">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
          {demoScenarios[currentStep].name}
        </span>
        <span className="text-xs text-gray-500">
          {currentStep + 1}/{demoScenarios.length}
        </span>
      </div>
      
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mb-2">
        <div
          className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
          style={{
            width: `${((currentStep + 1) / demoScenarios.length) * 100}%`
          }}
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setIsPaused(!isPaused)}
          className="flex-1 bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600 transition flex items-center justify-center gap-1"
        >
          {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
        </button>
        <button
          onClick={nextStep}
          className="flex-1 bg-cyan-500 text-white px-2 py-1 rounded text-xs hover:bg-cyan-600 transition flex items-center justify-center gap-1"
          disabled={currentStep >= demoScenarios.length - 1}
        >
          <SkipForward className="w-3 h-3" />
        </button>
        <button
          onClick={stopDemo}
          className="flex-1 bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition flex items-center justify-center gap-1"
        >
          <Square className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}

export default DemoMode;

