// src/components/MainContent.jsx
import React, { useRef, useEffect, useState } from 'react';
import './MainContent.css';
import PromptCard from './PromptCard';
import { GoogleGenerativeAI } from '@google/generative-ai';
import InputBox from './InputBox';
import ReactMarkdown from 'react-markdown'; // ReactMarkdown import
import remarkGfm from 'remark-gfm'; // GitHub Flavored Markdown 지원
import rehypeRaw from 'rehype-raw'; // HTML 렌더링 지원 (필요시)

const API_KEY = import.meta.env.VITE_MAIN_LLM_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

function MainContent({ chatHistory, setChatHistory, currentPromptInput, setCurrentPromptInput, promptsTemplates, handleSaveChat, addApiCallLog }) {
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPromptCardId, setSelectedPromptCardId] = useState(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
    if (!isLoading) {
      inputRef.current?.focus();
    }
  }, [chatHistory, isLoading]);

  // --- Ctrl+S 저장 단축키 로직 추가 ---
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+S (Windows/Linux) 또는 Cmd+S (macOS) 확인
      if (e.key === 's' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault(); // 브라우저의 기본 저장 대화 상자 방지
        handleSaveChat(chatHistory); // 챗 저장 함수 호출
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // 컴포넌트 언마운트 시 이벤트 리스너 제거
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleSaveChat, chatHistory]); // handleSaveChat과 chatHistory를 의존성 배열에 추가

  const handleSendMessage = async () => {
    if (currentPromptInput.trim() === '' || isLoading) return;

    const userMessage = { role: 'user', content: currentPromptInput.trim() };
    setChatHistory((prev) => [...prev, userMessage]);
    setCurrentPromptInput('');
    setIsLoading(true);

    addApiCallLog('LLM', 'LLM이 사용자 질의를 분석 중입니다.');

    try {
      const result = await model.generateContent(currentPromptInput.trim());
      const response = await result.response;
      const text = response.text();

      setChatHistory((prev) => [...prev, { role: 'model', content: text }]);
      addApiCallLog('LLM', 'LLM이 응답을 생성했습니다.');
      // 시뮬레이션된 출처 로그 추가
      addApiCallLog('Source', '🧇 검색 출처: 사내 위키 "그릴리 제품군 BOM 정보"');
      addApiCallLog('Source', '🧇 답변 출처: "2024년 1월 생산 보고서"');

    } catch (error) {
      console.error('Error calling Gemini API:', error);
      setChatHistory((prev) => [...prev, { role: 'model', content: '죄송합니다. 메시지를 처리하는 데 문제가 발생했습니다. 다시 시도해 주세요.' }]);
      addApiCallLog('LLM', 'LLM 응답 생성 실패');
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handlePromptCardClick = (promptId) => {
    if (promptId === selectedPromptCardId) {
      return; 
    }
    setSelectedPromptCardId(promptId);
  };

  return (
    <div className="main-content-container">
      <div className="welcome-section card">
        <h1>Welcome back, Beyondai.</h1>
        <p>Increase your performance with fine-tuned LLM.</p>
        <div className="welcome-actions">
          <button onClick={() => handleSaveChat(chatHistory)} className="save-chat-button">Save Chat</button>
        </div>
      </div>

      <div className="chat-messages-display">
        {chatHistory.length === 0 ? (
          <div className="no-messages">
            <p>메시지를 입력하여 대화를 시작해 보세요!</p>
          </div>
        ) : (
          chatHistory.map((msg, index) => (
            <div key={index} className={`chat-message ${msg.role}`}>
              <div className="message-bubble">
                {/* ReactMarkdown을 사용하여 마크다운 렌더링 */}
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                  {msg.content}
                </ReactMarkdown>
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="chat-message model loading">
            <div className="message-bubble loading-dots">
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="prompts-section">
        <h2>Prompts</h2>
        <div className="prompts-grid">
          {promptsTemplates.map((prompt) => (
            <PromptCard
              key={prompt.id}
              prompt={prompt}
              onClick={handlePromptCardClick}
              isSelected={prompt.id === selectedPromptCardId}
            />
          ))}
        </div>
      </div>

      <InputBox
        value={currentPromptInput}
        onChange={(e) => setCurrentPromptInput(e.target.value)}
        onSend={handleSendMessage}
        isLoading={isLoading}
        placeholder="How can I help you?"
        inputRef={inputRef}
      />
    </div>
  );
}

export default MainContent;
