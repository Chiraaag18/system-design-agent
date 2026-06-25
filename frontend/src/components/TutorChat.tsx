import React, { useState, useRef, useEffect } from 'react';
import { Send, GraduationCap } from 'lucide-react';

export default function TutorChat({ currentChapter, onPass }: { currentChapter: string, onPass: () => void }) {
  const [messages, setMessages] = useState<{role: string, content: string}[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
      // Trigger the lesson when the chapter changes
      const initLesson = async () => {
          setMessages([]);
          setIsLoading(true);
          try {
            const response = await fetch('http://localhost:8000/api/tutor-chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ current_chapter: currentChapter, messages: [] })
            });
            const data = await response.json();
            setMessages([{ role: 'assistant', content: data.message }]);
          } catch (err) {
            console.error(err);
          } finally {
            setIsLoading(false);
          }
      };
      initLesson();
  }, [currentChapter]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input.trim();
    setInput('');
    const newMessages = [...messages, { role: 'user', content: userMsg }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/tutor-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ current_chapter: currentChapter, messages: newMessages })
      });
      
      const data = await response.json();
      
      setMessages([...newMessages, { role: 'assistant', content: data.message }]);
      
      if (data.passed) {
          setTimeout(() => {
              onPass();
          }, 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full border-l border-gray-800 shadow-2xl">
      <div className="flex items-center gap-3 p-4 bg-[#0d1117] border-b border-gray-800">
        <GraduationCap className="text-blue-500" size={24} />
        <div>
          <h3 className="font-bold text-gray-200">The Professor</h3>
          <p className="text-xs text-blue-400 animate-pulse">Socratic AI Tutor Active</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-8 bg-[#161b22] space-y-6">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-xl p-5 ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-[#0d1117] text-gray-300 border border-gray-700 shadow-lg'}`}>
              <p className="text-lg leading-relaxed whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[#0d1117] text-gray-500 border border-gray-700 rounded-xl p-5 flex gap-1 shadow-lg">
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-[#0d1117] border-t border-gray-800">
        <div className="flex items-center gap-2 max-w-4xl mx-auto">
          <input
            type="text"
            className="flex-1 bg-[#161b22] border border-gray-700 text-white text-base rounded-md px-4 py-4 focus:outline-none focus:border-blue-500 transition-colors"
            placeholder={`Ask about ${currentChapter}...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-500 text-white p-4 rounded-md transition-colors"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
