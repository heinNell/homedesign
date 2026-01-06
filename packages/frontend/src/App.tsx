import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Layout } from '@/components/layout/Layout';
import { Toaster } from '@/components/ui/Toaster';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DesignEditorPage } from '@/pages/design/DesignEditorPage';
import { GardenPlannerPage } from '@/pages/garden/GardenPlannerPage';
import { LandPlannerPage } from '@/pages/land/LandPlannerPage';
import { LandingPage } from '@/pages/LandingPage';
import { ProjectDetailPage } from '@/pages/projects/ProjectDetailPage';
import { ProjectsPage } from '@/pages/projects/ProjectsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { TemplatesPage } from '@/pages/TemplatesPage';
import { Navigate, Route, Routes } from 'react-router-dom';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Protected routes with layout */}
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          
          {/* Protected routes without layout (full-screen editors) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/design/:designId" element={<DesignEditorPage />} />
            <Route path="/land/:landPlanId" element={<LandPlannerPage />} />
            <Route path="/garden/:gardenPlanId" element={<GardenPlannerPage />} />
          </Route>
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  );
}
