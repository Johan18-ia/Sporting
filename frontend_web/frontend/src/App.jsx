// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom'
import { ROUTES } from './config/routes'
import LoginView from './views/auth/LoginView'
import RegisterView from './views/auth/RegisterView'
import DashboardView from './views/dashboard/DashboardView'
import ChangePasswordView from './views/dashboard/ChangePasswordView'
import CatalogoView from './views/public/CatalogoView'
import TournamentsView from './views/tournaments/TournamentsView'
import TeamsView from './views/teams/TeamsView'
import SchedulesView from './views/schedules/SchedulesView'
import Navbar from './views/common/Navbar'
import Footer from './views/common/Footer'
import LoadingSpinner from './views/common/LoadingSpinner'
import useAuth from './hooks/useAuth'
import ForgotPasswordView from './views/auth/ForgotPasswordView'
import ResetPasswordView from './views/auth/ResetPasswordView'

// ============================================
// COMPONENTE: RUTA PROTEGIDA
// ============================================
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth()

    if (loading) {
        return <LoadingSpinner />
    }

    if (!isAuthenticated) {
        return <Navigate to={ROUTES.CATALOGO} replace />
    }

    return children
}

const CatalogRoute = () => {
    const { isAuthenticated } = useAuth()

    if (isAuthenticated) {
        return <Navigate to={ROUTES.DASHBOARD} replace />
    }

    return <CatalogoView />
}

const GuestRoute = ({ children }) => {
    const { isAuthenticated } = useAuth()

    return isAuthenticated
        ? <Navigate to={ROUTES.DASHBOARD} replace />
        : children
}

const HomeRoute = () => {
    const { isAuthenticated, loading } = useAuth()

    if (loading) {
        return <LoadingSpinner />
    }

    return <Navigate to={isAuthenticated ? ROUTES.DASHBOARD : ROUTES.CATALOGO} replace />
}

// ============================================
// COMPONENTE: APP
// ============================================
function App() {
    const { user, isAuthenticated } = useAuth()

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <Routes>
                <Route path="/" element={<HomeRoute />} />
                <Route path={ROUTES.CATALOGO} element={<CatalogRoute />} />
                <Route path={ROUTES.LOGIN} element={<GuestRoute><LoginView /></GuestRoute>} />
                <Route path={ROUTES.REGISTER} element={<GuestRoute><RegisterView /></GuestRoute>} />
                <Route path={ROUTES.TOURNAMENTS} element={<TournamentsView />} />
                <Route path={ROUTES.TEAMS} element={<TeamsView />} />
                <Route path={ROUTES.SCHEDULES} element={<SchedulesView />} />
                <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordView />} />
                <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordView />} />

                <Route
                    path={ROUTES.CHANGE_PASSWORD}
                    element={
                        <ProtectedRoute>
                            <ChangePasswordView />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path={`${ROUTES.DASHBOARD}/*`}
                    element={
                        <ProtectedRoute>
                            <DashboardView />
                        </ProtectedRoute>
                    }
                />

                <Route path="*" element={<Navigate to={isAuthenticated && user ? ROUTES.DASHBOARD : ROUTES.CATALOGO} replace />} />
            </Routes>
            <Footer />
        </div>
    )
}

export default App