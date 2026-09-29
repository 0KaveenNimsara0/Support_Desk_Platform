import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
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
  NotFoundPage,
} from './pages';

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <LookupProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected App Shell */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="tickets" element={<TicketListPage />} />
                <Route
                  path="tickets/new"
                  element={
                    <ProtectedRoute allowedRoles={['Customer']}>
                      <CreateTicketPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="tickets/:id" element={<TicketDetailPage />} />
                <Route path="articles" element={<ArticleListPage />} />
                <Route path="articles/:id" element={<ArticleDetailPage />} />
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
