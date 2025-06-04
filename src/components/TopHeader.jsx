// src/components/TopHeader.jsx
import React from 'react';
import './TopHeader.css';
import SidebarLeftIcon from '../assets/Sidebar Left.png'; // 좌측 사이드바 토글 아이콘 임포트
import SidebarRightIcon from '../assets/Sidebar Right.png'; // 우측 사이드바 토글 아이콘 임포트

// isLeftSidebarOpen과 toggleLeftSidebar prop 추가
function TopHeader({ selectedLLM, setSelectedLLM, toggleRightSidebar, isRightSidebarOpen, toggleLeftSidebar, isLeftSidebarOpen }) {
  const llmModels = [
    'Banya Gemma 27B Tuned',
    'Banya Code 8B Tuned',
  ];

  return (
    <header className="top-header">
      <div className="header-left">
        {/* 좌측 사이드바 토글 아이콘 활성화 및 회전 클래스 추가 */}
        <img
          src={SidebarLeftIcon}
          alt="Toggle Left Sidebar"
          className={`icon-button ${isLeftSidebarOpen ? 'rotate-open' : 'rotate-closed'}`}
          onClick={toggleLeftSidebar}
          title="Toggle Left Sidebar"
        />
        <span className="playground-text">Playground</span>
        <select
          value={selectedLLM}
          onChange={(e) => setSelectedLLM(e.target.value)}
          className="llm-select-box"
        >
          {llmModels.map((model) => (
            <option key={model} value={model}>{model}</option>
          ))}
        </select>
      </div>

      <div className="header-right">
        <button className="new-chat-button">+ New chat</button>
        {/* isRightSidebarOpen이 false일 때만 아이콘을 렌더링 (사이드바가 닫혀있을 때만 보임) */}
        {!isRightSidebarOpen && (
          <img
            src={SidebarRightIcon}
            alt="Toggle Right Sidebar"
            className="icon-button"
            onClick={toggleRightSidebar}
            title="Toggle Right Sidebar"
          />
        )}
      </div>
    </header>
  );
}

export default TopHeader;