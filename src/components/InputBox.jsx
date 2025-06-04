// src/components/InputBox.jsx
import React from 'react';
import './InputBox.css';
import PromptBoxIcon from '../assets/Prompt Box.png';

// inputRef prop을 추가
function InputBox({ value, onChange, onSend, isLoading, placeholder, inputRef }) {
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSend();
        }
    };

    return (
        <div className="custom-prompt-input-box card">
            <textarea
                ref={inputRef}
                placeholder={isLoading ? "응답을 기다리는 중..." : placeholder || "메시지를 입력하세요..."}
                value={value}
                onChange={onChange}
                onKeyDown={handleKeyDown}
                rows="1"
                className="custom-prompt-textarea"
                disabled={isLoading}
            ></textarea>
            <button onClick={onSend} className="custom-send-button" disabled={isLoading}>
                <img src={PromptBoxIcon} alt="Send" />
            </button>
        </div>
    );
}

export default InputBox;