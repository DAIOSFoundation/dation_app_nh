// src/components/MainContent.jsx

import React, { useRef, useEffect, useState } from 'react';
import './MainContent.css';
import PromptCard from './PromptCard';
import PromptBoxIcon from '../assets/Prompt Box.png';
import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_MAIN_LLM_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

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
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="main-content-container">
      {/* card 클래스 직접 적용 */}
      <div className="welcome-section"> {/* card 클래스 스타일은 아래 CSS에서 직접 적용 */}
        <h1>Welcome back, Beyondai.</h1>
        <p>Increase your performance with fine-tuned LLM.</p>
      </div>

      {/* card 클래스 직접 적용 */}
      <div className="chat-messages-display"> {/* card 클래스 스타일은 아래 CSS에서 직접 적용 */}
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
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* card 클래스 직접 적용 */}
      <div className="prompt-input-box"> {/* card 클래스 스타일은 아래 CSS에서 직접 적용 */}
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