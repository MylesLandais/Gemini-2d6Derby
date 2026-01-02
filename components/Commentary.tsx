import React, { useEffect, useRef } from 'react';
import { CommentaryMessage } from '../types';
import { Mic } from 'lucide-react';

interface CommentaryProps {
  messages: CommentaryMessage[];
}

export const Commentary: React.FC<CommentaryProps> = ({ messages }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="bg-paper text-gray-900 w-full md:w-80 h-64 md:h-auto flex flex-col rounded-lg border-4 border-wood-light shadow-xl relative overflow-hidden">
      {/* Header */}
      <div className="bg-wood-dark text-gold p-3 flex items-center gap-2 border-b border-gold-dim">
        <Mic className="w-5 h-5" />
        <h3 className="font-classic font-bold tracking-wider">Race Radio</h3>
      </div>
      
      {/* Speaker Mesh Texture Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[radial-gradient(circle,_#000_1px,_transparent_1px)] [background-size:4px_4px]"></div>

      {/* Message Feed */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 font-serif relative z-10">
        {messages.length === 0 && (
          <div className="text-gray-500 italic text-center text-sm mt-4">
            Tuning in to the frequency...
          </div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className="animate-fade-in">
             <span className="text-xs text-wood-light font-bold uppercase tracking-wide block mb-1">
               {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}
             </span>
             <p className="text-sm leading-relaxed border-l-2 border-gold pl-3">
               {msg.text}
             </p>
          </div>
        ))}
      </div>
    </div>
  );
};
