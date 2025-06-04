// src/components/InteractionPage.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import './InteractionPage.css';
import { mockApi } from '../api/mockApi';
import InputBox from './InputBox';
import LightbulbIcon from '../assets/lightbulb.png'; // 전구 아이콘 임포트 (만약 없다면 추가 필요)

function InteractionPage() {
  const [layoutData, setLayoutData] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(null);
  const [currentStepContent, setCurrentStepContent] = useState(null);
  const [isLoadingStep, setIsLoadingStep] = useState(false);
  const [error, setError] = useState(null);

  const [llmExplanation, setLlmExplanation] = useState(""); // LLM의 자연어 설명 (상단 고정 알림용)
  const [interactionChatHistory, setInteractionChatHistory] = useState([]); // 워크플로우 관련 모델 메시지 기록
  const [interactionInput, setInteractionInput] = useState('');
  const [isSendingInteraction, setIsSendingInteraction] = useState(false);
  const interactionInputRef = useRef(null);
  const chatDisplayRef = useRef(null);


  // 워크플로우 완료 시 상태 초기화 및 메시지 추가 함수
  // 이 함수는 다른 함수에서 참조되므로, 먼저 선언합니다.
  const handleWorkflowComplete = useCallback((message) => {
    setCurrentStepIndex(null);
    setLayoutData([]);
    setInteractionChatHistory([]); // 워크플로우 완료 시 채팅 기록 전체 초기화
    setLlmExplanation(message); // 워크플로우 완료/실패 메시지를 LLM 설명 형태로 표시
    setError(null);
    interactionInputRef.current?.focus();
  }, []); // 의존성 추가


  // 현재 스텝의 내용을 가져와 렌더링
  // 이 함수는 useEffect와 handleInteractionInputSend에서 참조되므로, 먼저 선언합니다.
  const fetchAndRenderStep = useCallback(async (step) => {
    setIsLoadingStep(true);
    setError(null);

    let renderedContent = null;
    
    if (step.api && step.api.url) {
      try {
        const urlPath = step.api.url;
        const method = step.api.method;

        if (method === 'GET') {
          let apiResponse;
          // setCurrentStepContent를 즉시 호출하여 로딩 메시지 보여줌
          renderedContent = <div className="loading-message">로딩 중...</div>;
          setCurrentStepContent( 
              <div className="step-content">
                  <h2>{step.process_name}</h2>
                  <p>{step.description}</p>
                  {renderedContent}
              </div>
          );

          if (urlPath === '/bom') apiResponse = await mockApi.getBom();
          else if (urlPath === '/sop') apiResponse = await mockApi.getSop();
          else if (urlPath === '/callback') {
            apiResponse = await mockApi.getCallback();
            // Callback 스텝 완료 후 채팅 기록에 메시지 추가 (선택 사항)
            setInteractionChatHistory((prev) => [...prev, { role: 'model', content: apiResponse.message || '콜백이 완료되었습니다.' }]);
          } else {
            throw new Error(`Unsupported GET API: ${urlPath}`);
          }
          renderedContent = renderData(apiResponse.data || apiResponse.message);

        } else if (method === 'POST' && urlPath === '/send' && step.api.parameters && step.api.parameters.length > 0) {
          renderedContent = (
            <PostForm
              step={step}
              onFormSubmit={async (formData) => {
                setIsLoadingStep(true); // 폼 제출 로딩 시작
                try {
                  const json = await mockApi.postSend(formData);
                  setInteractionChatHistory((prev) => [...prev, { role: 'model', content: `POST 요청 완료: ${json.message || '응답 메시지 없음'}` }]);
                  
                  const nextStepConfig = step.next_step && step.next_step.length > 0 ? step.next_step[0] : null;
                  if (nextStepConfig && nextStepConfig.step_id !== null) {
                    const nextIdx = layoutData.findIndex(s => s.step_id === nextStepConfig.step_id);
                    if (nextIdx !== -1) {
                      setCurrentStepIndex(nextIdx); // 다음 스텝으로 이동
                    } else {
                      // 다음 스텝 ID를 찾을 수 없는 경우: 예상치 못한 종료
                      setError(`다음 스텝 ID ${nextStepConfig.step_id}를 layoutData에서 찾을 수 없습니다.`);
                      handleWorkflowComplete("워크플로우가 예상치 못하게 종료되었습니다."); 
                    }
                  } else {
                    // next_step이 null인 경우: 워크플로우 성공적 완료
                    handleWorkflowComplete("워크플로우가 성공적으로 완료되었습니다."); 
                  }
                } catch (err) {
                  setError(`Error sending POST request: ${err.message}`);
                  setInteractionChatHistory((prev) => [...prev, { role: 'model', content: `POST 요청 실패: ${err.message}` }]);
                  handleWorkflowComplete("워크플로우가 실패로 종료되었습니다."); // 오류 시 워크플로우 종료
                } finally {
                  setIsLoadingStep(false); // 폼 제출 로딩 종료
                }
              }}
            />
          );
        } else {
          throw new Error(`Unsupported API method or URL: ${method} ${urlPath}`);
        }
      } catch (err) {
        setError(`API request failed: ${err.message}`);
        renderedContent = <p className="error-message">API 호출 중 오류가 발생했습니다: {err.message}</p>;
        setInteractionChatHistory((prev) => [...prev, { role: 'model', content: `API 오류: ${err.message}` }]);
        handleWorkflowComplete("워크플로우가 실패로 종료되었습니다.");
      }
    } else if (step.data) {
      if (step.step_id === 3) { // '종료' 스텝의 경우
        renderedContent = (
            <div>
                <p>Status: {step.description}</p>
                {step.data && step.data.length > 0 && Array.isArray(step.data) && <p>Reference Data: {step.data.join(', ')}</p>}
            </div>
        );
      } else {
        renderedContent = renderData(step.data);
      }
    }
    
    // 최종 스텝 컨텐츠 설정 (PostForm은 여기서 바로 렌더링되도록 합니다.)
    setCurrentStepContent(
        <div className="step-content">
            <h2>{step.process_name}</h2>
            <p>{step.description}</p>
            {renderedContent}
            {!(step.api && step.api.method === 'POST') && 
             step.next_step && step.next_step.length > 0 && step.next_step[0].step_id !== null && (
                <button onClick={() => {
                    const nextStepConfig = step.next_step[0];
                    const nextIdx = layoutData.findIndex(s => s.step_id === nextStepConfig.step_id);
                    if (nextIdx !== -1) {
                        setCurrentStepIndex(nextIdx); // 다음 스텝으로 이동
                    } else {
                        // 다음 스텝 ID를 찾을 수 없는 경우: 예상치 못한 종료
                        setError(`다음 스텝 ID ${nextStepConfig.step_id}를 layoutData에서 찾을 수 없습니다.`);
                        handleWorkflowComplete("워크플로우가 예상치 못하게 종료되었습니다."); 
                    }
                }}>Next</button>
            )}
        </div>
    );
    setIsLoadingStep(false);
  }, [layoutData, handleWorkflowComplete]); // useCallback 의존성 추가


  // 컴포넌트 마운트 시 입력창 포커스 (최초 로딩 메시지 제거)
  useEffect(() => {
    interactionInputRef.current?.focus();
  }, []);

  // 채팅 기록이 업데이트될 때마다 스크롤을 최하단으로 이동
  useEffect(() => {
    chatDisplayRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [interactionChatHistory, currentStepContent]);


  // layoutData (전체 워크플로우) 또는 currentStepIndex 변경 시 스텝 렌더링
  useEffect(() => {
    // layoutData가 있고, currentStepIndex가 유효하며, 해당 인덱스의 스텝이 존재할 때만 렌더링
    if (layoutData.length > 0 && currentStepIndex !== null && currentStepIndex < layoutData.length) {
        const stepToRender = layoutData[currentStepIndex];
        fetchAndRenderStep(stepToRender);
    } else if (layoutData.length === 0 && currentStepIndex === null && !isSendingInteraction && !isLoadingStep) {
        // LLM 응답 후 워크플로우가 없거나 (예: 이해 못 함), 워크플로우 완료/종료 시
        // 이전에 렌더링된 content를 비웁니다.
        setCurrentStepContent(null); 
    }
  }, [currentStepIndex, layoutData, fetchAndRenderStep, isSendingInteraction, isLoadingStep]);


  // 사용자 입력 전송 (LLM 호출)
  const handleInteractionInputSend = async () => {
    if (interactionInput.trim() === '' || isSendingInteraction || isLoadingStep) return;

    // 새로운 Task 시작 시 이전 모든 상태 초기화
    setInteractionChatHistory([]); // 채팅 기록 초기화
    setLlmExplanation(""); // 이전 LLM 설명 초기화
    setLayoutData([]);
    setCurrentStepIndex(null);
    setCurrentStepContent(null);
    setError(null);
    
    // 사용자 메시지는 chatHistory에 추가하지 않음
    setInteractionInput('');
    setIsSendingInteraction(true);

    try {
      const response = await mockApi.getFineTunedLLMResponse(interactionInput.trim());
      
      const llmResponseContent = response.explanation;
      const receivedLayout = response.layout; // 이제 항상 전체 fixedLayoutData
      const initialStepId = response.initialStepId; // 시작할 스텝의 ID

      // LLM 응답을 LLM 설명 상태에 저장 (알림 메시지용)
      setLlmExplanation(llmResponseContent);

      if (receivedLayout && receivedLayout.length > 0 && initialStepId !== null) {
        setLayoutData(receivedLayout); // LLM에서 받은 전체 레이아웃 데이터 저장
        const initialIdx = receivedLayout.findIndex(s => s.step_id === initialStepId);
        if (initialIdx !== -1) {
          setCurrentStepIndex(initialIdx); // 첫 번째 스텝부터 렌더링 시작
        } else {
          // 시작 스텝 ID를 찾을 수 없는 경우: 오류로 처리
          setError(`LLM이 반환한 시작 스텝 ID ${initialStepId}를 layoutData에서 찾을 수 없습니다.`);
          handleWorkflowComplete("LLM 응답 오류: 워크플로우를 시작할 수 없습니다.");
        }
      } else {
        // LLM이 레이아웃을 반환하지 않았거나, 시작 스텝 ID를 찾을 수 없는 경우 (llmExplanation만 표시)
        setLayoutData([]);
        setCurrentStepIndex(null);
      }

    } catch (err) {
      console.error("Error calling fine-tuned LLM API:", err);
      setError(`LLM 응답 오류: ${err.message}`);
      setLlmExplanation('죄송합니다. LLM 응답 처리 중 문제가 발생했습니다.'); // 오류 메시지도 LLM 설명 형태로
    } finally {
      setIsSendingInteraction(false);
      interactionInputRef.current?.focus();
    }
  };


  const renderData = (data) => {
    if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0])) {
      const headerRow = data[0];
      const dataRows = data.slice(1);
      const transformedData = dataRows.map(row => {
        const obj = {};
        headerRow.forEach((col, index) => {
          obj[col] = row[index];
        });
        return obj;
      });
      return <TableRenderer data={transformedData} header={headerRow} />;
    }
    else if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') {
      const header = Object.keys(data[0]);
      return <TableRenderer data={data} header={header} />;
    }
    else if (typeof data === 'string') {
      return <p>{data}</p>;
    }
    return null;
  };


  return (
    <div className="interaction-page-container">
      {isLoadingStep && <div className="step-overlay-loading">로딩 중...</div>}
      {isSendingInteraction && <div className="step-overlay-loading">LLM 응답 대기 중...</div>}

      {/* LLM Explanation (고정 알림 메시지) */}
      {llmExplanation && !isSendingInteraction && !isLoadingStep && (
          <div className="llm-notification-wrapper">
              <img src={LightbulbIcon} alt="Info" className="llm-notification-icon" />
              <p className="llm-notification-message">{llmExplanation}</p>
          </div>
      )}

      {/* 워크플로우 관련 모델 메시지 표시 영역 (이제 사용자 메시지는 표시 안 함) */}
      <div className="interaction-chat-history-display">
        {interactionChatHistory.map((msg, index) => (
          <div key={index} className={`chat-message ${msg.role}`}>
            <div className="message-bubble">
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={chatDisplayRef} />
      </div>

      {/* LLM이 워크플로우를 반환하고, 현재 렌더링할 스텝이 있을 때만 동적 UI 표시 */}
      {layoutData.length > 0 && currentStepIndex !== null && currentStepIndex < layoutData.length && (
        <div className="interaction-dynamic-content">
          {currentStepContent}
        </div>
      )}
      {/* 만약 LLM 응답은 왔지만, 레이아웃이 비어있고 현재 스텝이 없으면 (예: "이해 못 함") */}
      {llmExplanation && layoutData.length === 0 && currentStepIndex === null && !isSendingInteraction && !isLoadingStep && (
        <div className="interaction-dynamic-content">
            <p className="llm-feedback-message">{llmExplanation}</p>
        </div>
      )}


      {/* InteractionPage 하단에 InputBox 추가 */}
      <InputBox
        value={interactionInput}
        onChange={(e) => setInteractionInput(e.target.value)}
        onSend={handleInteractionInputSend}
        isLoading={isSendingInteraction || isLoadingStep}
        placeholder="원하는 Task를 말씀해 보세요."
        inputRef={interactionInputRef}
      />
    </div>
  );
}

// TableRenderer, PostForm 컴포넌트 (변경 없음 - 이전과 동일)
const TableRenderer = ({ data, header }) => {
  if (!data || data.length === 0) return null;
  return (
    <table className="styled-table">
      <thead>
        <tr>
          {header.map((item, index) => (
            <th key={index}>{item}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {header.map((headerItem, colIndex) => (
              <td key={colIndex}>{row[headerItem]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const PostForm = ({ step, onFormSubmit }) => {
  const [formData, setFormData] = useState({});
  const [fileContent, setFileContent] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const initialData = {};
    step.api.parameters.forEach(param => {
      let defaultValue = '';
      if (param === "date") defaultValue = new Date().toISOString().substring(0, 10);
      else if (param === "email") defaultValue = "test@example.com";
      else if (param === "description") defaultValue = "SOP 전송";
      initialData[param] = defaultValue;
    });
    setFormData(initialData);
    setFormError('');
    setFileContent('');
  }, [step.api.parameters]);

  const handleChange = (e) => {
    setFormError('');
    const { name, value, type, files } = e.target;
    if (type === 'file' && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const jsonData = JSON.parse(event.target.result);
          setFileContent(JSON.stringify(jsonData, null, 2));
          setFormData(prev => ({ ...prev, [name]: JSON.stringify(jsonData) }));
        } catch (error) {
          console.error("Invalid JSON file:", error);
          setFormError("선택된 파일은 올바른 JSON 형식이 아닙니다.");
          setFileContent('');
          setFormData(prev => ({ ...prev, [name]: '' }));
        }
      };
      reader.readAsText(file);
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    for (const param of step.api.parameters) {
      if (!formData[param] || String(formData[param]).trim() === '') {
        setFormError(`모든 필드를 채워주세요: '${param}' 필드가 비어있습니다.`);
        return;
      }
      if (param === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData[param])) {
        setFormError('유효한 이메일 주소를 입력해주세요.');
        return;
      }
    }
    onFormSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="interaction-form">
      {step.api.parameters.map(param => (
        <div className="form-group" key={param}>
          <label htmlFor={param}>{param}:</label>
          {param === 'date' ? (
            <input type="date" id={param} name={param} value={formData[param] || ''} onChange={handleChange} required />
          ) : param === 'description' ? (
            <textarea id={param} name={param} rows="3" style={{ height: '50px' }} value={formData[param] || ''} onChange={handleChange} required />
          ) : param === 'data' ? (
            <>
              <input type="file" id={param} name={param} onChange={handleChange} accept=".json" required />
              {fileContent && <p className="file-preview">File content: {fileContent.substring(0, 200)}...</p>}
            </>
          ) : (
            <input type="text" id={param} name={param} value={formData[param] || ''} onChange={handleChange} required />
          )}
        </div>
      ))}
      {formError && <p className="error-message">{formError}</p>}
      <button type="submit">Send</button>
    </form>
  );
};


export default InteractionPage;