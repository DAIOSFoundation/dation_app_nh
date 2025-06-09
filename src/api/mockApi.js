// src/api/mockApi.js

// BOM 데이터 정의 (layoutData에서 참조)
const bomData = [
  ["제품명", "돼지고기", "돈지방", "정제수", "설탕", "복합스파이스DWP", "정제소금", "시트러스화이버", "콜라겐제", "혼합전분", "블렌드믹스-D", "대두단백", "자일로스", "포도당", "L-글루탐산나트륨제", "직화구이인헨서-D", "락색소", "아질산나트륨", "소맥전분", "분말전분", "트랜스글루타미나아제", "구운마늘분말", "콜라겐케이싱"],
  ["그릴리멜리햄(500g)", "87.64%(아일랜드,스페인,미국 등)", "", "O", "O", "O(알파미분쌀,에이취브이아이큐)", "O(국내산)", "O", "O", "O", "O", "O", "O", "O", "O", "O", "O", "O(발색제)", "O", "O", "O", "O", "O"],
  ["그릴리직화후랑크(250g)", "87.43%(아일랜드,스페인,미국 등)", "O(캐나다,스페인,미국 등)", "O", "O", "", "O", "O", "O", "O", "O", "O", "O", "O", "O", "O", "O", "O(발색제)", "O", "O", "O", "O", "O"]
];

// SOP 데이터 정의 (layoutData에서 참조)
const sopData = [
    ["SOP No.","DEPF20201123P001","","","",""],
    ["검사 단계","검사 항목","검사 방법","합격 기준","관련 SOP","비고","비고"],
    ["1","입고 검사","수량 확인","포장 단위 및 실제 수량 비교","주문 수량과 일치","SOP-IN-001","육안 확인"],
    ["1","입고 검사","포장 상태 확인","포장재 손상 여부, 밀봉 상태 확인","손상 및 파손 없음","SOP-IN-002","파손 시 즉시 반품"],
    ["1","입고 검사","유통기한 확인","유통기한 표시 확인","유통기한 유효","SOP-IN-003","유통기한 임박 시 품질 부서 협의"],
    ["2","원재료 검사 (돼지고기)","외관 검사","색상, 냄새, 탄력 등 확인","변색, 악취, 변질 없음","SOP-RM-001","육안 및 후각 확인"],
    ["2","원재료 검사 (돼지고기)","pH 측정","pH 측정기 사용","5.5 ~ 6.0","SOP-RM-002","교정된 pH 측정기 사용"],
    ["2","원재료 검사 (돼지고기)","미생물 검사","총균수, 대장균군, 살모넬라 등 검사","각 항목별 기준치 이하","SOP-RM-003","외부 전문 기관 의뢰"],
    ["2","원재료 검사 (돼지고기)","중금속 검사","납, 카드뮴, 수은 등 검사","각 항목별 기준치 이하","SOP-RM-004","외부 전문 기관 의뢰"],
    ["2","원재료 검사 (돈지방)","外관 검사","색상, 냄새, 상태 확인","변색, 악취, 변질 없음","SOP-RM-005","육안 및 후각 확인"],
    ["2","원재료 검사 (돈지방)","산패도 검사","산패도 측정 장비 사용","기준치 이하","SOP-RM-006","정기적인 장비 교정"],
    ["2","원재료 검사 (첨가물)","성분 분석","HPLC, GC 등 분석 장비 사용","COA와 일치","SOP-RM-007","외부 전문 기관 의뢰"],
    ["2","원재료 검사 (첨가물)","중금속 검사","납, 카드뮴, 수은 등 검사","각 항목별 기준치 이하","SOP-RM-008","외부 전문 기관 의뢰"],
    ["3","보관 검사","보관 온도 확인","온도 기록 장치 확인","적정 온도 유지","SOP-ST-001","정기적인 온도 기록 확인"],
    ["3","보관 검사","습도 확인","습도 기록 장치 확인","적정 습도 유지","SOP-ST-002","정기적인 습도 기록 확인"],
    ["3","보관 검사","유해충 확인","보관 장소 유해충 발생 여부 확인","유해충 발생 없음","SOP-ST-003","정기적인 방역 실시"],
    ["4","불량 처리","불량 재료 격리","불량 재료 별도 보관","오염 방지","SOP-QC-001","불량 재료 식별 태그 부착"],
    ["4","불량 처리","불량 보고","불량 발생 보고서 작성","원인 분석 및 재발 방지 대책 수립","SOP-QC-002","품질 부서 보고"]
];

