import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, CheckCircle, ArrowRight } from 'lucide-react';
import './DiagnosticQuiz.css';

const questions = [
  {
    topic: 'Kinematics',
    text: 'A particle starts from rest and accelerates at 2 m/s² for 5 seconds. What is its final velocity?',
    options: ['5 m/s', '10 m/s', '20 m/s', '2.5 m/s'],
    correct: 1
  },
  {
    topic: 'Center of Mass',
    text: 'For a uniform semi-circular solid disc of radius R, where does the Center of Mass lie from its center along the axis of symmetry?',
    options: ['4R/3π', '3R/8', '2R/π', 'R/2'],
    correct: 0
  },
  {
    topic: 'Rotational Dynamics',
    text: 'A solid sphere rolls down an incline without slipping. Which force prevents slipping and what is the work done by it?',
    options: [
      'Normal Force, Work is Non-Zero', 
      'Static Friction, Work is Zero', 
      'Kinetic Friction, Work is Negative', 
      'Gravity, Work is Positive'
    ],
    correct: 1
  }
];

export default function DiagnosticQuiz({ user }) {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSelect = (index) => {
    const newAnswers = [...answers];
    newAnswers[currentQ] = index;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      submitQuiz();
    }
  };

  const submitQuiz = async () => {
    setIsSubmitting(true);
    try {
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const isCorrect = answers[i] === q.correct;
        
        // Custom logic: q[0] is kinematics. q[1] is CM (root_cause if failed). q[2] is Rotation.
        let status = 'mastered';
        if (!isCorrect) {
          if (i === 1) status = 'root_cause';
          else status = 'failed';
        }
        
        await fetch(`/api/students/${user.id}/progress`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic: q.topic, status })
        });
      }
      navigate('/student/tree');
    } catch (err) {
      console.error(err);
      alert("Failed to submit quiz results to backend.");
      setIsSubmitting(false);
    }
  };

  const question = questions[currentQ];

  return (
    <div className="quiz-container">
      <div className="quiz-card glass-panel animate-slide-up">
        <div className="quiz-header">
          <Target className="text-accent-primary" size={32} />
          <h2>JEE Physics Readiness Check</h2>
          <p>Let's map out your conceptual strengths in Mechanics.</p>
        </div>

        <div className="quiz-progress">
          Question {currentQ + 1} of {questions.length}
          <div className="progress-bar-bg">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="question-content">
          <h3>{question.text}</h3>
          
          <div className="options-grid">
            {question.options.map((opt, i) => (
              <button 
                key={i}
                className={`option-btn ${answers[currentQ] === i ? 'selected' : ''}`}
                onClick={() => handleSelect(i)}
              >
                <div className="opt-indicator">
                  {answers[currentQ] === i && <CheckCircle size={16} />}
                </div>
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="quiz-footer">
          <button 
            className="next-btn"
            disabled={answers[currentQ] === undefined || isSubmitting}
            onClick={handleNext}
          >
            {isSubmitting ? 'Analyzing Responses...' : (currentQ === questions.length - 1 ? 'Generate Map' : 'Next Question')}
            {!isSubmitting && <ArrowRight size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}
