import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, lazy, Suspense } from 'react';
import { MotionConfig } from 'framer-motion';
import { Theme } from './settings/types';
import { CookieConsentBanner } from './components/generated/CookieConsentBanner';
import { SEOHead } from './components/SEOHead';
import { AdminAuthProvider } from './admin/context/AdminAuthContext';
import { AdminProtectedRoute } from './admin/components/AdminProtectedRoute';

const lazyNamed = <T extends Record<string, any>>(
  loader: () => Promise<T>,
  exportName: keyof T
) => lazy(() => loader().then((m) => ({ default: m[exportName] })));

// Public Website Pages (Code-Split)
const Homev2Page = lazyNamed(() => import('./components/generated/Homev2Page'), 'Homev2Page');
const Home2Page = lazyNamed(() => import('./components/generated/Home2Page'), 'Home2Page');
const AirCargoPage = lazyNamed(() => import('./components/generated/AirCargoPage'), 'AirCargoPage');
const InvestorHubPage = lazyNamed(() => import('./components/generated/InvestorHubPage'), 'InvestorHubPage');
const EnterpriseHubPage = lazyNamed(() => import('./components/generated/EnterpriseHubPage'), 'EnterpriseHubPage');
const StakeholderEngagementPage = lazyNamed(() => import('./components/generated/StakeholderEngagementPage'), 'StakeholderEngagementPage');
const CompliancePortalPage = lazyNamed(() => import('./components/generated/CompliancePortalPage'), 'CompliancePortalPage');
const ContactPage = lazyNamed(() => import('./components/generated/ContactPage'), 'ContactPage');
const SectorsPage = lazyNamed(() => import('./components/generated/NSEZSectorsPage'), 'SectorsPage');
const TendersPage = lazyNamed(() => import('./components/generated/TendersPage'), 'TendersPage');
const CareersPage = lazyNamed(() => import('./components/generated/CareersPage'), 'CareersPage');
const NewsAndMediaPage = lazyNamed(() => import('./components/generated/NewsAndMediaPage'), 'NewsAndMediaPage');
const AboutNSEZPage = lazyNamed(() => import('./components/generated/AboutNSEZPage'), 'AboutNSEZPage');
const PrivacyPolicyPage = lazyNamed(() => import('./components/generated/PrivacyPolicyPage'), 'PrivacyPolicyPage');
const CookiePolicyPage = lazyNamed(() => import('./components/generated/CookiePolicyPage'), 'CookiePolicyPage');

// Admin Portal Pages (Code-Split — only downloaded when visiting /admin)
const AdminLayout = lazyNamed(() => import('./admin/components/AdminLayout'), 'AdminLayout');
const AdminLoginPage = lazyNamed(() => import('./admin/pages/AdminLoginPage'), 'AdminLoginPage');
const AdminForgotPasswordPage = lazyNamed(() => import('./admin/pages/AdminForgotPasswordPage'), 'AdminForgotPasswordPage');
const AdminResetPasswordPage = lazyNamed(() => import('./admin/pages/AdminResetPasswordPage'), 'AdminResetPasswordPage');
const AdminDashboardPage = lazyNamed(() => import('./admin/pages/AdminDashboardPage'), 'AdminDashboardPage');
const AdminOpportunitiesPage = lazyNamed(() => import('./admin/pages/AdminOpportunitiesPage'), 'AdminOpportunitiesPage');
const AdminTendersPage = lazyNamed(() => import('./admin/pages/AdminTendersPage'), 'AdminTendersPage');
const AdminResourcesPage = lazyNamed(() => import('./admin/pages/AdminResourcesPage'), 'AdminResourcesPage');
const AdminApprovalsPage = lazyNamed(() => import('./admin/pages/AdminApprovalsPage'), 'AdminApprovalsPage');
const AdminNewsPage = lazyNamed(() => import('./admin/pages/AdminNewsPage'), 'AdminNewsPage');
const AdminCareersPage = lazyNamed(() => import('./admin/pages/AdminCareersPage'), 'AdminCareersPage');
const AdminInquiriesPage = lazyNamed(() => import('./admin/pages/AdminInquiriesPage'), 'AdminInquiriesPage');
const AdminAuditLogsPage = lazyNamed(() => import('./admin/pages/AdminAuditLogsPage'), 'AdminAuditLogsPage');
const AdminUsersPage = lazyNamed(() => import('./admin/pages/AdminUsersPage'), 'AdminUsersPage');
const AdminSettingsPage = lazyNamed(() => import('./admin/pages/AdminSettingsPage'), 'AdminSettingsPage');
const AdminReportsPage = lazyNamed(() => import('./admin/pages/AdminReportsPage'), 'AdminReportsPage');

const RouteFallback = () => (
  <div className="min-h-screen w-full bg-white flex items-center justify-center">
    <div className="h-9 w-9 rounded-full border-3 border-[#28B674]/25 border-t-[#28B674] animate-spin" />
  </div>
);

let theme: Theme = 'light';

function ScrollToTopOnNavigation() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    } else {
      const targetId = hash.substring(1);
      const scroll = () => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      };
      scroll();
      const timer = setTimeout(scroll, 120);
      return () => clearTimeout(timer);
    }
  }, [pathname, hash]);
  return null;
}

function App() {
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AdminAuthProvider>
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <SEOHead />
          <ScrollToTopOnNavigation />
          <div id="main-content" tabIndex={-1} className="outline-none w-full">
            <Suspense fallback={<RouteFallback />}>
              <Routes>
          {/* Public Website Routes */}
          <Route path="/" element={<Homev2Page />} />
          <Route path="/air-cargo" element={<AirCargoPage />} />
          <Route path="/home2" element={<Home2Page />} />
          <Route path="/homev2" element={<Homev2Page />} />
          <Route path="/investor-hub" element={<InvestorHubPage />} />
          <Route path="/enterprise-hub" element={<EnterpriseHubPage />} />
          <Route path="/about-us" element={<AboutNSEZPage />} />
          <Route path="/sectors" element={<SectorsPage />} />
          <Route path="/tenders" element={<TendersPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/stakeholder-engagement" element={<StakeholderEngagementPage />} />
          <Route path="/news-media" element={<NewsAndMediaPage />} />
          <Route path="/compliance-portal" element={<CompliancePortalPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/cookie-policy" element={<CookiePolicyPage />} />
          <Route path="/finance" element={<AboutNSEZPage />} />
          <Route path="/office-of-the-ceo" element={<AboutNSEZPage />} />
          <Route path="/our-board" element={<AboutNSEZPage />} />

          {/* Admin Auth Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />
          <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />

          {/* Admin Protected Dashboard & Management Routes */}
          <Route
            path="/admin"
            element={
              <AdminProtectedRoute>
                <AdminLayout />
              </AdminProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="opportunities" element={<AdminOpportunitiesPage />} />
            <Route path="tenders" element={<AdminTendersPage />} />
            <Route path="news" element={<AdminNewsPage />} />
            <Route path="careers" element={<AdminCareersPage />} />
            <Route path="inquiries" element={<AdminInquiriesPage />} />
            <Route path="resources" element={<AdminResourcesPage />} />
            <Route path="approvals" element={<AdminApprovalsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
          </Route>
          </Routes>
            </Suspense>
          </div>
          <CookieConsentBanner />
        </AdminAuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
