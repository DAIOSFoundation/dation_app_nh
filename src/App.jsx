// src/App.jsx
import React, { useState, useMemo } from 'react'; // useMemo 임포트 추가
import './App.css';
import LeftSidebar from './components/LeftSidebar';
import TopHeader from './components/TopHeader';
import MainContent from './components/MainContent';
import RightSidebar from './components/RightSidebar';
import InteractionPage from './components/InteractionPage';
import MakePromptsPage from './components/MakePromptsPage';

function App() {
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const [selectedLLM, setSelectedLLM] = useState('Banya Gemma 27B Tuned');
  const [chatHistory, setChatHistory] = useState([]);
  const [currentPromptInput, setCurrentPromptInput] = useState('');
  const [selectedMenu, setSelectedMenu] = useState('General');

  // Helper function to get a random date within +/- 7 days from today
  const getRandomDate = () => {
    const today = new Date();
    const randomDays = Math.floor(Math.random() * 15) - 7; // -7 to +7 days
    const randomDate = new Date(today.setDate(today.getDate() + randomDays));
    return randomDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // General 페이지 하단의 프롬프트 카드 데이터 셋팅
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
  ]), []); // 최초 렌더링 시에만 계산되도록 빈 의존성 배열

  const mockChatHistory = [
    '2025/6/3 22:10:32',
    '2025/6/2 17:05:10',
    '2025/5/30 13:55:08',
  ];

  return (
    <div className="app-container">
      <LeftSidebar
        isOpen={isLeftSidebarOpen}
        chatHistory={mockChatHistory}
        selectedMenu={selectedMenu}
        setSelectedMenu={setSelectedMenu}
      />

      <div className="main-content-area">
        <TopHeader
          selectedLLM={selectedLLM}
          setSelectedLLM={setSelectedLLM}
          toggleRightSidebar={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
          isRightSidebarOpen={isRightSidebarOpen}
          toggleLeftSidebar={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)}
          isLeftSidebarOpen={isLeftSidebarOpen}
        />
        {selectedMenu === 'General' && (
          <MainContent
            chatHistory={chatHistory}
            setChatHistory={setChatHistory}
            currentPromptInput={currentPromptInput}
            setCurrentPromptInput={setCurrentPromptInput}
            promptsTemplates={promptsTemplates} 
          />
        )}
        {selectedMenu === 'Interaction' && (
          <InteractionPage />
        )}
        {selectedMenu === 'Make Prompt' && (
          <MakePromptsPage />
        )}
      </div>

      <RightSidebar
        isOpen={isRightSidebarOpen}
        toggleSidebar={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
      />
    </div>
  );
}

export default App;