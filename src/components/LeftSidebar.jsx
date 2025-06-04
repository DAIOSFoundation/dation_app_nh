import React from 'react';
import './LeftSidebar.css';
import CircleAvatar from '../assets/Circle Avatar.png';
import SettingsIcon from '../assets/Settings.png';
import MessageIcon from '../assets/Message.png';
import ElementsIcon from '../assets/elements.png';
import ReactIcon from '../assets/React.png';

function LeftSidebar({ isOpen, chatHistory }) {
  const handleSettingsClick = () => {
    window.open('https://banya.ai', '_blank');
  };

  return (
    // position: fixed와 transform을 사용하여 슬라이드 애니메이션 구현
    <div className={`left-sidebar ${isOpen ? 'open' : 'closed'}`}>
      {/* Sidebar Header */}
      <div className="sidebar-header">
        <div className="profile-section">
          <img src={CircleAvatar} alt="Profile Avatar" className="profile-avatar" />
          <span className="profile-name">Beyondai Hwang</span>
        </div>
        <img
          src={SettingsIcon}
          alt="Settings"
          className="settings-icon"
          onClick={handleSettingsClick}
          title="Open Banya.ai Settings"
        />
      </div>

      {/* Main Menu */}
      <nav className="main-menu">
        <div className="menu-item">
          <img src={MessageIcon} alt="General" />
          <span>General</span>
        </div>
        <div className="menu-item">
          <img src={ElementsIcon} alt="Interaction" />
          <span>Interaction</span>
        </div>
        <div className="menu-item">
          <img src={ReactIcon} alt="Make Prompt" />
          <span>Make Prompt</span>
        </div>
      </nav>

      {/* Chat History */}
      <div className="chat-history-section">
        <div className="chat-history-header">
          <span>CHAT HISTORY</span>
          <span className="dropdown-arrow">▼</span>
        </div>
        <ul className="chat-history-list">
          {chatHistory.map((item, index) => (
            <li key={index} className="chat-history-item">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default LeftSidebar;