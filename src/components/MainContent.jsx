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
  const inputRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPromptCardId, setSelectedPromptCardId] = useState(null); // <-- 프롬프트 카드 선택을 위한 상태 추가

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
    if (!isLoading) {
      inputRef.current?.focus();
    }
  }, [chatHistory, isLoading]);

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
      inputRef.current?.focus();
    }
  };

  // 프롬프트 카드 클릭 핸들러 (선택 상태 유지 로직)
  const handlePromptCardClick = (promptId) => {
    // 이미 선택된 카드를 다시 클릭하면 선택 상태를 유지합니다.
    if (promptId === selectedPromptCardId) {
      return; 
    }
    // 다른 카드를 클릭하면, 해당 카드를 선택합니다.
    setSelectedPromptCardId(promptId);

    // 선택된 프롬프트의 내용을 입력창에 자동 삽입하는 등의 추가 로직을 여기에 구현할 수 있습니다.
    // 예: setCurrentPromptInput(promptsTemplates.find(p => p.id === promptId)?.description || '');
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
            <PromptCard
              key={prompt.id}
              prompt={prompt}
              onClick={handlePromptCardClick} // <-- 클릭 핸들러 전달
              isSelected={prompt.id === selectedPromptCardId} // <-- 선택 상태 전달
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default MainContent;