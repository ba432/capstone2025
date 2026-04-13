import React, { useState } from 'react';
import { useAuth } from './AuthContext';

const LoginForm = ({ onSwitchToRegister, onShowProgress }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isParentModalOpen, setIsParentModalOpen] = useState(false);
  const [learningKey, setLearningKey] = useState('');
  const [keyError, setKeyError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(username, password);
    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
  };

  const handleLearningKeySubmit = (e) => {
    e.preventDefault();
    if (!learningKey.trim()) {
      setKeyError('Please enter a learning key');
      return;
    }

    // fake success- go straight to progress page
    console.log('Linked with key:', learningKey);
    onShowProgress(); // this switches to the dashboard.

    setIsParentModalOpen(false);
    setLearningKey('');
    setKeyError('');
  };

  const closeModal = () => {
    setIsParentModalOpen(false);
    setLearningKey('');
    setKeyError('');
  };

  return (
    <div className="auth-form">
      <h2>Login to AI Tutor</h2>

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
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        <button type="submit" disabled={loading} className="auth-button">
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p className="auth-switch">
        Don't have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="link-button"
          disabled={loading}
        >
          Register here
        </button>
      </p>

      <div style={{ marginTop: '20px' }}>
        <button
          type="button"
          onClick={() => setIsParentModalOpen(true)}
          style={{
            background: 'none',
            border: '2px solid #4CAF50',
            color: '#4CAF50',
            padding: '10px 20px',
            fontSize: '16px',
            cursor: 'pointer',
            borderRadius: '8px',
          }}
        >
          Are you a parent?
        </button>
      </div>

      {isParentModalOpen && (
        <div className="modal-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
        }}>
          <div className="modal-content" style={{
            background: 'white',
            padding: '30px',
            borderRadius: '12px',
            width: '90%',
            maxWidth: '500px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          }}>
            <h3>See your childs progress</h3>
            <p>Enter your child's learning key to view their progress.</p>

            <form onSubmit={handleLearningKeySubmit}>
              <div className="form-group">
                <label htmlFor="learningKey">Learning Key:</label>
                <input
                  type="text"
                  id="learningKey"
                  value={learningKey}
                  onChange={(e) => {
                    setLearningKey(e.target.value);
                    setKeyError('');
                  }}
                  placeholder="e.g. mRs74jHrK6t2gJHFB"
                  style={{ width: '100%', padding: '10px', fontSize: '16px' }}
                  autoFocus
                />
                {keyError && <div style={{ color: 'red', marginTop: '5px' }}>{keyError}</div>}
              </div>

              <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                <button type="submit" className="auth-button">
                  Link Account
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  style={{
                    background: '#f0f0f0',
                    color: '#333',
                    padding: '10px 20px',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginForm;