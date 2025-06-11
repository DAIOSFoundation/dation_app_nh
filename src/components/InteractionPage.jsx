// src/components/InteractionPage.jsx
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import './InteractionPage.css';
import { mockApi, fixedLayoutData } from '../api/mockApi';
import InputBox from './InputBox';
import LightbulbIcon from '../assets/lightbulb.png';
import { getGeminiIntent } from '../utils/geminiApi';

// NEW PROP: onLlmExplanationChange, clearSourceLogs
function InteractionPage({ addApiCallLog, clearSourceLogs, selectedLLM, onLlmExplanationChange }) {
  const [layoutData, setLayoutData] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(null);
  const [currentStepContent, setCurrentStepContent] = useState(null);
  const [isLoadingStep, setIsLoadingStep] = useState(false);
  const [error, setError] = useState(null);

  // Interaction 페이지 최초 로딩 시 표시될 알림 메시지로 llmExplanation을 초기화합니다.
  const [llmExplanation, setLlmExplanation] = useState("안녕하세요. Banya CodePilot 이 F&B 업무를 도와 드립니다.");
  const [interactionChatHistory, setInteractionChatHistory] = useState([]);
  const [interactionInput, setInteractionInput] = useState('');
  const [isSendingInteraction, setIsSendingInteraction] = useState(false);
  const interactionInputRef = useRef(null);
  const chatDisplayRef = useRef(null);

  // fixedLayoutData의 question들을 Gemini가 이해할 수 있는 매핑으로 변환
  const geminiIntentKeywords = useMemo(() => {
    const keywords = {};
    fixedLayoutData.forEach(step => {
        if (step.question && step.question.length > 0) {
            const intentKey = `${step.process_name.replace(/ /g, '_').toUpperCase()}_${step.step_id}`;
            keywords[intentKey] = step.question;
        }
        if (step.step_id === 0) {
            keywords["FULL_WORKFLOW_0"] = ["전체 워크플로우", "모든 과정", "풀 워크플로우"];
        }
    });
    return keywords;
  }, []);


  useEffect(() => {
    interactionInputRef.current?.focus();
    // 컴포넌트 마운트 시 초기 LLM 설명 메시지를 부모 컴포넌트로 전달하여 App.jsx의 lastLlmExplanation 상태를 업데이트합니다.
    onLlmExplanationChange("안녕하세요. Banya CodePilot 이 F&B 업무를 도와 드립니다.");
  }, []);

  useEffect(() => {
    chatDisplayRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [interactionChatHistory, currentStepContent]);


  const handleWorkflowComplete = useCallback((message) => {
    setCurrentStepIndex(null);
    setLayoutData([]);
    setInteractionChatHistory([]);
    setLlmExplanation(message);
    onLlmExplanationChange(message); // NEW: 워크플로우 완료 시 LLM 설명 업데이트
    setError(null);
    interactionInputRef.current?.focus();
  }, [onLlmExplanationChange]);


  const renderSopData = useCallback((data) => {
    if (!Array.isArray(data) || data.length < 2) return null;

    const sopNoRow = data[0];
    const headerRow = data[1];
    const dataRows = data.slice(2);

    return (
      <div>
        <div className="sop-no-display">
          <span>{sopNoRow[0]}: </span>
          <strong>{sopNoRow[1]}</strong>
        </div>
        <TableRenderer data={dataRows} header={headerRow} />
      </div>
    );
  }, []);


  const renderData = useCallback((data) => {
    if (Array.isArray(data) && data.length > 0) {
        if (Array.isArray(data[0])) {
            const headerRow = data[0];
            const dataRows = data.slice(1);
            const transformedData = dataRows.map(row => {
                const obj = {};
                headerRow.slice(0, row.length).forEach((col, index) => {
                    obj[col] = row[index];
                });
                return obj;
            });
            return <TableRenderer data={transformedData} header={headerRow} />;
        } else if (typeof data[0] === 'object' && data[0] !== null) {
            const header = Object.keys(data[0]);
            return <TableRenderer data={data} header={header} />;
        }
    }
    if (typeof data === 'string') {
      return <p>{data}</p>;
    }
    return null;
  }, []);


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
          if (urlPath === '/bom') {
            addApiCallLog('Data', '관련 Data 를 분석 중입니다.');
            apiResponse = await mockApi.getBom();
          } else if (urlPath === '/sop') {
            addApiCallLog('Data', '관련 Data 를 분석 중입니다.');
            apiResponse = await mockApi.getSop();
          } else if (urlPath === '/callback') {
            addApiCallLog('API', '콜백 요청 중...');
            apiResponse = await mockApi.getCallback();
            addApiCallLog('API', '콜백 수신 완료.');
            // Removed: setInteractionChatHistory((prev) => [...prev, { role: 'model', content: apiResponse.message || '콜백이 완료되었습니다.' }]);
          } else {
            throw new Error(`Unsupported GET API: ${urlPath}`);
          }
          
          if (urlPath === '/sop' && Array.isArray(apiResponse.data) && apiResponse.data.length > 1 && Array.isArray(apiResponse.data[0])) {
            renderedContent = renderSopData(apiResponse.data);
          } else {
            renderedContent = renderData(apiResponse.data || apiResponse.message);
          }
          

        } else if (method === 'POST' && urlPath === '/send' && step.api.parameters && step.api.parameters.length > 0) {
          renderedContent = (
            <PostForm
              step={step}
              addApiCallLog={addApiCallLog} // Pass addApiCallLog to PostForm
              onFormSubmit={async (formData) => {
                setIsLoadingStep(true);
                try {
                  addApiCallLog('API', 'Agent 가 파악한 API 를 호출합니다.');
                  const json = await mockApi.postSend(formData);
                  setInteractionChatHistory((prev) => [...prev, { role: 'model', content: `POST 요청 완료: ${json.message || '응답 메시지 없음'}` }]);
                  
                  const nextStepConfig = step.next_step && step.next_step.length > 0 ? step.next_step[0] : null;
                  if (nextStepConfig && nextStepConfig.step_id !== null) {
                    const nextIdx = layoutData.findIndex(s => s.step_id === nextStepConfig.step_id);
                    if (nextIdx !== -1) {
                      setCurrentStepIndex(nextIdx);
                    } else {
                      setError(`다음 스텝 ID ${nextStepConfig.step_id}를 layoutData에서 찾을 수 없습니다.`);
                      handleWorkflowComplete("워크플로우가 예상치 못하게 종료되었습니다."); 
                    }
                  } else {
                    handleWorkflowComplete("워크플로우가 성공적으로 완료되었습니다."); 
                  }
                } catch (err) {
                  addApiCallLog('API', `POST 데이터 전송 실패: ${err.message}`);
                  setError(`Error sending POST request: ${err.message}`);
                  setInteractionChatHistory((prev) => [...prev, { role: 'model', content: `POST 요청 실패: ${err.message}` }]);
                  handleWorkflowComplete("워크플로우가 실패로 종료되었습니다.");
                } finally {
                  setIsLoadingStep(false);
                }
              }}
            />
          );
        } else {
          throw new Error(`Unsupported API method or URL: ${method} ${urlPath}`);
        }
      } catch (err) {
        addApiCallLog('API', `API 호출 실패: ${err.message}`);
        setError(`API request failed: ${err.message}`);
        renderedContent = <p className="error-message">API 호출 중 오류가 발생했습니다: ${err.message}</p>;
        setInteractionChatHistory((prev) => [...prev, { role: 'model', content: `API 오류: ${err.message}` }]);
        handleWorkflowComplete("워크플로우가 실패로 종료되었습니다.");
      }
    } else if (step.data) {
      if (step.step_id === 3) {
        renderedContent = (
            <div>
                <p>Status: {step.description}</p>
                {step.data && step.data.length > 0 && Array.isArray(step.data) && <p>Reference Data: {step.data.join(', ')}</p>}
            </div>
        );
        addApiCallLog('Data', `데이터 렌더링 완료: ${step.process_name} (Status: ${step.description})`);
      } else {
        renderedContent = renderData(step.data);
        addApiCallLog('Data', `데이터 렌더링 완료: ${step.process_name}`);
      }
    }
    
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
                        setCurrentStepIndex(nextIdx);
                    } else {
                        setError(`다음 스텝 ID ${nextStepConfig.step_id}를 layoutData에서 찾을 수 없습니다.`);
                        handleWorkflowComplete("워크플로우가 예상치 못하게 종료되었습니다."); 
                    }
                }}>Next</button>
            )}
        </div>
    );
    setIsLoadingStep(false);
  }, [layoutData, handleWorkflowComplete, renderData, renderSopData, addApiCallLog]);


  useEffect(() => {
    if (layoutData.length > 0 && currentStepIndex !== null && currentStepIndex < layoutData.length) {
        const stepToRender = layoutData[currentStepIndex];
        fetchAndRenderStep(stepToRender);
    } else if (layoutData.length === 0 && currentStepIndex === null && !isSendingInteraction && !isLoadingStep) {
        setCurrentStepContent(null); 
    }
  }, [currentStepIndex, layoutData, fetchAndRenderStep, isSendingInteraction, isLoadingStep]);


  const handleInteractionInputSend = async () => {
    if (interactionInput.trim() === '' || isSendingInteraction || isLoadingStep) return;

    setInteractionChatHistory([]);
    setLlmExplanation("");
    onLlmExplanationChange(""); // NEW: 새 상호작용 시작 시 LLM 설명 초기화
    setLayoutData([]);
    setCurrentStepIndex(null);
    setCurrentStepContent(null);
    setError(null);
    clearSourceLogs(); // 새로운 상호작용 시작 시 출처 로그 초기화
    
    const userQuery = interactionInput.trim();
    setInteractionInput('');
    setIsSendingInteraction(true);

    try {
        addApiCallLog('LLM', '제조 지식 에이전트 LLM 이 업무 절차를 분석 중입니다.'); // getLayout api 대신 LLM 시작 메시지
        const matchedIntentKey = await getGeminiIntent(userQuery, geminiIntentKeywords);
        console.log("Matched Intent Key from Gemini:", matchedIntentKey);
        addApiCallLog('Gemma', `LLM 의도 분석 완료: ${matchedIntentKey}`); // 기존 Gemini 로그는 유지

        let llmResponseExplanation = "";
        let initialStep = null;

        if (matchedIntentKey && matchedIntentKey !== "NONE" && matchedIntentKey !== "ERROR") {
            const parts = matchedIntentKey.split('_');
            const stepIdFromIntent = parseInt(parts[parts.length - 1]);
            
            if (matchedIntentKey.startsWith("FULL_WORKFLOW_")) {
                initialStep = fixedLayoutData[0];
                llmResponseExplanation = "제품 생산 공정의 전체 워크플로우를 준비했습니다.";
            } else {
                initialStep = fixedLayoutData.find(s => s.step_id === stepIdFromIntent);
                if (initialStep) {
                    llmResponseExplanation = initialStep.answer[0];
                } else {
                    llmResponseExplanation = "죄송합니다. LLM이 요청을 이해했지만, 해당 워크플로우 스텝을 찾을 수 없습니다.";
                }
            }
        } else {
            llmResponseExplanation = "죄송합니다. 요청하신 내용을 이해하지 못했습니다. 다른 방식으로 질문해 주시겠어요.";
        }

        // 선택된 LLM 모델명을 explanation에 추가
        llmResponseExplanation += ` (LLM: ${selectedLLM})`;

        setLlmExplanation(llmResponseExplanation);
        onLlmExplanationChange(llmResponseExplanation); // NEW: LLM 설명 변경 시 상위 컴포넌트로 전달

        if (initialStep) {
            setLayoutData(fixedLayoutData);
            const initialIdx = fixedLayoutData.findIndex(s => s.step_id === initialStep.step_id);
            if (initialIdx !== -1) {
                setCurrentStepIndex(initialIdx);
            } else {
                setError(`시작 스텝 ID ${initialStep.step_id}를 layoutData에서 찾을 수 없습니다.`);
                handleWorkflowComplete("LLM 응답 오류: 워크플로우를 시작할 수 없습니다.");
            }
        } else {
            setLayoutData([]);
            setCurrentStepIndex(null);
        }

    } catch (err) {
      console.error("Error processing intent or LLM API:", err);
      addApiCallLog('Gemma', `LLM 의도 분석 실패: ${err.message}`);
      setError(`LLM 응답 오류: ${err.message}`);
      setLlmExplanation('죄송합니다. LLM 응답 처리 중 문제가 발생했습니다.');
      onLlmExplanationChange('죄송합니다. LLM 응답 처리 중 문제가 발생했습니다.'); // NEW: 오류 시 상위 컴포넌트로 전달
    } finally {
      setIsSendingInteraction(false);
      interactionInputRef.current?.focus();
    }
  };


  return (
    <div className="interaction-page-container">
      {/* Main Content Area: flex container for centering content */}
      <div className="interaction-main-content-wrapper">
        {/* Localized loading indicator within the main content area */}
        {(isLoadingStep || isSendingInteraction) && (
            <div className="step-overlay-loading"> {/* Using step-overlay-loading for local overlay */}
                {isSendingInteraction ? 'LLM 응답 대기 중...' : '로딩 중...'}
            </div>
        )}

        {/* LLM Explanation (고정 알림 메시지) */}
        {llmExplanation && !isSendingInteraction && !isLoadingStep && (
            <div className="llm-notification-wrapper">
                <img src={LightbulbIcon} alt="Info" className="llm-notification-icon" />
                <p className="llm-notification-message">{llmExplanation}</p>
            </div>
        )}

        {/* 워크플로우 관련 모델 메시지 표시 영역 (이제 사용자 메시지는 표시 안 함) */}
        {interactionChatHistory.length > 0 && (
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
        )}

        {/* LLM이 워크플로우를 반환하고, 현재 렌더링할 스텝이 있을 때만 동적 UI 표시 */}
        {layoutData.length > 0 && currentStepIndex !== null && currentStepIndex < layoutData.length && (
          <div className="interaction-dynamic-content">
            {currentStepContent}
          </div>
        )}
        {llmExplanation && layoutData.length === 0 && currentStepIndex === null && !isSendingInteraction && !isLoadingStep && (
          <div className="interaction-dynamic-content">
              {/* 이 경우 llmExplanation이 상단에 고정되므로, 여기서는 비워둡니다. */}
          </div>
        )}
      </div> {/* interaction-main-content-wrapper 끝 */}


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

// TableRenderer 컴포넌트 (변경 없음 - 이전과 동일)
const TableRenderer = ({ data, header }) => {
  if (!data || data.length === 0) return null;
  return (
    <div className="table-wrapper">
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
              {Object.values(row).map((cell, colIndex) => (
                <td key={colIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// PostForm 컴포넌트 (addApiCallLog prop 추가)
const PostForm = ({ step, onFormSubmit, addApiCallLog }) => {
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
