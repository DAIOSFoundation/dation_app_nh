// src/components/RightSidebar.jsx
import React, { useMemo } from 'react';
import './RightSidebar.css';
import SidebarRightIcon from '../assets/Sidebar Right.png'; // 닫기 아이콘 임포트
import { calculateSimilarity } from '../utils/textSimilarity'; // NEW

// toggleSidebar prop을 추가
// selectedMenu prop을 추가
// lastLlmOutput prop을 추가
function RightSidebar({ isOpen, toggleSidebar, apiCallLogs, selectedMenu, lastLlmOutput }) { // NEW: lastLlmOutput prop
  const processedLogs = useMemo(() => {
    // 1. selectedMenu에 따라 초기 필터링 (Interaction 메뉴일 때 Source 로그 제외)
    // 사용자 요청: 출처 카드가 사라지지 않도록 이 필터링 로직을 제거합니다.
    const logsAfterMenuFilter = apiCallLogs; // 모든 apiCallLogs를 사용합니다.

    // 2. Source 로그와 Non-Source 로그 분리
    let sourceLogs = logsAfterMenuFilter.filter(log => log.type === 'Source');
    const nonSourceLogs = logsAfterMenuFilter.filter(log => log.type !== 'Source');

    // NEW: Source 로그 중복 제거 로직
    // sourceInfo를 기준으로 중복을 제거하고, 유사도(similarity)가 더 높은 로그를 유지합니다.
    const uniqueSourceLogsMap = new Map(); // sourceInfo를 키로 사용
    sourceLogs.forEach(log => {
      if (log.sourceInfo) {
        const existingLog = uniqueSourceLogsMap.get(log.sourceInfo);
        // 맵에 없거나, 현재 로그의 유사도가 기존 로그보다 높으면 맵에 추가/업데이트
        // 여기서의 similarity는 RAG의 question-document similarity를 의미
        if (!existingLog || parseFloat(log.similarity || 0) > parseFloat(existingLog.similarity || 0)) {
          uniqueSourceLogsMap.set(log.sourceInfo, log);
        }
      } else {
        // sourceInfo가 없는 Source 로그는 ID를 키로 사용하여 고유하게 처리 (중복 제거 대상 아님)
        uniqueSourceLogsMap.set(log.id, log);
      }
    });
    sourceLogs = Array.from(uniqueSourceLogsMap.values());

    // NEW: Source 로그에 LLM 출력 내용과의 유사도 계산하여 추가
    let updatedSourceLogs = sourceLogs.map(log => {
      if (log.type === 'Source' && lastLlmOutput && log.documentContent) {
        const llmContentSimilarity = calculateSimilarity(lastLlmOutput, log.documentContent);
        return { ...log, llmContentSimilarity: llmContentSimilarity };
      }
      return log;
    });

    // NEW: LLM 연관성(llmContentSimilarity)이 계산된 Source 로그만 필터링
    // Source 타입이 아니거나, Source 타입이면서 llmContentSimilarity가 정의되어 있고 0%가 아닌 경우만 포함
    // 사용자 요청: llmContentSimilarity 값과 무관하게 sourceInfo가 있으면 표시하도록 조건을 완화합니다.
    // -> 사용자 요청 변경: 유사도가 계산된 이후에 출력되도록 다시 변경 (llmContentSimilarity가 0보다 큰 경우)
    updatedSourceLogs = updatedSourceLogs.filter(log => 
        log.type !== 'Source' || (log.type === 'Source' && log.llmContentSimilarity !== undefined && parseFloat(log.llmContentSimilarity) > 0)
    );

    // 3. Source 로그를 LLM 연관성(llmContentSimilarity) 기준으로 내림차순 정렬
    // llmContentSimilarity가 없으면 기존 similarity(RAG)를 사용
    updatedSourceLogs.sort((a, b) => {
        const scoreA = parseFloat(a.llmContentSimilarity !== undefined ? a.llmContentSimilarity : a.similarity || 0);
        const scoreB = parseFloat(b.llmContentSimilarity !== undefined ? b.llmContentSimilarity : a.similarity || 0);
        return scoreB - scoreA;
    });

    // 4. Source 로그를 먼저 배치하고, 그 뒤에 Non-Source 로그를 배치
    // Non-Source 로그는 기존 순서(대부분 시간순)를 유지
    return [...updatedSourceLogs, ...nonSourceLogs]; // 업데이트된 소스 로그 사용
  }, [apiCallLogs, selectedMenu, lastLlmOutput]); // NEW: lastLlmOutput을 의존성 배열에 추가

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
                // LLM 카드 애니메이션 삭제: fading-out 상태를 제거
                className={`api-call-log-item ${log.type.toLowerCase()} ${log.status === 'fading-out' ? 'fading-out' : ''}`} 
                style={{ animationDelay: `${index * 0.1}s` }} // 순차적 애니메이션
              >
                <div className="log-header">
                  {log.type === 'Source' ? (
                    <>
                      {log.sourceInfo && ( // NEW: Source metadata
                        <span className="log-source-metadata">
                          {log.fileUrl ? ( // file_url이 있으면 링크로 표시
                            <a href={log.fileUrl} target="_blank" rel="noopener noreferrer" className="source-link">
                              {log.sourceInfo}
                            </a>
                          ) : (
                            log.sourceInfo
                          )}
                          {/* log.similarity && ` (유사도: ${parseFloat(log.similarity).toFixed(0)}%)`} */} {/* RAG 유사도 제거 */}
                          {log.llmContentSimilarity !== undefined && ` (LLM 연관성: ${parseFloat(log.llmContentSimilarity).toFixed(0)}%)`} {/* LLM 출력과의 유사도 */}
                        </span>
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