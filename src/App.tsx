import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import WorkerListPage from './pages/WorkerListPage';
import WorkerProfilePage from './pages/WorkerProfilePage';
import ServiceRequestPage from './pages/ServiceRequestPage';
import CustomerDashboard from './pages/CustomerDashboard';
import WorkerDashboard from './pages/WorkerDashboard';
import AuthPage from './pages/AuthPage';
import CustomerLoginPage from './pages/CustomerLoginPage';
import CustomerRegisterPage from './pages/CustomerRegisterPage';
import WorkerRegisterPage from './pages/WorkerRegisterPage';
import RequireAuth from './components/RequireAuth';
import { AppProvider } from './context/AppContext';

export const AppRoutes: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/workers" element={<WorkerListPage />} />
          <Route path="/worker/:id" element={<WorkerProfilePage />} />
          <Route
            path="/request"
            element={
              <RequireAuth role="customer">
                <ServiceRequestPage />
              </RequireAuth>
            }
          />
          <Route
            path="/dashboard/customer"
            element={
              <RequireAuth role="customer">
                <CustomerDashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/dashboard/worker"
            element={
              <RequireAuth role="worker">
                <WorkerDashboard />
              </RequireAuth>
            }
          />
          <Route path="/login" element={<Navigate to="/login/customer" replace />} />
          <Route path="/login/customer" element={<CustomerLoginPage />} />
          <Route path="/login/:role" element={<AuthPage />} />
          <Route path="/register/customer" element={<CustomerRegisterPage />} />
          <Route path="/register/worker" element={<WorkerRegisterPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AppProvider>
  );
};

export default App;
