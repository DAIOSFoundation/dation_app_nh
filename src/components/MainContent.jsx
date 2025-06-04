// src/components/MainContent.jsx
import React, { useRef, useEffect, useState } from 'react';
import './MainContent.css';
import PromptCard from './PromptCard';
import { GoogleGenerativeAI } from '@google/generative-ai';
import InputBox from './InputBox';

const API_KEY = import.meta.env.VITE_MAIN_LLM_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

function MainContent({ chatHistory, setChatHistory, currentPromptInput, setCurrentPromptInput, promptsTemplates }) {
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null); // <-- 새로운 useRef 추가
  const [isLoading, setIsLoading] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
    // 컴포넌트 마운트 시 또는 채팅 기록 변경 시 입력창에 포커스
    if (!isLoading) { // 로딩 중이 아닐 때만 포커스
      inputRef.current?.focus();
    }
  }, [chatHistory, isLoading]); // isLoading 의존성 추가

  const handleSendMessage = async () => {
    if (currentPromptInput.trim() === '' || isLoading) return;

    const userMessage = { role: 'user', content: currentPromptInput.trim() };
    setChatHistory((prev) => [...prev, userMessage]);
    setCurrentPromptInput('');
    setIsLoading(true);

    try {
      const result = await model.generateContent(currentPromptInput.trim());
      const response = await result.response;
      const text = response.text();

      setChatHistory((prev) => [...prev, { role: 'model', content: text }]);
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      setChatHistory((prev) => [...prev, { role: 'model', content: '죄송합니다. 메시지를 처리하는 데 문제가 발생했습니다. 다시 시도해 주세요.' }]);
    } finally {
      setIsLoading(false);
      // 메시지 전송 후 포커스 설정
      inputRef.current?.focus(); // <-- 이 부분을 추가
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
              <span></span><span></span><span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <InputBox
        value={currentPromptInput}
        onChange={(e) => setCurrentPromptInput(e.target.value)}
        onSend={handleSendMessage}
        isLoading={isLoading}
        placeholder="How can I help you?"
        inputRef={inputRef}
      />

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