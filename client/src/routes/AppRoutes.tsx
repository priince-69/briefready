import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { PublicLayout } from '@/components/layouts/PublicLayout'
import { AboutPage } from '@/pages/About/AboutPage'
import { AnalysisResultPage } from '@/pages/AnalysisResult/AnalysisResultPage'
import { AnalyzePage } from '@/pages/Analyze/AnalyzePage'
import { ContactPage } from '@/pages/Contact/ContactPage'
import { DashboardPage } from '@/pages/Dashboard/DashboardPage'
import { HistoryPage } from '@/pages/History/HistoryPage'
import { HomePage } from '@/pages/Home/HomePage'
import { PrivacyPolicyPage, TermsPage } from '@/pages/Legal/LegalPages'
import { LoginPage } from '@/pages/Login/LoginPage'
import { PresentationPage } from '@/pages/Presentation/PresentationPage'
import { ProfilePage } from '@/pages/Profile/ProfilePage'
import { ProjectDetailsPage } from '@/pages/ProjectDetails/ProjectDetailsPage'
import { RegisterPage } from '@/pages/Register/RegisterPage'
import { ReportPreviewPage } from '@/pages/ReportPreview/ReportPreviewPage'
import { SettingsPage } from '@/pages/Settings/SettingsPage'

export function AppRoutes() {
  return (
    <Routes>
      {/* Public & shared informational routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
      </Route>

      {/* Protected SaaS application routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/analyze" element={<AnalyzePage />} />
          <Route path="/analysis/:id" element={<AnalysisResultPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/projects/:id" element={<ProjectDetailsPage />} />
          <Route path="/report/:id" element={<ReportPreviewPage />} />
          <Route path="/presentation/:id" element={<PresentationPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
