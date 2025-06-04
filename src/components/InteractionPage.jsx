// src/components/InteractionPage.jsx
import React, { useState, useEffect } from 'react';
import './InteractionPage.css'; // InteractionPage 전용 CSS 파일
import { mockApi } from '../api/mockApi'; // --- 변경: mockApi 임포트 ---

function InteractionPage() {
  const [layoutData, setLayoutData] = useState(null);
  const [currentStepId, setCurrentStepId] = useState(0); // 초기 step_id
  const [currentStepContent, setCurrentStepContent] = useState(null);
  const [isLoadingStep, setIsLoadingStep] = useState(false);
  const [error, setError] = useState(null);

  // 1. layoutData 불러오기 (컴포넌트 마운트 시 한 번만)
  useEffect(() => {
    const fetchLayoutData = async () => {
      try {
        // --- 변경: mockApi 호출 ---
        const json = await mockApi.getLayout();
        setLayoutData(json.data);
      } catch (err) {
        console.error("Error fetching layout data:", err);
        setError(`Error fetching layout: ${err.message}`);
      }
    };
    fetchLayoutData();
  }, []);

  // 2. currentStepId 또는 layoutData 변경 시 해당 Step 렌더링
  useEffect(() => {
    if (layoutData) {
      fetchAndRenderStep(currentStepId);
    }
  }, [currentStepId, layoutData]);

  const fetchAndRenderStep = async (stepId) => {
    setIsLoadingStep(true);
    setError(null);
    const step = layoutData?.find(s => s.step_id === stepId);

    if (!step) {
      setError(`Step with ID ${stepId} not found.`);
      setIsLoadingStep(false);
      setCurrentStepContent(null);
      return;
    }

    let renderedContent = '';

    if (step.api && step.api.url) {
      try {
        const urlPath = step.api.url; // API 경로 (예: "/bom", "/send")
        const method = step.api.method;

        // API URL에 따라 mockApi 함수 호출
        let apiResponse;
        if (method === 'GET') {
          if (urlPath === '/layout') apiResponse = await mockApi.getLayout();
          else if (urlPath === '/bom') apiResponse = await mockApi.getBom();
          else if (urlPath === '/sop') apiResponse = await mockApi.getSop();
          else if (urlPath === '/callback') {
            setCurrentStepContent(<div className="loading-message">Loading...</div>); // 즉시 로딩 메시지 표시
            apiResponse = await mockApi.getCallback();
          } else {
            throw new Error(`Unsupported GET API: ${urlPath}`);
          }
          renderedContent = renderData(apiResponse.data || apiResponse.message); // data 또는 message 속성 사용
        } else if (method === 'POST' && urlPath === '/send' && step.api.parameters && step.api.parameters.length > 0) {
          renderedContent = (
            <PostForm
              step={step}
              onFormSubmit={async (formData) => {
                setIsLoadingStep(true);
                try {
                  // --- 변경: mockApi 호출 ---
                  const json = await mockApi.postSend(formData);
                  // POST 요청 성공 후 다음 스텝으로 이동하거나 메시지 표시
                  if (step.next_step && step.next_step.length > 0 && step.next_step[0].step_id !== null) {
                    setCurrentStepId(step.next_step[0].step_id);
                  } else {
                    setCurrentStepContent(<p>POST 요청 완료: {json.message || '응답 메시지 없음'}</p>);
                  }
                } catch (err) {
                  setError(`Error sending POST request: ${err.message}`);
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
        setError(`API request failed: ${err.message}`);
        renderedContent = <p className="error-message">데이터를 가져오는 중 오류가 발생했습니다: {err.message}</p>;
      }
    } else if (step.data) {
      renderedContent = renderData(step.data);
    } else if (error) { // layoutData fetch error
        renderedContent = <p className="error-message">Error: {error}</p>;
    } else if (typeof step.data === 'string'){
        renderedContent = <p>{step.data}</p>;
    }
    
    setCurrentStepContent(
      <div className="step-content">
        <h2>{step.process_name}</h2>
        <p>{step.description}</p>
        {renderedContent}
        {step.next_step && step.next_step.length > 0 && step.next_step[0].step_id !== null && (
          <button onClick={() => setCurrentStepId(step.next_step[0].step_id)}>Next</button>
        )}
      </div>
    );
    setIsLoadingStep(false);
  };

  const renderData = (data) => {
    // SOP 데이터 (배열의 배열)를 테이블 렌더링에 적합한 객체 배열로 변환
    if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0])) {
      const headerRow = data[0]; // 첫 번째 배열이 헤더
      const dataRows = data.slice(1); // 나머지 배열이 데이터
      const transformedData = dataRows.map(row => {
        const obj = {};
        headerRow.forEach((col, index) => {
          obj[col] = row[index];
        });
        return obj;
      });
      return <TableRenderer data={transformedData} header={headerRow} />;
    }
    // BOM 데이터 (객체 배열) 또는 이미 객체 배열인 경우
    else if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') {
      const header = Object.keys(data[0]);
      return <TableRenderer data={data} header={header} />;
    }
    // 문자열 데이터
    else if (typeof data === 'string') {
      return <p>{data}</p>;
    }
    return null;
  };

  if (!layoutData && !error) {
    return <div className="interaction-loading">Loading Interaction Data...</div>;
  }

  if (error) {
    return <div className="interaction-error">Error: {error}</div>;
  }

  return (
    <div className="interaction-page-container">
      {isLoadingStep && <div className="step-overlay-loading">Loading Step...</div>}
      {currentStepContent}
    </div>
  );
}

// 테이블 렌더링을 위한 컴포넌트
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

// POST 폼 렌더링을 위한 컴포넌트
const PostForm = ({ step, onFormSubmit }) => {
  const [formData, setFormData] = useState({});
  const [fileContent, setFileContent] = useState(''); // 파일 내용을 저장할 상태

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
  }, [step.api.parameters]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === 'file' && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const jsonData = JSON.parse(event.target.result);
          setFileContent(JSON.stringify(jsonData)); // JSON 파일 내용을 문자열로 저장
          setFormData(prev => ({ ...prev, [name]: JSON.stringify(jsonData) })); // 폼 데이터에 문자열 저장
        } catch (error) {
          console.error("Invalid JSON file:", error);
          alert("올바른 JSON 파일을 선택해주세요.");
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
              {fileContent && <p className="file-preview">File content: {fileContent.substring(0, 50)}...</p>}
            </>
          ) : (
            <input type="text" id={param} name={param} value={formData[param] || ''} onChange={handleChange} required />
          )}
        </div>
      ))}
      <button type="submit">Send</button>
    </form>
  );
};

export default InteractionPage;