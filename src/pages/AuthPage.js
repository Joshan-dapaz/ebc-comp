import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Auth.css';

// USE YOUR NGROK URL (Ensure no trailing slash)
const API_URL = "https://ef92454dceb8.ngrok-free.app";

function AuthPage({ setToken }) {
  const navigate = useNavigate();
  const [isSignUpActive, setIsSignUpActive] = useState(false);
  const [showOTP, setShowOTP] = useState(false);
  
  // Form Data
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  
  // Feedback
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Clear error when switching forms
  const handlePanelSwitch = (isSignUp) => {
    setIsSignUpActive(isSignUp);
    setError('');
    setShowOTP(false);
    setSuccessMsg('');
    // Clear form fields when switching
    setPhone('');
    setPassword('');
    setUsername('');
    setEmail('');
    setOtp('');
  };

  // --- LOGIN ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/api/login/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true' // <--- ADDS THIS TO BYPASS NGROK WARNING
        },
        body: JSON.stringify({ 
          phone_number: phone.trim(), 
          password 
        })
      });
      
      const data = await res.json();

      if (data.token) {
        // 1. Explicitly Save Token to LocalStorage (Required for reload persistence)
        localStorage.setItem('userToken', data.token);
        
        // 2. Update parent state (if needed)
        setToken(data.token);

        // 3. FORCE FULL SYSTEM REFRESH
        // This clears all React state (Context, Wallet, Settings) and reloads from scratch
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 500);
      } else {
        setError(data.error || 'Invalid phone number or password');
      }
    } catch (err) {
      setError('Connection failed. Please check your network and try again.');
      console.error('Login error:', err);
    }
    
    setLoading(false);
  };

  // --- 1. REGISTER (Request OTP) ---
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Basic validation
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    if (!phone.match(/^[0-9]{10,}$/)) {
      setError('Please enter a valid phone number');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/register/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true' // <--- ADDS THIS
        },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          phone_number: phone.trim(),
          password
        })
      });
      
      const data = await res.json();

      if (res.ok) {
        // Success! Show OTP Input
        setShowOTP(true);
        // OTP only visible in YOUR terminal, so tell user to wait for SMS (simulated)
        setSuccessMsg(`OTP Sent! (Enter code from host terminal)`); 
      } else {
        // Parse error messages
        let errorMsg = 'Registration failed. Please try again.';
        
        if (data.error) {
          errorMsg = data.error;
        } else if (data.username) {
          errorMsg = `Username: ${Array.isArray(data.username) ? data.username[0] : data.username}`;
        } else if (data.phone_number) {
          errorMsg = `Phone: ${Array.isArray(data.phone_number) ? data.phone_number[0] : data.phone_number}`;
        } else if (data.email) {
          errorMsg = `Email: ${Array.isArray(data.email) ? data.email[0] : data.email}`;
        } else if (data.password) {
          errorMsg = `Password: ${Array.isArray(data.password) ? data.password[0] : data.password}`;
        } else if (data.message) {
          errorMsg = data.message;
        }
        
        setError(errorMsg);
      }
    } catch (err) {
      setError('Network error. Please ensure the server is running.');
      console.error('Registration error:', err);
    }
    
    setLoading(false);
  };

  // --- 2. VERIFY OTP ---
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/api/verify-otp/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true' // <--- ADDS THIS
        },
        body: JSON.stringify({ 
          phone_number: phone.trim(), 
          otp: otp.trim() 
        })
      });

      const data = await res.json();

      if (data.token) {
        localStorage.setItem('userToken', data.token);
        setToken(data.token);
        // FORCE FULL SYSTEM REFRESH
        setTimeout(() => { 
          window.location.href = '/dashboard'; 
        }, 500);
      } else {
        setError(data.error || 'Invalid OTP');
      }
    } catch (err) {
      setError('Verification failed.');
      console.error('OTP verification error:', err);
    }
    setLoading(false);
  };

  const containerClass = isSignUpActive ? "right-panel-active" : "";

  return (
    <div className="auth-container">
      <div className={containerClass} id="container">
        
        {/* SIGN UP CONTAINER */}
        <div className="form-container sign-up-container">
          {showOTP ? (
            /* OTP VERIFICATION FORM */
            <form onSubmit={handleVerifyOTP}>
              <h1>Verify Phone</h1>
              <span className="success-text">{successMsg}</span>
              <p>Enter the 6-digit code sent to {phone}</p>
              
              <input
                type="text"
                placeholder="Enter OTP (e.g. 123456)"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
                required
                className="otp-input"
                disabled={loading}
              />
              
              {error && <span className="error-message">⚠️ {error}</span>}
              
              <button type="submit" disabled={loading} className={loading ? 'loading' : ''}>
                <span>{loading ? 'Verifying...' : 'Verify & Login'}</span>
              </button>
            </form>
          ) : (
            /* REGISTRATION FORM */
            <form onSubmit={handleRegister}>
              <h1>Create Account</h1>
              <span>Register to start your journey with EBC</span>
              
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={3}
                disabled={loading}
              />
              
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
              
              <input
                type="tel"
                placeholder="Phone Number (e.g. 0755123456)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                pattern="[0-9]{10,}"
                disabled={loading}
              />
              
              <input
                type="password"
                placeholder="Password (min. 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                disabled={loading}
              />
              
              {error && (
                <span className="error-message">
                  ⚠️ {error}
                </span>
              )}
              
              <button 
                type="submit" 
                disabled={loading}
                className={loading ? 'loading' : ''}
              >
                <span>{loading ? 'Creating Account...' : 'Sign Up'}</span>
              </button>
            </form>
          )}
        </div>

        {/* SIGN IN CONTAINER */}
        <div className="form-container sign-in-container">
          <form onSubmit={handleLogin}>
            <h1>Welcome Back</h1>
            <span>Sign in to access your dashboard</span>
            
            <input
              type="tel"
              placeholder="Phone Number (e.g. 0755123456)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              disabled={loading}
            />
            
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
            
            <a href="#forgot">Forgot your password?</a>
            
            {error && (
              <span className="error-message">
                ⚠️ {error}
              </span>
            )}
            
            <button 
              type="submit" 
              disabled={loading}
              className={loading ? 'loading' : ''}
            >
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
            </button>
          </form>
        </div>

        {/* OVERLAY CONTAINER */}
        <div className="overlay-container">
          <div className="overlay">
            
            {/* Left Panel - Show when on Sign Up */}
            <div className="overlay-panel overlay-left">
              <h1>Welcome Back!</h1>
              <p>
                Already have an account? Sign in to access your dashboard 
                and continue managing your projects.
              </p>
              <button 
                className="ghost" 
                onClick={() => handlePanelSwitch(false)}
                type="button"
              >
                Sign In
              </button>
            </div>
            
            {/* Right Panel - Show when on Sign In */}
            <div className="overlay-panel overlay-right">
              <h1>Hello, Friend!</h1>
              <p>
                New to EBC? Create an account and start your journey 
                with us today. It only takes a minute!
              </p>
              <button 
                className="ghost" 
                onClick={() => handlePanelSwitch(true)}
                type="button"
              >
                Sign Up
              </button>
            </div>
            
          </div>
        </div>
        
      </div>
    </div>
  );
}

export default AuthPage;