// 고정된 layoutData 구조 정의
export const fixedLayoutData = [
  {
    "step_id": 0,
    "process_name": "그릴리 햄 BOM",
    "description": "그릴리 햄을 제조하기 위한 원재료를 Bill of Materials 로 정리. 재료의 유무를 O 와 빈칸으로 표시",
    "question": [
      "그릴리 BOM 을 확인해줘"
    ],
    "answer": [
      "그릴리 제품 군의 원재료 구성입니다. 재료 검사 절차를 확인하시려면 'SOP' 관련 질문을 해주세요."
    ],
    "data": bomData,
    "api": {
      "url": "/bom",
      "method": "GET",
      "parameters": []
    },
    "next_step": [
      {
        "step_id": 1
      }
    ]
  },
  {
    "step_id": 1,
    "process_name": "그릴리 햄 SOP",
    "description": "재료 검사 절차, 검사 항목, 합격 기준 등을 명시",
    "question": [
      "그릴리의 SOP를 보여줘."
    ],
    "answer": [
      "가장 최신에 승인된 SOP를 보여드릴게요. 원하시는 제품명을 입력하시면 해당 제품의 SOP를 검색할 수 있습니다. (예: 그릴리 델리햄)"
    ],
    "data": [],
    "api": {
      "url": "/sop",
      "method": "GET",
      "parameters": []
    },
    "next_step": [
      {
        "step_id": 2
      }
    ]
    },
    {
        "step_id": 2,
        "process_name": "SOP 전송",
        "description": "변경된 SOP를 특정인에게 전송합니다. ",
        "question": ["SOP 전송", "파일 전송", "SOP 업로드"],
        "answer": ["SOP 전송을 위한 폼을 준비했습니다. 양식을 작성하여 제출해주세요."],
        "data": ["DEPF20201123P001"],
        "api": {
        "url": "/send",
        "method": "POST",
        "parameters": ["date","email","description","data"]
        },
        "next_step": [
        {
            "step_id": 3
        }
     ]
    },
    {
        "step_id": 3,
        "process_name": "종료",
        "description": "SOP 전송이 완료 돼었습니다. ",
        "question": [],
        "answer": ["워크플로우가 성공적으로 완료되었습니다. 더 궁금한 점이 있으신가요?"],
        "data": ["DEPF20201123P001"],
        "api": {
        "url": "/callback",
        "method": "GET",
        "parameters": []
        },
        "next_step": [
        {
            "step_id": null
        }
     ]
    }
];

// LLM이 문서 유사도를 계산하는 것을 시뮬레이션하는 헬퍼 함수
const calculateMockLLMSimilarity = (question, documentContent, docType = '') => {
    let similarity = 0;
    const qLower = question.toLowerCase();
    const docLower = documentContent.toLowerCase();

    // 1. 키워드 매칭 기반 유사도 (질문 단어가 문서에 포함될수록 점수 증가)
    const questionWords = qLower.split(/\s+/).filter(word => word.length > 1); // 2글자 이상 단어만 추출
    let matchedWords = 0;
    questionWords.forEach(word => {
        if (docLower.includes(word)) {
            matchedWords++;
        }
    });

    if (questionWords.length > 0) {
        similarity += (matchedWords / questionWords.length) * 50; // 최대 50점
    }

    // 2. 특정 중요 키워드에 대한 가중치 (LLM이 중요하다고 판단할 만한 키워드)
    if (docType.includes('bom') && (qLower.includes('bom') || qLower.includes('원재료'))) similarity += 20;
    if (docType.includes('sop') && (qLower.includes('sop') || qLower.includes('절차') || qLower.includes('검사'))) similarity += 20;
    if (qLower.includes('그릴리') || qLower.includes('grilly')) similarity += 10;
    if (qLower.includes('전송') || qLower.includes('send') || qLower.includes('파일 업로드')) similarity += 15;

    // 3. 문서 내용의 길이 (길이가 길수록 정보량이 많다고 가정, 최대 10점)
    similarity += Math.min(10, docLower.length / 100);

    // 4. 고정된 질문과의 직접적인 일치 (높은 유사도 부여)
    fixedLayoutData.forEach(step => {
        const stepQuestionsLower = step.question.map(q => q.toLowerCase());
        if (stepQuestionsLower.some(q => qLower.includes(q))) {
            similarity += 25; // 직접적인 질문 일치 시 높은 가중치
        }
    });
    
    // 유사도 점수 보정 및 클램핑
    similarity = Math.max(0, Math.min(100, similarity + Math.random() * 10 - 5)); // 최종 점수에 약간의 랜덤성 추가

    return similarity.toFixed(2);
};


