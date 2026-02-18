import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { ErrorBoundary } from './components/ErrorBoundary'
import Layout from './components/Layout'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import WeightTracker from './pages/WeightTracker'
import FoodJournal from './pages/FoodJournal'
import SymptomTracker from './pages/SymptomTracker'
import CycleTracker from './pages/CycleTracker'
import LifestyleLogs from './pages/LifestyleLogs'
import Insights from './pages/Insights'
import Settings from './pages/Settings'

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/weight" element={<WeightTracker />} />
                    <Route path="/food" element={<FoodJournal />} />
                    <Route path="/symptoms" element={<SymptomTracker />} />
                    <Route path="/cycle" element={<CycleTracker />} />
                    <Route path="/lifestyle" element={<LifestyleLogs />} />
                    <Route path="/insights" element={<Insights />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
