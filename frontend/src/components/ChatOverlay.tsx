"use client";
import { useState } from 'react';
import { Terminal, Send } from 'lucide-react';

export default function ChatOverlay({ simulationState }: { simulationState: any }) {
  const [messages, setMessages] = useState<{role: string, content: string}[]>([{ role: 'assistant', content: 'Simulation standing by. Awaiting commands.' }]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const newMsgs = [...messages, { role: 'user', content: input }];
    setMessages(newMsgs);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          simulation_state: simulationState,
          messages: newMsgs
        })
      });
      
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      
      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);
      
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          setMessages(prev => {
            const last = prev[prev.length - 1];
            return [...prev.slice(0, -1), { ...last, content: last.content + chunk }];
          });
        }
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'system', content: 'Connection to Socratic Mentor lost.' }]);
    }
    setIsTyping(false);
  };

  return (
    <div className="absolute bottom-4 right-4 w-[400px] bg-[#0d1117]/90 backdrop-blur-md border border-[#30363d] rounded-lg shadow-2xl overflow-hidden flex flex-col z-50">
      <div className="bg-[#161b22] px-4 py-2 flex items-center gap-2 border-b border-[#30363d]">
        <Terminal size={16} className="text-gray-400" />
        <span className="text-sm font-semibold text-gray-300">Socratic Mentor</span>
      </div>
      <div className="h-[300px] overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`text-sm ${msg.role === 'user' ? 'text-blue-400 text-right' : 'text-gray-300'}`}>
            {msg.role === 'assistant' && <span className="text-green-500 mr-2">{'>'}</span>}
            {msg.content}
          </div>
        ))}
      </div>
      <div className="p-3 bg-[#161b22] border-t border-[#30363d] flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          className="flex-1 bg-transparent text-white outline-none text-sm placeholder-gray-500"
          placeholder="Ask a question..."
        />
        <button onClick={sendMessage} disabled={isTyping} className="text-gray-400 hover:text-white">
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
