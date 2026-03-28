import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import { Brain, MessageSquare, LayoutDashboard, Terminal, LogOut, CheckSquare } from 'lucide-react';
import DiagnosticTree from './components/DiagnosticTree';
import SocraticTutor from './components/SocraticTutor';
import TeacherDashboard from './components/TeacherDashboard';
import Login from './components/Login';
import DiagnosticQuiz from './components/DiagnosticQuiz';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Load user from session storage on mount
  useEffect(() => {
    const savedUser = sessionStorage.getItem('neuropath_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    sessionStorage.setItem('neuropath_user', JSON.stringify(userData));
    if (userData.role === 'TEACHER') {
      navigate('/teacher');
    } else {
      navigate('/student/quiz'); // Force quiz first before seeing tree
    }
  };

  const handleLogout = () => {
    setUser(null);
    sessionStorage.removeItem('neuropath_user');
    navigate('/');
  };

  // If no user, show login
  if (!user) {
    return (
      <div className="app-container">
        <div className="bg-gradient-mesh"></div>
        <Routes>
          <Route path="*" element={<Login onLogin={handleLogin} />} />
        </Routes>
      </div>
    );
  }

  // Determine active tab based on current path for UI styling
  const path = window.location.pathname;

  return (
    <div className="app-container">
      <div className="bg-gradient-mesh"></div>
      
      <header className="app-header">
        <div className="brand" onClick={() => navigate(user.role === 'TEACHER' ? '/teacher' : '/student/tree')} style={{cursor: 'pointer'}}>
          <Terminal size={24} />
          <span>Neuropath<span className="text-muted">.ai</span></span>
        </div>
        
        {user.role === 'STUDENT' && (
          <nav className="nav-tabs">
            <button 
              className={`nav-tab ${path.includes('quiz') ? 'active' : ''}`}
              onClick={() => navigate('/student/quiz')}
            >
              <CheckSquare size={16} />
              Diagnostic Quiz
            </button>
            <button 
              className={`nav-tab ${path.includes('tree') ? 'active' : ''}`}
              onClick={() => navigate('/student/tree')}
            >
              <Brain size={16} />
              Knowledge Map
            </button>
            <button 
              className={`nav-tab ${path.includes('tutor') ? 'active' : ''}`}
              onClick={() => navigate('/student/tutor')}
            >
              <MessageSquare size={16} />
              Socratic Tutor
            </button>
          </nav>
        )}

        {user.role === 'TEACHER' && (
           <nav className="nav-tabs">
           <button 
             className={`nav-tab active`}
           >
             <LayoutDashboard size={16} />
             Teacher Dashboard
           </button>
         </nav>
        )}

        <div className="user-profile">
          <span>{user.name}</span>
          <div className="avatar">
            {user.name.charAt(0)}
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <main className="main-content">
        <Routes>
          {/* Default redirect based on role */}
          <Route path="/" element={
            <Navigate to={user.role === 'TEACHER' ? "/teacher" : "/student/tree"} replace />
          } />

          {/* Student Routes */}
          {user.role === 'STUDENT' && (
            <>
              <Route path="/student/quiz" element={<div className="page-container animate-fade-in"><DiagnosticQuiz user={user} /></div>} />
              <Route path="/student/tree" element={<div className="page-container animate-fade-in"><DiagnosticTree user={user} /></div>} />
              <Route path="/student/tutor" element={<div className="page-container animate-fade-in"><SocraticTutor user={user} /></div>} />
            </>
          )}

          {/* Teacher Route */}
          {user.role === 'TEACHER' && (
            <Route path="/teacher" element={<div className="page-container animate-fade-in"><TeacherDashboard user={user} /></div>} />
          )}

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
