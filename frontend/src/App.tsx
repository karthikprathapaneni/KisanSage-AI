import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { MainLayout } from './components/layout/MainLayout';

import { DashboardPage } from './pages/DashboardPage';
import { CropDoctorPage } from './pages/CropDoctorPage';
import { RiskIntelligencePage } from './pages/RiskIntelligencePage';
import { WeatherFieldPage } from './pages/WeatherFieldPage';
import { SmartAdvisoryPage } from './pages/SmartAdvisoryPage';
import { VoiceAssistantPage } from './pages/VoiceAssistantPage';
import { MyFarmPage } from './pages/MyFarmPage';
import { CropMonitoringPage } from './pages/CropMonitoringPage';
import { KnowledgeCenterPage } from './pages/KnowledgeCenterPage';
import { ReportsHistoryPage } from './pages/ReportsHistoryPage';
import { ExaminerDashboardPage } from './pages/ExaminerDashboardPage';
import { SettingsPage } from './pages/SettingsPage';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="crop-doctor" element={<CropDoctorPage />} />
            <Route path="risk-intelligence" element={<RiskIntelligencePage />} />
            <Route path="weather" element={<WeatherFieldPage />} />
            <Route path="advisory" element={<SmartAdvisoryPage />} />
            <Route path="assistant" element={<VoiceAssistantPage />} />
            <Route path="my-farm" element={<MyFarmPage />} />
            <Route path="monitoring" element={<CropMonitoringPage />} />
            <Route path="knowledge" element={<KnowledgeCenterPage />} />
            <Route path="reports" element={<ReportsHistoryPage />} />
            <Route path="examiner" element={<ExaminerDashboardPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
};
