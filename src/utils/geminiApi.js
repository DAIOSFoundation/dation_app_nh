// src/utils/geminiApi.js
import { GoogleGenerativeAI } from '@google/generative-ai';

// .env 파일에 VITE_MAIN_LLM_API_KEY가 설정되어 있어야 합니다.
const API_KEY = import.meta.env.VITE_MAIN_LLM_API_KEY;

if (!API_KEY) {
  console.error("Gemini API Key is not set. Please set VITE_MAIN_LLM_API_KEY in your .env file.");
}

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }); // 적절한 모델 사용

/**
 * Gemini API를 호출하여 사용자 입력과 제공된 의도 매핑을 기반으로 가장 유사한 의도를 식별합니다.
 * @param {string} userMessage - 사용자의 입력 메시지
 * @param {Object} intentMapping - 의도 키와 해당 질문 목록을 포함하는 객체 (예: {"BOM_STEP_0": ["그릴리 BOM 확인"]})
 * @returns {Promise<string>} - 식별된 의도 키 (예: "BOM_STEP_0") 또는 "NONE" / "ERROR"
 */
export const getGeminiIntent = async (userMessage, intentMapping) => {
    const intentString = JSON.stringify(intentMapping, null, 2); // 프롬프트에 JSON 형태로 삽입

    const prompt = `Given the user's message: '${userMessage}'.
    And a list of possible intents, each with associated keywords/phrases:
    ${intentString}
    Identify the single best matching intent from the provided list based on semantic similarity.
    Respond ONLY with a JSON object in the format: { "matched_intent": "INTENT_KEY" }
    If no strong match is found, respond with: { "matched_intent": "NONE" }.
    Do not include any other text or explanation.`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        console.log("Gemini raw response for intent matching:", text); // 디버깅용

        // Gemini가 JSON 응답을 markdown 블록으로 감싸는 경우가 있어 제거
        const cleanedText = text.replace(/```json|```/g, '').trim();
        const jsonResponse = JSON.parse(cleanedText);
        
        return jsonResponse.matched_intent || "NONE";
    } catch (error) {
        console.error("Error calling Gemini API for intent matching:", error);
        return "ERROR"; // API 호출 자체에 문제가 발생한 경우
    }
};

// 필요한 경우 일반 텍스트 생성용 함수도 추가할 수 있습니다.
export const getGeminiTextResponse = async (promptText) => {
    try {
        const result = await model.generateContent(promptText);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Error calling Gemini API for text response:", error);
        return "An error occurred while getting text response from LLM.";
    }
};