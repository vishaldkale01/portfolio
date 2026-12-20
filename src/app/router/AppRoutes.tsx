import { lazy, Suspense } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { MainLayout } from '../../layouts/MainLayout';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const Home = lazy(() => import('../../pages/Home').then((module) => ({ default: module.Home })));
const Experience = lazy(() => import('../../pages/Experience').then((module) => ({ default: module.Experience })));
const Projects = lazy(() => import('../../pages/Projects').then((module) => ({ default: module.Projects })));
const CaseStudyDetail = lazy(() => import('../../pages/CaseStudyDetail'));
const ProjectDetail = lazy(() => import('../../pages/ProjectDetail'));
const Contact = lazy(() => import('../../pages/Contact').then((module) => ({ default: module.Contact })));
const AdminLogin = lazy(() => import('../../pages/AdminLogin').then((module) => ({ default: module.AdminLogin })));
const AdminDashboard = lazy(() =>
  import('../../pages/AdminDashboard').then((module) => ({ default: module.AdminDashboard }))
);
const Learning = lazy(() => import('../../pages/Learning'));
const PlanDetail = lazy(() => import('../../pages/PlanDetail'));
const TaskDetail = lazy(() => import('../../pages/TaskDetail'));
const NotFound = lazy(() => import('../../pages/NotFound'));
const AdminLearning = lazy(() => import('../../pages/AdminLearning'));

const previewEnabled = import.meta.env.DEV || import.meta.env.VITE_DESIGN_SYSTEM_PREVIEW === '1';
const DesignSystemPreview = previewEnabled ? lazy(() => import('../../pages/DesignSystemPreview')) : null;

export function AppRoutes() {
  const fallback = (
    <div className="min-h-[50vh] flex items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  );

  const location = useLocation();
  const routes = (
      <Suspense fallback={fallback}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/case-studies/:slug" element={<CaseStudyDetail />} />
          <Route path="/projects/:projectId" element={<ProjectDetail />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/learning" element={<Learning />} />
          <Route path="/learning/:id" element={<PlanDetail />} />
          <Route path="/task/:taskId" element={<TaskDetail />} />
          <Route
            path="/admin/learning"
            element={
              <ProtectedRoute>
                <AdminLearning />
              </ProtectedRoute>
            }
          />
          {DesignSystemPreview && <Route path="/design-system" element={<DesignSystemPreview />} />}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
  );
  // The new workspace owns its layout; the legacy manager keeps its existing layout.
  const path = location.pathname.replace(/\/$/, '');
  const legacy = new URLSearchParams(location.search).get('view') === 'legacy';
  return path === '/admin/dashboard' || (path === '/admin/learning' && !legacy) ? routes : <MainLayout>{routes}</MainLayout>;
}
