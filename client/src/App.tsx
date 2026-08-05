import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "./hooks/useAuth.js";
import { LanguageProvider } from "./i18n/LanguageContext.js";
import { AppShell } from "./components/layout/AppShell.js";
import { Spinner } from "./components/ui/Spinner.js";

import { LoginPage } from "./pages/LoginPage.js";
import { RegisterPage } from "./pages/RegisterPage.js";
import { DashboardPage } from "./pages/DashboardPage.js";
import { NewAdvisoryPage } from "./pages/NewAdvisoryPage.js";
import { DiagnosePage } from "./pages/DiagnosePage.js";
import { AdvisoryDetailPage } from "./pages/AdvisoryDetailPage.js";
import { AdvisoryHistoryPage } from "./pages/AdvisoryHistoryPage.js";
import { WeatherPage } from "./pages/WeatherPage.js";
import { MarketPricesPage } from "./pages/MarketPricesPage.js";
import { ProfilePage } from "./pages/ProfilePage.js";
import { AdminPricesPage } from "./pages/AdminPricesPage.js";
import { NotFoundPage } from "./pages/NotFoundPage.js";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const ProtectedRoute = ({ children, requireAdmin = false }: { children: React.ReactNode; requireAdmin?: boolean }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !user.is_admin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <AppShell>{children}</AppShell>;
};

const PublicOnlyRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LanguageProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Auth Routes */}
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <LoginPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <RegisterPage />
                  </PublicOnlyRoute>
                }
              />

              {/* Authenticated Farmer Routes */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/advisory/new"
                element={
                  <ProtectedRoute>
                    <NewAdvisoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/advisory/diagnose"
                element={
                  <ProtectedRoute>
                    <DiagnosePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/advisory/history"
                element={
                  <ProtectedRoute>
                    <AdvisoryHistoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/advisory/:id"
                element={
                  <ProtectedRoute>
                    <AdvisoryDetailPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/weather"
                element={
                  <ProtectedRoute>
                    <WeatherPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/market-prices"
                element={
                  <ProtectedRoute>
                    <MarketPricesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Only Route */}
              <Route
                path="/admin/prices"
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <AdminPricesPage />
                  </ProtectedRoute>
                }
              />

              {/* 404 Fallback */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
