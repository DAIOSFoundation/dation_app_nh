import React from 'react';
import './TopHeader.css';
import SidebarLeftIcon from '../assets/Sidebar Left.png'; // 좌측/우측 사이드바 접기 아이콘으로 사용
import SidebarRightIcon from '../assets/Sidebar Right.png'; // 좌측/우측 사이드바 열기 아이콘으로 사용

function TopHeader({ selectedLLM, setSelectedLLM, toggleRightSidebar, isRightSidebarOpen, toggleLeftSidebar, isLeftSidebarOpen }) {
  const llmModels = [
    'Banya Gemma 27B Tuned',
    'Banya Code 8B Tuned',
  ];

  return (
    <header className="top-header">
      <div className="header-left">
        {/* 좌측 사이드바 토글 아이콘: isLeftSidebarOpen 상태에 따라 아이콘 변경 */}
        <img
          src={isLeftSidebarOpen ? SidebarLeftIcon : SidebarRightIcon}
          alt="Toggle Left Sidebar"
          className="icon-button left-sidebar-toggle"
          onClick={toggleLeftSidebar}
          title={isLeftSidebarOpen ? "Close Left Sidebar" : "Open Left Sidebar"}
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
        {/* 우측 사이드바 토글 아이콘: isRightSidebarOpen 상태에 따라 아이콘 변경 */}
        <img
          src={isRightSidebarOpen ? SidebarLeftIcon : SidebarRightIcon} // 요청에 따라 닫을 때 Sidebar Left.png, 열 때 Sidebar Right.png
          alt="Toggle Right Sidebar"
          className="icon-button"
          onClick={toggleRightSidebar}
          title={isRightSidebarOpen ? "Close Right Sidebar" : "Open Right Sidebar"}
        />
      </div>
    </header>
  );
}

export default TopHeader;