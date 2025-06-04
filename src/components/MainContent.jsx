// src/components/MainContent.jsx

import React, { useRef, useEffect, useState } from 'react';
import './MainContent.css';
import PromptCard from './PromptCard';
import PromptBoxIcon from '../assets/Prompt Box.png';
import { GoogleGenerativeAI } from '@google/generative-ai';

// --- 추가: react-markdown 및 플러그인 임포트 ---
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm'; // GitHub Flavored Markdown (테이블, 체크박스 등)
import rehypeRaw from 'rehype-raw'; // HTML을 안전하게 렌더링 (주의: XSS 공격 위험 고려)
// --- 추가 끝 ---


const API_KEY = import.meta.env.VITE_MAIN_LLM_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

function MainContent({ chatHistory, setChatHistory, currentPromptInput, setCurrentPromptInput, promptsTemplates }) {
  const messagesEndRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);

  // 대화 스크롤을 항상 최하단으로 유지
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  // isLoading 상태 변경 시 input에 포커스 설정
  useEffect(() => {
    if (!isLoading && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isLoading]);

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
      <div className="welcome-section">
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
                {/* --- 변경된 부분: ReactMarkdown으로 메시지 렌더링 --- */}
                {msg.role === 'model' ? ( // 모델의 메시지만 마크다운 렌더링
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw]}
                  >
                    {msg.content}
                  </ReactMarkdown>
                ) : (
                  msg.content // 사용자 메시지는 일반 텍스트
                )}
                {/* --- 변경된 부분 끝 --- */}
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

      <div className="prompt-input-box">
        <textarea
          ref={inputRef}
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