import Link from 'next/link';
import { BookOpen, ShieldAlert } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col items-center justify-center w-screen h-screen bg-[#0d1117] text-white p-8">
      <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 mb-6">
        System Design Crucible
      </h1>
      <p className="text-xl text-gray-400 mb-16 max-w-2xl text-center">
        Master distributed systems by learning the theory in The Academy, then prove your architecture against an adversarial AI in The Crucible.
      </p>

      <div className="flex gap-8">
        <Link href="/academy" className="group flex flex-col items-center p-8 bg-[#161b22] border border-gray-700 hover:border-blue-500 rounded-xl transition-all hover:scale-105 cursor-pointer w-80">
          <BookOpen size={48} className="text-blue-400 mb-6 group-hover:text-blue-300" />
          <h2 className="text-2xl font-bold mb-4">The Academy</h2>
          <p className="text-gray-400 text-center">
            Learn system design from scratch. An interactive syllabus guided by a Socratic AI Tutor.
          </p>
        </Link>

        <Link href="/crucible" className="group flex flex-col items-center p-8 bg-[#161b22] border border-gray-700 hover:border-red-500 rounded-xl transition-all hover:scale-105 cursor-pointer w-80">
          <ShieldAlert size={48} className="text-red-500 mb-6 group-hover:text-red-400" />
          <h2 className="text-2xl font-bold mb-4">The Crucible</h2>
          <p className="text-gray-400 text-center">
            Build architectures and defend them against live, adversarial AI attacks in real-time.
          </p>
        </Link>
      </div>
    </div>
  );
}
