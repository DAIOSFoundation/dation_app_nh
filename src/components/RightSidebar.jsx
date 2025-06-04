import React from 'react';
import './RightSidebar.css';
import SidebarLeftIcon from '../assets/Sidebar Left.png'; // 닫기 아이콘

function RightSidebar({ isOpen, toggleSidebar }) { // toggleSidebar prop을 받음
  return (
    <div className={`right-sidebar ${isOpen ? 'open' : 'closed'}`}>
      {/* 우측 사이드바 헤더 및 닫기 아이콘 */}
      <div className="sidebar-header-right">
        <h3>Right Sidebar</h3>
        <img
          src={SidebarLeftIcon} // 요청에 따라 Sidebar Left.png 사용
          alt="Close Sidebar"
          className="icon-button close-sidebar-icon"
          onClick={toggleSidebar} // 클릭 시 사이드바 닫기
          title="Close Right Sidebar"
        />
      </div>
      <div className="sidebar-content">
        <p>This is where additional information or settings could go.</p>
        <p>Click the icon in the header or here again to close.</p>
      </div>
    </div>
  );
}

export default RightSidebar;