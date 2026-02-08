import React, { useState } from 'react';
import { CheckCircle, XCircle, Circle } from 'lucide-react';
import { QuizQuestion } from '../types';

interface QuizCardProps {
  question: QuizQuestion;
  index: number;
}

export const QuizCard: React.FC<QuizCardProps> = ({ question, index }) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const handleSelect = (idx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(idx);
  };

  return (
    <div className="bg-slate-900/80 border border-cyan-800/50 p-6 rounded-xl relative overflow-hidden shadow-lg transition-all hover:border-cyan-500/30 group/card">
      {/* Decorative corner accent */}
      <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-cyan-500/10 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity pointer-events-none" />

      <div className="flex items-start gap-4 mb-6 relative z-10">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-cyan-950 border border-cyan-500/50 flex items-center justify-center text-cyan-400 font-mono font-bold shadow-[0_0_10px_rgba(6,182,212,0.2)]">
          {index + 1}
        </div>
        <h3 className="text-lg md:text-xl text-slate-100 font-medium leading-relaxed font-body">
          {question.question}
        </h3>
      </div>

      <div className="space-y-3 relative z-10">
        {question.options.map((option, idx) => {
          const isSelected = selectedIdx === idx;
          const isCorrect = idx === question.correct_idx;
          const isRevealed = selectedIdx !== null && isCorrect;
          
          let btnClass = "w-full text-left p-4 rounded-lg border-2 transition-all duration-300 flex items-center justify-between group relative overflow-hidden ";
          
          if (selectedIdx === null) {
            // Idle state
            btnClass += "border-slate-800 bg-slate-900/50 hover:bg-slate-800 hover:border-cyan-500/50 text-slate-300";
          } else {
            // Answered state
            if (isSelected) {
              btnClass += isCorrect 
                ? "border-green-500 bg-green-500/10 text-green-100 shadow-[0_0_15px_rgba(34,197,94,0.2)]"
                : "border-red-500 bg-red-500/10 text-red-100 shadow-[0_0_15px_rgba(239,68,68,0.2)]";
            } else if (isRevealed) {
              // Show correct answer if wrong one was picked
              btnClass += "border-green-500/50 bg-green-500/5 text-green-300 opacity-100";
            } else {
              // Dim other wrong answers
              btnClass += "border-slate-800 bg-slate-900/30 text-slate-600 opacity-40 cursor-not-allowed grayscale";
            }
          }

          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              disabled={selectedIdx !== null}
              className={btnClass}
            >
              <span className="font-body text-lg relative z-10">{option}</span>
              <div className="relative z-10 transition-transform duration-300">
                {selectedIdx === null && <Circle className="w-5 h-5 text-slate-700 group-hover:text-cyan-500 transition-colors" />}
                {selectedIdx !== null && isCorrect && <CheckCircle className="w-5 h-5 text-green-500 animate-in zoom-in spin-in-90 duration-300" />}
                {selectedIdx !== null && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-500 animate-in zoom-in duration-300" />}
                {selectedIdx !== null && !isSelected && !isCorrect && <Circle className="w-5 h-5 text-slate-800" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
