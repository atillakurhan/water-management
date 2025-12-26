import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import CrisisAnalysis from './pages/CrisisAnalysis';
import ADSASolutions from './pages/ADSASolutions';
import FutureRoadmap from './pages/FutureRoadmap';
import SavingsCalculator from './pages/SavingsCalculator';
import SimulationTool from './pages/SimulationTool';
import CitizenPanel from './pages/CitizenPanel';
import IndustryPanel from './pages/IndustryPanel';

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/kriz-analizi" element={<CrisisAnalysis />} />
            <Route path="/adsa-cozumleri" element={<ADSASolutions />} />
            <Route path="/yol-haritasi" element={<FutureRoadmap />} />
            <Route path="/tasarruf" element={<SavingsCalculator />} />
            <Route path="/simulasyon" element={<SimulationTool />} />
            <Route path="/vatandas" element={<CitizenPanel />} />
            <Route path="/endustri" element={<IndustryPanel />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;

