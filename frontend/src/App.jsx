import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'
import EventRequirement from './pages/EventRequirement'
import EventRequest from './pages/EventRequest'
import InviteResponses from './pages/InviteResponses'
import VendorProfile from './pages/VendorProfile'
import MasterEventName from './pages/MasterEventName'
import MasterTheme from './pages/MasterTheme'
import VendorMatchingResults from './pages/VendorMatchingResults'
import VendorManagement from './pages/VendorManagement'
import Profile from './pages/Profile'

function App() {
    const { isAuthenticated, isInitialized, loading } = useAuth()

    if (!isInitialized || loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                background: '#f8fafc'
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{
                        width: 50,
                        height: 50,
                        border: '4px solid #e0e0e0',
                        borderTop: '4px solid #6c63ff',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto 20px'
                    }} />
                    <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                    <p style={{ color: '#6c63ff', fontWeight: 500 }}>Loading...</p>
                </div>
            </div>
        )
    }

    // Redirect component based on role
    const RoleBasedRedirect = () => {
        const { user } = useAuth()

        if (!user) return <Navigate to="/" replace />

        if (user.role === 'USER') {
            return <Navigate to="/dashboard/event-requirement" replace />
        } else if (user.role === 'VENDOR') {
            return <Navigate to="/dashboard/event-request" replace />
        }

        // ADMIN and SUPER_ADMIN go to dashboard
        return <Dashboard />
    }

    return (
        <Routes>
            <Route
                path="/"
                element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
            />
            <Route
                path="/dashboard"
                element={isAuthenticated ? <DashboardLayout /> : <Navigate to="/" replace />}
            >
                <Route index element={<RoleBasedRedirect />} />
                <Route path="event-requirement" element={<EventRequirement />} />
                <Route path="invite-responses" element={<InviteResponses />} />
                <Route path="event-request" element={<EventRequest />} />
                <Route path="vendor-profile" element={<VendorProfile />} />
                <Route path="vendor-management" element={<VendorManagement />} />
                <Route path="matching-results/:requirementId" element={<VendorMatchingResults />} />
                <Route path="master/event-name" element={<MasterEventName />} />
                <Route path="master/theme" element={<MasterTheme />} />
                <Route path="profile" element={<Profile />} />
            </Route>
            <Route
                path="*"
                element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/" replace />}
            />
        </Routes>
    )
}

export default App