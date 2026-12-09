import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DateRangeProvider } from './context/DateRangeContext';
import { ToastProvider } from './context/ToastContext';
import { TransactionProvider } from './context/TransactionContext';
import AuthModal from './components/AuthModal';
import EditTransactionModal from './components/EditTransactionModal';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import LandingPage from './pages/LandingPage';
import OverviewPage from './pages/OverviewPage';
import AnalyticsPage from './pages/AnalyticsPage';
import TransactionsPage from './pages/TransactionsPage';
import AnomalyInsightsPage from './pages/AnomalyInsightsPage';

function AppRoutes() {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const handleDefaultAuthSuccess = () => {
        navigate('/overview');
    };

    return (
        <>
            <AuthModal onAuthSuccess={handleDefaultAuthSuccess} />
            <EditTransactionModal />

            <Routes>
                <Route
                    path="/"
                    element={isAuthenticated ? <Navigate to="/overview" replace /> : <LandingPage />}
                />
                <Route path="/landing" element={<LandingPage />} />

                <Route
                    element={
                        <ProtectedRoute>
                            <DashboardLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="/overview" element={<OverviewPage />} />
                    <Route path="/dashboard" element={<Navigate to="/overview" replace />} />
                    <Route path="/analytics" element={<AnalyticsPage />} />
                    <Route path="/transactions" element={<TransactionsPage />} />
                    <Route path="/anomaly-insights" element={<AnomalyInsightsPage />} />
                    <Route path="/anomalies" element={<Navigate to="/anomaly-insights" replace />} />
                </Route>

                <Route
                    path="*"
                    element={<Navigate to={isAuthenticated ? '/overview' : '/'} replace />}
                />
            </Routes>
        </>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <DateRangeProvider>
                    <ToastProvider>
                        <TransactionProvider>
                            <AppRoutes />
                        </TransactionProvider>
                    </ToastProvider>
                </DateRangeProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}
