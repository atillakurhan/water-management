import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout';
import LoadingState from './components/LoadingState';
import Dashboard from './pages/Dashboard';

const CrisisAnalysis = lazy(() => import('./pages/CrisisAnalysis'));
const ADSASolutions = lazy(() => import('./pages/ADSASolutions'));
const FutureRoadmap = lazy(() => import('./pages/FutureRoadmap'));
const SavingsCalculator = lazy(() => import('./pages/SavingsCalculator'));
const SimulationTool = lazy(() => import('./pages/SimulationTool'));
const CitizenPanel = lazy(() => import('./pages/CitizenPanel'));
const IndustryPanel = lazy(() => import('./pages/IndustryPanel'));

function NotFound() {
  return (
    <div className="container mx-auto px-4 py-24 text-center">
      <h2 className="mb-4 text-2xl font-bold text-blue-900 dark:text-blue-100">Sayfa bulunamadı</h2>
      <Link to="/" className="text-blue-600 underline dark:text-blue-400">Panele dön</Link>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Layout>
          <Suspense fallback={<LoadingState />}>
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
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
