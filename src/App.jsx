import React, { useState } from 'react';
import './App.css';
import LeftSidebar from './components/LeftSidebar';
import TopHeader from './components/TopHeader';
import MainContent from './components/MainContent';
import RightSidebar from './components/RightSidebar';

function App() {
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const [selectedLLM, setSelectedLLM] = useState('Banya Gemma 27B Tuned');
  const [chatHistory, setChatHistory] = useState([]);
  const [currentPromptInput, setCurrentPromptInput] = useState('');
  // --- 변경된 부분: 현재 활성화된 메뉴 아이템 상태 추가 ---
  const [activeMenuItem, setActiveMenuItem] = useState('General'); // 초기 활성화 메뉴
  // --- 변경된 부분 끝 ---

  const promptsTemplates = [
    {
      id: 1,
      title: 'Lorem ipsum dolor sit amet consectetur',
      description: 'Lorem ipsum dolor sit amet consectetur adipisicing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minimomier diol...',
      date: 'Jan 16, 2024'
    },
    {
      id: 2,
      title: 'Lorem ipsum dolor sit amet consectetur',
      description: 'Lorem ipsum dolor sit amet consectetur adipisicing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minimomier diol...',
      date: 'Jan 16, 2024'
    },
    {
      id: 3,
      title: 'Lorem ipsum dolor sit amet consectetur',
      description: 'Lorem ipsum dolor sit amet consectetur adipisicing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minimomier diol...',
      date: 'Jan 16, 2024'
    },
    {
      id: 4,
      title: 'Lorem ipsum dolor sit amet consectetur',
      description: 'Lorem ipsum dolor sit amet consectetur adipisicing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minimomier diol...',
      date: 'Jan 16, 2024'
    },
  ];

  const mockChatHistory = [
    'Lorem ipsum dolor sit',
    'Duis aute irure dolor in repre',
    'Eserunt mollit anim id est laboru...',
    'Voluptpat diam ut veneniatis tellus...',
  ];


  return (
    <div className="app-container">
      <LeftSidebar
        isOpen={isLeftSidebarOpen}
        chatHistory={mockChatHistory}
        // --- 변경된 부분: activeMenuItem과 setActiveMenuItem 전달 ---
        activeMenuItem={activeMenuItem}
        setActiveMenuItem={setActiveMenuItem}
        // --- 변경된 부분 끝 ---
      />

      <div className={`main-content-area ${isLeftSidebarOpen ? '' : 'sidebar-closed'}`}>
        <TopHeader
          selectedLLM={selectedLLM}
          setSelectedLLM={setSelectedLLM}
          toggleRightSidebar={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
          isRightSidebarOpen={isRightSidebarOpen}
          toggleLeftSidebar={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)}
          isLeftSidebarOpen={isLeftSidebarOpen}
        />
        <MainContent
          chatHistory={chatHistory}
          setChatHistory={setChatHistory}
          currentPromptInput={currentPromptInput}
          setCurrentPromptInput={setCurrentPromptInput}
          promptsTemplates={promptsTemplates}
        />
      </div>

      <RightSidebar
        isOpen={isRightSidebarOpen}
        toggleSidebar={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
      />
    </div>
  );
}

export default App;