import React from 'react';
import './LeftSidebar.css';
import CircleAvatar from '../assets/Circle Avatar.png';
import SettingsIcon from '../assets/Settings.png';
import MessageIcon from '../assets/Message.png';
import ElementsIcon from '../assets/elements.png';
import ReactIcon from '../assets/React.png';

// 메뉴 아이템 데이터를 배열로 정의
const menuItems = [
  { name: 'General', icon: MessageIcon },
  { name: 'Interaction', icon: ElementsIcon },
  { name: 'Make Prompt', icon: ReactIcon },
];

function LeftSidebar({ isOpen, chatHistory, activeMenuItem, setActiveMenuItem }) { // props에 activeMenuItem 추가
  const handleSettingsClick = () => {
    window.open('https://banya.ai', '_blank');
  };

  return (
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
        {menuItems.map((item) => (
          <div
            key={item.name}
            className={`menu-item ${activeMenuItem === item.name ? 'active' : ''}`} // active 클래스 동적 적용
            onClick={() => setActiveMenuItem(item.name)} // 클릭 시 activeMenuItem 업데이트
          >
            <img src={item.icon} alt={item.name} />
            <span>{item.name}</span>
          </div>
        ))}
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