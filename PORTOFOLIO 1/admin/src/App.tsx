import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout';
import DashboardOverview from '@/pages/DashboardOverview';
import ProfileManager from '@/pages/ProfileManager';
import ProjectsManager from '@/pages/ProjectsManager';
import SkillsManager from '@/pages/SkillsManager';
import EducationManager from '@/pages/EducationManager';
import MessagesViewer from '@/pages/MessagesViewer';
import Settings from '@/pages/Settings';
import Login from '@/pages/Login';
import { Toaster } from 'sonner';

function App() {
  return (
    <BrowserRouter basename="/admin">
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Protected Routes Wrapper */}
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardOverview />} />
          <Route path="/profile" element={<ProfileManager />} />
          <Route path="/projects" element={<ProjectsManager />} />
          <Route path="/skills" element={<SkillsManager />} />
          <Route path="/education" element={<EducationManager />} />
          <Route path="/messages" element={<MessagesViewer />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster richColors position="top-right" />
    </BrowserRouter>
  );
}

export default App;
