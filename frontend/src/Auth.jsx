import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AuthPage.css';

const API_ROOT = import.meta.env.VITE_API_URL || 'https://postbloging.onrender.com';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      const response = await fetch(`${API_ROOT}/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'We couldn’t complete that request. Please try again.');
      if (result.token) {
        localStorage.setItem('token', result.token);
        localStorage.setItem('userName', result.name || name || email.split('@')[0]);
        localStorage.setItem('userId', result._id || '');
        navigate('/');
      } else {
        setMessage(result.message || 'Account created. You can sign in now.');
        setMode('login');
      }
    } catch (error) {
      setMessage(error.message || 'The service is unavailable. Please try again shortly.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <a className="auth-brand" href="/">postblog<span>.</span></a>
      <section className="auth-card" aria-labelledby="auth-title">
        <p className="eyebrow">A quiet place for good ideas</p>
        <h1 id="auth-title">{mode === 'login' ? 'Welcome back.' : 'Start writing.'}</h1>
        <p className="auth-intro">{mode === 'login' ? 'Sign in to continue to your stories.' : 'Create an account and share what you know.'}</p>

        <div className="auth-tabs" role="tablist" aria-label="Account access">
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setMessage(''); }}>Sign in</button>
          <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'selected' : ''} onClick={() => { setMode('register'); setMessage(''); }}>Create account</button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label>Your name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} minLength="2" maxLength="60" required /></label>
          )}
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(event) => setPassword(event.target.value)} minLength="8" maxLength="128" required /></label>
          <p className="form-hint">Use at least 8 characters.</p>
          {message && <p className="auth-message" role="alert">{message}</p>}
          <button className="primary-button auth-submit" type="submit" disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
      </section>
      <p className="auth-footer">Thoughtfully written, simply shared.</p>
    </main>
  );
}
