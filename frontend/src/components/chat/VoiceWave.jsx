import React from 'react';

export const VoiceWave = ({ isListening = false, isSpeaking = false }) => {
  if (!isListening && !isSpeaking) return null;

  return (
    <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30">
      <span className="text-[11px] font-medium text-indigo-400 mr-1 flex items-center gap-1">
        <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping"></span>
        {isListening ? 'Listening...' : 'Speaking...'}
      </span>
      <div className="flex items-center gap-0.5 h-3">
        {[40, 80, 100, 60, 90, 40, 70, 30].map((height, i) => (
          <span
            key={i}
            className={`w-0.5 rounded-full ${isListening ? 'bg-rose-400' : 'bg-indigo-400'} animate-pulse`}
            style={{
              height: `${height}%`,
              animationDelay: `${i * 120}ms`,
              animationDuration: '600ms'
            }}
          />
        ))}
      </div>
    </div>
  );
};
