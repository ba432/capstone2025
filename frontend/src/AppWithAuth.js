import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./App.css";
import logo from "./bw_logo.png";
import { AuthProvider, useAuth } from './AuthContext';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import ChatHistory from './ChatHistory';
import ChildProgressDashboard from './ChildProgressDashboard';
import ViewProgress from "./ViewProgress";
import TestingScreen from "./TestingScreen";
import UserProfile from "./UserProfile";
import ParentDashboard from "./ParentDashboard";
import LinkStudentPrompt from "./LinkStudentPrompt";

// Markdown renderer component
const MarkdownRenderer = ({ content }) => {
  return (
    <ReactMarkdown 
      className="markdown-content"
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({node, ...props}) => <h1 className="markdown-h1" {...props} />,
        h2: ({node, ...props}) => <h2 className="markdown-h2" {...props} />,
        h3: ({node, ...props}) => <h3 className="markdown-h3" {...props} />,
        strong: ({node, ...props}) => <strong className="markdown-strong" {...props} />,
        em: ({node, ...props}) => <em className="markdown-em" {...props} />,
        ul: ({node, ...props}) => <ul className="markdown-ul" {...props} />,
        ol: ({node, ...props}) => <ol className="markdown-ol" {...props} />,
        li: ({node, ...props}) => <li className="markdown-li" {...props} />,
        code: ({node, inline, ...props}) => 
          inline ? <code className="markdown-code-inline" {...props} /> : <code className="markdown-code-block" {...props} />,
        blockquote: ({node, ...props}) => <blockquote className="markdown-blockquote" {...props} />,
      }}
    >
      {content || ''}
    </ReactMarkdown>
  );
};

// Authentication wrapper component
const AuthScreen = () => {
  const [currentPage, setCurrentPage] = useState('login');

  return (
    <>
      {currentPage === 'login' && (
        <div className="auth-screen">
          <div className="auth-container">
            <div className="auth-logo">
              <img src={logo} alt="AI Tutor" />
              <h1>AI Tutor</h1>
            </div>
            <LoginForm
              onSwitchToRegister={() => setCurrentPage('register')}
              onShowProgress={() => setCurrentPage('progress')} // new prop
            />
          </div>
        </div>
      )}

      {currentPage === 'register' && (
        <div className="auth-screen">
          <div className="auth-container">
            <div className="auth-logo">
              <img src={logo} alt="AI Tutor" />
              <h1>AI Tutor</h1>
            </div>
            <RegisterForm onSwitchToLogin={() => setCurrentPage('login')} />
          </div>
        </div>
      )}

      {currentPage === 'progress' && (
        <ChildProgressDashboard onBack={() => setCurrentPage('login')} />
      )}
    </>
  );
};

