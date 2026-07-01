"use client";
import React, { useState } from 'react';
import TutorChat from '@/components/TutorChat';
import { ArrowLeft, CheckCircle, Lock } from 'lucide-react';
import Link from 'next/link';

const CHAPTERS = [
  { id: 1, title: "The Monolith & Throughput" },
  { id: 2, title: "Databases & The Stateful Bottleneck" },
  { id: 3, title: "Caching & Latency Mitigation" },
  { id: 4, title: "Redundancy & Load Balancing" },
  { id: 5, title: "Asynchronous Decoupling" }
];

export default function AcademyPage() {
  const [activeChapter, setActiveChapter] = useState(0);
  const [unlockedChapter, setUnlockedChapter] = useState(0);

  const handleUnlock = () => {
      setUnlockedChapter(prev => prev + 1);
      setActiveChapter(prev => prev + 1);
  };

  return (
    <div className="flex w-screen h-screen bg-[#0d1117] text-white">
      <div className="w-1/3 h-full flex flex-col border-r border-gray-800">
        <div className="p-6 border-b border-gray-800 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft size={20} /> Back to Hub
          </Link>
          <div className="text-xl font-bold text-blue-400">The Syllabus</div>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-md mx-auto">
            {CHAPTERS.map((chap, idx) => {
              const isLocked = idx > unlockedChapter;
              return (
              <div 
                key={chap.id}
                className={`p-4 mb-4 rounded-xl border-2 transition-all ${
                  activeChapter === idx 
                    ? 'border-blue-500 bg-[#161b22]' 
                    : unlockedChapter > idx 
                      ? 'border-green-600/50 bg-[#161b22]/50 cursor-pointer'
                      : 'border-gray-800 opacity-50'
                } ${!isLocked ? 'cursor-pointer hover:opacity-80' : ''}`}
                onClick={() => !isLocked && setActiveChapter(idx)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {isLocked && <Lock className="text-gray-600" size={18} />}
                    <h2 className={`text-lg font-bold ${isLocked ? 'text-gray-500' : 'text-gray-200'}`}>{chap.id}. {chap.title}</h2>
                  </div>
                  {unlockedChapter > idx && <CheckCircle className="text-green-500" size={18} />}
                </div>
              </div>
            )})}
            
            <div className="mt-12 p-6 bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl border border-blue-500/30 text-center">
              <h3 className="text-xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Final Exam</h3>
              <p className="text-gray-400 text-sm mb-4">Enter The Crucible to prove your skills.</p>
              <Link href="/crucible" className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-lg transition-colors inline-block">
                LAUNCH
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="w-2/3 h-full bg-[#161b22]">
        <TutorChat currentChapter={CHAPTERS[activeChapter].title} onPass={handleUnlock} />
      </div>
    </div>
  );
}
