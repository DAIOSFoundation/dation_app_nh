import React, { useRef, useEffect, useState, useCallback } from 'react';
import './MainContent.css';
import PromptCard from './PromptCard';
import InputBox from './InputBox';
import ReactMarkdown from 'react-markdown'; // ReactMarkdown import
import remarkGfm from 'remark-gfm'; // GitHub Flavored Markdown 지원
import rehypeRaw from 'rehype-raw'; // HTML 렌더링 지원 (필요시)
import { getGeminiTextResponse } from '../utils/geminiApi'; // 변경된 함수 임포트
import { calculateSimilarity } from '../utils/textSimilarity'; // NEW: 유사도 계산 함수 임포트

// Define API constants for RAG
const BASE_RAG_API_PATH = 'api/v1/rags/retriever/b2f48bb4-3db2-49f0-8163-f53ed5c6a802'; // The actual path on the banya.ai server
const API_PROXY_PREFIX = '/api'; // The proxy prefix defined in vite.config.js

// Function to construct the correct RAG API URL based on the environment
const getRagApiUrl = (question) => {
  const encodedQuestion = encodeURIComponent(question);
  if (import.meta.env.DEV) {
    // In development, use the Vite proxy.
    // The proxy expects the path to be prefixed with '/api' which it then rewrites.
    // So, '/api' + '/api/v1/rag/retriever/food' becomes 'https://api-llmops.banya.ai/api/v1/rags/retriever/b2f48bb4-3db2-49f0-8163-f53ed5c6a802'
    return `${API_PROXY_PREFIX}${BASE_RAG_API_PATH}?question=${encodedQuestion}`;
  } else {
    // In production, make a direct call to the full API endpoint.
    return `https://api-llmops.banya.ai${BASE_RAG_API_PATH}?question=${encodedQuestion}`;
  }
};

