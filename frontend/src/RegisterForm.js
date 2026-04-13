import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import './RegisterForm.css';

const RegisterForm = ({ onSwitchToLogin }) => {
  const [step, setStep] = useState('role'); // 'role' or 'details'
  const [userType, setUserType] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleRoleSelect = (role) => {
    setUserType(role);
    setStep('details');
  };

  const handleBackToRole = () => {
    setStep('role');
    setError('');
  };

  const validateForm = () => {
    if (username.length < 3) {
      setError('Username must be at least 3 characters long');
      return false;
    }
    
    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return false;
    }
    
    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return false;
    }
    
    if (!/(?=.*[a-zA-Z])(?=.*\d)/.test(password)) {
      setError('Password must contain both letters and numbers');
      return false;
    }
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);

    const result = await register(username, email, password, userType);
    
    if (!result.success) {
      setError(result.error);
    }
    
    setLoading(false);
  };

  // Role Selection Screen
  if (step === 'role') {
    return (
      <div className="auth-form">
        <h2>Join AI Tutor</h2>
        <p className="role-subtitle">Select your account type</p>
        
        <div className="role-selection">
          <button 
            type="button"
            className="role-card student-card"
            onClick={() => handleRoleSelect('student')}
          >
            <div className="role-icon">📚</div>
            <h3>I'm a Student</h3>
            <p>Practice tests, get help with homework, and track your progress</p>
          </button>
          
          <button 
            type="button"
            className="role-card parent-card"
            onClick={() => handleRoleSelect('parent')}
          >
            <div className="role-icon">👨‍👩‍👧</div>
            <h3>I'm a Parent</h3>
            <p>Monitor your child's progress and see their learning journey</p>
          </button>
        </div>
        
        <p className="auth-switch">
          Already have an account?{' '}
          <button 
            type="button" 
            onClick={onSwitchToLogin}
            className="link-button"
          >
            Login here
          </button>
        </p>
      </div>
    );
  }

  // Registration Details Form
  return (
    <div className="auth-form">
      <button type="button" className="back-to-role" onClick={handleBackToRole}>
        ← Back
      </button>
      <h2>Register as {userType === 'parent' ? 'Parent' : 'Student'}</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="username">Username:</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            required
            disabled={loading}
            minLength="3"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            disabled={loading}
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="password">Password:</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            disabled={loading}
            minLength="8"
          />
          <small>Must be at least 8 characters with letters and numbers</small>
        </div>
        
        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm Password:</label>
          <input
            type="password"
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            required
            disabled={loading}
          />
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <button type="submit" disabled={loading} className="auth-button">
          {loading ? 'Creating Account...' : 'Register'}
        </button>
      </form>
      
      <p className="auth-switch">
        Already have an account?{' '}
        <button 
          type="button" 
          onClick={onSwitchToLogin}
          className="link-button"
          disabled={loading}
        >
          Login here
        </button>
      </p>
    </div>
  );
};

export default RegisterForm;
