// src/components/RightSidebar.jsx
import React, { useMemo } from 'react';
import './RightSidebar.css';
import SidebarRightIcon from '../assets/Sidebar Right.png'; // 닫기 아이콘 임포트

// toggleSidebar prop을 추가
// selectedMenu prop을 추가
function RightSidebar({ isOpen, toggleSidebar, apiCallLogs, selectedMenu }) {
  const processedLogs = useMemo(() => {
    // 1. selectedMenu에 따라 초기 필터링 (Interaction 메뉴일 때 Source 로그 제외)
    const logsAfterMenuFilter = selectedMenu === 'Interaction'
      ? apiCallLogs.filter(log => log.type !== 'Source')
      : apiCallLogs;

    // 2. Source 로그와 Non-Source 로그 분리
    const sourceLogs = logsAfterMenuFilter.filter(log => log.type === 'Source');
    const nonSourceLogs = logsAfterMenuFilter.filter(log => log.type !== 'Source');

    // 3. Source 로그를 유사도(similarity) 기준으로 내림차순 정렬
    // similarity가 없는 경우를 대비하여 0으로 처리
    sourceLogs.sort((a, b) => parseFloat(b.similarity || 0) - parseFloat(a.similarity || 0));

    // 4. Source 로그를 먼저 배치하고, 그 뒤에 Non-Source 로그를 배치
    // Non-Source 로그는 기존 순서(대부분 시간순)를 유지
    return [...sourceLogs, ...nonSourceLogs];
  }, [apiCallLogs, selectedMenu]);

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
        {processedLogs.length === 0 ? (
          <p className="no-logs-message">Agent 동작 내역이 없습니다.</p>
        ) : (
          <ul className="api-call-log-list">
            {processedLogs.map((log, index) => (
              <li
                key={log.id}
                // log.type.toLowerCase() 클래스를 li에 추가하여 카드 전체 색상 변경
                className={`api-call-log-item ${log.status === 'fading-out' ? 'fading-out' : ''} ${log.type.toLowerCase()}`} 
                style={{ animationDelay: `${index * 0.1}s` }} // 순차적 애니메이션
              >
                <div className="log-header">
                  {log.type === 'Source' ? (
                    <>
                      {log.similarity && (
                        <span className="log-similarity">{parseFloat(log.similarity).toFixed(0)}%</span>
                      )}
                      {log.sourceInfo && ( // NEW: Source metadata
                        <span className="log-source-metadata">{log.sourceInfo}</span>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="log-arrow">▶</span>
                      <span className="log-timestamp">[{log.timestamp}]</span>
                      <span className="log-type">{log.type}:</span>
                    </>
                  )}
                </div>
                {log.type !== 'Source' && ( // Source 타입이 아닐 때만 log.message 렌더링
                  <span className="log-message">
                    {log.message}
                    {log.type === 'LLM' && log.status === 'active' && (
                      <span className="loading-dots"><span>.</span><span>.</span><span>.</span></span>
                    )}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default RightSidebar;
