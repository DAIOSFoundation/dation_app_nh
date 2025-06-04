// src/api/mockApi.js

// BOM 데이터 정의 (layoutData에서 참조)
const bomData = [
  ["제품명", "돼지고기", "돈지방", "정제수", "설탕", "복합스파이스DWP", "정제소금", "시트러스화이버", "콜라겐제", "혼합전분", "블렌드믹스-D", "대두단백", "자일로스", "포도당", "L-글루탐산나트륨제", "직화구이인헨서-D", "락색소", "아질산나트륨", "소맥전분", "분말전분", "트랜스글루타미나아제", "구운마늘분말", "콜라겐케이싱"],
  ["그릴리멜리햄(500g)", "87.64%(아일랜드,스페인,미국 등)", "", "O", "O", "O(알파미분쌀,에이취브이아이큐)", "O(국내산)", "O", "O", "O", "O", "O", "O", "O", "O", "O", "O", "O(발색제)", "O", "O", "O", "O", "O"],
  ["그릴리직화후랑크(250g)", "87.43%(아일랜드,스페인,미국 등)", "O(캐나다,스페인,미국 등)", "O", "O", "", "O", "O", "O", "O", "O", "O", "O", "O", "O", "O", "O", "O(발색제)", "O", "O", "O", "O", "O"]
];

// SOP 데이터 정의 (layoutData에서 참조)
const sopData = [
    ["단계", "작업", "책임자", "소요시간", "상태"],
    ["1", "원재료 입고 확인", "생산팀", "1시간", "완료"],
    ["2", "혼합 및 배합", "생산팀", "2시간", "진행중"],
    ["3", "가열 및 살균", "품질관리팀", "1.5시간", "대기"],
    ["4", "냉각 및 포장", "생산팀", "3시간", "대기"]
];

// 고정된 layoutData 구조 정의 (사용자 제공)
const fixedLayoutData = [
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
    "data": bomData, // bomData 상수를 참조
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
    "data": [], // 이 스텝은 API 호출로 데이터를 가져오므로 data 필드는 비워둡니다.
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
        "data": ["DEPF20201123P001"], // 이 데이터는 UI 렌더링에 직접 사용되지 않을 수 있습니다.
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
        "data": ["DEPF20201123P001"], // 이 데이터는 UI 렌더링에 직접 사용되지 않을 수 있습니다.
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

export const mockApi = {
    getLayout: async () => {
        // 이 함수는 InteractionPage에서 더 이상 직접적으로 사용되지 않습니다.
        // getFineTunedLLMResponse가 동적으로 layout을 제공합니다.
        // 하지만 기존 General Page의 LayoutData가 필요할 경우를 대비하여 유지할 수 있습니다.
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({ success: true, data: fixedLayoutData });
            }, 500);
        });
    },
    getBom: async () => {
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({ success: true, data: bomData }); // bomData 상수를 반환
            }, 1000);
        });
    },
    getSop: async () => {
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({ success: true, data: sopData }); // sopData 상수를 반환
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

    // getFineTunedLLMResponse: 핵심 변경
    getFineTunedLLMResponse: async (userInput) => {
        await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000)); // Simulate network delay (1.5s - 2.5s)
        let explanation = "죄송합니다. 요청하신 내용을 이해하지 못했습니다. 다른 방식으로 질문해 주시겠어요?";
        let initialStepId = null; // 워크플로우 시작 스텝의 ID

        const lowerInput = userInput.toLowerCase();

        // "전체 워크플로우" 요청 처리
        if (lowerInput.includes("전체") || lowerInput.includes("워크플로우") || lowerInput.includes("풀") || lowerInput.includes("모든")) {
            explanation = "제품 생산 공정의 전체 워크플로우를 준비했습니다.";
            initialStepId = fixedLayoutData[0].step_id; // 전체 워크플로우의 첫 스텝
        } else {
            // 개별 스텝 매칭
            let matchedStep = null;
            for (const step of fixedLayoutData) {
                if (step.question && step.question.some(q => lowerInput.includes(q.toLowerCase()))) {
                    matchedStep = step;
                    break;
                }
            }

            if (matchedStep) {
                explanation = matchedStep.answer[0]; // 해당 스텝의 첫 번째 answer 사용
                initialStepId = matchedStep.step_id; // 매칭된 스텝의 ID
            }
        }
        
        // 항상 전체 fixedLayoutData를 반환하고, 시작할 step_id를 알려줍니다.
        return { explanation, layout: fixedLayoutData, initialStepId: initialStepId };
    }
};