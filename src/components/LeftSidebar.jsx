// src/components/LeftSidebar.jsx
import React from 'react';
import './LeftSidebar.css';
import CircleAvatar from '../assets/Circle Avatar.png';
import SettingsIcon from '../assets/Settings.png';
import MessageIcon from '../assets/Message.png';
import ElementsIcon from '../assets/elements.png';
import ReactIcon from '../assets/React.png';

// toggleSidebar prop을 제거 (이전에는 App에서 전달했지만, 이제 TopHeader에서만 토글)
function LeftSidebar({ isOpen, chatHistory, selectedMenu, setSelectedMenu }) {
  const handleSettingsClick = () => {
    window.open('https://banya.ai', '_blank');
  };

  return (
    <div className={`left-sidebar ${isOpen ? 'open' : 'closed'}`}> {/* <-- isOpen prop 사용은 유지 */}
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

      <nav className="main-menu">
        <div
          className={`menu-item ${selectedMenu === 'General' ? 'selected' : ''}`}
          onClick={() => setSelectedMenu('General')}
        >
          <img src={MessageIcon} alt="General" />
          <span>General</span>
        </div>
        <div
          className={`menu-item ${selectedMenu === 'Interaction' ? 'selected' : ''}`}
          onClick={() => setSelectedMenu('Interaction')}
        >
          <img src={ElementsIcon} alt="Interaction" />
          <span>Interaction</span>
        </div>
        <div
          className={`menu-item ${selectedMenu === 'Make Prompt' ? 'selected' : ''}`}
          onClick={() => setSelectedMenu('Make Prompt')}
        >
          <img src={ReactIcon} alt="Make Prompt" />
          <span>Make Prompt</span>
        </div>
      </nav>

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