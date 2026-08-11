// src/App.jsx
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router';


const Home = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white p-6">
    <h1 className="text-4xl font-extrabold mb-4 text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-emerald-400">
      GenAI Interview Platform
    </h1>
    <p className="text-gray-400 text-center max-w-md mb-8">
      Master algorithm interviews with real-time code execution and instant AI feedback.
    </p>
    <div className="flex gap-4">
      <Link to="/login" className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition">
        Log In
      </Link>
      <Link to="/problems" className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg font-medium transition border border-slate-700">
        View Problems
      </Link>
    </div>
  </div>
);

// Placeholder components for routing targets
const Login = () => <div className="p-8 text-white">Login Page Container</div>;
const Problems = () => <div className="p-8 text-white">Questions Dashboard Container</div>;

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-950">
        {/* Navbar */}
        <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur px-6 py-4 flex justify-between items-center">
          <Link to="/" className="text-xl font-bold text-white tracking-tight">
            MockAI<span className="text-blue-500">.dev</span>
          </Link>
        </nav>
        
        {/* Navigation Router Outlets */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/problems" element={<Problems />} />
        </Routes>
      </div>
    </Router>
  );
}
