import React from 'react';
import { Horse } from '../types';
import { Flag, Trophy } from 'lucide-react';

interface RaceTrackProps {
  horses: Horse[];
}

export const RaceTrack: React.FC<RaceTrackProps> = ({ horses }) => {
  return (
    <div className="w-full bg-felt-dark p-4 rounded-xl border-8 border-wood-dark shadow-2xl overflow-x-auto">
      <div className="min-w-[800px] flex flex-col gap-3">
        {horses.map((horse) => (
          <div key={horse.number} className="flex items-center gap-4 relative">
            {/* Horse Label */}
            <div className="w-32 flex-shrink-0 flex items-center justify-between bg-wood-light text-paper px-2 py-1 rounded border border-wood-dark">
              <span className="font-display text-xl">{horse.number}</span>
              <div className="flex flex-col items-end leading-none">
                <span className="text-xs opacity-75">{horse.name}</span>
                <span className="text-[10px] text-gold">{horse.odds}</span>
              </div>
            </div>

            {/* Lane */}
            <div className="flex-grow bg-green-900/50 h-10 rounded-full relative flex items-center px-2 border border-green-800/50 shadow-inner">
              {/* Finish Line Marker */}
              <div className="absolute right-2 top-0 bottom-0 w-8 border-l-2 border-dashed border-white/30 flex items-center justify-center">
                 <Flag className="w-4 h-4 text-white/50" />
              </div>

              {/* Steps/Grid visualization (Optional detailed view) */}
              <div className="absolute inset-0 flex px-10">
                 {Array.from({length: horse.maxSteps}).map((_, i) => (
                     <div key={i} className="flex-1 border-r border-white/5 h-full"></div>
                 ))}
              </div>

              {/* The Horse Token */}
              <div 
                className="absolute transition-all duration-700 ease-out z-10"
                style={{ 
                  left: `${(horse.position / horse.maxSteps) * 90}%`,
                  transform: 'translateX(10px)' 
                }}
              >
                <div className={`w-8 h-8 rounded-full shadow-lg border-2 border-white flex items-center justify-center text-white font-bold text-xs ${horse.color}`}>
                   {horse.number}
                </div>
                {horse.position >= horse.maxSteps && (
                    <Trophy className="absolute -top-6 left-1 w-6 h-6 text-gold animate-bounce-short" />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Decorative Bottom */}
      <div className="mt-6 flex justify-between items-center text-white/20 font-serif italic text-sm px-4">
        <span>The Royal Paddock</span>
        <span>Est. 1924</span>
      </div>
    </div>
  );
};
