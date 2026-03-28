import React, { useState } from 'react';
import { Terminal, Lock, Mail, User } from 'lucide-react';
import './Login.css';

export default function Login({ onLogin }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isRegister, setIsRegister] = useState(false);

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('STUDENT');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    const body = isRegister 
      ? { email, password, name, role }
      : { email, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      
      if (res.ok) {
        onLogin(data.user);
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch (err) {
      setError('Network error. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const seedLogin = (e, targetEmail, targetPass) => {
    e.preventDefault();
    setEmail(targetEmail);
    setPassword(targetPass);
  };

  return (
    <div className="login-container animate-fade-in">
      <div className="login-card glass-panel">
        <div className="login-header">
          <Terminal size={48} className="text-accent-primary" />
          <h1>Neuropath<span className="text-muted">.ai</span></h1>
          <p>Advanced JEE & Boards preparation platform.</p>
        </div>

        {error && (
          <div className="login-error border-error bg-error-dim">
            <p>{error}</p>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-wrapper">
                <User size={18} />
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ayush Kumar"
                  required={isRegister}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <div className="input-wrapper">
              <Mail size={18} />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ex: ayush@akash.edu"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-wrapper">
              <Lock size={18} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {isRegister && (
            <div className="form-group">
              <label>Role</label>
              <select className="role-select" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="STUDENT">JEE Aspirant (Student)</option>
                <option value="TEACHER">Faculty (Teacher)</option>
              </select>
            </div>
          )}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Processing...' : (isRegister ? 'Register Account' : 'Secure Login')}
          </button>
        </form>

        <div className="auth-switch">
          <button type="button" onClick={() => { setIsRegister(!isRegister); setError(''); }}>
            {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
          </button>
        </div>
        
        {!isRegister && (
          <div className="demo-credentials">
            <p>Demo Accounts:</p>
            <button type="button" onClick={(e) => seedLogin(e, 'ayush@akash.edu', 'student123')}>Student Login</button>
            <button type="button" onClick={(e) => seedLogin(e, 'hcverma@iit.edu', 'teacher123')}>Faculty Login</button>
          </div>
        )}

      </div>
    </div>
  );
}
