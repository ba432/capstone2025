import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import './UserProfile.css';

const UserProfile = ({ onBack }) => {
  const [profile, setProfile] = useState(null);
  const [wrongAnswers, setWrongAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('progress');
  const [copiedCode, setCopiedCode] = useState(false);
  const { getAuthHeaders, user } = useAuth();

  useEffect(() => {
    loadProfile();
    loadWrongAnswers();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/user/profile', {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        }
      });
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadWrongAnswers = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/test/wrong-answers', {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        }
      });
      if (response.ok) {
        const data = await response.json();
        setWrongAnswers(data.wrong_answers);
      }
    } catch (error) {
      console.error('Failed to load wrong answers:', error);
    }
  };

  const copyStudentCode = () => {
    if (profile?.student_code) {
      navigator.clipboard.writeText(profile.student_code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const getCategoryDisplayName = (category) => {
    const names = {
      'algebra': 'Algebra',
      'advanced_math': 'Advanced Math',
      'problem_solving': 'Problem Solving & Data Analysis',
      'geometry': 'Geometry & Trigonometry',
      'reading_writing': 'Reading & Writing',
      'craft_structure': 'Craft and Structure'
    };
    return names[category] || category;
  };

  const getPerformanceMessage = (percentage) => {
    if (percentage >= 90) return "Doing great in this subject! 🌟";
    if (percentage >= 80) return "Strong understanding, working on up! 💪";
    if (percentage >= 70) return "Needs work 📚";
    return "Should be a priority ⚠️";
  };

  if (loading) {
    return (
      <div className="user-profile">
        <div className="profile-header">
          <button className="back-btn" onClick={onBack}>← Back</button>
          <h1>My Profile</h1>
        </div>
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="user-profile">
      <div className="profile-header">
        <button className="back-btn" onClick={onBack}>← Back</button>
        <h1>My Profile</h1>
      </div>

      {/* User Info Card */}
      <div className="profile-card user-info-card">
        <div className="user-avatar">
          {profile?.username?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div className="user-details">
          <h2>{profile?.username}</h2>
          <p className="user-email">{profile?.email}</p>
          <p className="user-since">Member since {new Date(profile?.created_at).toLocaleDateString()}</p>
        </div>
      </div>

      {/* Student Code Card */}
      <div className="profile-card student-code-card">
        <h3>Your Student Code</h3>
        <p className="code-description">
          Share this code with a parent so they can view your progress.
        </p>
        <div className="code-display">
          <span className="code">{profile?.student_code}</span>
          <button className="copy-btn" onClick={copyStudentCode}>
            {copiedCode ? '✓ Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button 
          className={`tab-btn ${activeTab === 'progress' ? 'active' : ''}`}
          onClick={() => setActiveTab('progress')}
        >
          Progress
        </button>
        <button 
          className={`tab-btn ${activeTab === 'review' ? 'active' : ''}`}
          onClick={() => setActiveTab('review')}
        >
          Review Mistakes ({wrongAnswers.length})
        </button>
      </div>

      {/* Progress Tab */}
      {activeTab === 'progress' && (
        <div className="progress-section">
          {/* Overall Stats */}
          <div className="overall-stats">
            <div className="stat-card">
              <span className="stat-value">{profile?.total_attempted || 0}</span>
              <span className="stat-label">Questions Attempted</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{profile?.total_correct || 0}</span>
              <span className="stat-label">Correct Answers</span>
            </div>
            <div className="stat-card highlight">
              <span className="stat-value">{profile?.overall_percentage || 0}%</span>
              <span className="stat-label">Overall Score</span>
            </div>
          </div>

          {/* Subject Progress */}
          <div className="profile-card">
            <h3>Progress by Subject</h3>
            {profile?.subject_progress && Object.keys(profile.subject_progress).length > 0 ? (
              <div className="subject-progress-list">
                {Object.entries(profile.subject_progress).map(([category, data]) => (
                  <div key={category} className="subject-progress-item">
                    <div className="subject-info">
                      <span className="subject-name">{getCategoryDisplayName(category)}</span>
                      <span className="subject-stats">
                        {data.total_correct} / {data.total_attempted}
                      </span>
                    </div>
                    <div className="progress-bar-container">
                      <div 
                        className="progress-bar-fill"
                        style={{ width: `${data.percentage}%` }}
                      />
                    </div>
                    <span className="percentage">{data.percentage}%</span>
                    <div className="performance-message">{getPerformanceMessage(data.percentage)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-data">No progress data yet. Start taking tests to see your progress!</p>
            )}
          </div>
        </div>
      )}

      {/* Review Tab */}
      {activeTab === 'review' && (
        <div className="review-section">
          {wrongAnswers.length > 0 ? (
            <div className="wrong-answers-list">
              {wrongAnswers.map((item, index) => (
                <div key={item.id} className="wrong-answer-card">
                  <div className="wrong-answer-header">
                    <span className="category-badge">{getCategoryDisplayName(item.category)}</span>
                    <span className="date">{new Date(item.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="question">{item.question_text}</p>
                  <div className="answers-comparison">
                    <div className="your-answer">
                      <span className="label">Your answer:</span>
                      <span className="answer incorrect">{item.selected_answer}</span>
                    </div>
                    <div className="correct-answer">
                      <span className="label">Correct answer:</span>
                      <span className="answer correct">{item.correct_answer}</span>
                    </div>
                  </div>
                  {item.explanation && (
                    <div className="explanation">
                      <strong>Explanation:</strong> {item.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="profile-card">
              <p className="no-data">No mistakes to review! Keep up the great work!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UserProfile;