// Main chat application component
const ChatApp = () => {
  const [input, setInput] = useState("");
  const [showProgressDashboard, setShowProgressDashboard] = useState(false);
  const [showTestingScreen, setShowTestingScreen] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [showParentDashboard, setShowParentDashboard] = useState(false);
  const [showLinkStudentPrompt, setShowLinkStudentPrompt] = useState(false);
  const [messages, setMessages] = useState([]);
  const [selectedMode, setSelectedMode] = useState("default");
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [showHistory, setShowHistory] = useState(true);
  const chatBoxRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { user, logout, getAuthHeaders } = useAuth();

  // Check if parent needs to link students on first login
  useEffect(() => {
    if (user?.user_type === 'parent' && !user?.has_students) {
      const hasSkippedPrompt = localStorage.getItem('skipped_link_prompt');
      if (!hasSkippedPrompt) {
        setShowLinkStudentPrompt(true);
      } else {
        setShowParentDashboard(true);
      }
    }
  }, [user]);

  useEffect(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved) setIsDarkMode(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  // Load messages when session changes
  useEffect(() => {
    if (currentSessionId) {
      loadSessionMessages(currentSessionId);
    } else {
      setMessages([]);
    }
  }, [currentSessionId]);

  const loadSessionMessages = async (sessionId) => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/chat/sessions/${sessionId}/messages`, {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        }
      });

      if (response.ok) {
        const data = await response.json();
        const formattedMessages = data.messages.map(msg => ({
          role: msg.role,
          content: msg.content,
          mode: msg.role === 'user' ? selectedMode : undefined
        }));
        setMessages(formattedMessages);
      } else {
        console.error('Failed to load messages:', response.status);
        setMessages([]);
      }
    } catch (error) {
      console.error('Failed to load session messages:', error);
      setMessages([]);
    }
  };

  // Detect if user wants to practice wrong answers
  const detectPracticeIntent = (text) => {
    const practicePatterns = [
      /practice.*wrong/i,
      /wrong.*answers/i,
      /mistakes.*made/i,
      /review.*mistakes/i,
      /questions.*got.*wrong/i,
      /missed.*questions/i,
      /practice.*missed/i,
      /help.*with.*mistakes/i,
      /work.*on.*weaknesses/i,
      /improve.*weak/i,
      /struggling.*with/i,
      /problems.*i.*missed/i,
      /what.*did.*i.*get.*wrong/i,
      /incorrect.*answers/i
    ];
    return practicePatterns.some(pattern => pattern.test(text));
  };

  // Fetch wrong answers for context
  const fetchWrongAnswersContext = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/test/wrong-answers', {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        }
      });
      if (response.ok) {
        const data = await response.json();
        return data.wrong_answers || [];
      }
    } catch (error) {
      console.error('Failed to fetch wrong answers:', error);
    }
    return [];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: "user", content: input, mode: selectedMode };
    setMessages((prev) => [...prev, userMessage]);
    const userInput = input;
    setInput("");
    setIsLoading(true);

    try {
      // Check if user wants to practice wrong answers
      let wrongAnswersContext = null;
      if (detectPracticeIntent(userInput)) {
        const wrongAnswers = await fetchWrongAnswersContext();
        if (wrongAnswers.length > 0) {
          // Format wrong answers for context (limit to recent 10)
          wrongAnswersContext = wrongAnswers.slice(0, 10).map(wa => ({
            category: wa.category,
            question: wa.question_text,
            correct_answer: wa.correct_answer,
            user_answer: wa.selected_answer,
            explanation: wa.explanation
          }));
        }
      }

      const response = await fetch('http://127.0.0.1:5000/tutor/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({
          question: userInput,
          subject: selectedMode === 'default' ? 'general' : selectedMode,
          session_id: currentSessionId,
          wrong_answers_context: wrongAnswersContext
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        const aiMessage = {
          role: "ai",
          content: data.answer || "I received your question but couldn't generate a response.",
          confidence: data.confidence_score,
          tokens: data.tokens_used
        };
        setMessages((prev) => [...prev, aiMessage]);
        
        // Update current session ID if it was created
        if (data.session_id && !currentSessionId) {
          setCurrentSessionId(data.session_id);
        }
      } else {
        const errorMessage = {
          role: "ai",
          content: `Sorry, I encountered an error: ${data.error || 'Unknown error'}`,
          isError: true
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (error) {
      const errorMessage = {
        role: "ai",
        content: "Sorry, I'm having trouble connecting to the server. Please try again later.",
        isError: true
      };
      setMessages((prev) => [...prev, errorMessage]);
      console.error('API Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSessionSelect = (sessionId) => {
    setCurrentSessionId(sessionId);
  };

  const handleNewSession = (sessionId) => {
    setCurrentSessionId(sessionId);
    setMessages([]);
  };

  const handleProgView = () => {
    setShowProgressDashboard(true);
  };

  const handleTestingView = () => {
    setShowTestingScreen(true);
  };

  const handleProfileView = () => {
    setShowUserProfile(true);
  };

  const sidebarItems = [];

  // Show Link Student Prompt for new parent users
  if (showLinkStudentPrompt) {
    return (
      <div className={`app ${isDarkMode ? "dark-mode" : ""}`}>
        <LinkStudentPrompt 
          onComplete={() => {
            setShowLinkStudentPrompt(false);
            setShowParentDashboard(true);
          }}
          onSkip={() => {
            localStorage.setItem('skipped_link_prompt', 'true');
            setShowLinkStudentPrompt(false);
            setShowParentDashboard(true);
          }}
        />
      </div>
    );
  }

  // Show Parent Dashboard
  if (showParentDashboard) {
    return (
      <div className={`app ${isDarkMode ? "dark-mode" : ""}`}>
        <ParentDashboard onBack={() => setShowParentDashboard(false)} />
      </div>
    );
  }

  // Show Testing Screen
  if (showTestingScreen) {
    return (
      <div className={`app ${isDarkMode ? "dark-mode" : ""}`}>
        <TestingScreen onBack={() => setShowTestingScreen(false)} />
      </div>
    );
  }

  // Show User Profile
  if (showUserProfile) {
    return (
      <div className={`app ${isDarkMode ? "dark-mode" : ""}`}>
        <UserProfile onBack={() => setShowUserProfile(false)} />
      </div>
    );
  }

  // Show Progress Dashboard
  if (showProgressDashboard) {
    return (
      <div className={`app ${isDarkMode ? "dark-mode" : ""}`}>
        <div className="app-layout">
          <ChildProgressDashboard onBack={() => setShowProgressDashboard(false)} />
        </div>
      </div>
    );
  }

  return (
    <div className={`app ${isDarkMode ? "dark-mode" : ""}`}>
      {/* Chat History Sidebar */}
      {showHistory && (
        <div className="history-sidebar">
          <ViewProgress
           viewProgress={handleProgView}
           onTestingView={handleTestingView}
          />
          <ChatHistory 
            currentSessionId={currentSessionId}
            onSessionSelect={handleSessionSelect}
            onNewSession={handleNewSession}
          />
          {/* Parent Dashboard button - only for parents */}
          {user?.user_type === 'parent' && (
            <button onClick={() => setShowParentDashboard(true)} className="sidebar-parent-btn">
              📊 Parent Dashboard
            </button>
          )}
          {/* Profile button at bottom-left */}
          <button onClick={handleProfileView} className="sidebar-profile-btn">
            👤 My Profile
          </button>
        </div>
      )}

      {/* Main App Layout */}
      <div className="app-layout">
        {/* Header */}
        <div className="header">
          <div className="header-left">
            <button 
              className="toggle-history-btn"
              onClick={() => setShowHistory(!showHistory)}
            >
              {showHistory ? '←' : '→'}
            </button>
            <img src={logo} alt="Logo" className="header-logo" />
            <h1>AI Tutor</h1>
          </div>
          
          <div className="header-right">
            <span className="user-info">Welcome, {user?.username}</span>
            <button onClick={logout} className="logout-btn">
              Logout
            </button>
            <button
              className="theme-toggle"
              onClick={() => setIsDarkMode(!isDarkMode)}
            >
              {isDarkMode ? "☀️" : "🌙"}
            </button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="sidebar">
          {sidebarItems.map((item) => (
            <div key={item.key} className="sidebar-item active">
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-label">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className={`main-content ${messages.length === 0 ? "no-messages" : ""}`}>
          {messages.length > 0 && (
            <div className="chat-box" ref={chatBoxRef}>
              {messages.map((msg, i) => (
                <div key={i} className={`message ${msg.role === "user" ? "user" : "ai"}`}>
                  {msg.role === "ai" ? (
                    <div className="ai-response">
                      <MarkdownRenderer content={msg.content} />
                    </div>
                  ) : (
                    <>{msg.content}</>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="message ai">
                  <div className="ai-response">
                    <div className="voice-wave">
                      <span className="bar"></span>
                      <span className="bar"></span>
                      <span className="bar"></span>
                      <span className="bar"></span>
                      <span className="bar"></span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {messages.length === 0 && (
            <div className="logo-display">
              <img src={logo} alt="Logo" className="logo" />
              <h2>Welcome to AI Tutor</h2>
              <p>Ask me anything and I'll help you learn!</p>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="input-container">
          <form onSubmit={handleSubmit} className="input-form">
          <select
              value={selectedMode}
              onChange={(e) => setSelectedMode(e.target.value)}
              className="mode-dropdown-inline"
            >
              <option value="default">General</option>
              <option value="algebra">Algebra</option>
              <option value="advanced_math">Advanced Math</option>
              <option value="problem_solving">Problem Solving & Data Analysis</option>
              <option value="geometry">Geometry & Trigonometry</option>
              <option value="reading_writing">Reading & Writing</option>
              <option value="craft_structure">Craft & Structure</option>
            </select>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything..."
              disabled={isLoading}
            />
            <button type="submit" disabled={isLoading || !input.trim()}>
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Main App component with authentication
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <img src={logo} alt="AI Tutor" />
        <div>Loading...</div>
      </div>
    );
  }

  return user ? <ChatApp /> : <AuthScreen />;
};

export default App;
