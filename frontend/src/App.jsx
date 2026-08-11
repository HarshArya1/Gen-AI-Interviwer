// src/App.jsx
import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Signup from './pages/Signup';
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
  <div className="flex flex-col items-center justify-center min-h-[calc(100vh-73px)] bg-slate-950 text-white p-6 relative">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.08),transparent_50%)]" />
    <div className="text-center max-w-2xl relative z-10">
      <h1 className="text-5xl font-extrabold mb-6 tracking-tight text-transparent bg-clip-text bg-linear-to-r from-blue-400 via-indigo-400 to-emerald-400">
        Master Your Technical Interviews
      </h1>
      <p className="text-slate-400 text-lg mb-8 leading-relaxed">
        A premium sandboxed workspace providing instant GenAI evaluations, vector-search grounding hints, and standard metrics to elevate your algorithmic reasoning.
      </p>
      <div className="flex justify-center gap-4">
        <Link to="/login" className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium shadow-lg shadow-blue-500/25 transition active:scale-[0.98]">
          Log In
        </Link>
        <Link to="/signup" className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white border border-slate-800 hover:border-slate-700 rounded-xl font-medium transition active:scale-[0.98]">
          Create Account
        </Link>
      </div>
    </div>
  </div>
);

// Placeholder for future sprint
const Problems = () => (
  <div className="p-8 text-white max-w-4xl mx-auto">
    <h2 className="text-3xl font-bold mb-4 text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-indigo-400">
      Coding Questions Dashboard
    </h2>
    <p className="text-slate-400 mb-8">
      Select a challenge below to enter your sandboxed workspace.
    </p>
    <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl">
      <p className="text-slate-500 italic">Day 10 features: loading real questions and building filters here...</p>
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
      <div className="flex flex-col gap-4 items-center justify-center min-h-screen bg-slate-950 text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
        <span className="text-sm tracking-wide font-medium">Initializing session...</span>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-slate-950 flex flex-col font-sans antialiased text-slate-200">
        {/* Navbar */}
        <nav className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex justify-between items-center">
          <Link to="/" className="text-xl font-extrabold text-white tracking-tight flex items-center gap-1.5 hover:opacity-90">
            <span>MockAI</span><span className="text-blue-500">.dev</span>
          </Link>
          
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link to="/problems" className="text-sm font-medium text-slate-300 hover:text-white transition">
                  Problems
                </Link>
                <div className="h-4 w-px bg-slate-800" />
                <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
                  <UserIcon className="w-4 h-4 text-blue-400" />
                  <span className="text-sm font-medium text-slate-300">{user?.name}</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-red-950/30 hover:bg-red-950/60 text-red-400 border border-red-900/40 hover:border-red-800/60 rounded-lg transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-slate-400 hover:text-white transition">
                  Sign In
                </Link>
                <Link to="/signup" className="px-4 py-1.5 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition">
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
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

