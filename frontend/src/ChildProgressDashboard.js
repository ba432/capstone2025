import React, { useState, useEffect } from "react";
import "./ChildProgressDashboard.css";
import { useAuth } from "./AuthContext";

// Only subjects that exist in the SAT test bank
const SUBJECTS = [
  { s: "Algebra",                         p: 62, c: "#FF9800" },
  { s: "Advanced Math",                   p: 91, c: "#9C27B0" },
  { s: "Problem Solving & Data Analysis", p: 70, c: "#00BCD4" },
  { s: "Geometry & Trigonometry",         p: 88, c: "#E91E63" },
  { s: "Reading & Writing",               p: 85, c: "#1DA1F2" },
  { s: "Craft & Structure",               p: 78, c: "#4CAF50" },
];

// Hook that returns animated value from 0 to target
function useAnimatedValue(to, duration = 1200, start = false) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;
    
    let frame;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const nextValue = Math.round(progress * to);
      setValue(nextValue);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, duration, start]);

  return value;
}

// Get performance message based on percentage
function getPerformanceMessage(percentage) {
  if (percentage >= 90) return "Doing great in this subject! 🌟";
  if (percentage >= 80) return "Strong understanding, working on up! 💪";
  if (percentage >= 70) return "Needs work 📚";
  return "Should be a priority ⚠️";
}

// Subject card with animated gauge that fills as number ticks up
function SubjectCard({ subject, index, visible }) {
  const animatedValue = useAnimatedValue(subject.p, 1200, visible);
  
  return (
    <article
      className={`subject-card ${visible ? "subject-card--visible" : ""}`}
      style={{ transitionDelay: `${index * 80}ms` }}
    >
      <div className="subject-ring">
        <div
          className="subject-ring__outer"
          style={{
            background: `conic-gradient(${subject.c} ${animatedValue}%, #eee 0%)`,
          }}
        >
          <div className="subject-ring__inner">
            <span style={{ color: subject.c }}>
              {animatedValue}%
            </span>
          </div>
        </div>
      </div>

      <div className="subject-text">
        <div className="subject-name">{subject.s}</div>
        <div className="subject-subline">{getPerformanceMessage(subject.p)}</div>
      </div>
    </article>
  );
}

export default function ChildProgressDashboard({ onBack }) {
  const [visible, setVisible] = useState(false);
  const { user, getAuthHeaders } = useAuth();

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="progress-page">
      <header className="progress-header">
        <button className="progress-back" onClick={onBack}>
          ← Back
        </button>
        <div>
          <h2>{user?.username}’s Progress</h2>
          <p>Overview of recent learning performance by subject.</p>
        </div>
      </header>

      <section className="progress-summary-row">
        <div className="summary-chip">
          <span className="summary-label">Overall Avg</span>
          <span className="summary-value">
            {Math.round(
              SUBJECTS.reduce((acc, x) => acc + x.p, 0) / SUBJECTS.length
            )}
            %
          </span>
        </div>
        <div className="summary-chip subtle">
          <span className="summary-label">Last updated</span>
          <span className="summary-value">Today</span>
        </div>
      </section>

      <section className="subject-grid">
        {SUBJECTS.map((x, i) => (
          <SubjectCard key={x.s} subject={x} index={i} visible={visible} />
        ))}
      </section>

      <footer className="progress-footer">
        Updates daily · AI Tutor
      </footer>
    </div>
  );
}
