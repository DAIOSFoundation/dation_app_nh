// src/App.jsx
import React, { useState } from 'react';
import './App.css';
import LeftSidebar from './components/LeftSidebar';
import TopHeader from './components/TopHeader';
import MainContent from './components/MainContent';
import RightSidebar from './components/RightSidebar';
import InteractionPage from './components/InteractionPage';

function App() {
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true); // 좌측 사이드바 상태
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false); // 우측 사이드바 상태
  const [selectedLLM, setSelectedLLM] = useState('Banya Gemma 27B Tuned');
  const [chatHistory, setChatHistory] = useState([]);
  const [currentPromptInput, setCurrentPromptInput] = useState('');
  const [selectedMenu, setSelectedMenu] = useState('General');

  const promptsTemplates = [
    { id: 1, title: 'Lorem ipsum dolor sit amet consectetur', description: 'Lorem ipsum dolor sit amet consectetur adipisicing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minimomier diol...', date: 'Jan 16, 2024' },
    { id: 2, title: 'Lorem ipsum dolor sit amet consectetur', description: 'Lorem ipsum dolor sit amet consectetur adipisicing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minimomier diol...', date: 'Jan 16, 2024' },
    { id: 3, title: 'Lorem ipsum dolor sit amet consectetur', description: 'Lorem ipsum dolor sit amet consectetur adipisicing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minimomier diol...', date: 'Jan 16, 2024' },
    { id: 4, title: 'Lorem ipsum dolor sit amet consectetur', description: 'Lorem ipsum dolor sit amet consectetur adipisicing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minimomier diol...', date: 'Jan 16, 2024' },
  ];

  const mockChatHistory = [
    'Lorem ipsum dolor sit',
    'Duis aute irure dolor in repre',
    'Eserunt mollit anim id est laboru...',
    'Voluptpat diam ut veneniatis tellus...',
  ];

  return (
    <div className="app-container"> {/* App.css에 display: flex; 적용되어야 함 */}
      <LeftSidebar
        isOpen={isLeftSidebarOpen}
        // LeftSidebar 자체는 외부에서 토글되지 않으므로, toggleSidebar prop은 필요 없습니다.
        // 다만, 내부에서 닫는 버튼을 추가할 경우 이 prop을 넘겨줄 수 있습니다.
        chatHistory={mockChatHistory}
        selectedMenu={selectedMenu}
        setSelectedMenu={setSelectedMenu}
      />

      {/* main-content-area에서 sidebar-closed 클래스 제거: flexbox가 너비를 자동으로 조절합니다. */}
      <div className="main-content-area">
        <TopHeader
          selectedLLM={selectedLLM}
          setSelectedLLM={setSelectedLLM}
          toggleRightSidebar={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
          isRightSidebarOpen={isRightSidebarOpen}
          // 좌측 사이드바 토글 관련 prop 추가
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
      </div>

      <RightSidebar
        isOpen={isRightSidebarOpen}
        toggleSidebar={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
      />
    </div>
  );
}

export default App;