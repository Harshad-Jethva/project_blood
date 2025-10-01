import React, { useState } from 'react';
import { useAI } from '../contexts/AIContext';

const ChatBot = () => {
  const [inputMessage, setInputMessage] = useState('');
  const { chatHistory, isTyping, sendMessage } = useAI();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;
    
    await sendMessage(inputMessage);
    setInputMessage('');
  };

  return (
    <div className="chatbot-container">
      <div className="chat-messages">
        {chatHistory.map((message) => (
          <div
            key={message.id}
            className={`message ${message.sender === 'user' ? 'user' : 'bot'}`}
          >
            <p>{message.text}</p>
            <span className="timestamp">
              {new Date(message.timestamp).toLocaleTimeString()}
            </span>
          </div>
        ))}
        {isTyping && <div className="typing-indicator">AI is typing...</div>}
      </div>
      <form onSubmit={handleSubmit} className="chat-input-form">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Type your message..."
          disabled={isTyping}
        />
        <button type="submit" disabled={isTyping}>
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatBot;