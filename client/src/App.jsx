import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

// Components
import Navbar from './components/common/Navbar';
import PinPadModal from './components/common/PinPadModal';
import AlertBanner from './components/common/AlertBanner';

// Pages
import LoginPage from './pages/LoginPage';
import FloorPlanPage from './pages/FloorPlanPage';
import POSPage from './pages/POSPage';
import KDSPage from './pages/KDSPage';
import MenuManagementPage from './pages/MenuManagementPage';
import InventoryPage from './pages/InventoryPage';
import AnalyticsDashboardPage from './pages/AnalyticsDashboardPage';

// Protected Route Guard
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-semibold text-slate-400">Loading RMS Terminal...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // If kitchen staff tries to access analytics or menu, redirect to KDS
    if (user?.role === 'Kitchen') return <Navigate to="/kds" replace />;
    return <Navigate to="/floor" replace />;
  }

  return children;
};

// Main Layout with Navbar & PinPad
const AppLayout = ({ children }) => {
  const [isPinPadOpen, setIsPinPadOpen] = useState(false);

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden select-none">
      <Navbar onOpenPinPad={() => setIsPinPadOpen(true)} />
      <main className="flex-1 overflow-hidden relative flex flex-col">
        {children}
      </main>
      <AlertBanner />
      <PinPadModal
        isOpen={isPinPadOpen}
        onClose={() => setIsPinPadOpen(false)}
        onSuccess={(newUser) => {
          console.log('Switched to staff:', newUser.name);
        }}
      />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Login Route */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected Routes inside AppLayout */}
            <Route
              path="/floor"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Manager', 'Waiter']}>
                  <AppLayout>
                    <FloorPlanPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/pos"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Manager', 'Waiter']}>
                  <AppLayout>
                    <POSPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/kds"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Manager', 'Kitchen']}>
                  <AppLayout>
                    <KDSPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/menu"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                  <AppLayout>
                    <MenuManagementPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/inventory"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                  <AppLayout>
                    <InventoryPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/analytics"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Manager']}>
                  <AppLayout>
                    <AnalyticsDashboardPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/floor" replace />} />
          </Routes>
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
