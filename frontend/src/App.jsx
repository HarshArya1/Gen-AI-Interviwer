// src/App.jsx
import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Problems from './pages/Problems';
import Workspace from './pages/Workspace';
import { LogOut, User as UserIcon, Loader2 } from 'lucide-react';

// Route Guard for authenticated actions
function ProtectedRoute({ children }) {
  const { isAuthenticated, isCheckingAuth } = useAuthStore();
  
  if (isCheckingAuth) return null; // Wait for check to finish
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// Route Guard for public auth actions
function PublicRoute({ children }) {
  const { isAuthenticated, isCheckingAuth } = useAuthStore();
  
  if (isCheckingAuth) return null; // Wait for check to finish
  return !isAuthenticated ? children : <Navigate to="/problems" replace />;
}

const Home = () => (
  <div className="flex flex-col items-center justify-center min-h-[calc(100vh-73px)] bg-black text-white p-6 relative">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.02),transparent_50%)]" />
    <div className="text-center max-w-2xl relative z-10">
      <h1 className="text-5xl font-extrabold mb-6 tracking-tight text-transparent bg-clip-text bg-linear-to-r from-zinc-100 via-zinc-200 to-zinc-400">
        Master Your Technical Interviews
      </h1>
      <p className="text-zinc-400 text-lg mb-8 leading-relaxed">
        A premium sandboxed workspace providing instant GenAI evaluations, vector-search grounding hints, and standard metrics to elevate your algorithmic reasoning.
      </p>
      <div className="flex justify-center gap-4">
        <Link to="/login" className="px-6 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 rounded-xl font-semibold shadow-md transition active:scale-[0.98]">
          Log In
        </Link>
        <Link to="/signup" className="px-6 py-3 bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-800 hover:border-zinc-700 rounded-xl font-medium transition active:scale-[0.98]">
          Create Account
        </Link>
      </div>
    </div>
  </div>
);



export default function App() {
  const { checkAuth, isCheckingAuth, isAuthenticated, user, logout } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isCheckingAuth) {
    return (
      <div className="flex flex-col gap-4 items-center justify-center min-h-screen bg-black text-zinc-400">
        <Loader2 className="w-10 h-10 animate-spin text-zinc-500" />
        <span className="text-sm tracking-wide font-medium">Initializing session...</span>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-black flex flex-col font-sans antialiased text-zinc-200">
        {/* Navbar */}
        <nav className="border-b border-zinc-900 bg-black/85 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex justify-between items-center">
          <Link to="/" className="text-xl font-extrabold text-white tracking-tight flex items-center gap-1.5 hover:opacity-90">
            <span>MockAI</span><span className="text-zinc-400">.dev</span>
          </Link>
          
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link to="/problems" className="text-sm font-medium text-zinc-300 hover:text-white transition">
                  Problems
                </Link>
                <div className="h-4 w-px bg-zinc-800" />
                <div className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800">
                  <UserIcon className="w-4 h-4 text-zinc-400" />
                  <span className="text-sm font-medium text-zinc-300">{user?.name}</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-red-950/30 hover:bg-red-950/60 text-red-400 border border-red-900/40 hover:border-red-800/60 rounded-lg transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-zinc-400 hover:text-white transition">
                  Sign In
                </Link>
                <Link to="/signup" className="px-4 py-1.5 text-sm font-medium bg-zinc-100 hover:bg-zinc-200 text-zinc-950 rounded-lg transition font-medium">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </nav>
        
        {/* Routing Outlets */}
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route 
              path="/login" 
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } 
            />
            <Route 
              path="/signup" 
              element={
                <PublicRoute>
                  <Signup />
                </PublicRoute>
              } 
            />
            <Route 
              path="/problems" 
              element={
                <ProtectedRoute>
                  <Problems />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/workspace/:slug" 
              element={
                <ProtectedRoute>
                  <Workspace />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

