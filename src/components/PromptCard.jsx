// src/components/PromptCard.jsx
import React from 'react';
import './PromptCard.css'; // CSS 임포트 확인
import CalendarIcon from '../assets/cal icon.png';

function PromptCard({ prompt, onClick, isSelected }) {
  return (
    <div
      className={`prompt-card ${isSelected ? 'selected' : ''}`} // <-- 'card' 클래스 제거
      onClick={() => onClick(prompt.id)}
    >
      <h3>{prompt.title}</h3>
      <p>{prompt.description}</p>
      <div className="prompt-footer">
        <img src={CalendarIcon} alt="Calendar" className="calendar-icon" />
        <span>{prompt.date}</span>
      </div>
    </div>
  );
}

export default PromptCard;