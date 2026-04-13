import React, { useState, useEffect } from 'react';

// Subjects matching the SAT test bank categories (same as ChildProgressDashboard)
const SUBJECTS = [
  { s: "Algebra",                         p: 62, c: "#FF9800" },
  { s: "Advanced Math",                   p: 91, c: "#9C27B0" },
  { s: "Problem Solving",                 p: 70, c: "#00BCD4" },
  { s: "Geometry & Trig",                 p: 88, c: "#E91E63" },
  { s: "Reading & Writing",               p: 85, c: "#1DA1F2" },
  { s: "Craft & Structure",               p: 78, c: "#4CAF50" },
];

// Animated circle that fills as the number counts up
function AnimatedCircle({ subject, isDarkMode }) {
  const [currentProgress, setCurrentProgress] = useState(0);
  
  useEffect(() => {
    if (currentProgress >= subject.p) return;
    const t = setTimeout(() => setCurrentProgress(c => Math.min(c + 1, subject.p)), 25);
    return () => clearTimeout(t);
  }, [currentProgress, subject.p]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <div
        style={{
          flexShrink: 0,
          width: 50,
          height: 50,
          borderRadius: "50%",
          background: `conic-gradient(${subject.c} ${currentProgress}%, ${isDarkMode ? '#34495e' : '#eee'} ${currentProgress}%)`,
          padding: 4,
          transition: "background 0.1s ease",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            background: isDarkMode ? "#2c3e50" : "#fff",
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            fontWeight: "bold",
            fontSize: "10px",
            color: subject.c,
          }}
        >
          {currentProgress}%
        </div>
      </div>
      <span style={{ fontSize: "9px", color: isDarkMode ? "#bdc3c7" : "#666", textAlign: "center", maxWidth: 60 }}>
        {subject.s}
      </span>
    </div>
  );
}

export default function TinyCircles() {
  // Check if dark mode is active by looking at the parent app class
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const checkDarkMode = () => {
      const app = document.querySelector('.app');
      setIsDarkMode(app?.classList.contains('dark-mode') || false);
    };
    
    checkDarkMode();
    // Use MutationObserver to detect class changes
    const observer = new MutationObserver(checkDarkMode);
    const app = document.querySelector('.app');
    if (app) {
      observer.observe(app, { attributes: true, attributeFilter: ['class'] });
    }
    
    return () => observer.disconnect();
  }, []);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: "12px",
        background: isDarkMode ? "#2c3e50" : "#f9f9f9",
        padding: "12px",
      }}
    >
      {SUBJECTS.map((s, i) => (
        <AnimatedCircle key={i} subject={s} isDarkMode={isDarkMode} />
      ))}
    </div>
  );
}