// RAG 문서의 메타데이터 및 유사도를 시뮬레이션하기 위한 함수
const generateMockRAGDocuments = (question) => {
    const documents = [];
    
    // fixedLayoutData의 각 스텝에서 RAG 문서 생성
    fixedLayoutData.forEach(step => {
        let content = step.description;
        let source = `워크플로우: ${step.process_name}`;
        let docType = ''; // 문서 타입을 구분하여 calculateMockLLMSimilarity에 전달

        // BOM 데이터에 대한 문서
        if (step.api && step.api.url === '/bom' && step.data) {
            content = bomData.map(row => row.join(' ')).join('\n');
            source = "사내 위키: 그릴리 제품군 BOM 정보";
            docType = 'bom';
            documents.push({
                page_content: content.substring(0, Math.min(content.length, 500)), // 실제 문서 내용은 길 수 있으므로 일부만
                metadata: { source: source },
                similarity: calculateMockLLMSimilarity(question, content, docType)
            });
        }
        // SOP 데이터에 대한 문서
        if (step.api && step.api.url === '/sop' && step.data) {
            content = sopData.map(row => row.join(' ')).join('\n');
            source = "품질 관리 SOP: 원재료 검사 절차";
            docType = 'sop';
            documents.push({
                page_content: content.substring(0, Math.min(content.length, 500)),
                metadata: { source: source },
                similarity: calculateMockLLMSimilarity(question, content, docType)
            });
        }
        // 기타 워크플로우 스텝에 대한 문서 (description 기반)
        if (step.description) {
            docType = 'workflow_description';
            documents.push({
                page_content: step.description,
                metadata: { source: source },
                similarity: calculateMockLLMSimilarity(question, step.description, docType)
            });
        }
    });

    // 유사도 높은 순으로 정렬
    documents.sort((a, b) => parseFloat(b.similarity) - parseFloat(a.similarity));

    // 상위 3~5개만 반환 시뮬레이션
    return documents.slice(0, Math.floor(Math.random() * 3) + 3); // 3~5개 문서 반환
};


export const mockApi = {
    getLayout: async () => {
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({ success: true, data: fixedLayoutData });
            }, 500);
        });
    },
    getBom: async () => {
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({ success: true, data: bomData });
            }, 1000);
        });
    },
    getSop: async () => {
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({ success: true, data: sopData });
            }, 1000);
        });
    },
    postSend: async (formData) => {
        return new Promise(resolve => {
            setTimeout(() => {
                console.log("Mock API received POST data:", formData);
                resolve({ success: true, message: "데이터가 성공적으로 전송되었습니다.", receivedData: formData });
            }, 1500);
        });
    },
    getCallback: async () => {
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({ success: true, message: "콜백 메시지를 성공적으로 수신했습니다." });
            }, 2000);
        });
    },

    getFineTunedLLMResponse: async (userInput) => {
        await new Promise(resolve => setTimeout(resolve, 100));
        return { 
            explanation: "",
            layout: fixedLayoutData,
            initialStepId: null
        };
    },

    getRAGDocuments: async (question) => {
        return new Promise(resolve => {
            setTimeout(() => {
                const documents = generateMockRAGDocuments(question);
                resolve({ success: true, data: { documents: documents } });
            }, 800); // RAG 검색 시간 시뮬레이션
        });
    },

    // --- 새로운 API 함수 추가: 챗 세션 저장 및 불러오기 ---
    saveChatSession: async (sessionData) => {
        return new Promise(resolve => {
            setTimeout(() => {
                let sessions = JSON.parse(localStorage.getItem('savedChatSessions') || '[]');
                sessions.unshift(sessionData); // 최신 세션을 리스트 맨 앞에 추가
                localStorage.setItem('savedChatSessions', JSON.stringify(sessions));
                resolve({ success: true, message: "대화 세션이 저장되었습니다." });
            }, 300);
        });
    },

    loadChatSessions: async () => {
        return new Promise(resolve => {
            setTimeout(() => {
                let sessions = JSON.parse(localStorage.getItem('savedChatSessions') || '[]');
                resolve({ success: true, data: sessions });
            }, 200);
        });
    },
};
