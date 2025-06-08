// src/components/RightSidebar.jsx
import React from 'react';
import './RightSidebar.css';
import SidebarRightIcon from '../assets/Sidebar Right.png'; // 닫기 아이콘 임포트

// toggleSidebar prop을 추가
// selectedMenu prop을 추가
function RightSidebar({ isOpen, toggleSidebar, apiCallLogs, selectedMenu }) {
  // Interaction 메뉴일 때는 'Source' 타입 로그를 표시하지 않음
  const filteredApiCallLogs = selectedMenu === 'Interaction'
    ? apiCallLogs.filter(log => log.type !== 'Source')
    : apiCallLogs;

  return (
    <div className={`right-sidebar ${isOpen ? 'open' : 'closed'}`}>
      {/* 새로운 사이드바 헤더 추가 */}
      <div className="sidebar-header">
        <h3>Agent Action Status</h3> {/* 스크린샷에 'Right Sidebar' 텍스트 있음 */}
        <img
          src={SidebarRightIcon}
          alt="Close Sidebar"
          className="icon-button" /* App.css에 정의된 icon-button 스타일 재활용 */
          onClick={toggleSidebar} /* 클릭 시 사이드바 닫기 */
          title="Close Right Sidebar"
        />
      </div>
      <div className="sidebar-content">
        {filteredApiCallLogs.length === 0 ? (
          <p className="no-logs-message">Agent 동작 내역이 없습니다.</p>
        ) : (
          <ul className="api-call-log-list">
            {filteredApiCallLogs.map((log, index) => (
              <li
                key={log.id}
                // log.type.toLowerCase() 클래스를 li에 추가하여 카드 전체 색상 변경
                className={`api-call-log-item ${log.status === 'fading-out' ? 'fading-out' : ''} ${log.type.toLowerCase()}`} 
                style={{ animationDelay: `${index * 0.1}s` }} // 순차적 애니메이션
              >
                {log.type !== 'Source' && ( // Only show arrow, timestamp, and type for non-source types
                  <div className="log-header">
                    <span className="log-arrow">▶</span>
                    <span className="log-timestamp">[{log.timestamp}]</span>
                    <span className="log-type">{log.type}:</span>
                  </div>
                )}
                <span className="log-message">{log.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default RightSidebar;
