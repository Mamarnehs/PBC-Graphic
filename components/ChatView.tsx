import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import Spinner from './common/Spinner';
import Icon from './common/Icon';

interface ChatViewProps {
  title: string;
  description: string;
  systemInstruction: string;
  messages: Message[];
  onSendMessage: (prompt: string, systemInstruction: string) => Promise<void>;
  isLoading: boolean;
}

const ChatView: React.FC<ChatViewProps> = ({ title, description, systemInstruction, messages, onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (input.trim() === '' || isLoading) return;

    const promptToSend = input;
    setInput('');
    
    await onSendMessage(promptToSend, systemInstruction);
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-900 h-full">
      <header className="p-4 border-b border-gray-800">
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="text-sm text-gray-400">{description}</p>
      </header>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto space-y-6">
        {messages.map((msg, index) => (
          <div key={index} className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.sender === 'ai' && <div className="w-8 h-8 rounded-full bg-green-600 flex-shrink-0"></div>}
            <div
              className={`max-w-xl p-3 rounded-xl whitespace-pre-wrap ${
                msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-800 text-gray-200 rounded-bl-none'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && messages[messages.length - 1]?.sender === 'user' && (
            <div className="flex justify-start gap-3">
                <div className="w-8 h-8 rounded-full bg-green-600 flex-shrink-0"></div>
                <div className="bg-gray-800 rounded-xl p-3 flex items-center">
                   <Spinner size="sm" />
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      <footer className="p-4 border-t border-gray-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center bg-gray-800 rounded-lg p-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="اكتب رسالتك هنا..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-gray-500"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-green-600 text-white p-2 rounded-md hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
          >
            <Icon type="send" className="w-5 h-5"/>
          </button>
        </form>
      </footer>
    </div>
  );
};

export default ChatView;