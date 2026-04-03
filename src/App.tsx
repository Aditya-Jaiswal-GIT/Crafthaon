import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import Dashboard from './pages/Dashboard';
import StudentsPage from './pages/StudentsPage';
import TeachersPage from './pages/TeachersPage';
import AttendancePage from './pages/AttendancePage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import MainLayout from './components/layout/MainLayout';

// PlanSphere Imports
import PlanSphereDashboardPage from './pages/plansphere/PlanSphereDashboardPage';
import CoursesPage from './pages/plansphere/CoursesPage';
import InstructorsPage from './pages/plansphere/InstructorsPage';
import ClassroomsPage from './pages/plansphere/ClassroomsPage';
import TimetablesListPage from './pages/plansphere/TimetablesListPage';
import TimetableSetupPage from './pages/plansphere/TimetableSetupPage';
import TimetableGeneratedPage from './pages/plansphere/TimetableGeneratedPage';
import PlanSphereSettingsPage from './pages/plansphere/PlanSphereSettingsPage';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Public Landing */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Protected Routes (Main Layout) */}
        <Route path="/dashboard" element={
          <MainLayout>
            <Dashboard />
          </MainLayout>
        } />
        <Route path="/students" element={
          <MainLayout>
            <StudentsPage />
          </MainLayout>
        } />
        <Route path="/teachers" element={
          <MainLayout>
            <TeachersPage />
          </MainLayout>
        } />
        <Route path="/attendance" element={
          <MainLayout>
            <AttendancePage />
          </MainLayout>
        } />
        <Route path="/reports" element={
          <MainLayout>
            <ReportsPage />
          </MainLayout>
        } />
        <Route path="/settings" element={
          <MainLayout>
            <SettingsPage />
          </MainLayout>
        } />

        {/* ========== PLANSPHERE ROUTES ========== */}
        <Route path="/plansphere" element={
          <MainLayout>
            <Outlet />
          </MainLayout>
        }>
          <Route index element={<Navigate to="/plansphere/dashboard" replace />} />
          <Route path="dashboard" element={<PlanSphereDashboardPage />} />
          <Route path="courses" element={<CoursesPage />} />
          <Route path="instructors" element={<InstructorsPage />} />
          <Route path="classrooms" element={<ClassroomsPage />} />
          <Route path="timetables" element={<TimetablesListPage />} />
          <Route path="timetables/setup/:id" element={<TimetableSetupPage />} />
          <Route path="timetables/generated/:id" element={<TimetableGeneratedPage />} />
          <Route path="settings" element={<PlanSphereSettingsPage />} />
        </Route>

        {/* Fallback Routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
