import React, { useRef, useEffect } from 'react';
import { Paperclip, ArrowUp } from 'lucide-react';

export default function InputArea({ input, setInput, onSubmit, isDisabled }) {
  const textareaRef = useRef(null);

  // Auto-expand input height based on text
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [input]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isDisabled) {
        onSubmit();
      }
    }
  };

  const handleAttachment = () => {
    alert('File attachments are coming soon! This is a demo placeholder.');
  };

  return (
    <div className="w-full bg-chat-bg border-t border-glass-border px-4 py-4 md:py-6 flex flex-col items-center shrink-0 z-10">
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          if (input.trim() && !isDisabled) onSubmit();
        }}
        className="w-full max-w-3xl"
      >
        <div className="relative flex items-end gap-2 p-1.5 bg-input-bg border border-glass-border rounded-2xl focus-within:border-accent-blue/50 focus-within:ring-1 focus-within:ring-accent-blue/50 transition-all shadow-lg min-h-[52px]">
          {/* Attachment Button */}
          <button
            type="button"
            onClick={handleAttachment}
            className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors shrink-0 mb-0.5"
            title="Attach file"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          {/* Chat Textarea */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message AI Assistant..."
            className="flex-1 max-h-[180px] bg-transparent text-[15px] text-white placeholder-gray-500 focus:outline-none resize-none py-2 px-1 leading-normal overflow-y-auto"
            style={{ height: 'auto' }}
          />

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!input.trim() || isDisabled}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shrink-0 mb-0.5 ${
              input.trim() && !isDisabled
                ? 'bg-white text-black hover:opacity-90 active:scale-95 shadow-md'
                : 'bg-white/5 text-gray-600 cursor-not-allowed'
            }`}
          >
            <ArrowUp className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      </form>
      <div className="text-[11px] text-gray-500 mt-2.5 text-center font-medium">
        AI can make mistakes. Consider verifying important information.
      </div>
    </div>
  );
}
