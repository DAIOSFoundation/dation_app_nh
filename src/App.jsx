import React, { useState } from 'react';
import './App.css';
import LeftSidebar from './components/LeftSidebar';
import TopHeader from './components/TopHeader';
import MainContent from './components/MainContent';
import RightSidebar from './components/RightSidebar';

function App() {
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true); // 초기 좌측 사이드바 상태: 열림
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false); // 초기 우측 사이드바 상태: 닫힘
  const [selectedLLM, setSelectedLLM] = useState('Banya Gemma 27B Tuned');
  const [chatHistory, setChatHistory] = useState([]);
  const [currentPromptInput, setCurrentPromptInput] = useState('');

  // Mock Prompts Data (실제 데이터베이스에서 가져올 수 있음)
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

  // Mock Chat History for Sidebar (실제 Prompts 선택 시 변경될 부분)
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
      />

      {/* isLeftSidebarOpen 상태에 따라 main-content-area의 margin-left 변경 */}
      <div className={`main-content-area ${isLeftSidebarOpen ? '' : 'sidebar-closed'}`}>
        <TopHeader
          selectedLLM={selectedLLM}
          setSelectedLLM={setSelectedLLM}
          // 우측 사이드바 토글 함수 및 상태 전달
          toggleRightSidebar={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
          isRightSidebarOpen={isRightSidebarOpen}
          // 좌측 사이드바 토글 함수 및 상태 전달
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

      {/* RightSidebar에 토글 함수 전달 */}
      <RightSidebar
        isOpen={isRightSidebarOpen}
        toggleSidebar={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
      />
    </div>
  );
}

export default App;