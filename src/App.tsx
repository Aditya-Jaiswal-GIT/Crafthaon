import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import Dashboard from './pages/Dashboard';
import StudentsPage from './pages/StudentsPage';
import TeachersPage from './pages/TeachersPage';
import AttendancePage from './pages/AttendancePage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import MainLayout from './components/layout/MainLayout';
import TeacherLayout from './components/layout/TeacherLayout';
import StudentLayout from './components/layout/StudentLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import ErrorBoundary from './components/common/ErrorBoundary';

// Teacher Pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherStudentsPage from './pages/teacher/TeacherStudentsPage';
import TeacherAttendancePage from './pages/teacher/TeacherAttendancePage';
import TeacherMarksPage from './pages/teacher/TeacherMarksPage';
import TeacherReportsPage from './pages/teacher/TeacherReportsPage';
import TeacherTimetablePage from './pages/teacher/TeacherTimetablePage';
import TeacherFeesPage from './pages/teacher/TeacherFeesPage';
import TeacherAnalyticsPage from './pages/teacher/TeacherAnalyticsPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentAttendancePage from './pages/student/StudentAttendancePage';
import StudentMarksPage from './pages/student/StudentMarksPage';
import StudentTimetablePage from './pages/student/StudentTimetablePage';
import StudentFeesPage from './pages/student/StudentFeesPage';
import StudentReportCardsPage from './pages/student/StudentReportCardsPage';
import StudentAnalyticsPage from './pages/student/StudentAnalyticsPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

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
      <ErrorBoundary>
        <Routes>
          {/* Public Landing */}
          <Route path="/" element={<LandingPage />} />

          {/* Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          
          {/* Admin Dashboard Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute requiredRole={['SUPER_ADMIN', 'SCHOOL_ADMIN']}>
              <MainLayout>
                <Dashboard />
              </MainLayout>
            </ProtectedRoute>
          } />
          
          {/* Teacher Portal */}
          <Route element={<ProtectedRoute requiredRole="TEACHER" />}>
            <Route element={<TeacherLayout />}>
              <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
              <Route path="/teacher/students" element={<TeacherStudentsPage />} />
              <Route path="/teacher/attendance" element={<TeacherAttendancePage />} />
              <Route path="/teacher/marks" element={<TeacherMarksPage />} />
              <Route path="/teacher/reports" element={<TeacherReportsPage />} />
              <Route path="/teacher/timetable" element={<TeacherTimetablePage />} />
              <Route path="/teacher/fees" element={<TeacherFeesPage />} />
              <Route path="/teacher/analytics" element={<TeacherAnalyticsPage />} />
            </Route>
          </Route>

          {/* Student Portal */}
          <Route element={<ProtectedRoute requiredRole="STUDENT" />}>
            <Route element={<StudentLayout />}>
              <Route path="/student/dashboard" element={<StudentDashboard />} />
              <Route path="/student/attendance" element={<StudentAttendancePage />} />
              <Route path="/student/marks" element={<StudentMarksPage />} />
              <Route path="/student/reports" element={<StudentReportCardsPage />} />
              <Route path="/student/timetable" element={<StudentTimetablePage />} />
              <Route path="/student/fees" element={<StudentFeesPage />} />
              <Route path="/student/analytics" element={<StudentAnalyticsPage />} />
              <Route path="/student/profile" element={<StudentProfilePage />} />
            </Route>
          </Route>

          {/* Legacy / Shared Routes (migrating these gradually) */}
          <Route path="/students" element={
            <ProtectedRoute>
              <MainLayout>
                <StudentsPage />
              </MainLayout>
            </ProtectedRoute>
          } />
          <Route path="/teachers" element={
            <ProtectedRoute>
              <MainLayout>
                <TeachersPage />
              </MainLayout>
            </ProtectedRoute>
          } />
          <Route path="/attendance" element={
            <ProtectedRoute>
              <MainLayout>
                <AttendancePage />
              </MainLayout>
            </ProtectedRoute>
          } />
          <Route path="/reports" element={
            <ProtectedRoute>
              <MainLayout>
                <ReportsPage />
              </MainLayout>
            </ProtectedRoute>
          } />
          <Route path="/settings" element={
            <ProtectedRoute>
              <MainLayout>
                <SettingsPage />
              </MainLayout>
            </ProtectedRoute>
          } />

          {/* ========== PLANSPHERE ROUTES ========== */}
          <Route path="/plansphere" element={
            <ProtectedRoute>
              <MainLayout>
                <Outlet />
              </MainLayout>
            </ProtectedRoute>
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
      </ErrorBoundary>
    </Router>
  );
};

export default App;
