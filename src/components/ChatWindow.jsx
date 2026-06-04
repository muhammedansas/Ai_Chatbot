import React, { useEffect, useRef } from 'react';
import MessageItem from './MessageItem';
import WelcomeScreen from './WelcomeScreen';
import { Sparkles } from 'lucide-react';

export default function ChatWindow({ 
  messages, 
  isTyping, 
  apiKey, 
  onSelectSuggestion, 
  onTriggerAudio 
}) {
  const scrollRef = useRef(null);

  // Auto scroll to bottom when messages or typing state changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const hasMessages = messages.length > 0;

  return (
    <div 
      ref={scrollRef}
      className="flex-1 overflow-y-auto w-full flex flex-col items-center scroll-smooth"
    >
      {!hasMessages ? (
        <WelcomeScreen onSelectSuggestion={onSelectSuggestion} />
      ) : (
        <div className="w-full max-w-3xl flex flex-col py-4">
          {messages.map((msg) => (
            <MessageItem 
              key={msg.id} 
              message={msg} 
              apiKey={apiKey}
              onTriggerAudio={onTriggerAudio}
            />
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="w-full flex items-start gap-4 py-4 md:py-6 px-4 md:px-0 max-w-3xl border-b border-white/[0.03] animate-fade-in justify-start">
              <div className="w-8 h-8 rounded-full border border-glass-border bg-sidebar-bg flex items-center justify-center text-white shrink-0 mt-0.5 shadow-md">
                <Sparkles className="w-4 h-4 text-accent-blue" />
              </div>
              <div className="flex items-center gap-1.5 p-3.5 rounded-2xl glass-effect border border-glass-border mt-1">
                <span className="w-2 h-2 bg-gray-500 rounded-full typing-dot" />
                <span className="w-2 h-2 bg-gray-500 rounded-full typing-dot" />
                <span className="w-2 h-2 bg-gray-500 rounded-full typing-dot" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
