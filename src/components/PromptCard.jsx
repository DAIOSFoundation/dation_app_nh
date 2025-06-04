import React from 'react';
import './PromptCard.css';
import CalendarIcon from '../assets/cal icon.png';

function PromptCard({ prompt }) {
  return (
    <div className="prompt-card card">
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