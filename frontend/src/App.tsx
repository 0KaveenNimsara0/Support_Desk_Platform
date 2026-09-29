import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider, AuthProvider, LookupProvider } from './context';
import { ProtectedRoute, AppLayout } from './components/layout';
import {
  LoginPage,
  RegisterPage,
  DashboardPage,
  TicketListPage,
  TicketDetailPage,
  CreateTicketPage,
  ArticleListPage,
  ArticleDetailPage,
  LandingPage,
  ProfilePage,
  HelpPage,
  AICopilotPage,
  NotFoundPage,
} from './pages';

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <LookupProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected App Shell */}
              <Route
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/tickets" element={<TicketListPage />} />
                <Route
                  path="/tickets/new"
                  element={
                    <ProtectedRoute allowedRoles={['Customer']}>
                      <CreateTicketPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/tickets/:id" element={<TicketDetailPage />} />
                <Route path="/articles" element={<ArticleListPage />} />
                <Route path="/articles/:id" element={<ArticleDetailPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/help" element={<HelpPage />} />
                <Route path="/copilot" element={<AICopilotPage />} />
                <Route path="/ai" element={<AICopilotPage />} />
              </Route>

              {/* 404 Route */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </LookupProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
