/**
 * ScoreIndicator Component
 * Displays candidate's average score as visual dots (0-5 scale)
 */

import React from 'react';
import './Kanban.css';

interface ScoreIndicatorProps {
  score: number;
}

const ScoreIndicator: React.FC<ScoreIndicatorProps> = ({ score }) => {
  // Clamp score between 0 and 5, then round to nearest integer
  const filledDots = Math.max(0, Math.min(5, Math.round(score)));
  
  return (
    <div 
      className="score-indicator" 
      aria-label={`Puntuación: ${score}/5`}
      role="img"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <span
          key={index}
          className={`score-dot ${index < filledDots ? 'filled' : 'empty'}`}
          aria-hidden="true"
        >
          ●
        </span>
      ))}
    </div>
  );
};

export default ScoreIndicator;
