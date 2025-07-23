// src/App.jsx
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import './App.css';
import LeftSidebar from './components/LeftSidebar';
import TopHeader from './components/TopHeader';
import MainContent from './components/MainContent';
import RightSidebar from './components/RightSidebar';
import InteractionPage from './components/InteractionPage';
import MakePromptsPage from './components/MakePromptsPage';
import { mockApi } from './api/mockApi';

function App() {
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(true); // General 페이지에서 기본적으로 열려있도록 true로 변경
  const [selectedLLM, setSelectedLLM] = useState('Banya Gemma 27B Tuned');
  const [chatHistory, setChatHistory] = useState([]); // MainContent의 현재 대화 내용
  const [currentPromptInput, setCurrentPromptInput] = useState('');
  const [selectedMenu, setSelectedMenu] = useState('General');
  const [savedChatSessions, setSavedChatSessions] = useState([]); // <-- 저장된 챗 세션 목록
  const [selectedSavedSessionId, setSelectedSavedSessionId] = useState(null); // <-- 현재 로드된 저장 세션 ID
  const [apiCallLogs, setApiCallLogs] = useState([]); // 새로운 상태: API 호출 로그
  const [lastLlmOutput, setLastLlmOutput] = useState(''); // NEW: 마지막 LLM 출력 내용 저장 (Explanation에서 변경)

  // 앱 로드 시 localStorage에서 저장된 세션 불러오기
  useEffect(() => {
    const loadSessions = async () => {
      const response = await mockApi.loadChatSessions(); // <-- 이 부분
      if (response.success) {
        setSavedChatSessions(response.data);
      }
    };
    loadSessions();
  }, []);

  // API 호출 로그를 추가하는 함수 (로그 ID 반환)
  const addApiCallLog = useCallback((type, message, similarity = null, sourceInfo = null, documentContent = null, fileUrl = null) => { // similarity, sourceInfo, documentContent, fileUrl 인자 추가
    let newLogId;
    setApiCallLogs(prevLogs => {
      newLogId = prevLogs.length > 0 ? Math.max(...prevLogs.map(log => log.id)) + 1 : 1;
      const newLog = {
        id: newLogId,
        type,
        message,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        status: 'active', // 새 로그는 'active' 상태로 시작
        ...(similarity !== null && { similarity }), // similarity가 제공되면 추가
        ...(sourceInfo && { sourceInfo }), // sourceInfo가 제공되면 추가
        ...(documentContent && { documentContent }), // NEW: documentContent가 제공되면 추가
        ...(fileUrl && { fileUrl }) // NEW: fileUrl이 제공되면 추가
      };

      const updatedLogs = [...prevLogs, newLog];

      // 'Source' 타입이 아닌 모든 로그는 3초 후 사라지도록 처리 (LLM 포함)
      if (type !== 'Source') { // MODIFIED: LLM 타입에 대한 예외 조건 제거
        setTimeout(() => {
          setApiCallLogs(currentLogs =>
            currentLogs.map(log =>
              log.id === newLogId ? { ...log, status: 'fading-out' } : log
            )
          );
          setTimeout(() => {
            setApiCallLogs(finalLogs =>
              finalLogs.filter(log => log.id !== newLogId)
            );
          }, 500); // CSS transition duration (0.5s)
        }, 3000); // 3초 지연 후 fade-out 시작
      }

      return updatedLogs;
    });
    return newLogId; // 생성된 로그의 ID 반환
  }, []);

  // 특정 API 호출 로그의 상태를 업데이트하는 함수 (이제 MainContent에서 LLM 카드 사라짐 로직에 사용되지 않음)
  // 이 함수는 더 이상 외부에서 호출되지 않으므로 제거합니다.
  /*
  const updateApiCallLog = useCallback((logId, newStatus, newMessage = null) => {
    // 1. 먼저 로그의 상태를 업데이트하여 UI에 fading-out 클래스가 적용되도록 합니다.
    setApiCallLogs(prevLogs => {
      return prevLogs.map(log => {
        if (log.id === logId) {
          return { ...log, status: newStatus, message: newMessage || log.message };
        }
        return log;
      });
    });

    // 2. 만약 상태가 'fading-out'으로 변경되었다면, 일정 시간 후에 배열에서 해당 로그를 실제로 제거합니다.
    if (newStatus === 'fading-out') {
      setTimeout(() => {
        setApiCallLogs(currentLogs =>
          currentLogs.filter(log => log.id !== logId)
        );
      }, 500); // CSS transition duration과 동일하게 설정하여 애니메이션 완료 후 제거
    }
  }, []); // 의존성 배열 비워두기 (logId는 클로저로 캡처됨)
  */

  // 'Source' 타입 로그만 초기화하는 함수
  const clearSourceLogs = useCallback(() => {
    setApiCallLogs(prevLogs => prevLogs.filter(log => log.type !== 'Source'));
  }, []);

  // LLM 설명 변경 핸들러 -> LLM 출력 내용 변경 핸들러로 변경
  const handleLlmOutputChange = useCallback((output) => {
    setLastLlmOutput(output);
  }, []);

  // --- 챗 세션 저장 함수 ---
  const handleSaveChat = async (currentChatHistoryToSave) => {
    if (currentChatHistoryToSave.length === 0) {
      alert("현재 대화 내용이 없습니다. 저장할 내용이 없습니다.");
      return;
    }
    const newSession = {
      id: `session-${Date.now()}`,
      timestamp: new Date().toLocaleString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      messages: currentChatHistoryToSave, // 현재 MainContent의 chatHistory 통째로 저장
    };

    const response = await mockApi.saveChatSession(newSession); // <-- 이 부분
    if (response.success) {
      setSavedChatSessions(prev => [newSession, ...prev]); // 최신 세션이 맨 위로 오도록 unshift
      alert(response.message);
      setSelectedSavedSessionId(newSession.id); // 저장된 세션이 선택되도록
    } else {
      alert("대화 저장 실패: " + response.message);
    }
  };

  // --- 저장된 챗 세션 불러오기 함수 ---
  const handleLoadChatSession = (sessionToLoad) => {
    setChatHistory(sessionToLoad.messages); // MainContent의 chatHistory를 선택된 세션으로 업데이트
    setCurrentPromptInput(''); // 입력창도 초기화
    setSelectedSavedSessionId(sessionToLoad.id); // 선택된 세션 ID 업데이트
    setSelectedMenu('General'); // General 페이지로 이동
    clearSourceLogs(); // 새 세션 로드 시 출처 로그 초기화
    setLastLlmOutput(''); // NEW: 새 세션 로드 시 LLM 출력 초기화
    alert(`대화 불러오기 완료: ${sessionToLoad.timestamp}`);
  };

  // --- 새 채팅 시작 함수 ---
  const handleNewChat = () => {
    if (chatHistory.length > 0 && !confirm("현재 대화 내용을 저장하지 않으면 사라집니다. 새 채팅을 시작하시겠습니까?")) {
      return; // 사용자가 취소하면 아무것도 하지 않음
    }
    setChatHistory([]); // 현재 대화 내용 초기화
    setCurrentPromptInput(''); // 입력창도 초기화
    setSelectedSavedSessionId(null); // 선택된 저장 세션 해제
    setSelectedMenu('General'); // General 페이지로 이동 (확실히 General로 이동)
    setLastLlmOutput(''); // NEW: 새 채팅 시작 시 LLM 출력 초기화
    clearSourceLogs(); // 새 채팅 시작 시 출처 로그 초기화
  };

  // --- Deploy App 함수 ---
  const handleDeployApp = useCallback(() => {
    const newWindow = window.open('', '_blank', 'width=800,height=600');
    if (!newWindow) {
      alert('팝업 차단이 활성화되어 있습니다. 팝업을 허용해주세요.');
      return;
    }

    const appContent = lastLlmOutput // lastLlmExplanation 대신 lastLlmOutput 사용
      ? `<p><strong>LLM Agent Process:</strong> ${lastLlmOutput}</p><p>This application is now deployed!</p><p>Further interactive elements would appear here in a real deployment.</p>`
      : `<p>No specific application content to deploy yet. Please interact with the LLM first.</p>`;

    newWindow.document.write(`
      <html>
        <head>
          <title>Deployed App</title>
          <style>
            body { font-family: 'Inter', sans-serif; margin: 20px; background-color: #f0f2f5; color: #333; }
            h1 { color: #007bff; }
            p { line-height: 1.6; }
            strong { color: #0056b3; }
          </style>
        </head>
        <body>
          <h1>App Deployment Simulation</h1>
          ${appContent}
          <p>Deployment Time: ${new Date().toLocaleString()}</p>
        </body>
      </html>
    `);
    newWindow.document.close();
  }, [lastLlmOutput]); // lastLlmExplanation 대신 lastLlmOutput 사용


  // 메뉴 선택 핸들러: Interaction 메뉴 선택 시 RightSidebar를 엽니다.
  const handleMenuSelect = (menuName) => {
    setSelectedMenu(menuName);
    if (menuName === 'Interaction' || menuName === 'General') { // General 페이지에서도 사이드바 열림
      setIsRightSidebarOpen(true);
    }
    // 메뉴 변경 시 Source 로그 초기화
    clearSourceLogs();
    setLastLlmOutput(''); // NEW: 메뉴 변경 시 LLM 출력 초기화
  };


  const promptsTemplates = useMemo(() => ([
    {
      id: 'gen-p1', title: '그릴리 제품 군의 원재료 구성', date: getRandomDate(), author: 'You',
      description: '그릴리 햄을 제조하기 위한 원재료를 Bill of Materials 로 정리하는 프롬프트입니다. 재료 검사 절차를 확인하시려면 [[insert prompt:SOP 관련 질문]]을 해주세요.'
    },
    {
      id: 'gen-p2', title: 'SOP 데이터 전송 가이드', date: getRandomDate(), author: 'Admin',
      description: '변경된 SOP 데이터를 백엔드에 전송하는 절차를 안내합니다. [[insert prompt:JSON 파일 업로드]]를 통해 데이터를 제출해주세요.'
    },
    {
      id: 'gen-p3', title: '주문 내역 조회 프롬프트', date: getRandomDate(), author: 'You',
      description: '최근 주문 내역을 조회하는 프롬프트입니다. [[insert prompt:주문 번호]]를 입력해주세요.'
    },
    {
      id: 'gen-p4', title: '식당 예약 프롬프트 카드', date: getRandomDate(), author: 'System',
      description: '선호하는 식당과 날짜, 시간을 알려주시면 예약을 도와드립니다. [[insert prompt:예약 날짜]] [[insert prompt:예약 시간]] [[insert prompt:식당 이름]]'
    },
  ]), []);

  function getRandomDate() {
    const today = new Date();
    const randomDays = Math.floor(Math.random() * 15) - 7;
    const randomDate = new Date(today.setDate(today.getDate() + randomDays));
    return randomDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  return (
    <div className="app-container">
      <LeftSidebar
        isOpen={isLeftSidebarOpen}
        savedSessions={savedChatSessions}
        onLoadSession={handleLoadChatSession}
        selectedSavedSessionId={selectedSavedSessionId}
        selectedMenu={selectedMenu}
        setSelectedMenu={handleMenuSelect}
      />

      <div className="main-content-area">
        <TopHeader
          selectedLLM={selectedLLM}
          setSelectedLLM={setSelectedLLM}
          toggleRightSidebar={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
          isRightSidebarOpen={isRightSidebarOpen}
          toggleLeftSidebar={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)}
          isLeftSidebarOpen={isLeftSidebarOpen}
          onNewChat={handleNewChat}
          isInteractionPage={selectedMenu === 'Interaction'} // NEW PROP
          onDeployApp={handleDeployApp} // NEW PROP
        />
        {selectedMenu === 'General' && (
          <MainContent
            chatHistory={chatHistory}
            setChatHistory={setChatHistory}
            currentPromptInput={currentPromptInput}
            setCurrentPromptInput={setCurrentPromptInput}
            promptsTemplates={promptsTemplates}
            handleSaveChat={handleSaveChat}
            addApiCallLog={addApiCallLog} // addApiCallLog prop 추가
            clearSourceLogs={clearSourceLogs} // clearSourceLogs prop 추가
            // updateApiCallLog={updateApiCallLog} // REMOVED: LLM 카드 자동 사라짐 로직으로 인해 필요 없음
            setLastLlmOutput={handleLlmOutputChange} // NEW: LLM 출력 설정 함수 전달
          />
        )}
        {selectedMenu === 'Interaction' && (
          <InteractionPage
            addApiCallLog={addApiCallLog}
            clearSourceLogs={clearSourceLogs} // clearSourceLogs prop 추가
            selectedLLM={selectedLLM}
            onLlmExplanationChange={handleLlmOutputChange} // NEW PROP: 이름 변경
          />
        )}
        {selectedMenu === 'Make Prompt' && (
          <MakePromptsPage />
        )}
      </div>

      <RightSidebar
        isOpen={isRightSidebarOpen}
        toggleSidebar={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
        apiCallLogs={apiCallLogs} // API 호출 로그 전달
        selectedMenu={selectedMenu} // selectedMenu prop 전달
        lastLlmOutput={lastLlmOutput} // NEW: 마지막 LLM 출력 내용 전달
      />
    </div>
  );
}

export default App;