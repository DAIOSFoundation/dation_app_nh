// src/components/MainContent.jsx

import React, { useRef, useEffect, useState } from 'react';
import './MainContent.css'; // CSS 파일 임포트 유지
import PromptCard from './PromptCard';
import PromptBoxIcon from '../assets/Prompt Box.png'; // 전송 아이콘
import { GoogleGenerativeAI } from '@google/generative-ai';

// Gemini API Key 로드
const API_KEY = import.meta.env.VITE_MAIN_LLM_API_KEY; // Vite는 VITE_ 접두사를 사용
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }); // gemini-2.5-flash-preview-05-20 대신 gemini-1.5-flash 사용 (더 안정적)

function MainContent({ chatHistory, setChatHistory, currentPromptInput, setCurrentPromptInput, promptsTemplates }) {
  const messagesEndRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const handleSendMessage = async () => {
    if (currentPromptInput.trim() === '' || isLoading) return;

    const userMessage = { role: 'user', content: currentPromptInput.trim() };
    setChatHistory((prev) => [...prev, userMessage]);
    setCurrentPromptInput(''); // 입력 필드 초기화
    setIsLoading(true); // 로딩 시작

    try {
      const result = await model.generateContent(currentPromptInput.trim());
      const response = await result.response;
      const text = response.text();

      setChatHistory((prev) => [...prev, { role: 'model', content: text }]);
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      setChatHistory((prev) => [...prev, { role: 'model', content: '죄송합니다. 메시지를 처리하는 데 문제가 발생했습니다. 다시 시도해 주세요.' }]);
    } finally {
      setIsLoading(false); // 로딩 종료
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { // Shift+Enter는 줄 바꿈으로 사용
      e.preventDefault(); // 기본 엔터 동작 방지
      handleSendMessage();
    }
  };

  return (
    <div className="main-content-container">
      <div className="welcome-section card">
        <h1>Welcome back, Beyondai.</h1>
        <p>Increase your performance with fine-tuned LLM.</p>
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
                {msg.content}
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="chat-message model loading">
            <div className="message-bubble loading-dots">
              {/* 애니메이션을 위한 세 개의 점 */}
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="prompt-input-box card">
        <textarea
          placeholder={isLoading ? "응답을 기다리는 중..." : "How can I help you?"}
          value={currentPromptInput}
          onChange={(e) => setCurrentPromptInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows="1"
          className="prompt-textarea"
          disabled={isLoading}
        ></textarea>
        <button onClick={handleSendMessage} className="send-button" disabled={isLoading}>
          <img src={PromptBoxIcon} alt="Send" />
        </button>
      </div>

      <div className="prompts-section">
        <h2>Prompts</h2>
        <div className="prompts-grid">
          {promptsTemplates.map((prompt) => (
            <PromptCard key={prompt.id} prompt={prompt} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default MainContent;