// addApiCallLog, clearSourceLogs, updateApiCallLog, setLastLlmOutput prop을 추가
function MainContent({ chatHistory, setChatHistory, currentPromptInput, setCurrentPromptInput, promptsTemplates, handleSaveChat, addApiCallLog, clearSourceLogs, setLastLlmOutput }) { // MODIFIED: updateApiCallLog prop 제거
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPromptCardId, setSelectedPromptCardId] = useState(null);
  const [pastedImage, setPastedImage] = useState(null); // 추가: 클립보드 이미지 상태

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

  // 이미지 붙여넣기 핸들러 (InputBox에서 호출됨)
  const handlePasteImage = useCallback((imageFile, imageUrl) => {
    setPastedImage({ file: imageFile, url: imageUrl });
  }, []);

  // 이미지 제거 핸들러 (InputBox에서 호출됨)
  const handleClearImage = useCallback(() => {
    setPastedImage(null);
  }, []);

  const handleSendMessage = async () => {
    if (currentPromptInput.trim() === '' && !pastedImage || isLoading) return;

    // 새 질의 시 기존 'Source' 타입 로그 초기화
    clearSourceLogs();
    setLastLlmOutput(''); // NEW: 새 질의 시작 시 이전 LLM 출력 초기화

    // 대화 기록에 사용자 메시지 추가 (이미지 포함)
    const userMessage = { 
      role: 'user', 
      text: currentPromptInput.trim(),
      ...(pastedImage && { image: { url: pastedImage.url, file: pastedImage.file } }) // 이미지 데이터 추가
    };
    setChatHistory((prev) => [...prev, userMessage]);
    setCurrentPromptInput('');
    setPastedImage(null); // 이미지 전송 후 초기화
    setIsLoading(true);

    const llmLogId = addApiCallLog('LLM', 'LLM이 사용자 질의를 분석 중입니다.'); // LLM 로그 ID 저장

    let ragContext = null; // RAG API로부터 얻을 context
    // MODIFIED: Use the new getRagApiUrl function to construct the fetch URL
    const ragFetchUrl = getRagApiUrl(userMessage.text);

    try {
      addApiCallLog('API', '관련 자료 검색 중...');
      const ragResponse = await fetch(ragFetchUrl);
      if (!ragResponse.ok) {
        // IMPROVED ERROR HANDLING: Read response as text to get more context
        const errorText = await ragResponse.text();
        throw new Error(`RAG API error: ${ragResponse.status} ${ragResponse.statusText}. Response: ${errorText.substring(0, 500)}...`);
      }
      const ragData = await ragResponse.json();
      addApiCallLog('API', '관련 자료 검색 완료.');

      if (ragData.data && ragData.data.documents && ragData.data.documents.length > 0) {
        // 유사도(similarity) 기준으로 문서 정렬
        ragData.data.documents.sort((a, b) => parseFloat(b.similarity) - parseFloat(a.similarity));

        // NEW: 사용자 입력 메시지와 page_content의 유사도 5% 미만인 문서 필터링
        const filteredDocuments = ragData.data.documents.filter(doc => {
          const contentSimilarity = calculateSimilarity(userMessage.text, doc.page_content);
          return contentSimilarity >= 0; // 유사도가 0% 이상인 문서만 유지
        });

        if (filteredDocuments.length > 0) {
          // page_content는 LLM context로만 사용하고, UI에는 직접 노출하지 않습니다.
          ragContext = filteredDocuments.map(doc => doc.page_content).join('\n\n---\n\n');
          
          // Source 로그 추가 (필터링되고 정렬된 순서대로)
          filteredDocuments.forEach(doc => {
            if (doc.metadata && doc.metadata.source) {
              // Source 로그의 message는 비워두고, sourceInfo에 출처 정보를 담습니다.
              // page_content는 유사도 계산에만 사용되며, UI에 직접 출력되지 않습니다.
              addApiCallLog('Source', '', doc.similarity, `🧇 출처: ${doc.metadata.source}`, doc.page_content, doc.metadata.file_url); // NEW: doc.metadata.file_url 전달
            }
          });
        } else {
          addApiCallLog('API', `유사도가 있는 자료를 찾을 수 없습니다.`);
        }
      } else {
        addApiCallLog('API', '관련 자료를 찾을 수 없습니다.');
      }
    } catch (ragError) {
      console.error('Error fetching RAG context:', ragError);
      addApiCallLog('API', `관련 자료 검색 실패: ${ragError.message}`);
      // RAG API 호출 실패 시에도 LLM 호출은 계속 진행 (context 없이)
    }

    try {
      // getGeminiTextResponse 함수를 사용하여 텍스트, 이미지, 그리고 RAG context 함께 전송
      const geminiResponse = await getGeminiTextResponse(userMessage.text, userMessage.image?.file, ragContext);
      
      const modelMessage = {
        role: 'model',
        text: geminiResponse.text,
      };

      // LLM 응답에 이미지가 포함되어 있을 경우 메시지 객체에 추가
      if (geminiResponse.imageUrl) {
        modelMessage.image = {
          url: geminiResponse.imageUrl,
          mimeType: geminiResponse.imageMimeType,
        };
      }

      setChatHistory((prev) => [...prev, modelMessage]);
      // LLM 카드는 응답 완료 시 사라지도록 상태 변경 (이제 App.jsx에서 자동 처리되므로 제거)
      // updateApiCallLog(llmLogId, 'fading-out', 'LLM이 응답을 생성했습니다.'); 
      setLastLlmOutput(geminiResponse.text); // NEW: 최종 LLM 응답을 App.jsx로 전달
      // 시뮬레이션된 출처 로그 추가 (기존 시뮬레이션은 RAG에서 처리되므로 제거)
      // addApiCallLog('Source', '🧇 검색 출처: 사내 위키 "그릴리 제품군 BOM 정보"');
      // addApiCallLog('Source', '🧇 답변 출처: "2024년 1월 생산 보고서"');

    } catch (error) {
      console.error('Error calling Gemini API:', error);
      setChatHistory((prev) => [...prev, { role: 'model', text: '죄송합니다. 메시지를 처리하는 데 문제가 발생했습니다. 다시 시도해 주세요.' }]);
      // LLM 카드는 에러 발생 시에도 사라지도록 상태 변경 (이제 App.jsx에서 자동 처리되므로 제거)
      // updateApiCallLog(llmLogId, 'fading-out', 'LLM 응답 생성 실패'); 
      setLastLlmOutput('LLM 응답 생성 실패'); // NEW: 에러 발생 시에도 LLM 출력 상태 업데이트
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
                {msg.image && ( // 이미지가 있을 경우 썸네일 표시
                  <div className="message-image-container">
                    <img src={msg.image.url} alt={msg.role === 'user' ? "Pasted" : "Generated"} className="message-image-thumbnail" />
                  </div>
                )}
                {/* ReactMarkdown을 사용하여 마크다운 렌더링 */}
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                  {msg.text}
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
        pastedImage={pastedImage} // 추가: pastedImage prop 전달
        onPasteImage={handlePasteImage} // 추가: onPasteImage prop 전달
        onClearImage={handleClearImage} // 추가: onClearImage prop 전달
      />
    </div>
  );
}

export default MainContent;