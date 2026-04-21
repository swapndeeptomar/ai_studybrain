import { useEffect } from "react"
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate, useLocation } from "react-router-dom"
import { ThemeProvider } from "./components/theme-provider"
import { AuthProvider, useAuth } from "./context/AuthContext"
import { GoogleOAuthProvider } from "@react-oauth/google"
import { Navbar } from './components/layout/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Documents from './pages/Documents'
import Summary from './pages/Summary'
import Flashcards from './pages/Flashcards'
import Notes from './pages/Notes'
import Quizzes from './pages/Quizzes'
import Chat from './pages/Chat'
import Interviews from './pages/Interviews'
import HowItWorks from './pages/HowItWorks'
import About from './pages/About'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import Settings from './pages/Settings'
import Support from './pages/Support'
import DashboardLayout from './components/layout/DashboardLayout'
import Support2 from './pages/Support2'
import Analytics from './pages/Analytics'
import Documentation from './pages/Documentation'
import VisualAid from './pages/VisualAid'

const DocumentationWrapper = () => {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) {
    return (
      <DashboardLayout>
        <Documentation />
      </DashboardLayout>
    )
  }
  return <Documentation />
}
// Scroll To Top Component
const ScrollToTop = () => {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return <div>Loading...</div> // Or a spinner component
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children ? children : <Outlet />
}

const AppContent = () => {
  const location = useLocation()

  const { isAuthenticated } = useAuth()
  // Routes where the public Navbar should be hidden
  const hideNavbarRoutes = ['/login', '/register', '/dashboard', '/documents', '/summary', '/flashcards', '/notes', '/quizzes', '/chat', '/interviews', '/settings', '/support', '/analytics', '/documentation', '/visual-aid']

  // Only hide if the route perfectly matches a hidden route root (to prevent `/support` from hiding `/support2`)
  const shouldShowNavbar = !hideNavbarRoutes.some(route => {
    // Specifically allow /support2 to show the navbar
    if (location.pathname === '/support2') return false;
    return location.pathname.startsWith(route);
  }) || (location.pathname === '/documentation' && !isAuthenticated)

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground selection:bg-primary/20 flex flex-col">
      {shouldShowNavbar && <Navbar />}

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/support2" element={<Support2 />} />
          <Route path="/documentation" element={<DocumentationWrapper />} />

          {/* Protected Routes */}
          <Route element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/documents" element={<Documents />} />
            <Route path="/documents/upload" element={<Documents />} />
            <Route path="/summary" element={<Summary />} />
            <Route path="/flashcards" element={<Flashcards />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/quizzes" element={<Quizzes />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/interviews" element={<Interviews />} />
            <Route path="/visual-aid" element={<VisualAid />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/support" element={<Support />} />
            <Route path="/analytics" element={<Analytics />} />
          </Route>
        </Routes>
      </main>
    </div>
  )
}

function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'dummy_google_client_id'

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <AuthProvider>
          <Router>
            <ScrollToTop />
            <AppContent />
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </GoogleOAuthProvider>
  )
}

export default App
