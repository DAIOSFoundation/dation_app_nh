// src/components/RightSidebar.jsx
import React from 'react';
import './RightSidebar.css';
import SidebarRightIcon from '../assets/Sidebar Right.png'; // 닫기 아이콘 임포트

// toggleSidebar prop을 추가
function RightSidebar({ isOpen, toggleSidebar }) {
  return (
    <div className={`right-sidebar ${isOpen ? 'open' : 'closed'}`}>
      {/* 새로운 사이드바 헤더 추가 */}
      <div className="sidebar-header">
        <h3>Right Sidebar</h3> {/* 스크린샷에 'Right Sidebar' 텍스트 있음 */}
        <img
          src={SidebarRightIcon}
          alt="Close Sidebar"
          className="icon-button" /* App.css에 정의된 icon-button 스타일 재활용 */
          onClick={toggleSidebar} /* 클릭 시 사이드바 닫기 */
          title="Close Right Sidebar"
        />
      </div>
      <div className="sidebar-content">
        <p>This is where additional information or settings could go.</p>
        <p>Click the icon in the header again to close.</p>
      </div>
    </div>
  );
}

export default RightSidebar;