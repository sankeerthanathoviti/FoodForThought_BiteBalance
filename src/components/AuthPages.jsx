import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, User, AlertCircle, Sparkles } from 'lucide-react';
import { BrandLogo } from './FoodVisual';

export function LoginPage({ onLogin, onSwitchMode, onBackToLanding }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }

    setLoading(true);
    try {
      await onLogin({ email: email.trim(), password });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = () => {
    setEmail('demo@bitebalance.in');
    setPassword('Demo@123');
    setError('');
  };

  return (
    <div className="auth-page">
      <div style={{ maxWidth: 1120, width: '100%', margin: '0 auto' }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBackToLanding}>
          <ArrowLeft size={15} />
          Back to Home
        </button>
      </div>

      <div className="auth-container">
        <div className="auth-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <BrandLogo size={42} iconSize={21} />
            <div>
              <div className="brand-name" style={{ fontSize: 19 }}>
                BiteBalance
              </div>
              <div className="brand-tagline">Eat Smart. Spend Wise. Bite by Bite.</div>
            </div>
          </div>

          <h1 className="font-display" style={{ fontSize: 24, fontWeight: 800 }}>
            Welcome back
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4, marginBottom: 20 }}>
            Log in to access your food wallet, restaurant discovery, and budget insights.
          </p>

          {error && (
            <div className="alert-card danger" style={{ padding: '11px 14px', marginBottom: 16 }}>
              <AlertCircle size={17} color="#DC2626" style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: 13.5, color: '#991B1B', fontWeight: 500 }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)',
                  }}
                />
                <input
                  id="login-email"
                  type="email"
                  className="input"
                  style={{ paddingLeft: 38 }}
                  placeholder="you@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)',
                  }}
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  style={{ paddingLeft: 38, paddingRight: 40 }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%', padding: '12px 18px', marginTop: 4 }}
            >
              {loading ? <span className="spinner" style={{ borderTopColor: '#fff' }} /> : null}
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          {/* Optional Demo Account Helper */}
          <div
            style={{
              marginTop: 18,
              padding: '12px 14px',
              borderRadius: 12,
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-main)' }}>Demo Account:</strong> demo@bitebalance.in
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleDemoFill}>
              <Sparkles size={13} />
              Fill Demo Credentials
            </button>
          </div>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text-secondary)' }}>
            New to BiteBalance?{' '}
            <button
              type="button"
              onClick={() => onSwitchMode('signup')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent-deep)',
                fontWeight: 700,
                padding: 0,
              }}
            >
              Create an account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SignupPage({ onSignup, onSwitchMode, onBackToLanding }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setLoading(true);
    try {
      await onSignup({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      });
    } catch (err) {
      setError(err.message || 'Could not create your account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div style={{ maxWidth: 1120, width: '100%', margin: '0 auto' }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBackToLanding}>
          <ArrowLeft size={15} />
          Back to Home
        </button>
      </div>

      <div className="auth-container">
        <div className="auth-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <BrandLogo size={42} iconSize={21} />
            <div>
              <div className="brand-name" style={{ fontSize: 19 }}>
                BiteBalance
              </div>
              <div className="brand-tagline">Eat Smart. Spend Wise. Bite by Bite.</div>
            </div>
          </div>

          <h1 className="font-display" style={{ fontSize: 24, fontWeight: 800 }}>
            Create your student wallet
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4, marginBottom: 20 }}>
            Sign up in seconds, set your monthly food allowance, and start ordering smartly.
          </p>

          {error && (
            <div className="alert-card danger" style={{ padding: '11px 14px', marginBottom: 16 }}>
              <AlertCircle size={17} color="#DC2626" style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: 13.5, color: '#991B1B', fontWeight: 500 }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="signup-name">
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <User
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)',
                  }}
                />
                <input
                  id="signup-name"
                  type="text"
                  className="input"
                  style={{ paddingLeft: 38 }}
                  placeholder="e.g., Siddhi Kulkarni"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="signup-email">
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)',
                  }}
                />
                <input
                  id="signup-email"
                  type="email"
                  className="input"
                  style={{ paddingLeft: 38 }}
                  placeholder="you@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="signup-password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)',
                  }}
                />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  style={{ paddingLeft: 38, paddingRight: 40 }}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="signup-confirm-password">
                Confirm Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)',
                  }}
                />
                <input
                  id="signup-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  style={{ paddingLeft: 38 }}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%', padding: '12px 18px', marginTop: 4 }}
            >
              {loading ? <span className="spinner" style={{ borderTopColor: '#fff' }} /> : null}
              {loading ? 'Creating Account...' : 'Create Account & Setup Budget'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => onSwitchMode('login')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent-deep)',
                fontWeight: 700,
                padding: 0,
              }}
            >
              Log in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
