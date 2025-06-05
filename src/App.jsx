// src/App.jsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const [selectedLLM, setSelectedLLM] = useState('Banya Gemma 27B Tuned');
  const [chatHistory, setChatHistory] = useState([]); // MainContent의 현재 대화 내용
  const [currentPromptInput, setCurrentPromptInput] = useState('');
  const [selectedMenu, setSelectedMenu] = useState('General');
  const [savedChatSessions, setSavedChatSessions] = useState([]); // <-- 저장된 챗 세션 목록
  const [selectedSavedSessionId, setSelectedSavedSessionId] = useState(null); // <-- 현재 로드된 저장 세션 ID
  const [apiCallLogs, setApiCallLogs] = useState([]); // 새로운 상태: API 호출 로그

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

  // API 호출 로그를 추가하는 함수
  const addApiCallLog = useCallback((type, message) => {
    setApiCallLogs(prevLogs => {
      const newLogId = prevLogs.length > 0 ? Math.max(...prevLogs.map(log => log.id)) + 1 : 1;
      const newLog = {
        id: newLogId,
        type,
        message,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        status: 'active' // 새 로그는 'active' 상태로 시작
      };

      // 새 로그를 목록에 추가
      const updatedLogs = [...prevLogs, newLog];

      // 2초 후 로그의 상태를 'fading-out'으로 변경
      setTimeout(() => {
        setApiCallLogs(currentLogs =>
          currentLogs.map(log =>
            log.id === newLogId ? { ...log, status: 'fading-out' } : log
          )
        );
        // 'fading-out' 애니메이션이 끝난 후 (0.5초) DOM에서 완전히 제거
        setTimeout(() => {
          setApiCallLogs(finalLogs =>
            finalLogs.filter(log => log.id !== newLogId)
          );
        }, 500); // CSS transition duration (0.5s)
      }, 2000); // 2초 지연 후 fade-out 시작

      // 현재는 로그 개수 제한 없이 추가. timeout이 제거를 담당.
      return updatedLogs;
    });
  }, []); // setApiCallLogs는 React가 보장하는 안정적인 함수이므로 의존성 배열에 포함하지 않아도 됨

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
  };

  // 메뉴 선택 핸들러: Interaction 메뉴 선택 시 RightSidebar를 엽니다.
  const handleMenuSelect = (menuName) => {
    setSelectedMenu(menuName);
    if (menuName === 'Interaction') {
      setIsRightSidebarOpen(true);
    }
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

  // mockChatHistory는 더 이상 사용되지 않지만, 충돌 방지를 위해 남겨둡니다.
  const mockChatHistory = [
    '2025/6/3 22:10:32',
    '2025/6/2 17:05:10',
    '2025/5/30 13:55:08',
  ];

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
        />
        {selectedMenu === 'General' && (
          <MainContent
            chatHistory={chatHistory}
            setChatHistory={setChatHistory}
            currentPromptInput={currentPromptInput}
            setCurrentPromptInput={setCurrentPromptInput}
            promptsTemplates={promptsTemplates}
            handleSaveChat={handleSaveChat}
          />
        )}
        {selectedMenu === 'Interaction' && (
          <InteractionPage addApiCallLog={addApiCallLog} selectedLLM={selectedLLM} />
        )}
        {selectedMenu === 'Make Prompt' && (
          <MakePromptsPage />
        )}
      </div>

      <RightSidebar
        isOpen={isRightSidebarOpen}
        toggleSidebar={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
        apiCallLogs={apiCallLogs} // API 호출 로그 전달
      />
    </div>
  );
}

export default App;

