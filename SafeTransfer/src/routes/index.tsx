import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicRoute } from './PublicRoute';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardLayout } from '@/components/DashboardLayout';
import {MyFilesPage} from "@/pages/MyFilesPage.tsx";
import {SharedWithMePage} from "@/pages/SharedWithMePage.tsx";
import {BatchDetailsPage} from "@/pages/BatchDetailsPage.tsx";
import {SharedLinkPage} from "@/pages/SharedLinkPage.tsx";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/files" element={<MyFilesPage />} />
          <Route path="/shared" element={<SharedWithMePage />} />
          <Route path="/batch/:id" element={<BatchDetailsPage />} />
        </Route>
      </Route>

      <Route path="/s/:id" element={<SharedLinkPage />} />

      <Route path="/" element={<Navigate to="/files" replace />} />
      <Route path="*" element={<Navigate to="/files" replace />} />
    </Routes>
  );
}
